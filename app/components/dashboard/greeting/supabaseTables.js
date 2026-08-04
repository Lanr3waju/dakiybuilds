'use server'

import { createClient } from '@/app/components/utils/supabase/server'
import getUser from '../../utils/getUser'

export default async function getUserName() {
  const supabase = await createClient()
  const user = await getUser()
  let { data: profiles } = await supabase
    .from('profiles')
    .select('full_name')
    // Filters
    .eq('id', user.id)
  if (profiles?.length > 0) {
    return profiles[0].full_name
  } else {
    return ''
  }
}
