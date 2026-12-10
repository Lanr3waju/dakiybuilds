import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole || !hasPermission(viewer, 'proposals.moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const proposalId = String(body.proposalId || '')
  const reason = String(body.reason || '').trim()

  if (!proposalId || !reason) {
    return NextResponse.json({ error: 'proposalId and removal reason are required' }, { status: 400 })
  }

  const adminSb = createServiceRoleSupabase()
  const { data: prop } = await adminSb
    .from('marketplace_proposals')
    .select('*, marketplace_professional_profiles(user_id)')
    .eq('id', proposalId)
    .single()

  if (!prop) return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })

  const history = Array.isArray(prop.status_history) ? prop.status_history : []
  const nowIso = new Date().toISOString()

  const { data: updated } = await adminSb
    .from('marketplace_proposals')
    .update({
      proposal_status: 'removed_by_admin',
      admin_removal_reason: reason,
      status_history: [...history, { status: 'removed_by_admin', at: nowIso, reason }],
      updated_at: nowIso,
    })
    .eq('id', proposalId)
    .select('*')
    .single()

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: 'proposal.removed_by_admin',
    entityType: 'marketplace_proposals',
    entityId: proposalId,
    previousState: { proposal_status: prop.proposal_status },
    newState: { proposal_status: 'removed_by_admin' },
    reason,
  })

  const proUserId = (prop as any).marketplace_professional_profiles?.user_id
  if (proUserId) {
    await adminSb.from('marketplace_notifications').insert({
      user_id: proUserId,
      notification_type: 'proposal_removed',
      title: 'Proposal Removed by Moderation',
      message: `Reason: ${reason}`,
      link_url: '/professional/proposals',
    })
  }

  return NextResponse.json({ ok: true, proposal: updated })
}
