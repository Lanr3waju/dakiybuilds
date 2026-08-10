'use server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import getUser from '@/app/components/utils/getUser'
import { runSocialPostCycle } from './runSocialPostCycle'
import { isDakiyBuildsTeamMember } from './isDakiyBuildsTeamMember'

// Lets the UI decide whether to render the "Social Media" section at
// all - a customer who's an admin of their own organization should
// never even see a button for this, let alone be able to click it.
export async function canManageSocialPosts() {
  const user = await getUser()
  return isDakiyBuildsTeamMember(user?.email)
}

// Manual equivalent of the daily cron - same underlying cycle, just
// triggered by a click instead of a schedule. Gated to the
// dakiyBuilds team specifically via SOCIAL_ADMIN_EMAILS - deliberately
// NOT "is an org admin", since every customer who signs up becomes an
// org admin of their own organization and would otherwise be able to
// trigger a real post on dakiyBuilds' own connected accounts.
export async function triggerSocialPostNow() {
  const user = await getUser()

  if (!isDakiyBuildsTeamMember(user?.email)) {
    return { error: { message: 'Not authorized to trigger this.' } }
  }

  // The cycle itself writes across social_posts and a public storage
  // bucket with no per-user RLS policy (see the migration) - needs
  // the service-role client the same way the cron route does, even
  // though this call is user-initiated.
  const serviceClient = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  try {
    const result = await runSocialPostCycle(serviceClient)
    return { data: result }
  } catch (err) {
    return { error: { message: err.message } }
  }
}

