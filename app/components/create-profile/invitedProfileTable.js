'use client'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()

// True if the currently signed-in user arrived via a team invite
// (set as user_metadata by the invite-team-member edge function).
export const getInviteContext = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.user_metadata?.invited_project_id) return null

  return {
    projectId: user.user_metadata.invited_project_id,
    projectName: user.user_metadata.invited_project_name,
    organizationName: user.user_metadata.invited_organization_name,
    name: user.user_metadata.invited_name,
  }
}

// Completes onboarding for an invited user: links their new account
// to the inviting organization (via the validated accept_team_invite
// function) and creates their profile under that org - no new
// organization is created for them.
export const createProfileForInvitedUser = async (
  projectId,
  { firstName, lastName, profession, tel }
) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not signed in.' }

  const { data: linkResult, error: linkError } = await supabase.rpc(
    'accept_team_invite',
    { target_project_id: projectId }
  )

  if (linkError || !linkResult?.success) {
    return { error: linkError?.message || linkResult?.error || 'Could not link your invite.' }
  }

  const { error: profileError } = await supabase.from('profiles').insert({
    id: user.id,
    full_name: `${firstName} ${lastName}`,
    profession,
    tel,
    organization_id: linkResult.organization_id,
  })

  if (profileError) return { error: profileError.message }
  return { success: true }
}
