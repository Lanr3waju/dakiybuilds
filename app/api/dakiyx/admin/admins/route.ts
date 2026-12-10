import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { getMarketplaceViewer, recordAuditLog } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { dispatchMarketplaceEmail } from '@/lib/dakiyx/email'
import { ALL_ADMIN_PERMISSIONS } from '@/lib/dakiyx/types'

const VALID_PERMS = new Set(ALL_ADMIN_PERMISSIONS.map((p) => p.key))

export async function POST(req: Request) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user || viewer.adminRole !== 'super_admin') {
    return NextResponse.json(
      { error: 'Super Administrator privileges required' },
      { status: 403 }
    )
  }

  const body = await req.json().catch(() => ({}))
  const action = String(body.action || '')
  const adminSb = createServiceRoleSupabase()

  if (action === 'invite_or_grant') {
    const email = String(body.email || '').trim().toLowerCase()
    const permissionKeys: string[] = Array.isArray(body.permissionKeys)
      ? body.permissionKeys.filter((k: string) => VALID_PERMS.has(k as any) && k !== 'admins.manage')
      : []

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    }

    // Check if auth user already exists
    const { data: usersList } = await adminSb.auth.admin.listUsers({ perPage: 200 })
    const existingAuth = (usersList?.users || []).find(
      (u) => (u.email || '').toLowerCase() === email
    )

    if (existingAuth) {
      await adminSb.from('marketplace_accounts').upsert(
        {
          auth_user_id: existingAuth.id,
          full_name: existingAuth.user_metadata?.full_name || email.split('@')[0],
          email,
          account_type: 'admin',
          account_status: 'active',
        },
        { onConflict: 'auth_user_id' }
      )

      const { data: roleRow } = await adminSb
        .from('marketplace_admin_roles')
        .upsert(
          {
            user_id: existingAuth.id,
            role_name: 'admin',
            is_active: true,
            assigned_by: viewer.user.id,
          },
          { onConflict: 'user_id' }
        )
        .select('id')
        .single()

      if (roleRow) {
        await adminSb
          .from('marketplace_admin_permissions')
          .delete()
          .eq('role_id', roleRow.id)
        if (permissionKeys.length > 0) {
          await adminSb.from('marketplace_admin_permissions').insert(
            permissionKeys.map((permission_key) => ({
              role_id: roleRow.id,
              permission_key,
            }))
          )
        }
      }

      await recordAuditLog({
        actorId: viewer.user.id,
        actorRole: 'super_admin',
        action: 'admin.assigned',
        entityType: 'marketplace_admin_roles',
        entityId: roleRow?.id || null,
        newState: { email, permissions: permissionKeys },
      })

      return NextResponse.json({ ok: true, assignedDirectly: true })
    }

    // Create administrator invitation record
    const rawToken = crypto.randomBytes(24).toString('hex')
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    const { data: inv, error: invErr } = await adminSb
      .from('marketplace_admin_invitations')
      .insert({
        email,
        role_name: 'admin',
        permission_keys: permissionKeys,
        invited_by: viewer.user.id,
        invitation_token_hash: tokenHash,
        expires_at: expiresAt,
      })
      .select('id')
      .single()

    if (invErr) return NextResponse.json({ error: invErr.message }, { status: 500 })

    await dispatchMarketplaceEmail({
      to: email,
      dedupeKey: `admin-inv:${inv.id}`,
      notificationType: 'admin_invitation',
      subject: 'You have been invited as a DakiyX Administrator',
      html: `<p>You have been invited to administer DakiyX with permissions: ${permissionKeys.join(', ') || 'Read access'}.</p>`,
    })

    await recordAuditLog({
      actorId: viewer.user.id,
      actorRole: 'super_admin',
      action: 'admin.invited',
      entityType: 'marketplace_admin_invitations',
      entityId: inv.id,
      newState: { email, permissions: permissionKeys },
    })

    return NextResponse.json({ ok: true, invited: true })
  }

  if (action === 'update_permissions') {
    const roleId = String(body.roleId || '')
    const permissionKeys: string[] = Array.isArray(body.permissionKeys)
      ? body.permissionKeys.filter((k: string) => VALID_PERMS.has(k as any) && k !== 'admins.manage')
      : []

    const { data: role } = await adminSb
      .from('marketplace_admin_roles')
      .select('*')
      .eq('id', roleId)
      .single()
    if (!role || role.role_name === 'super_admin') {
      return NextResponse.json({ error: 'Cannot alter Super Admin role via this control' }, { status: 400 })
    }

    await adminSb.from('marketplace_admin_permissions').delete().eq('role_id', roleId)
    if (permissionKeys.length > 0) {
      await adminSb.from('marketplace_admin_permissions').insert(
        permissionKeys.map((permission_key) => ({ role_id: roleId, permission_key }))
      )
    }

    await recordAuditLog({
      actorId: viewer.user.id,
      actorRole: 'super_admin',
      action: 'admin.permissions_updated',
      entityType: 'marketplace_admin_roles',
      entityId: roleId,
      newState: { permissions: permissionKeys },
    })

    return NextResponse.json({ ok: true })
  }

  if (action === 'toggle_active') {
    const roleId = String(body.roleId || '')
    const isActive = Boolean(body.isActive)
    const { data: role } = await adminSb
      .from('marketplace_admin_roles')
      .select('*')
      .eq('id', roleId)
      .single()
    if (!role || role.user_id === viewer.user.id) {
      return NextResponse.json({ error: 'Cannot deactivate current Super Admin' }, { status: 400 })
    }

    await adminSb
      .from('marketplace_admin_roles')
      .update({ is_active: isActive })
      .eq('id', roleId)

    await recordAuditLog({
      actorId: viewer.user.id,
      actorRole: 'super_admin',
      action: isActive ? 'admin.reactivated' : 'admin.suspended',
      entityType: 'marketplace_admin_roles',
      entityId: roleId,
      newState: { is_active: isActive },
    })

    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Invalid Super Admin action' }, { status: 400 })
}
