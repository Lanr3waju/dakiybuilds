import { createClient } from '@/app/components/utils/supabase/server'

export const dynamic = 'force-dynamic'

export default async function userSession() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error || !user) return false
    return true
  } catch (err) {
    if (err?.digest === 'DYNAMIC_SERVER_USAGE' || String(err?.digest || '').startsWith('NEXT_REDIRECT')) {
      throw err
    }
    console.warn('[userSession] Auth check failed cleanly:', err?.message || err)
    return false
  }
}
