import { NextResponse } from 'next/server'
import { z } from 'zod'
import crypto from 'node:crypto'
import { createServerSupabase, createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'
import { slugifyText } from '@/lib/dakiyx/format'
import { checkRateLimit } from '@/lib/dakiyx/rateLimit'

const attachmentSchema = z.object({
  filePath: z.string().min(3),
  fileName: z.string().min(1),
  mimeType: z.string().min(3),
  fileSize: z.number().int().positive(),
  attachmentKind: z.enum([
    'photo',
    'architectural_drawing',
    'structural_drawing',
    'boq',
    'pdf',
    'other',
  ]),
  visibility: z.enum(['public', 'private']),
})

const createProjectSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().min(20).max(5000),
  workRequired: z.string().trim().max(3000).optional().default(''),
  specifications: z.string().trim().max(3000).optional().default(''),
  materialsLaborNotes: z.string().trim().max(2000).optional().default(''),
  country: z.string().trim().length(2).toUpperCase(),
  stateProvince: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(120),
  locality: z.string().trim().max(150).optional().default(''),
  streetAddress: z.string().trim().max(250).optional().default(''),
  latitude: z.number().nullable().optional().default(null),
  longitude: z.number().nullable().optional().default(null),
  budgetType: z.enum(['range', 'fixed', 'negotiable', 'undetermined']),
  budgetCurrency: z.string().trim().length(3).toUpperCase().default('USD'),
  budgetMin: z.number().nonnegative().nullable().optional().default(null),
  budgetMax: z.number().nonnegative().nullable().optional().default(null),
  timeline: z.enum([
    'immediately',
    'within_two_weeks',
    'within_one_month',
    'within_three_months',
    'flexible',
    'specific_date',
  ]),
  commencementDate: z.string().optional().default(''),
  expectedDuration: z.string().trim().max(100).optional().default(''),
  attachments: z.array(attachmentSchema).max(10).optional().default([]),
  guestIdentityId: z.string().uuid().optional(),
  otpCode: z.string().trim().optional(),
})

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
    const rl = checkRateLimit({ key: `project-create:${ip}`, limit: 10, windowMs: 60 * 60 * 1000 })
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Try again in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const parsed = createProjectSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid project data' },
        { status: 400 }
      )
    }

    const input = parsed.data
    if (input.budgetType === 'range' && input.budgetMin != null && input.budgetMax != null && input.budgetMax < input.budgetMin) {
      return NextResponse.json(
        { error: 'Maximum budget cannot be lower than minimum budget.' },
        { status: 400 }
      )
    }

    const supabase = await createServerSupabase()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const adminSb = createServiceRoleSupabase()
    let clientUserId: string | null = user?.id || null
    let guestIdentityId: string | null = null
    let recipientEmail = user?.email || ''
    let rawManagementToken: string | null = null

    if (!clientUserId) {
      if (!input.guestIdentityId || !input.otpCode) {
        return NextResponse.json(
          { error: 'Please verify your email verification code before submitting.' },
          { status: 400 }
        )
      }

      const { data: guest, error: gErr } = await adminSb
        .from('marketplace_guest_identities')
        .select('*')
        .eq('id', input.guestIdentityId)
        .single()

      if (gErr || !guest) {
        return NextResponse.json({ error: 'Verification record not found.' }, { status: 400 })
      }

      if (guest.otp_attempts >= 5) {
        return NextResponse.json({ error: 'Too many invalid OTP attempts. Request a new code.' }, { status: 429 })
      }

      const salt = process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 16) || 'dakiyx-otp-salt'
      const candidateHash = crypto.createHash('sha256').update(`${salt}:${input.otpCode.trim()}`).digest('hex')

      if (!guest.otp_expires_at || new Date(guest.otp_expires_at).getTime() < Date.now()) {
        return NextResponse.json({ error: 'Verification code expired. Please request a fresh code.' }, { status: 400 })
      }

      if (candidateHash !== guest.otp_hash) {
        await adminSb
          .from('marketplace_guest_identities')
          .update({ otp_attempts: (guest.otp_attempts || 0) + 1 })
          .eq('id', guest.id)
        return NextResponse.json({ error: 'Incorrect verification code.' }, { status: 400 })
      }

      await adminSb
        .from('marketplace_guest_identities')
        .update({ verification_status: 'verified', otp_hash: null })
        .eq('id', guest.id)

      guestIdentityId = guest.id
      recipientEmail = guest.email

      // Generate cryptographically random 32-byte token (only SHA-256 hash stored!)
      rawManagementToken = crypto.randomBytes(32).toString('hex')
      const tokenHash = crypto.createHash('sha256').update(rawManagementToken).digest('hex')
      const tokenExpires = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()

      await adminSb.from('marketplace_guest_access_tokens').insert({
        guest_identity_id: guest.id,
        token_hash: tokenHash,
        expires_at: tokenExpires,
      })
    }

    // Check configurable moderation & expiry settings
    const { data: settingsRows } = await adminSb
      .from('marketplace_platform_settings')
      .select('setting_key, setting_value')
      .in('setting_key', ['project_expiry_days', 'moderation_policy'])

    const settingsMap = Object.fromEntries(
      (settingsRows || []).map((r) => [r.setting_key, r.setting_value])
    )
    const expiryDays = Number(settingsMap.project_expiry_days?.days || 45)
    const requireModeration = settingsMap.moderation_policy?.require_pre_publish_moderation !== false

    const referenceCode = `DKX-${new Date().getFullYear()}-${crypto.randomInt(100000, 999999)}`
    const slug = slugifyText(input.title)
    const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000).toISOString()

    const { data: createdProject, error: projErr } = await adminSb
      .from('marketplace_projects')
      .insert({
        reference_code: referenceCode,
        client_user_id: clientUserId,
        guest_identity_id: guestIdentityId,
        title: input.title,
        slug,
        description: input.description,
        work_required: input.workRequired || null,
        specifications: input.specifications || null,
        materials_labor_notes: input.materialsLaborNotes || null,
        category_id: input.categoryId,
        country: input.country,
        state_province: input.stateProvince,
        city: input.city,
        locality: input.locality || null,
        street_address: input.streetAddress || null,
        latitude: input.latitude,
        longitude: input.longitude,
        budget_min: input.budgetMin,
        budget_max: input.budgetMax,
        budget_currency: input.budgetCurrency,
        budget_type: input.budgetType,
        timeline: input.timeline,
        commencement_date: input.commencementDate || null,
        expected_duration: input.expectedDuration || null,
        project_status: requireModeration ? 'pending_moderation' : 'open_for_proposals',
        moderation_status: requireModeration ? 'pending' : 'approved',
        published_at: requireModeration ? null : new Date().toISOString(),
        expires_at: expiresAt,
      })
      .select('id, reference_code, slug, project_status, moderation_status')
      .single()

    if (projErr || !createdProject) {
      return NextResponse.json(
        { error: projErr?.message || 'Unable to save project listing' },
        { status: 500 }
      )
    }

    if (input.attachments.length > 0) {
      await adminSb.from('marketplace_project_attachments').insert(
        input.attachments.map((att) => ({
          project_id: createdProject.id,
          file_path: att.filePath,
          file_name: att.fileName,
          mime_type: att.mimeType,
          file_size: att.fileSize,
          attachment_kind: att.attachmentKind,
          visibility: att.visibility,
        }))
      )
    }

    await adminSb.from('marketplace_analytics_events').insert({
      event_type: 'project_submitted',
      entity_type: 'marketplace_projects',
      entity_id: createdProject.id,
      user_id: clientUserId,
      country: input.country,
      metadata: { budget_currency: input.budgetCurrency, is_guest: !clientUserId },
    })

    if (clientUserId) {
      await adminSb.from('marketplace_notifications').insert({
        user_id: clientUserId,
        notification_type: 'project_submitted',
        title: `Project Submitted: ${input.title}`,
        message: requireModeration
          ? `Reference ${referenceCode} is awaiting moderation review.`
          : `Reference ${referenceCode} is now live for proposals.`,
        link_url: `/client/projects/${createdProject.id}`,
      })
    }

    const origin = req.headers.get('origin') || 'https://dakiybuilds.online'
    const manageUrl = rawManagementToken
      ? `${origin}/client?token=${encodeURIComponent(rawManagementToken)}`
      : `${origin}/client/projects/${createdProject.id}`

    if (recipientEmail) {
      await dispatchMarketplaceEmail({
        to: recipientEmail,
        dedupeKey: `proj-submit:${createdProject.id}`,
        notificationType: 'project_submitted',
        subject: `Project Received [${referenceCode}]: ${input.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
            <h2 style="color: #0F172A;">Your project has been submitted on DakiyX</h2>
            <p><strong>Reference:</strong> ${referenceCode}</p>
            <p><strong>Project:</strong> ${input.title}</p>
            <p><strong>Status:</strong> ${createdProject.project_status.replace(/_/g, ' ')}</p>
            <p style="margin: 18px 0;">
              <a href="${manageUrl}" style="background: #C7510C; color: #fff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                Manage Project &amp; View Proposals
              </a>
            </p>
            <p style="font-size: 12px; color: #64748B;">Keep this management link private. It grants secure access to review proposals and award your project.</p>
          </div>
        `,
      })
    }

    const response = NextResponse.json(
      {
        ok: true,
        project: createdProject,
        manageUrl,
      },
      { status: 201 }
    )

    if (rawManagementToken) {
      response.cookies.set('dakiyx_guest_token', rawManagementToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 60,
      })
    }

    return response
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected server error' },
      { status: 500 }
    )
  }
}
