import { redirect } from 'next/navigation'
import { createServerSupabase, createServiceRoleSupabase } from './supabaseServer'
import {
  ALL_ADMIN_PERMISSIONS,
  type AdminPermissionKey,
  type MarketplaceAccount,
  type ViewerSession,
} from './types'

export async function getMarketplaceViewer(): Promise<ViewerSession> {
  const empty: ViewerSession = {
    user: null,
    account: null,
    professionalProfileId: null,
    professionalComplete: false,
    adminRole: null,
    adminPermissions: [],
  }

  try {
    const supabase = await createServerSupabase()
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser()

    if (authErr || !user) return empty

    const adminSb = createServiceRoleSupabase()
    const [accountRes, proRes, roleRes] = await Promise.all([
      adminSb
        .from('marketplace_accounts')
        .select('*')
        .eq('auth_user_id', user.id)
        .maybeSingle(),
      adminSb
        .from('marketplace_professional_profiles')
        .select('id, is_profile_complete')
        .eq('user_id', user.id)
        .maybeSingle(),
      adminSb
        .from('marketplace_admin_roles')
        .select('id, role_name, is_active')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle(),
    ])

    let adminPermissions: AdminPermissionKey[] = []
    let adminRole: 'super_admin' | 'admin' | null = null

    if (roleRes.data?.is_active) {
      adminRole = roleRes.data.role_name
      if (adminRole === 'super_admin') {
        adminPermissions = ALL_ADMIN_PERMISSIONS.map((p) => p.key)
      } else {
        const { data: perms } = await adminSb
          .from('marketplace_admin_permissions')
          .select('permission_key')
          .eq('role_id', roleRes.data.id)
        adminPermissions = (perms || []).map((p) => p.permission_key as AdminPermissionKey)
      }
    }

    return {
      user: { id: user.id, email: user.email || '' },
      account: (accountRes.data as MarketplaceAccount | null) || null,
      professionalProfileId: proRes.data?.id || null,
      professionalComplete: Boolean(proRes.data?.is_profile_complete),
      adminRole,
      adminPermissions,
    }
  } catch {
    return empty
  }
}

export async function requireMarketplaceUser(options?: {
  nextPath?: string
  requireActive?: boolean
}) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user) {
    const next = options?.nextPath ? `?next=${encodeURIComponent(options.nextPath)}` : ''
    redirect(`/login${next}`)
  }

  if (options?.requireActive !== false && viewer.account && viewer.account.account_status !== 'active') {
    redirect('/login?error=account_restricted')
  }

  return viewer
}

export async function requireAdminAccess(requiredPermission?: AdminPermissionKey) {
  const viewer = await getMarketplaceViewer()
  if (!viewer.user) {
    redirect('/login?next=/admin')
  }
  if (!viewer.adminRole) {
    redirect('/?error=unauthorized_admin')
  }
  if (viewer.account && viewer.account.account_status !== 'active') {
    redirect('/login?error=account_restricted')
  }
  if (
    requiredPermission &&
    viewer.adminRole !== 'super_admin' &&
    !viewer.adminPermissions.includes(requiredPermission)
  ) {
    redirect('/admin?error=missing_permission')
  }
  return viewer
}

export function hasPermission(viewer: ViewerSession, perm: AdminPermissionKey): boolean {
  return viewer.adminRole === 'super_admin' || viewer.adminPermissions.includes(perm)
}

export async function recordAuditLog(params: {
  actorId: string | null
  actorRole: string
  action: string
  entityType: string
  entityId?: string | null
  previousState?: unknown
  newState?: unknown
  reason?: string | null
  metadata?: Record<string, unknown>
}) {
  const adminSb = createServiceRoleSupabase()
  const { error } = await adminSb.from('marketplace_audit_logs').insert({
    actor_id: params.actorId,
    actor_role: params.actorRole,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId || null,
    previous_state: params.previousState ?? null,
    new_state: params.newState ?? null,
    reason: params.reason ?? null,
    metadata: params.metadata || {},
  })
  if (error) {
    console.error('[audit_log] failed to write audit record:', error.message)
  }
}
