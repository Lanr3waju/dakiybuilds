'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from './getUser'

export default async function getUserProfile() {
  const user = await getUser()
  try {
    const supabase = await createClient()
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
    if (error) {
      console.warn('[getUserProfile] Query error:', error.message)
      return false
    }
    return Boolean(profiles?.length > 0)
  } catch (err) {
    console.warn('[getUserProfile] Unexpected error:', err?.message || err)
    return false
  }
}
