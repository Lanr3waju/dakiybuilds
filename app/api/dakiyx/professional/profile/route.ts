import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { slugifyText } from '@/lib/dakiyx/format'

const profileSchema = z.object({
  profileEntityType: z.enum(['individual', 'company']),
  displayName: z.string().trim().min(2).max(120),
  businessName: z.string().trim().max(150).optional().default(''),
  representativeName: z.string().trim().max(120).optional().default(''),
  categoryId: z.string().uuid(),
  specialisations: z.array(z.string().trim().min(1)).max(15).default([]),
  skills: z.array(z.string().trim().min(1)).max(25).default([]),
  languages: z.array(z.string().trim().min(1)).max(15).default([]),
  education: z.string().trim().max(1000).optional().default(''),
  qualifications: z.string().trim().max(1000).optional().default(''),
  regulatoryBody: z.string().trim().max(150).optional().default(''),
  registrationNumber: z.string().trim().max(120).optional().default(''),
  experienceYears: z.number().int().min(0).max(80),
  biography: z.string().trim().min(20).max(3000),
  country: z.string().trim().length(2).toUpperCase(),
  stateProvince: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(120),
  serviceAreas: z.array(z.string().trim().min(1)).max(20).default([]),
  profileVisibility: z.enum(['public', 'hidden']).default('public'),
  avatarPath: z.string().optional().nullable().default(null),
})

export async function POST(req: Request) {
  try {
    const viewer = await getMarketplaceViewer()
    if (!viewer.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const parsed = profileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile data' },
        { status: 400 }
      )
    }

    const input = parsed.data
    const adminSb = createServiceRoleSupabase()

    // Ensure marketplace_accounts row exists
    let accountId = viewer.account?.id
    if (!accountId) {
      const { data: createdAcc, error: accErr } = await adminSb
        .from('marketplace_accounts')
        .insert({
          auth_user_id: viewer.user.id,
          full_name: input.displayName,
          email: viewer.user.email,
          account_type: 'professional',
          account_status: 'active',
          country: input.country,
          state_province: input.stateProvince,
          city: input.city,
        })
        .select('id')
        .single()
      if (accErr || !createdAcc) {
        return NextResponse.json({ error: accErr?.message || 'Unable to create account' }, { status: 500 })
      }
      accountId = createdAcc.id
    }

    const isComplete = Boolean(
      input.displayName.length >= 2 &&
        input.categoryId &&
        input.biography.length >= 20 &&
        input.country &&
        input.city &&
        (input.profileEntityType === 'individual' || input.businessName.length >= 2)
    )

    const { data: existing } = await adminSb
      .from('marketplace_professional_profiles')
      .select('id, slug')
      .eq('user_id', viewer.user.id)
      .maybeSingle()

    const payload = {
      account_id: accountId,
      user_id: viewer.user.id,
      slug: existing?.slug || slugifyText(input.businessName || input.displayName),
      profile_entity_type: input.profileEntityType,
      display_name: input.displayName,
      business_name: input.businessName || null,
      representative_name: input.representativeName || null,
      avatar_path: input.avatarPath || null,
      category_id: input.categoryId,
      specialisations: input.specialisations,
      skills: input.skills,
      languages: input.languages,
      education: input.education || null,
      qualifications: input.qualifications || null,
      regulatory_body: input.regulatoryBody || null,
      registration_number: input.registrationNumber || null,
      experience_years: input.experienceYears,
      biography: input.biography,
      country: input.country,
      state_province: input.stateProvince,
      city: input.city,
      service_areas: input.serviceAreas,
      profile_visibility: input.profileVisibility,
      is_profile_complete: isComplete,
      updated_at: new Date().toISOString(),
    }

    const { data: saved, error: saveErr } = existing
      ? await adminSb
          .from('marketplace_professional_profiles')
          .update(payload)
          .eq('id', existing.id)
          .select('*')
          .single()
      : await adminSb
          .from('marketplace_professional_profiles')
          .insert(payload)
          .select('*')
          .single()

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, profile: saved })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
