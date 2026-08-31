'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { parseMsProjectXml } from './parseMsProjectXml'

// Imports a parsed MS Project schedule into the tasks (and, where
// possible, resources) tables for a project. Mirrors the two-phase
// insert pattern in generateProjectSchedule.js: gantt_id comes from a
// DB sequence, so a task's real id isn't known until after it's
// inserted, which means predecessor links have to be wired up in a
// second pass once every task has a real id to point to.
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
  const uidToGanttId = {}

  for (const task of tasks) {
    if (!task.start || !task.end) continue // skip tasks with no real dates - nothing sensible to plot
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: projectId,
        name: task.name,
        start_date: task.start,
        end_date: task.end,
        progress: task.progress,
        is_milestone: task.isMilestone,
      })
      .select('gantt_id')
      .single()

    if (error) {
      console.error('importMsProjectSchedule: task insert failed', task.name, error)
      continue
    }
    uidToGanttId[task.uid] = data.gantt_id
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

  // Resources: best-effort, since the resources table (rate, unit,
  // quantity, cost) doesn't map 1:1 to MSPDI's resource model - this
  // brings in name and standard rate where MS Project provided one,
  // leaving quantity/unit/cost for the user to fill in, same as
  // adding a resource manually would.
  let resourcesImported = 0
  if (resources.length > 0) {
    const rows = resources.map((r) => ({
      project_id: projectId,
      name: r.name,
      resource_group: r.group,
      rate: r.standardRate,
      is_active: true,
    }))
    const { data, error } = await supabase.from('resources').insert(rows).select('resource_id')
    if (error) {
      console.error('importMsProjectSchedule: resource insert failed', error)
    } else {
      resourcesImported = data?.length || 0
    }
  }

  return {
    success: true,
    taskCount: Object.keys(uidToGanttId).length,
    resourceCount: resourcesImported,
    assignmentCount: assignments.length, // not yet linked to a table - see note below
  }
}
