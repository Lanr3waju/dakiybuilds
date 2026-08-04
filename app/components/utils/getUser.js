'use server'
import { createClient } from '@/app/components/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function getUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect('/')
  } else {
    return user
  }
}
