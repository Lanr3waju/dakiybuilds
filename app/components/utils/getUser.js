'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function getUser() {
  let user = null
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.getUser()
    if (!error) {
      user = data?.user || null
    }
  } catch (err) {
    if (err?.digest === 'DYNAMIC_SERVER_USAGE' || String(err?.digest || '').startsWith('NEXT_REDIRECT')) {
      throw err
    }
    console.warn('[getUser] Auth fetch error:', err?.message || err)
  }

  if (!user) {
    redirect('/')
  }
  return user
}
