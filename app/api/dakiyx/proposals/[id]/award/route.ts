import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'node:crypto'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'

export async function POST(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const proposalId = context.params.id
    const body = await req.json().catch(() => ({}))

    // Separate confirmation step enforcement: must confirm contact release explicitly
    if (body.confirmContactRelease !== true) {
      return NextResponse.json(
        {
          error:
            'Explicit confirmation required: accepting an award will release contact details to both parties.',
        },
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

    if (!viewer.user && !guestIdentityId) {
      return NextResponse.json({ error: 'Client authorization required' }, { status: 401 })
    }

    const { data: proposal } = await adminSb
      .from('marketplace_proposals')
      .select('id, project_id')
      .eq('id', proposalId)
      .single()

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }

    // Call atomic transactional PostgreSQL RPC (`SELECT ... FOR UPDATE`)
    const { data: rpcResult, error: rpcErr } = await adminSb.rpc('award_mp_proposal', {
      p_project_id: proposal.project_id,
      p_proposal_id: proposal.id,
      p_actor_user_id: viewer.user?.id || null,
      p_actor_guest_identity_id: guestIdentityId,
    })

    if (rpcErr || !rpcResult?.ok) {
      return NextResponse.json(
        { error: rpcResult?.error || rpcErr?.message || 'Could not award proposal' },
        { status: 409 }
      )
    }

    const { data: release } = await adminSb
      .from('marketplace_contact_releases')
      .select('*, marketplace_projects(title, reference_code, country)')
      .eq('id', rpcResult.contact_release_id)
      .single()

    if (release) {
      await adminSb.from('marketplace_analytics_events').insert({
        event_type: 'contact_released',
        entity_type: 'marketplace_contact_releases',
        entity_id: release.id,
        user_id: viewer.user?.id || null,
        country: (release as any).marketplace_projects?.country || null,
        metadata: { project_id: proposal.project_id, proposal_id: proposal.id },
      })

      const clientEmail = (release.client_contact_snapshot as any)?.email
      const proEmail = (release.professional_contact_snapshot as any)?.email
      const projTitle = (release as any).marketplace_projects?.title || 'Project'

      if (proEmail) {
        await dispatchMarketplaceEmail({
          to: proEmail,
          dedupeKey: `award-pro:${release.id}`,
          notificationType: 'proposal_awarded',
          subject: `Congratulations! Project Awarded: ${projTitle}`,
          html: `<p>Your proposal for <strong>${projTitle}</strong> has been awarded! Client contact details are now unlocked in your Professional Portal.</p>`,
        })
      }

      if (clientEmail) {
        await dispatchMarketplaceEmail({
          to: clientEmail,
          dedupeKey: `award-client:${release.id}`,
          notificationType: 'project_awarded',
          subject: `Award Confirmed & Contact Released: ${projTitle}`,
          html: `<p>You confirmed the project award for <strong>${projTitle}</strong>. Selected professional contact information is now unlocked in your Client Dashboard.</p>`,
        })
      }
    }

    return NextResponse.json({
      ok: true,
      contactRelease: release,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
