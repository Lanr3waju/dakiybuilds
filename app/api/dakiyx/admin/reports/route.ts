import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const kind = String(body.kind || 'report') // report | remove_review
  const adminSb = createServiceRoleSupabase()

  if (kind === 'remove_review') {
    if (!hasPermission(viewer, 'reviews.moderate')) {
      return NextResponse.json({ error: 'Missing reviews.moderate permission' }, { status: 403 })
    }
    const reviewId = String(body.reviewId || '')
    const reason = String(body.reason || '').trim()
    if (!reviewId || !reason) {
      return NextResponse.json({ error: 'reviewId and removal reason are required' }, { status: 400 })
    }

    const { data: rev } = await adminSb
      .from('marketplace_reviews')
      .select('*')
      .eq('id', reviewId)
      .single()

    if (!rev) return NextResponse.json({ error: 'Review not found' }, { status: 404 })

    const { data: updated } = await adminSb
      .from('marketplace_reviews')
      .update({
        moderation_status: 'removed_by_admin',
        removed_by: viewer.user.id,
        removal_reason: reason,
        removed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', reviewId)
      .select('*')
      .single()

    await recordAuditLog({
      actorId: viewer.user.id,
      actorRole: viewer.adminRole,
      action: 'review.removed',
      entityType: 'marketplace_reviews',
      entityId: reviewId,
      previousState: { moderation_status: rev.moderation_status, rating: rev.rating },
      newState: { moderation_status: 'removed_by_admin' },
      reason,
    })

    return NextResponse.json({ ok: true, review: updated })
  }

  if (!hasPermission(viewer, 'reports.manage')) {
    return NextResponse.json({ error: 'Missing reports.manage permission' }, { status: 403 })
  }

  const reportId = String(body.reportId || '')
  const status = String(body.status || '')
  const resolutionNotes = String(body.resolutionNotes || '').trim()

  if (!reportId || !['open', 'under_investigation', 'action_required', 'resolved', 'dismissed'].includes(status)) {
    return NextResponse.json({ error: 'Invalid report update' }, { status: 400 })
  }

  const { data: existing } = await adminSb
    .from('marketplace_reports')
    .select('*')
    .eq('id', reportId)
    .single()

  if (!existing) return NextResponse.json({ error: 'Report not found' }, { status: 404 })

  const { data: updated } = await adminSb
    .from('marketplace_reports')
    .update({
      report_status: status,
      assigned_admin_id: viewer.user.id,
      resolution_notes: resolutionNotes || existing.resolution_notes,
      resolved_at: ['resolved', 'dismissed'].includes(status) ? new Date().toISOString() : null,
    })
    .eq('id', reportId)
    .select('*')
    .single()

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: `report.${status}`,
    entityType: 'marketplace_reports',
    entityId: reportId,
    previousState: { report_status: existing.report_status },
    newState: { report_status: status },
    reason: resolutionNotes || status,
  })

  return NextResponse.json({ ok: true, report: updated })
}
