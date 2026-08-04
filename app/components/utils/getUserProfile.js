'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import getUser from './getUser'

export default async function getUserProfile() {
  const supabase = await createClient()
  const user = await getUser()
  let { data: profiles } = await supabase
    .from('profiles')
    .select('full_name')
    // Filters
    .eq('id', user.id)
  if (profiles?.length > 0) {
    return true
  } else {
    return false
  }
}
