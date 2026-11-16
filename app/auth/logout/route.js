import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

async function handleSignOut(request) {
  const requestUrl = new URL(request.url)
  const supabase = await createClient()

  await supabase.auth.signOut()

  const next = requestUrl.searchParams.get('next') || '/'
  const response = NextResponse.redirect(new URL(next, request.url), {
    status: 307,
  })
  response.cookies.delete('dakiy-is-demo')
  return response
}

export async function POST(request) {
  return handleSignOut(request)
}

export async function GET(request) {
  return handleSignOut(request)
}
