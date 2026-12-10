import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'node:crypto'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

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
    const projectId = context.params.id
    const body = await req.json().catch(() => ({}))
    const viewer = await getMarketplaceViewer()
    const guestIdentityId = await getValidGuestIdentityId()
    const adminSb = createServiceRoleSupabase()

    const { data: project } = await adminSb
      .from('marketplace_projects')
      .select('*')
      .eq('id', projectId)
      .single()

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const isOwner =
      (viewer.user && project.client_user_id === viewer.user.id) ||
      (guestIdentityId && project.guest_identity_id === guestIdentityId)

    if (!isOwner) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const allowedClientTransitions = new Set([
      'open_for_proposals',
      'in_progress',
      'completed',
      'cancelled',
      'archived',
    ])

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (typeof body.title === 'string' && body.title.trim().length >= 5) {
      updates.title = body.title.trim()
    }
    if (typeof body.description === 'string' && body.description.trim().length >= 20) {
      updates.description = body.description.trim()
    }
    if (typeof body.projectStatus === 'string' && allowedClientTransitions.has(body.projectStatus)) {
      if (body.projectStatus === 'open_for_proposals' && project.moderation_status !== 'approved') {
        return NextResponse.json(
          { error: 'Project must pass moderation before opening for proposals.' },
          { status: 400 }
        )
      }
      updates.project_status = body.projectStatus
    }

    const { data: updated, error: updErr } = await adminSb
      .from('marketplace_projects')
      .update(updates)
      .eq('id', projectId)
      .select('*')
      .single()

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, project: updated })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Server error' },
      { status: 500 }
    )
  }
}
