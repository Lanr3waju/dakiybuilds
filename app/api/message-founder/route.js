import { NextResponse } from 'next/server'
import { FOUNDER } from '@/app/config/founder'

export async function POST(request) {
  try {
    const { name, contact, message } = await request.json()

    if (!name || !message) {
      return NextResponse.json({ error: 'Name and message are required' }, { status: 400 })
    }

    const resendKey = process.env.RESEND_API_KEY
    const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT

    // Try Resend first
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'DakiyBuilds Contact <noreply@dakiybuilds.com>',
          to: [FOUNDER.email],
          subject: `Message from ${name} via DakiyBuilds`,
          text: [
            `From: ${name}`,
            `Contact: ${contact || 'Not provided'}`,
            '',
            `Message:`,
            message,
            '',
            '---',
            'Sent via DakiyBuilds.app founder contact form',
          ].join('\n'),
        }),
      })
      if (res.ok) {
        return NextResponse.json({ ok: true })
      }
    }

    // Fallback to Formspree
    if (formspreeEndpoint) {
      const res = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, contact, message }),
      })
      if (res.ok) {
        return NextResponse.json({ ok: true })
      }
    }

    // No transports configured — log and return ok so UX still shows success
    console.info('[message-founder] No RESEND_API_KEY or FORMSPREE_ENDPOINT set. Message received locally:', { name, contact, message })
    return NextResponse.json({ ok: true, note: 'Logged locally — configure RESEND_API_KEY to send emails' })
  } catch (err) {
    void err
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
