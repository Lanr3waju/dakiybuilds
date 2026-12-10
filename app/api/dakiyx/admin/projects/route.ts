import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole || !hasPermission(viewer, 'projects.moderate')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const projectId = String(body.projectId || '')
  const action = String(body.action || '') // approve_publish | reject | remove | flag_suspicious | archive | restore
  const reason = String(body.reason || '').trim()

  const adminSb = createServiceRoleSupabase()
  const { data: proj } = await adminSb
    .from('marketplace_projects')
    .select('*')
    .eq('id', projectId)
    .single()

  if (!proj) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

  if (['reject', 'remove', 'flag_suspicious'].includes(action) && !reason) {
    return NextResponse.json({ error: 'Moderation reason is required' }, { status: 400 })
  }

  const nowIso = new Date().toISOString()
  let updates: Record<string, unknown> = {
    moderated_by: viewer.user.id,
    moderated_at: nowIso,
    moderation_reason: reason || null,
    updated_at: nowIso,
  }

  if (action === 'approve_publish') {
    updates = {
      ...updates,
      moderation_status: 'approved',
      project_status: 'open_for_proposals',
      published_at: proj.published_at || nowIso,
    }
  } else if (action === 'reject') {
    updates = { ...updates, moderation_status: 'rejected', project_status: 'rejected' }
  } else if (action === 'remove') {
    updates = { ...updates, moderation_status: 'removed', project_status: 'archived' }
  } else if (action === 'flag_suspicious') {
    updates = { ...updates, moderation_status: 'flagged_suspicious', project_status: 'pending_moderation' }
  } else if (action === 'archive') {
    updates = { ...updates, project_status: 'archived' }
  } else if (action === 'restore') {
    updates = { ...updates, moderation_status: 'approved', project_status: 'open_for_proposals' }
  } else {
    return NextResponse.json({ error: 'Unsupported moderation action' }, { status: 400 })
  }

  const { data: updated, error: updErr } = await adminSb
    .from('marketplace_projects')
    .update(updates)
    .eq('id', projectId)
    .select('*')
    .single()

  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 })

  if (action === 'approve_publish') {
    await adminSb.from('marketplace_analytics_events').insert({
      event_type: 'project_published',
      entity_type: 'marketplace_projects',
      entity_id: projectId,
      country: proj.country,
    })
  }

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: `project.${action}`,
    entityType: 'marketplace_projects',
    entityId: projectId,
    previousState: { project_status: proj.project_status, moderation_status: proj.moderation_status },
    newState: { project_status: updated.project_status, moderation_status: updated.moderation_status },
    reason: reason || action,
  })

  if (proj.client_user_id) {
    await adminSb.from('marketplace_notifications').insert({
      user_id: proj.client_user_id,
      notification_type: `project_${action}`,
      title: `Project Update: ${proj.title}`,
      message:
        action === 'approve_publish'
          ? 'Your project passed moderation and is now open for proposals.'
          : `Moderation update (${action.replace(/_/g, ' ')}): ${reason}`,
      link_url: `/client/projects/${proj.id}`,
    })
  }

  return NextResponse.json({ ok: true, project: updated })
}
