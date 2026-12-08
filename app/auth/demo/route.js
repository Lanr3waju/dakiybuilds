import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  const supabase = await createClient()

  // Track demo sandbox access
  try {
    const userAgent = request.headers.get('user-agent') || 'unknown'
    const referrer = request.headers.get('referer') || ''
    const country =
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      'unknown'
    const searchParams = Object.fromEntries(request.nextUrl.searchParams.entries())

    await supabase.from('calculator_events').insert([
      {
        event_type: 'demo_session_started',
        calculator_type: 'demo_sandbox',
        details: {
          ...searchParams,
          landingUrl: request.url,
          from: searchParams.from || 'direct',
        },
        user_agent: userAgent.slice(0, 255),
        referrer: String(referrer).slice(0, 255),
        country,
      },
    ])
  } catch (logErr) {
    console.error('Failed to log demo event in Supabase:', logErr)
  }

  const demoEmail = process.env.DEMO_USER_EMAIL || 'dakiybuilds@gmail.com'
  const demoPassword = process.env.DEMO_USER_PASSWORD || 'Dakiybuilds101'

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPassword,
    })

    if (error) {
      console.error('Demo instant login failed:', error.message)
      return NextResponse.redirect(new URL('/login?error=demo_failed', request.url))
    }
  } catch (authErr) {
    console.error('Demo instant login threw unexpected error:', authErr)
    return NextResponse.redirect(new URL('/login?error=demo_failed', request.url))
  }

  const response = NextResponse.redirect(new URL('/dakiyboard', request.url))
  response.cookies.set('dakiy-is-demo', 'true', {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
  return response
}

export async function POST(request) {
  return GET(request)
}

