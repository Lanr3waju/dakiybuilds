'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { parseMsProjectXml } from './parseMsProjectXml'

// Imports a parsed MS Project schedule into the tasks table, mapping
// each task's resource assignments into its required_resources jsonb
// field ([{name, unit, type}] - same shape/UI the Gantt chart form
// uses directly).
//
// Deliberately does NOT write anything into the `resources` table.
// That table's meaning is "materials/tools actually received on
// site" (the resource sheet on the Schedules page) - MS Project has
// no concept of what's physically been delivered, only what was
// planned, so importing its resource list there would misrepresent
// planned resources as confirmed-available ones and break the AI's
// required-vs-on-site comparison.
export async function importMsProjectSchedule(projectId, xmlText) {
  if (!projectId || !xmlText) {
    return { error: 'Missing project id or file contents' }
  }

  let parsed
  try {
    parsed = parseMsProjectXml(xmlText)
  } catch (err) {
    return { error: err.message || 'Could not read that file as a Microsoft Project XML export.' }
  }

  const { tasks, resources, assignments } = parsed
  if (tasks.length === 0) {
    return { error: 'No tasks were found in that file.' }
  }

  const supabase = await createClient()

  // In-memory only - resource uid -> {name, type}, used purely to
  // build each task's required_resources array below. Nothing here
  // gets written to the resources table.
  //
  // MSPDI's resource Type (0=Work, 1=Material, 2=Cost) doesn't map
  // cleanly onto a Materials/Tools split: "Work" covers both labor
  // and equipment without distinguishing them. Rather than force a
  // guess, both Work and Cost resources are labeled "Work/Tool" -
  // matching the Gantt form's own tab label - so it reads honestly
  // instead of mis-sorting a labor resource as if it were literally
  // a physical tool.
  const uidToResource = new Map(
    resources.map((r) => [
      r.uid,
      { name: r.name, type: r.mspdiType === 1 ? 'Materials' : 'Work/Tool' },
    ])
  )

  const taskUidToRequirements = new Map()
  for (const a of assignments) {
    const resource = uidToResource.get(a.resourceUid)
    if (!resource) continue
    if (!taskUidToRequirements.has(a.taskUid)) taskUidToRequirements.set(a.taskUid, [])
    taskUidToRequirements.get(a.taskUid).push({
      name: resource.name,
      // MSPDI assignments don't carry a unit matching our
      // MATERIAL_UNITS/TOOL_UNITS lists (they use decimal work-hours
      // instead) - left blank rather than guessing a wrong unit; the
      // user can fill it in from the Gantt form if they want one.
      unit: null,
      type: resource.type,
    })
  }

  const uidToGanttId = {}
  let requirementsLinked = 0

  for (const task of tasks) {
    if (!task.start || !task.end) continue // skip tasks with no real dates - nothing sensible to plot
    const requiredResources = taskUidToRequirements.get(task.uid) || []

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: projectId,
        name: task.name,
        start_date: task.start,
        end_date: task.end,
        progress: task.progress,
        is_milestone: task.isMilestone,
        required_resources: requiredResources,
      })
      .select('gantt_id')
      .single()

    if (error) {
      console.error('importMsProjectSchedule: task insert failed', task.name, error)
      continue
    }
    uidToGanttId[task.uid] = data.gantt_id
    requirementsLinked += requiredResources.length
  }

  // Second pass: parent + predecessor links, now that every task has
  // a real gantt_id to reference.
  for (const task of tasks) {
    const ganttId = uidToGanttId[task.uid]
    if (!ganttId) continue

    const parentGanttId = task.parentUid ? uidToGanttId[task.parentUid] || null : null
    const predecessorGanttIds = task.predecessorUids
      .map((uid) => uidToGanttId[uid])
      .filter(Boolean)

    if (!parentGanttId && predecessorGanttIds.length === 0) continue

    const { error } = await supabase
      .from('tasks')
      .update({
        parent_gantt_id: parentGanttId,
        predecessor: predecessorGanttIds.length ? predecessorGanttIds.join(',') : null,
      })
      .eq('project_id', projectId)
      .eq('gantt_id', ganttId)

    if (error) {
      console.error('importMsProjectSchedule: parent/predecessor link failed', error)
    }
  }

  return {
    success: true,
    taskCount: Object.keys(uidToGanttId).length,
    requirementsLinked,
  }
}
