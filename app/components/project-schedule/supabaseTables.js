'use client'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()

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
  const { error } = await supabase.from('resources').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}

export const endRental = async (id) => {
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

export const addTask = async (projectId, task) => {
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
      is_milestone: task.isMilestone || false,
    })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export const updateTask = async (projectId, ganttId, task) => {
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
      is_milestone: task.isMilestone || false,
    })
    .eq('project_id', projectId)
    .eq('gantt_id', ganttId)
    .select()
    .single()

  if (error) return { error: error.message }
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
