'use client'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()

export const getTeamMembers = async (projectId) => {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching team members:', error.message)
    return []
  }
  return data
}

export const addTeamMember = async (projectId, { email, name, role, phone }) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('team_members')
    .insert({
      project_id: projectId,
      invited_by: user?.id,
      email,
      name: name || null,
      role: role || null,
      phone: phone || null,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }
  return { data }
}

export const removeTeamMember = async (id) => {
  const { error } = await supabase.from('team_members').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}
