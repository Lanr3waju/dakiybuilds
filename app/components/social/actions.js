'use server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from '@/app/components/utils/getUser'
import { runSocialPostCycle } from './runSocialPostCycle'

// Manual equivalent of the daily cron - same underlying cycle, just
// triggered by a click instead of a schedule. Gated to org admins
// specifically (not just any team member with some permission flag),
// matching how posting-as-the-business is treated as an org-level
// decision elsewhere in this app.
export async function triggerSocialPostNow() {
  const supabase = await createClient()
  const user = await getUser()

  const { data: isAdminOrg } = await supabase
    .from('organizations')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!isAdminOrg) {
    return { error: { message: 'Only an organization admin can trigger this.' } }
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
