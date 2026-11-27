import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

async function handleSignOut(request) {
  const requestUrl = new URL(request.url)

  try {
    const supabase = await createClient()
    await supabase.auth.signOut({ scope: 'global' })
  } catch (err) {
    console.error('Logout error during supabase signOut:', err)
  }

  const next = requestUrl.searchParams.get('next') || '/'
  const targetUrl = next.startsWith('http') ? next : new URL(next, request.url)
  const response = NextResponse.redirect(targetUrl, {
    status: 303,
  })

  // Exhaustively remove all Supabase auth tokens and demo cookies on the outbound response
  const allCookies = request.cookies.getAll()
  allCookies.forEach((cookie) => {
    if (
      cookie.name.startsWith('sb-') ||
      cookie.name.startsWith('dakiy-') ||
      cookie.name.includes('auth-token')
    ) {
      response.cookies.delete(cookie.name)
      response.cookies.set(cookie.name, '', { path: '/', maxAge: 0, expires: new Date(0) })
    }
  })
  response.cookies.delete('dakiy-is-demo')
  response.cookies.set('dakiy-is-demo', '', { path: '/', maxAge: 0, expires: new Date(0) })

  return response
}

export async function POST(request) {
  return handleSignOut(request)
}

export async function GET(request) {
  return handleSignOut(request)
}

