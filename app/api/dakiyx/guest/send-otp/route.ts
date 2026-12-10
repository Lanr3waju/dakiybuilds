import { NextResponse } from 'next/server'
import { z } from 'zod'
import crypto from 'node:crypto'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'
import { checkRateLimit } from '@/lib/dakiyx/rateLimit'
import { isValidInternationalPhone } from '@/lib/dakiyx/format'

const otpSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  organisationName: z.string().trim().max(150).optional().default(''),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(6).max(30),
  country: z.string().trim().length(2).toUpperCase().default('US'),
})

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
    const rl = checkRateLimit({ key: `otp-send:${ip}`, limit: 5, windowMs: 10 * 60 * 1000 })
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Try again in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const parsed = otpSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid contact information' },
        { status: 400 }
      )
    }

    const { fullName, organisationName, email, phone, country } = parsed.data
    if (!isValidInternationalPhone(phone)) {
      return NextResponse.json(
        { error: 'Please include your country dial code (e.g., +447700900077 or +14155550199).' },
        { status: 400 }
      )
    }

    const otpCode = String(crypto.randomInt(100000, 999999))
    const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 16) || 'dakiyx-otp-salt'
    const otpHash = crypto.createHash('sha256').update(`${salt}:${otpCode}`).digest('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()

    const adminSb = createServiceRoleSupabase()

    const { data: guest, error: insertErr } = await adminSb
      .from('marketplace_guest_identities')
      .insert({
        full_name: fullName,
        organisation_name: organisationName || null,
        email: email.toLowerCase(),
        phone,
        country,
        verification_status: 'pending',
        otp_hash: otpHash,
        otp_expires_at: expiresAt,
        otp_attempts: 0,
      })
      .select('id')
      .single()

    if (insertErr || !guest) {
      return NextResponse.json(
        { error: insertErr?.message || 'Failed to initiate contact verification' },
        { status: 500 }
      )
    }

    const emailRes = await dispatchMarketplaceEmail({
      to: email.toLowerCase(),
      notificationType: 'guest_contact_otp',
      subject: `Your DakiyX Project Verification Code: ${otpCode}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
          <h2 style="color: #0F172A;">Verify your project submission on DakiyX</h2>
          <p>Hello ${fullName},</p>
          <p>Use the 6-digit verification code below to confirm ownership of your email address and submit your construction project:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; display: inline-block; margin: 12px 0; color: #C7510C;">
            ${otpCode}
          </div>
          <p style="color: #475569; font-size: 13px;">This code expires in 15 minutes. Contact details remain private until you award a project.</p>
        </div>
      `,
    })

    if (!emailRes.delivered) {
      return NextResponse.json(
        {
          error:
            emailRes.error ||
            'Verification email could not be delivered right now. Configure RESEND_API_KEY or sign in to submit directly.',
          guestIdentityId: guest.id,
          emailConfigured: false,
        },
        { status: 503 }
      )
    }

    return NextResponse.json({
      ok: true,
      guestIdentityId: guest.id,
      expiresAt,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
