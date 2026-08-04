import { createClient } from '@/app/components/utils/supabase/server'

export default async function getUserData() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}
