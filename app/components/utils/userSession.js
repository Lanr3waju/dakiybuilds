import { createClient } from '@/app/components/utils/supabase/server'

export const dynamic = 'force-dynamic'

// Uses getUser() rather than getSession(): getSession() only reads
// whatever is in the cookie without checking it's still valid, which
// caused a redirect loop right after logout (stale cookie briefly
// still looked "logged in" here while getUser() elsewhere correctly
// said otherwise). getUser() always revalidates against Supabase.
export default async function userSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) {
    return true
  } else {
    return false
  }
}
