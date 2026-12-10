import Link from 'next/link'
import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin Overview | DakiyX',
  robots: { index: false, follow: false },
}

export default async function AdminDashboardOverviewPage() {
  const viewer = await requireAdminAccess()
  const adminSb = createServiceRoleSupabase()

  const [
    usersRes,
    clientsRes,
    prosRes,
    verifiedProsRes,
    pendingCredsRes,
    totalProjRes,
    publishedProjRes,
    pendingProjRes,
    awardedProjRes,
    proposalsRes,
    openReportsRes,
  ] = await Promise.all([
    adminSb.from('marketplace_accounts').select('id', { count: 'exact', head: true }),
    adminSb.from('marketplace_accounts').select('id', { count: 'exact', head: true }).eq('account_type', 'client'),
    adminSb.from('marketplace_professional_profiles').select('id', { count: 'exact', head: true }),
    adminSb.from('marketplace_professional_profiles').select('id', { count: 'exact', head: true }).eq('verification_status', 'verified'),
    adminSb.from('marketplace_professional_credentials').select('id', { count: 'exact', head: true }).eq('verification_status', 'under_review'),
    adminSb.from('marketplace_projects').select('id', { count: 'exact', head: true }),
    adminSb.from('marketplace_projects').select('id', { count: 'exact', head: true }).eq('moderation_status', 'approved'),
    adminSb.from('marketplace_projects').select('id', { count: 'exact', head: true }).eq('moderation_status', 'pending'),
    adminSb.from('marketplace_projects').select('id', { count: 'exact', head: true }).eq('project_status', 'awarded'),
    adminSb.from('marketplace_proposals').select('id', { count: 'exact', head: true }),
    adminSb.from('marketplace_reports').select('id', { count: 'exact', head: true }).in('report_status', ['open', 'under_investigation', 'action_required']),
  ])

  const kpis = [
    { label: 'Total Users', value: usersRes.count || 0 },
    { label: 'Registered Clients', value: clientsRes.count || 0 },
    { label: 'Professionals', value: prosRes.count || 0 },
    { label: 'Verified Pros', value: verifiedProsRes.count || 0 },
    { label: 'Total Projects', value: totalProjRes.count || 0 },
    { label: 'Published Projects', value: publishedProjRes.count || 0 },
    { label: 'Awarded Projects', value: awardedProjRes.count || 0 },
    { label: 'Total Proposals', value: proposalsRes.count || 0 },
  ]

  const queues = [
    { label: 'Credentials Awaiting Verification', count: pendingCredsRes.count || 0, href: '/admin/verifications' },
    { label: 'Projects Awaiting Moderation', count: pendingProjRes.count || 0, href: '/admin/projects?status=pending' },
    { label: 'Open Reports & Abuse Queue', count: openReportsRes.count || 0, href: '/admin/reports' },
  ]

  return (
    <AdminShell viewer={viewer} title="Marketplace Operations Overview">
      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="font-Roboto text-xs font-semibold uppercase tracking-wider text-slate-500">
                {k.label}
              </p>
              <p className="mt-2 font-Jakarta text-2xl font-extrabold text-slate-900 tabular-nums">
                {k.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div>
          <h2 className="font-Jakarta text-lg font-bold text-slate-900">Actionable Queues</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {queues.map((q) => (
              <Link
                key={q.label}
                href={q.href}
                className="card-lift flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-[#0E5A87]"
              >
                <div>
                  <p className="font-Roboto text-xs font-semibold text-slate-500">{q.label}</p>
                  <p className="mt-1 font-Jakarta text-2xl font-extrabold text-[#C7510C] tabular-nums">
                    {q.count}
                  </p>
                </div>
                <span className="font-Roboto text-xs font-bold text-[#0E5A87]">Review →</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
