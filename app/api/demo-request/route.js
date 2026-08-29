import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const ALLOWED_INTERESTS = ['demo', 'beta', 'waitlist']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const name = (body.name || '').trim()
  const email = (body.email || '').trim()
  const phone = (body.phone || '').trim()
  const interest = ALLOWED_INTERESTS.includes(body.interest) ? body.interest : 'demo'
  const source = (body.source || '').trim().slice(0, 500)

  if (!name || !email) {
    return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 })
  }

  // Service role: public lead-capture endpoint, no logged-in user for
  // RLS to key off - same reasoning as the ai-summaries/social-post crons.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  const { error: dbError } = await supabase.from('demo_requests').insert({
    name,
    email,
    phone: phone || null,
    interest,
    source: source || null,
  })

  if (dbError) {
    console.error('demo-request: supabase insert failed', dbError)
  }

  // Forward to Formspree so the existing instant email alert keeps
  // firing even if the Supabase insert above ever fails - the lead
  // still reaches an inbox either way.
  let notified = false
  try {
    const formspreeRes = await fetch('https://formspree.io/f/mnqevqyv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name, email, phone, interest, source }),
    })
    notified = formspreeRes.ok
  } catch (err) {
    console.error('demo-request: formspree forward failed', err)
  }

  if (dbError && !notified) {
    return NextResponse.json(
      { error: 'Something went wrong on our end. Please try again or email us directly.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true })
}
