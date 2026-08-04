import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request) {
  const formData = await request.formData()
  const email = formData.get('email')
  const password = formData.get('password')
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return NextResponse.json({ message: error.message, status: error.status })
  }

  return NextResponse.json({ message: 'Request successful', status: 200 })
}
