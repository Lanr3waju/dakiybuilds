import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  const supabase = await createClient()

  const demoEmail = process.env.DEMO_USER_EMAIL || 'dakiybuilds@gmail.com'
  const demoPassword = process.env.DEMO_USER_PASSWORD || 'Dakiybuilds101'

  const { error } = await supabase.auth.signInWithPassword({
    email: demoEmail,
    password: demoPassword,
  })

  if (error) {
    console.error('Demo instant login failed:', error.message)
    return NextResponse.redirect(new URL('/login?error=demo_failed', request.url))
  }

  const response = NextResponse.redirect(new URL('/dakiyboard', request.url))
  return response
}

export async function POST(request) {
  return GET(request)
}

