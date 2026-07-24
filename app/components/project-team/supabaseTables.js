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

  // If this email was already added to this project (e.g. a previous
  // invite that expired before "Resend" existed), don't create a
  // second row - just reuse the existing one so the caller can go
  // straight to (re)sending the email.
  const { data: existing } = await supabase
    .from('team_members')
    .select('*')
    .eq('project_id', projectId)
    .ilike('email', email)
    .maybeSingle()

  if (existing) {
    if (existing.status === 'active') {
      return { error: 'This person is already an active member of this project.' }
    }
    return { data: existing }
  }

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

// Sends the actual invite/resend email via the invite-team-member edge
// function (which uses the service-role key server-side to call
// Supabase Auth's admin API - never exposed to the browser).
// mode: 'invite' for a brand new invite, 'resend' to re-send access
// to someone already added (e.g. their original link expired).
export const sendTeamInviteEmail = async ({
  email,
  name,
  role,
  projectId,
  projectName,
  organizationName,
  mode = 'invite',
}) => {
  const { data, error } = await supabase.functions.invoke(
    'invite-team-member',
    {
      body: { email, name, role, projectId, projectName, organizationName, mode },
    }
  )

  if (error) {
    return { error: error.message || 'Could not send the invite email.' }
  }
  if (data?.error) {
    return { error: data.error }
  }
  return { success: true, note: data?.note }
}

export const resendTeamInvite = ({ email, name, role, project }) =>
  sendTeamInviteEmail({
    email,
    name,
    role,
    projectId: project?.id,
    projectName: project?.name,
    mode: 'resend',
  })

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

// Deletes the person's entire Supabase Auth account, not just their
// membership on this project - distinct from removeTeamMember above.
// Restricted to organization admins (enforced server-side in the
// edge function, not just hidden in the UI).
export const deleteTeamMemberAccount = async ({ email, projectId }) => {
  const { data, error } = await supabase.functions.invoke(
    'delete-team-member-account',
    { body: { email, projectId } }
  )

  if (error) {
    return { error: error.message || 'Could not delete this account.' }
  }
  if (data?.error) {
    return { error: data.error }
  }
  return { success: true, accountDeleted: data?.accountDeleted }
}
