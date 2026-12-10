import { NextResponse } from 'next/server'
import { getMarketplaceViewer, hasPermission, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || !viewer.adminRole || !hasPermission(viewer, 'verification.review')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const credentialId = String(body.credentialId || '')
  const action = String(body.action || '') // approve | reject | info_requested | revoke_profile
  const reason = String(body.reason || '').trim()
  const notes = String(body.notes || '').trim()
  const evidenceChecked = String(body.evidenceChecked || '').trim()

  const adminSb = createServiceRoleSupabase()
  const nowIso = new Date().toISOString()

  if (action === 'revoke_profile') {
    const professionalId = String(body.professionalId || '')
    if (!professionalId || !reason) {
      return NextResponse.json({ error: 'professionalId and revocation reason are required' }, { status: 400 })
    }

    const { data: pro } = await adminSb
      .from('marketplace_professional_profiles')
      .select('id, user_id, verification_status, marketplace_accounts(email)')
      .eq('id', professionalId)
      .single()

    if (!pro) return NextResponse.json({ error: 'Professional not found' }, { status: 404 })

    await adminSb
      .from('marketplace_professional_profiles')
      .update({
        verification_status: 'revoked',
        verification_notes: notes || reason,
        updated_at: nowIso,
      })
      .eq('id', professionalId)

    await recordAuditLog({
      actorId: viewer.user.id,
      actorRole: viewer.adminRole,
      action: 'verification.revoked',
      entityType: 'marketplace_professional_profiles',
      entityId: professionalId,
      previousState: { verification_status: pro.verification_status },
      newState: { verification_status: 'revoked' },
      reason,
    })

    await adminSb.from('marketplace_notifications').insert({
      user_id: pro.user_id,
      notification_type: 'verification_revoked',
      title: 'Verification Revoked',
      message: `Your verification status was revoked: ${reason}`,
      link_url: '/professional/credentials',
    })

    return NextResponse.json({ ok: true, profileStatus: 'revoked' })
  }

  if (!credentialId || !['approve', 'reject', 'info_requested'].includes(action)) {
    return NextResponse.json({ error: 'Invalid verification action' }, { status: 400 })
  }
  if ((action === 'reject' || action === 'info_requested') && !reason) {
    return NextResponse.json({ error: 'A clear reason/explanation is required.' }, { status: 400 })
  }

  const { data: cred } = await adminSb
    .from('marketplace_professional_credentials')
    .select('*, marketplace_professional_profiles(id, user_id, display_name, verification_status, marketplace_accounts(email))')
    .eq('id', credentialId)
    .single()

  if (!cred) return NextResponse.json({ error: 'Credential submission not found' }, { status: 404 })

  const nextCredStatus =
    action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'info_requested'

  await adminSb
    .from('marketplace_professional_credentials')
    .update({
      verification_status: nextCredStatus,
      reviewed_by: viewer.user.id,
      reviewed_at: nowIso,
      rejection_reason: action === 'approve' ? null : reason,
      verification_notes: notes || null,
      evidence_checked: evidenceChecked || null,
    })
    .eq('id', credentialId)

  const pro = (cred as any).marketplace_professional_profiles
  let newProfileStatus = pro?.verification_status

  if (action === 'approve') {
    const { data: evalRes } = await adminSb.rpc('evaluate_mp_professional_verification', {
      p_professional_id: cred.professional_id,
    })
    newProfileStatus = evalRes || pro?.verification_status
  } else if (action === 'reject') {
    await adminSb
      .from('marketplace_professional_profiles')
      .update({ verification_status: 'rejected', verification_notes: reason, updated_at: nowIso })
      .eq('id', cred.professional_id)
      .neq('verification_status', 'verified')
  }

  await recordAuditLog({
    actorId: viewer.user.id,
    actorRole: viewer.adminRole,
    action: `credential.${nextCredStatus}`,
    entityType: 'marketplace_professional_credentials',
    entityId: credentialId,
    previousState: { verification_status: cred.verification_status },
    newState: { verification_status: nextCredStatus, profile_status: newProfileStatus },
    reason: reason || notes || 'Approved credential check',
  })

  if (pro?.user_id) {
    await adminSb.from('marketplace_notifications').insert({
      user_id: pro.user_id,
      notification_type: `credential_${nextCredStatus}`,
      title: `Credential ${nextCredStatus.replace(/_/g, ' ')}: ${cred.title}`,
      message: action === 'approve'
        ? `Your credential passed verification review. Profile status: ${newProfileStatus}.`
        : `Review update: ${reason}`,
      link_url: '/professional/credentials',
    })

    const proEmail = pro.marketplace_accounts?.email
    if (proEmail) {
      await dispatchMarketplaceEmail({
        to: proEmail,
        dedupeKey: `cred:${credentialId}:${nextCredStatus}`,
        notificationType: `credential_${nextCredStatus}`,
        subject: `DakiyX Credential Update: ${cred.title}`,
        html: `<p>Your credential submission <strong>${cred.title}</strong> is now marked <strong>${nextCredStatus.replace(/_/g, ' ')}</strong>.${reason ? ` Notes: ${reason}` : ''}</p>`,
      })
    }
  }

  return NextResponse.json({ ok: true, credentialStatus: nextCredStatus, profileStatus: newProfileStatus })
}
