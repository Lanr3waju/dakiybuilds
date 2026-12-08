import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    try {
      const supabase = await createClient()
      await supabase.auth.exchangeCodeForSession(code)
    } catch (err) {
      console.error('[auth/callback] Code exchange failed:', err?.message || err)
      return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_callback_failed`)
    }
  }

  return NextResponse.redirect(`${requestUrl.origin}/create-profile`)
}
