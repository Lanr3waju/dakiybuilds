import { NextResponse } from 'next/server'
import { z } from 'zod'
import { cookies } from 'next/headers'
import crypto from 'node:crypto'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

const reviewSchema = z.object({
  contactReleaseId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  communicationRating: z.number().int().min(1).max(5).optional(),
  timelinessRating: z.number().int().min(1).max(5).optional(),
  qualityRating: z.number().int().min(1).max(5).optional(),
  title: z.string().trim().max(120).optional().default(''),
  comment: z.string().trim().min(10).max(2000),
})

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const parsed = reviewSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid review input' },
        { status: 400 }
      )
    }

    const viewer = await getMarketplaceViewer()
    const adminSb = createServiceRoleSupabase()

    let guestIdentityId: string | null = null
    const token = (await cookies()).get('dakiyx_guest_token')?.value
    if (token) {
      const hash = crypto.createHash('sha256').update(token).digest('hex')
      const { data: tok } = await adminSb
        .from('marketplace_guest_access_tokens')
        .select('guest_identity_id, expires_at, revoked_at')
        .eq('token_hash', hash)
        .is('revoked_at', null)
        .maybeSingle()
      if (tok && new Date(tok.expires_at).getTime() > Date.now()) {
        guestIdentityId = tok.guest_identity_id
      }
    }

    const { data: release } = await adminSb
      .from('marketplace_contact_releases')
      .select('*, marketplace_professional_profiles(id, user_id)')
      .eq('id', parsed.data.contactReleaseId)
      .single()

    if (!release) {
      return NextResponse.json({ error: 'Authorized project engagement not found' }, { status: 404 })
    }

    const proUserId = (release as any).marketplace_professional_profiles?.user_id
    const isClient =
      (viewer.user && release.client_user_id === viewer.user.id) ||
      (guestIdentityId && release.guest_identity_id === guestIdentityId)
    const isPro = Boolean(viewer.user && proUserId === viewer.user.id)

    if (!isClient && !isPro) {
      return NextResponse.json(
        { error: 'Only participants in an awarded project engagement can submit reviews.' },
        { status: 403 }
      )
    }

    const reviewerRole = isClient ? 'client' : 'professional'

    const { data: created, error: insertErr } = await adminSb
      .from('marketplace_reviews')
      .insert({
        project_id: release.project_id,
        contact_release_id: release.id,
        reviewer_user_id: viewer.user?.id || null,
        reviewer_guest_identity_id: isClient ? guestIdentityId : null,
        reviewer_role: reviewerRole,
        reviewee_user_id: isClient ? proUserId : release.client_user_id,
        reviewee_guest_identity_id: isClient ? null : release.guest_identity_id,
        reviewee_professional_id: isClient ? release.professional_id : null,
        rating: parsed.data.rating,
        communication_rating: parsed.data.communicationRating || null,
        timeliness_rating: parsed.data.timelinessRating || null,
        quality_rating: parsed.data.qualityRating || null,
        title: parsed.data.title || null,
        comment: parsed.data.comment,
      })
      .select('*')
      .single()

    if (insertErr) {
      if (insertErr.code === '23505') {
        return NextResponse.json(
          { error: 'You have already submitted a review for this project engagement.' },
          { status: 409 }
        )
      }
      return NextResponse.json({ error: insertErr.message }, { status: 500 })
    }

    await adminSb.from('marketplace_analytics_events').insert({
      event_type: 'review_submitted',
      entity_type: 'marketplace_reviews',
      entity_id: created.id,
      user_id: viewer.user?.id || null,
      metadata: { rating: parsed.data.rating, reviewer_role: reviewerRole },
    })

    return NextResponse.json({ ok: true, review: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
