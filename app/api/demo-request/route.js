import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const name = (body.name || '').trim()
  const phone = (body.phone || '').trim()
  const email = (body.email || '').trim()
  const interest = 'demo'
  const source = (body.source || '').trim().slice(0, 500)

  if (!name) {
    return NextResponse.json({ error: 'Please enter your name' }, { status: 400 })
  }
  if (!phone) {
    return NextResponse.json({ error: 'Please enter your WhatsApp or phone number' }, { status: 400 })
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address or leave it blank' }, { status: 400 })
  }

  // Service role: public lead-capture endpoint, no logged-in user for
  // RLS to key off - same reasoning as the ai-summaries/social-post crons.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  const { error: dbError } = await supabase.from('demo_requests').insert({
    name,
    phone,
    email: email || null,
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
      body: JSON.stringify({
        name,
        phone,
        email: email || `${phone.replace(/\D/g, '') || 'lead'}@whatsapp.dakiybuilds.com`,
        interest,
        source: `[WhatsApp: ${phone}] ${source}`,
      }),
    })
    notified = formspreeRes.ok
  } catch (err) {
    console.error('demo-request: formspree forward failed', err)
  }

  if (dbError && !notified) {
    return NextResponse.json(
      { error: 'Something went wrong on our end. Please try again or reach out directly on WhatsApp.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true })
}
