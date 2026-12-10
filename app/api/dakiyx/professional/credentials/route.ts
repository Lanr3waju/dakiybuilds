import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

const credentialSchema = z.object({
  credentialType: z.enum([
    'degree',
    'diploma',
    'license',
    'registration_certificate',
    'trade_certification',
    'company_registration',
    'other',
  ]),
  title: z.string().trim().min(2).max(150),
  issuingBody: z.string().trim().min(2).max(150),
  country: z.string().trim().length(2).toUpperCase(),
  registrationNumber: z.string().trim().max(120).optional().default(''),
  issueDate: z.string().optional().default(''),
  expiryDate: z.string().optional().default(''),
  documentPath: z.string().min(5),
})

export async function POST(req: Request) {
  try {
    const viewer = await getMarketplaceViewer()
    if (!viewer.user || !viewer.professionalProfileId) {
      return NextResponse.json(
        { error: 'Create your professional profile before uploading credentials.' },
        { status: 403 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const parsed = credentialSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credential data' },
        { status: 400 }
      )
    }

    const adminSb = createServiceRoleSupabase()
    const input = parsed.data

    const { data: created, error: insertErr } = await adminSb
      .from('marketplace_professional_credentials')
      .insert({
        professional_id: viewer.professionalProfileId,
        credential_type: input.credentialType,
        title: input.title,
        issuing_body: input.issuingBody,
        country: input.country,
        registration_number: input.registrationNumber || null,
        issue_date: input.issueDate || null,
        expiry_date: input.expiryDate || null,
        document_path: input.documentPath,
        verification_status: 'under_review',
      })
      .select('*')
      .single()

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 })
    }

    // Move profile from unverified/rejected into under_review (never auto-verifies!)
    await adminSb
      .from('marketplace_professional_profiles')
      .update({ verification_status: 'under_review', updated_at: new Date().toISOString() })
      .eq('id', viewer.professionalProfileId)
      .in('verification_status', ['unverified', 'rejected'])

    await adminSb.from('marketplace_notifications').insert({
      user_id: viewer.user.id,
      notification_type: 'credential_submitted',
      title: `Credential Submitted: ${input.title}`,
      message: 'Your document has been queued for administrator verification review.',
      link_url: '/professional/credentials',
    })

    return NextResponse.json({ ok: true, credential: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
