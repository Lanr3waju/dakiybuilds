import { NextResponse } from 'next/server'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { cookies } from 'next/headers'
import crypto from 'node:crypto'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const filePath = url.searchParams.get('path') || ''
  const kind = url.searchParams.get('kind') || 'credential'

  if (!filePath || filePath.includes('..')) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
  }

  const viewer = await getMarketplaceViewer()
  const adminSb = createServiceRoleSupabase()

  // Guest token check for client-owned private project files
  let guestIdentityId: string | null = null
  const guestToken = (await cookies()).get('dakiyx_guest_token')?.value
  if (guestToken) {
    const hash = crypto.createHash('sha256').update(guestToken).digest('hex')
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

  let authorized = false

  if (kind === 'credential') {
    const isAdminReviewer = hasPermission(viewer, 'verification.review')
    if (isAdminReviewer) {
      authorized = true
      await recordAuditLog({
        actorId: viewer.user?.id || null,
        actorRole: viewer.adminRole || 'admin',
        action: 'credential.document_accessed',
        entityType: 'marketplace_professional_credentials',
        metadata: { filePath },
      })
    } else if (viewer.professionalProfileId) {
      const { data: ownCred } = await adminSb
        .from('marketplace_professional_credentials')
        .select('id')
        .eq('professional_id', viewer.professionalProfileId)
        .eq('document_path', filePath)
        .maybeSingle()
      authorized = Boolean(ownCred)
    }
  } else if (kind === 'project_private') {
    const { data: att } = await adminSb
      .from('marketplace_project_attachments')
      .select('project_id, marketplace_projects(client_user_id, guest_identity_id)')
      .eq('file_path', filePath)
      .maybeSingle()

    const proj = (att as any)?.marketplace_projects
    if (
      hasPermission(viewer, 'projects.moderate') ||
      (viewer.user && proj?.client_user_id === viewer.user.id) ||
      (guestIdentityId && proj?.guest_identity_id === guestIdentityId)
    ) {
      authorized = true
    } else if (viewer.professionalProfileId && att?.project_id) {
      // Awarded professional can download project drawings
      const { data: cr } = await adminSb
        .from('marketplace_contact_releases')
        .select('id')
        .eq('project_id', att.project_id)
        .eq('professional_id', viewer.professionalProfileId)
        .eq('award_status', 'active')
        .maybeSingle()
      authorized = Boolean(cr)
    }
  } else if (kind === 'proposal_attachment') {
    const { data: att } = await adminSb
      .from('marketplace_proposal_attachments')
      .select('proposal_id, marketplace_proposals(professional_id, project_id, marketplace_projects(client_user_id, guest_identity_id))')
      .eq('file_path', filePath)
      .maybeSingle()

    const prop = (att as any)?.marketplace_proposals
    const proj = prop?.marketplace_projects
    if (
      hasPermission(viewer, 'proposals.moderate') ||
      (viewer.professionalProfileId && prop?.professional_id === viewer.professionalProfileId) ||
      (viewer.user && proj?.client_user_id === viewer.user.id) ||
      (guestIdentityId && proj?.guest_identity_id === guestIdentityId)
    ) {
      authorized = true
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data: signed, error: signErr } = await adminSb.storage
    .from('marketplace-private-docs')
    .createSignedUrl(filePath, 60)

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json({ error: signErr?.message || 'Unable to generate signed URL' }, { status: 500 })
  }

  return NextResponse.json({ signedUrl: signed.signedUrl, expiresIn: 60 })
}
