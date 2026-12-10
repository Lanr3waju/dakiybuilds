import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'node:crypto'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'

async function getValidGuestIdentityId(): Promise<string | null> {
  const token = (await cookies()).get('dakiyx_guest_token')?.value
  if (!token) return null
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  const adminSb = createServiceRoleSupabase()
  const { data } = await adminSb
    .from('marketplace_guest_access_tokens')
    .select('guest_identity_id, expires_at, revoked_at')
    .eq('token_hash', hash)
    .is('revoked_at', null)
    .maybeSingle()
  if (data && new Date(data.expires_at).getTime() > Date.now()) {
    return data.guest_identity_id
  }
  return null
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const proposalId = context.params.id
    const body = await req.json().catch(() => ({}))
    const action = String(body.action || '')

    const viewer = await getMarketplaceViewer()
    const guestIdentityId = await getValidGuestIdentityId()
    const adminSb = createServiceRoleSupabase()

    const { data: proposal } = await adminSb
      .from('marketplace_proposals')
      .select('*, marketplace_projects(*), marketplace_professional_profiles(user_id, display_name, marketplace_accounts(email))')
      .eq('id', proposalId)
      .single()

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
    }

    const project = (proposal as any).marketplace_projects
    const pro = (proposal as any).marketplace_professional_profiles

    const isBidder = viewer.professionalProfileId && proposal.professional_id === viewer.professionalProfileId
    const isClientOwner =
      (viewer.user && project?.client_user_id === viewer.user.id) ||
      (guestIdentityId && project?.guest_identity_id === guestIdentityId)

    const history = Array.isArray(proposal.status_history) ? proposal.status_history : []
    const nowIso = new Date().toISOString()

    // Bidder actions: edit or withdraw before acceptance
    if (isBidder && (action === 'withdraw' || action === 'edit')) {
      if (['accepted', 'not_selected', 'rejected', 'withdrawn', 'expired', 'removed_by_admin'].includes(proposal.proposal_status)) {
        return NextResponse.json(
          { error: 'Proposal can no longer be modified in its current status.' },
          { status: 400 }
        )
      }

      if (action === 'withdraw') {
        const { data: updated } = await adminSb
          .from('marketplace_proposals')
          .update({
            proposal_status: 'withdrawn',
            status_history: [...history, { status: 'withdrawn', at: nowIso }],
            updated_at: nowIso,
          })
          .eq('id', proposalId)
          .select('*')
          .single()

        if (project?.client_user_id) {
          await adminSb.from('marketplace_notifications').insert({
            user_id: project.client_user_id,
            notification_type: 'proposal_withdrawn',
            title: `Proposal Withdrawn on ${project.title}`,
            message: `${pro?.display_name || 'A professional'} withdrew their proposal.`,
            link_url: `/client/projects/${project.id}`,
          })
        }
        return NextResponse.json({ ok: true, proposal: updated })
      }

      // Edit submitted/draft proposal
      const updateFields: Record<string, unknown> = { updated_at: nowIso }
      if (typeof body.proposedPrice === 'number' && body.proposedPrice >= 0) {
        updateFields.proposed_price = body.proposedPrice
      }
      if (typeof body.estimatedDuration === 'string' && body.estimatedDuration.trim()) {
        updateFields.estimated_duration = body.estimatedDuration.trim()
      }
      if (typeof body.methodology === 'string' && body.methodology.trim()) {
        updateFields.methodology = body.methodology.trim()
      }
      if (typeof body.scopeOfWork === 'string' && body.scopeOfWork.trim()) {
        updateFields.scope_of_work = body.scopeOfWork.trim()
      }
      if (typeof body.introMessage === 'string' && body.introMessage.trim()) {
        updateFields.intro_message = body.introMessage.trim()
      }
      if (proposal.proposal_status === 'draft' && body.submitNow === true) {
        updateFields.proposal_status = 'submitted'
        updateFields.submitted_at = nowIso
        updateFields.status_history = [...history, { status: 'submitted', at: nowIso }]
      }

      const { data: updated } = await adminSb
        .from('marketplace_proposals')
        .update(updateFields)
        .eq('id', proposalId)
        .select('*')
        .single()

      return NextResponse.json({ ok: true, proposal: updated })
    }

    // Client owner actions: viewed, shortlist, reject
    if (isClientOwner && ['viewed', 'shortlist', 'reject'].includes(action)) {
      if (proposal.proposal_status === 'accepted' || proposal.proposal_status === 'withdrawn') {
        return NextResponse.json({ error: 'Cannot change status of this proposal.' }, { status: 400 })
      }

      const nextStatus =
        action === 'shortlist' ? 'shortlisted' : action === 'reject' ? 'rejected' : 'viewed'

      const { data: updated } = await adminSb
        .from('marketplace_proposals')
        .update({
          proposal_status: nextStatus,
          status_history: [...history, { status: nextStatus, at: nowIso }],
          updated_at: nowIso,
        })
        .eq('id', proposalId)
        .select('*')
        .single()

      if (action === 'shortlist' || action === 'reject') {
        await adminSb.from('marketplace_notifications').insert({
          user_id: pro.user_id,
          notification_type: `proposal_${nextStatus}`,
          title: `Proposal ${nextStatus}: ${project.title}`,
          message:
            action === 'shortlist'
              ? 'Your proposal was shortlisted by the client.'
              : 'Your proposal was not moved forward for this project.',
          link_url: `/professional/proposals`,
        })

        const proEmail = pro?.marketplace_accounts?.email
        if (proEmail) {
          await dispatchMarketplaceEmail({
            to: proEmail,
            dedupeKey: `prop-${nextStatus}:${proposalId}`,
            notificationType: `proposal_${nextStatus}`,
            subject: `Proposal Update (${nextStatus}): ${project.title}`,
            html: `<p>Your proposal for <strong>${project.title}</strong> is now marked as <strong>${nextStatus}</strong>.</p>`,
          })
        }
      }

      return NextResponse.json({ ok: true, proposal: updated })
    }

    return NextResponse.json({ error: 'Unauthorized action' }, { status: 403 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
