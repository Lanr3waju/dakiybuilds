'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { generateContent } from '@/app/components/ai/geminiClient'
import { SCHEDULE_TEMPLATES, getFallbackTemplate } from './scheduleTemplates'

// Turns weighted phases + a real start/finish window into actual
// start_date/end_date pairs, chained back-to-back in order. This is
// intentionally simple (no parallel phases) - it's a starting
// schedule the user is expected to fine-tune afterward in the Gantt
// UI, not a final CPM-optimized plan.
//
// Milestone phases are a special case: a milestone is meant to be a
// single-day checkpoint (start === end), not a multi-day bar - that
// zero-duration shape is what makes frappe-gantt (and Gantt charts in
// general) render it as a diamond marker instead of a normal task
// bar. So a milestone's `weight` still reserves its share of the
// timeline (so surrounding phases aren't crammed together), but the
// milestone itself is placed as a single-day marker at the *end* of
// that reserved window, not stretched across the whole thing.
function scheduleDates(phases, startDate, finishDate) {
  const start = new Date(startDate)
  const finish = new Date(finishDate)
  const totalDays = Math.max(1, Math.round((finish - start) / 86400000))
  const totalWeight = phases.reduce((sum, p) => sum + p.weight, 0)

  let cursor = new Date(start)
  return phases.map((phase) => {
    const phaseDays = Math.max(1, Math.round((phase.weight / totalWeight) * totalDays))
    const windowStart = new Date(cursor)
    const windowEnd = new Date(cursor)
    windowEnd.setDate(windowEnd.getDate() + phaseDays - 1)
    cursor = new Date(windowEnd)
    cursor.setDate(cursor.getDate() + 1)

    const phaseStart = phase.milestone ? windowEnd : windowStart
    const phaseEnd = windowEnd

    return {
      ...phase,
      start_date: phaseStart.toISOString().slice(0, 10),
      end_date: phaseEnd.toISOString().slice(0, 10),
    }
  })
}

// Asks Gemini to pick/adapt the closest-fit variant for this specific
// project (e.g. a "3 bed Bungalow" vs a "4Bed Duplex" under the same
// General Construction job type) and optionally tweak phase names.
// Falls back to the first static variant for that job type on any
// failure - a new project should never end up with an empty schedule
// just because the AI call had a bad day.
async function getPhasesForProject({ jobType, jobName, projectDescription }) {
  const variants = SCHEDULE_TEMPLATES[jobType]

  if (!variants) {
    return getFallbackTemplate(jobType).phases
  }
  if (variants.length === 1) {
    return variants[0].phases
  }

  // Multi-variant job type (currently just General Construction) -
  // worth asking the AI to pick/blend since a bungalow and a duplex
  // genuinely need different phases, not just different durations.
  if (!process.env.GEMINI_API_KEY) {
    return variants[0].phases
  }

  try {
    const variantSummaries = variants
      .map((v) => `- key: "${v.key}" (${v.label}): ${v.phases.map((p) => p.name).join(' -> ')}`)
      .join('\n')

    const result = await generateContent({
      systemInstruction:
        'You pick the best-fit construction schedule template for a new project at dakiyBuilds, a construction project management app. Respond only in the requested JSON shape.',
      prompt: `Project name: "${jobName}"\nJob type: "${jobType}"\nProject description: "${projectDescription || 'none given'}"\n\nAvailable templates:\n${variantSummaries}\n\nPick the single best-fit template key for this project based on its name/description (e.g. number of floors, "bungalow" vs "duplex" vs "storey building"). If nothing in the name/description suggests otherwise, default to "${variants[0].key}".`,
      responseSchema: {
        type: 'object',
        properties: {
          variant_key: { type: 'string', enum: variants.map((v) => v.key) },
        },
        required: ['variant_key'],
      },
    })

    const picked = variants.find((v) => v.key === result.variant_key)
    return (picked || variants[0]).phases
  } catch (err) {
    console.error('generateProjectSchedule: AI variant pick failed, using default', err)
    return variants[0].phases
  }
}

// Called right after a project is created. Best-effort: a failure
// here should never take down project creation itself - it just
// means the user starts with an empty Gantt chart instead of a
// pre-filled one, which is recoverable (they can add tasks manually).
export async function generateProjectSchedule(projectId, { jobType, jobName, projectDescription, agreedStartDate, estimatedFinishDate }) {
  if (!projectId || !agreedStartDate || !estimatedFinishDate) {
    return { error: 'Missing project id or date range' }
  }

  try {
    const phases = await getPhasesForProject({ jobType, jobName, projectDescription })
    const scheduled = scheduleDates(phases, agreedStartDate, estimatedFinishDate)

    const supabase = await createClient()
    const keyToGanttId = {}

    // Insert sequentially (not Promise.all) so each row's real
    // gantt_id is known before deciding predecessor/parent links in
    // the second pass below - gantt_id comes from a DB sequence, so
    // it can't be predicted ahead of the insert.
    for (const phase of scheduled) {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          project_id: projectId,
          name: phase.name,
          start_date: phase.start_date,
          end_date: phase.end_date,
          progress: 0,
          is_milestone: !!phase.milestone,
        })
        .select('gantt_id')
        .single()

      if (error) {
        console.error('generateProjectSchedule: task insert failed', phase.name, error)
        continue
      }
      keyToGanttId[phase.key] = data.gantt_id
    }

    // Second pass: chain each phase after the one before it. Simple
    // sequential dependency, matching how these trades actually work
    // (you can't plaster before the walls are up) - the user can
    // rewire dependencies afterward in the Gantt UI if a project
    // genuinely needs parallel phases.
    for (let i = 1; i < scheduled.length; i++) {
      const currentId = keyToGanttId[scheduled[i].key]
      const previousId = keyToGanttId[scheduled[i - 1].key]
      if (!currentId || !previousId) continue

      const { error } = await supabase
        .from('tasks')
        .update({ predecessor: String(previousId) })
        .eq('project_id', projectId)
        .eq('gantt_id', currentId)

      if (error) {
        console.error('generateProjectSchedule: predecessor link failed', error)
      }
    }

    return { success: true, taskCount: scheduled.length }
  } catch (err) {
    console.error('generateProjectSchedule: failed', err)
    return { error: err.message }
  }
}
