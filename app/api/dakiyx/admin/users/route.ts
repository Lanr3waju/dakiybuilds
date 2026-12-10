import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole || !hasPermission(viewer, 'users.manage')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const accountId = String(body.accountId || '')
  const action = String(body.action || '') // suspend | reactivate | deactivate
  const reason = String(body.reason || '').trim()

  if (!accountId || !['suspend', 'reactivate', 'deactivate'].includes(action)) {
    return NextResponse.json({ error: 'Invalid user action' }, { status: 400 })
  }
  if (action !== 'reactivate' && !reason) {
    return NextResponse.json({ error: 'Reason is required when restricting an account' }, { status: 400 })
  }

  const adminSb = createServiceRoleSupabase()
  const { data: acc } = await adminSb
    .from('marketplace_accounts')
    .select('*')
    .eq('id', accountId)
    .single()

  if (!acc) return NextResponse.json({ error: 'Account not found' }, { status: 404 })
  if (acc.auth_user_id === viewer.user.id) {
    return NextResponse.json({ error: 'Cannot restrict your own administrator account' }, { status: 400 })
  }

  const nextStatus =
    action === 'reactivate' ? 'active' : action === 'suspend' ? 'suspended' : 'deactivated'

  const { data: updated } = await adminSb
    .from('marketplace_accounts')
    .update({
      account_status: nextStatus,
      status_reason: action === 'reactivate' ? null : reason,
      updated_at: new Date().toISOString(),
    })
    .eq('id', accountId)
    .select('*')
    .single()

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: `user.${action}`,
    entityType: 'marketplace_accounts',
    entityId: accountId,
    previousState: { account_status: acc.account_status },
    newState: { account_status: nextStatus },
    reason: reason || 'Account reactivated',
  })

  return NextResponse.json({ ok: true, account: updated })
}
