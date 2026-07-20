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

export const addTeamMember = async (
  projectId,
  { email, name, role, phone, permissions }
) => {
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
      role,
      phone: phone || null,
      permissions: permissions || {},
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }
  return { data }
}

// Sends the actual invite email via the invite-team-member edge
// function (which uses the service-role key server-side to call
// Supabase Auth's admin invite API - never exposed to the browser).
// The team_members row should already exist by the time this runs.
export const sendTeamInviteEmail = async ({
  email,
  name,
  role,
  projectId,
  projectName,
  organizationName,
}) => {
  const { data, error } = await supabase.functions.invoke(
    'invite-team-member',
    {
      body: { email, name, role, projectId, projectName, organizationName },
    }
  )

  if (error) {
    return { error: error.message || 'Could not send the invite email.' }
  }
  if (data?.error) {
    return { error: data.error }
  }
  return { success: true }
}

export const updateTeamMemberPermissions = async (id, { role, permissions }) => {
  const { data, error } = await supabase
    .from('team_members')
    .update({ role, permissions })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export const removeTeamMember = async (id) => {
  const { error } = await supabase.from('team_members').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}
