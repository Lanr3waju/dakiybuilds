'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { parseMsProjectXml } from './parseMsProjectXml'

// Imports a parsed MS Project schedule into the tasks and resources
// tables for a project, and links the two together via tasks.resource_ids.
// Order matters here: resources are inserted FIRST so their real
// resource_id values are known before tasks are inserted, since a
// task's resource_ids array needs those ids at insert time. Task
// parent/predecessor links still need a second pass afterward, same
// as generateProjectSchedule.js, since gantt_id also comes from a DB
// sequence and isn't known until after each task row is inserted.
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

  // Resources first - best-effort, since the resources table (rate,
  // unit, quantity, cost) doesn't map 1:1 to MSPDI's resource model.
  // This brings in name and standard rate where MS Project provided
  // one, leaving quantity/unit/cost for the user to fill in, same as
  // adding a resource manually would.
  const uidToResourceId = {}
  if (resources.length > 0) {
    const rows = resources.map((r) => ({
      project_id: projectId,
      name: r.name,
      resource_group: r.group,
      rate: r.standardRate,
      is_active: true,
    }))
    // A single bulk insert compiles to one SQL statement, which
    // preserves input order in the RETURNING clause - safe to zip
    // the parsed resources back up with their real ids by index.
    const { data, error } = await supabase.from('resources').insert(rows).select('resource_id')
    if (error) {
      console.error('importMsProjectSchedule: resource insert failed', error)
    } else {
      resources.forEach((r, i) => {
        if (data[i]) uidToResourceId[r.uid] = data[i].resource_id
      })
    }
  }

  const taskUidToResourceIds = new Map()
  for (const a of assignments) {
    const resourceId = uidToResourceId[a.resourceUid]
    if (!resourceId) continue
    if (!taskUidToResourceIds.has(a.taskUid)) taskUidToResourceIds.set(a.taskUid, [])
    taskUidToResourceIds.get(a.taskUid).push(resourceId)
  }

  const uidToGanttId = {}
  let assignmentsLinked = 0

  for (const task of tasks) {
    if (!task.start || !task.end) continue // skip tasks with no real dates - nothing sensible to plot
    const resourceIds = taskUidToResourceIds.get(task.uid) || []

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        project_id: projectId,
        name: task.name,
        start_date: task.start,
        end_date: task.end,
        progress: task.progress,
        is_milestone: task.isMilestone,
        resource_ids: resourceIds,
      })
      .select('gantt_id')
      .single()

    if (error) {
      console.error('importMsProjectSchedule: task insert failed', task.name, error)
      continue
    }
    uidToGanttId[task.uid] = data.gantt_id
    if (resourceIds.length > 0) assignmentsLinked += resourceIds.length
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
    resourceCount: Object.keys(uidToResourceId).length,
    assignmentsLinked,
  }
}
