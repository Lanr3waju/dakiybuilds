import { redirect } from 'next/navigation'
import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { SuperAdminManagerControls } from '@/components/dakiyx/admin/AdminSubPanels'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Administrator Management | DakiyX Super Admin',
  robots: { index: false, follow: false },
}

export default async function SuperAdminAdminsPage() {
  const viewer = await requireAdminAccess('admins.manage')
  if (viewer.adminRole !== 'super_admin') {
    redirect('/admin?error=super_admin_only')
  }

  const adminSb = createServiceRoleSupabase()
  const [{ data: roles }, { data: invites }] = await Promise.all([
    adminSb
      .from('marketplace_admin_roles')
      .select('*, marketplace_admin_permissions(permission_key), marketplace_accounts!inner(email, full_name)')
      .order('assigned_at', { ascending: false }),
    adminSb
      .from('marketplace_admin_invitations')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  return (
    <AdminShell viewer={viewer} title="Administrator & Permission Control (Super Admin)">
      <div className="space-y-8">
        <SuperAdminManagerControls />

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-Jakarta text-base font-bold text-slate-900">Active &amp; Assigned Administrators</h2>
          <div className="mt-4 divide-y divide-slate-200">
            {(roles || []).map((r: any) => (
              <div key={r.id} className="py-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-Jakarta text-sm font-bold text-slate-900">
                      {r.marketplace_accounts?.full_name || 'Administrator'} ({r.marketplace_accounts?.email})
                    </p>
                    <p className="text-slate-500">
                      Role: <strong className="uppercase text-[#0E5A87]">{r.role_name}</strong> · Active:{' '}
                      {String(r.is_active)} · Assigned {formatIntlDate(r.assigned_at)}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {r.role_name === 'super_admin' ? (
                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                      Unrestricted Super Admin
                    </span>
                  ) : (
                    (r.marketplace_admin_permissions || []).map((p: any) => (
                      <span key={p.permission_key} className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                        {p.permission_key}
                      </span>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {invites && invites.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-Jakarta text-base font-bold text-slate-900">Pending Admin Invitations</h2>
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {invites.map((inv: any) => (
                <div key={inv.id} className="flex items-center justify-between py-2.5">
                  <span className="font-semibold text-slate-800">{inv.email}</span>
                  <span className="text-slate-500">Expires {formatIntlDate(inv.expires_at)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  )
}
