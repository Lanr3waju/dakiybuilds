'use client'
import { createClient } from '@/app/components/utils/supabase/client'

const supabase = createClient()

// ---------- Resources ----------

export const getResources = async (projectId) => {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching resources:', error.message)
    return []
  }
  return data
}

export const addResource = async (
  projectId,
  { name, resourceGroup, rate, unit, quantity, ratePeriod, rentalStartDate, rentalEndDate }
) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const demoEmail = (process.env.NEXT_PUBLIC_DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
  if (
    (user?.email && user.email.toLowerCase() === demoEmail) ||
    (typeof window !== 'undefined' && (window.__DAKIY_IS_DEMO || document.cookie.includes('dakiy-is-demo=true') || window.localStorage?.getItem('dakiy-is-demo') === 'true'))
  ) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'add equipment or material resource',
            trigger: 'mutation',
          },
        })
      )
    }
    return { error: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.' }
  }

  let addedByName = user?.email || null
  if (user?.id) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()
    if (profile?.full_name) addedByName = profile.full_name
  }

  const { data, error } = await supabase
    .from('resources')
    .insert({
      project_id: projectId,
      name,
      resource_group: resourceGroup,
      rate: parseFloat(rate) || 0,
      unit,
      quantity: parseFloat(quantity) || 0,
      added_by: user?.id,
      added_by_name: addedByName,
      rate_period: ratePeriod || null,
      rental_start_date: rentalStartDate || null,
      rental_end_date: rentalEndDate || null,
    })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export const deleteResource = async (id) => {
  if (
    typeof window !== 'undefined' &&
    (window.__DAKIY_IS_DEMO || document.cookie.includes('dakiy-is-demo=true') || window.localStorage?.getItem('dakiy-is-demo') === 'true')
  ) {
    window.dispatchEvent(
      new CustomEvent('dakiy-demo-guard', {
        detail: {
          action: 'delete equipment or resource',
          trigger: 'mutation',
        },
      })
    )
    return { error: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.' }
  }

  const { error } = await supabase.from('resources').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}

export const endRental = async (id) => {
  if (
    typeof window !== 'undefined' &&
    (window.__DAKIY_IS_DEMO || document.cookie.includes('dakiy-is-demo=true') || window.localStorage?.getItem('dakiy-is-demo') === 'true')
  ) {
    window.dispatchEvent(
      new CustomEvent('dakiy-demo-guard', {
        detail: {
          action: 'off-hire equipment',
          trigger: 'mutation',
        },
      })
    )
    return { error: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.' }
  }

  const { data, error } = await supabase
    .from('resources')
    .update({ is_active: false, rental_end_date: new Date().toISOString().slice(0, 10) })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export const getMilestones = async (projectId) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('gantt_id, name, end_date, progress')
    .eq('project_id', projectId)
    .eq('is_milestone', true)
    .order('end_date', { ascending: true })

  if (error) {
    console.error('Error fetching milestones:', error.message)
    return []
  }
  return data
}

export const getProjectProgress = async (projectId) => {
  const { data, error } = await supabase
    .from('projects')
    .select('progress')
    .eq('id', projectId)
    .single()

  if (error) return null
  return data.progress
}

// ---------- Gantt tasks ----------

export const getTasks = async (projectId) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('gantt_id', { ascending: true })

  if (error) {
    console.error('Error fetching tasks:', error.message)
    return []
  }
  return data
}

// Looks up the assignee's email/name and fires the notification edge
// function. Never throws - a failed notification shouldn't block or
// undo a task assignment that already saved successfully; it just
// means the person finds out by opening the app instead of by email.
const notifyAssignment = async ({ teamMemberId, taskName, assignedByName, projectId, projectName }) => {
  if (!teamMemberId) return
  const { error } = await supabase.functions.invoke('notify-task-assignment', {
    body: { teamMemberId, taskName, assignedByName, projectId, projectName },
  })
  if (error) {
    console.error('notify-task-assignment failed:', error.message)
  }
}

// Resolves the current user's display name the same way addResource
// does, so "assigned by" reads a real name instead of an email
// wherever a profile is on file.
const getCurrentUserNameAndId = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let name = user?.email || null
  if (user?.id) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()
    if (profile?.full_name) name = profile.full_name
  }
  return { id: user?.id || null, name }
}

export const addTask = async (projectId, task, projectName) => {
  let assignedBy = null
  let assignedByName = null
  if (task.assignedTo) {
    const current = await getCurrentUserNameAndId()
    assignedBy = current.id
    assignedByName = current.name
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      project_id: projectId,
      parent_gantt_id: task.parentGanttId || null,
      name: task.name,
      start_date: task.startDate || null,
      end_date: task.endDate || null,
      duration: task.duration ? String(task.duration) : null,
      progress: task.progress || 0,
      predecessor: task.predecessor || null,
      notes: task.notes || null,
      resource_ids: task.resourceIds || [],
      required_resources: task.requiredResources || [],
      is_milestone: task.isMilestone || false,
      assigned_to: task.assignedTo || null,
      assigned_by: assignedBy,
      assigned_by_name: assignedByName,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  if (task.assignedTo) {
    await notifyAssignment({
      teamMemberId: task.assignedTo,
      taskName: task.name,
      assignedByName,
      projectId,
      projectName,
    })
  }

  return { data }
}

export const updateTask = async (projectId, ganttId, task, projectName) => {
  // Fetch the current assignee first - only send a fresh notification
  // if the assignee actually changed to someone new. Otherwise saving
  // an unrelated field (progress, dates) on an already-assigned task
  // would re-notify the same person every time.
  const { data: existing } = await supabase
    .from('tasks')
    .select('assigned_to')
    .eq('project_id', projectId)
    .eq('gantt_id', ganttId)
    .single()

  const assigneeChanged =
    task.assignedTo && task.assignedTo !== existing?.assigned_to

  let assignedBy = existing?.assigned_by || null
  let assignedByName = existing?.assigned_by_name || null
  if (assigneeChanged) {
    const current = await getCurrentUserNameAndId()
    assignedBy = current.id
    assignedByName = current.name
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      parent_gantt_id: task.parentGanttId || null,
      name: task.name,
      start_date: task.startDate || null,
      end_date: task.endDate || null,
      duration: task.duration ? String(task.duration) : null,
      progress: task.progress || 0,
      predecessor: task.predecessor || null,
      notes: task.notes || null,
      resource_ids: task.resourceIds || [],
      required_resources: task.requiredResources || [],
      is_milestone: task.isMilestone || false,
      assigned_to: task.assignedTo || null,
      assigned_by: assignedBy,
      assigned_by_name: assignedByName,
    })
    .eq('project_id', projectId)
    .eq('gantt_id', ganttId)
    .select()
    .single()

  if (error) return { error: error.message }

  if (assigneeChanged) {
    await notifyAssignment({
      teamMemberId: task.assignedTo,
      taskName: task.name,
      assignedByName,
      projectId,
      projectName,
    })
  }

  return { data }
}

export const deleteTask = async (projectId, ganttId) => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('project_id', projectId)
    .eq('gantt_id', ganttId)

  if (error) return { error: error.message }
  return { success: true }
}
