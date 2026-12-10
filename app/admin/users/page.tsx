import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'
import { UserStatusControls } from '@/components/dakiyx/admin/AdminSubPanels'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'User Management | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams?: { q?: string; type?: string }
}) {
  const viewer = await requireAdminAccess('users.manage')
  const adminSb = createServiceRoleSupabase()
  const q = (searchParams?.q || '').trim()
  const type = searchParams?.type || ''

  let query = adminSb
    .from('marketplace_accounts')
    .select('*')
    .order('created_at', { ascending: false })

  if (type) query = query.eq('account_type', type)
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%`)

  const { data: users } = await query.limit(100)

  return (
    <AdminShell viewer={viewer} title="User Management">
      <div className="space-y-6">
        <form method="GET" className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by name or email..."
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
          />
          <select
            name="type"
            defaultValue={type}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
          >
            <option value="">All Roles</option>
            <option value="professional">Professionals</option>
            <option value="client">Clients</option>
            <option value="admin">Administrators</option>
          </select>
          <button type="submit" className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2 font-Roboto text-xs font-bold text-white">
            Filter
          </button>
        </form>

        <div className="space-y-4">
          {(users || []).map((u: any) => (
            <div key={u.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-Jakarta text-base font-bold text-slate-900">
                    {u.full_name} <span className="font-normal text-slate-500">({u.email})</span>
                  </h2>
                  <p className="font-Roboto text-xs text-slate-500">
                    Role: <strong className="uppercase">{u.account_type}</strong> · Country: {u.country} · Joined{' '}
                    {formatIntlDate(u.created_at)}
                  </p>
                  <div className="mt-1.5">
                    <RatingStars rating={u.rating_avg || 0} count={u.rating_count || 0} size={14} />
                  </div>
                </div>
                <StatusPill status={u.account_status} />
              </div>
              <UserStatusControls accountId={u.id} currentStatus={u.account_status} />
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  )
}
