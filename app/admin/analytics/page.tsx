import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin Analytics | DakiyX',
  robots: { index: false, follow: false },
}

export default async function AdminAnalyticsPage() {
  const viewer = await requireAdminAccess('analytics.read')
  const adminSb = createServiceRoleSupabase()

  const [
    connectionsRes,
    projectsRes,
    proposalsRes,
    prosRes,
    accountsRes,
    reviewsRes,
    reportsRes,
    eventsRes,
  ] = await Promise.all([
    adminSb.from('marketplace_contact_releases').select('id, released_at, award_status'),
    adminSb.from('marketplace_projects').select('id, country, project_status, moderation_status, view_count, created_at, published_at, marketplace_project_categories(name)'),
    adminSb.from('marketplace_proposals').select('id, project_id, proposal_status, created_at, submitted_at'),
    adminSb.from('marketplace_professional_profiles').select('id, verification_status, country, is_profile_complete'),
    adminSb.from('marketplace_accounts').select('id, account_type, account_status, country, created_at'),
    adminSb.from('marketplace_reviews').select('id, rating, moderation_status'),
    adminSb.from('marketplace_reports').select('id, report_status'),
    adminSb
      .from('marketplace_analytics_events')
      .select('event_type, country, utm_source, created_at')
      .order('created_at', { ascending: false })
      .limit(1000),
  ])

  const connections = connectionsRes.data || []
  const projects = projectsRes.data || []
  const proposals = proposalsRes.data || []
  const pros = prosRes.data || []
  const accounts = accountsRes.data || []
  const reviews = reviewsRes.data || []
  const reports = reportsRes.data || []
  const events = eventsRes.data || []

  const totalConnections = connections.filter((c) => c.award_status === 'active').length
  const totalProjectViews = projects.reduce((sum, p) => sum + (p.view_count || 0), 0)
  const publishedProjects = projects.filter((p) => p.moderation_status === 'approved').length
  const publicationConversion =
    projects.length > 0 ? Math.round((publishedProjects / projects.length) * 100) : 0

  const submittedProposals = proposals.filter((p) => p.proposal_status !== 'draft')
  const acceptedProposals = proposals.filter((p) => p.proposal_status === 'accepted').length
  const proposalAcceptanceRate =
    submittedProposals.length > 0
      ? Math.round((acceptedProposals / submittedProposals.length) * 100)
      : 0
  const avgProposalsPerProject =
    publishedProjects > 0 ? (submittedProposals.length / publishedProjects).toFixed(1) : '0.0'

  // Average time to first proposal (hours)
  const firstPropMap = new Map<string, number>()
  for (const prop of submittedProposals) {
    const t = new Date(prop.submitted_at || prop.created_at).getTime()
    const existing = firstPropMap.get(prop.project_id)
    if (!existing || t < existing) firstPropMap.set(prop.project_id, t)
  }
  const timeDiffsHours: number[] = []
  for (const proj of projects) {
    const firstAt = firstPropMap.get(proj.id)
    if (firstAt && proj.published_at) {
      const hours = (firstAt - new Date(proj.published_at).getTime()) / (1000 * 60 * 60)
      if (hours >= 0) timeDiffsHours.push(hours)
    }
  }
  const avgTimeToFirstProposalHrs =
    timeDiffsHours.length > 0
      ? (timeDiffsHours.reduce((a, b) => a + b, 0) / timeDiffsHours.length).toFixed(1)
      : '—'

  // Breakdown by Country & Category
  const countryCounts = new Map<string, number>()
  const categoryCounts = new Map<string, number>()
  for (const p of projects as any[]) {
    countryCounts.set(p.country, (countryCounts.get(p.country) || 0) + 1)
    const cname = p.marketplace_project_categories?.name || 'Other'
    categoryCounts.set(cname, (categoryCounts.get(cname) || 0) + 1)
  }

  const verifiedCount = pros.filter((p) => p.verification_status === 'verified').length
  const openReports = reports.filter((r) => ['open', 'under_investigation', 'action_required'].includes(r.report_status)).length
  const avgRating =
    reviews.filter((r) => r.moderation_status === 'published').length > 0
      ? (
          reviews
            .filter((r) => r.moderation_status === 'published')
            .reduce((s, r) => s + r.rating, 0) /
          reviews.filter((r) => r.moderation_status === 'published').length
        ).toFixed(2)
      : '—'

  return (
    <AdminShell viewer={viewer} title="Comprehensive Marketplace Analytics (Admin Only)">
      <div className="space-y-8">
        {/* North-Star Metric: Successful Client-Professional Connections */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
          <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-emerald-800">
            Primary Marketplace Success Metric
          </p>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="font-Jakarta text-4xl font-black text-slate-900 tabular-nums">
                {totalConnections.toLocaleString()}
              </p>
              <p className="mt-1 font-Roboto text-sm text-emerald-900">
                Successful Client-Professional Connections (Authorized Project Awards &amp; Contact Exchanges)
              </p>
            </div>
            <div className="font-Roboto text-xs text-emerald-900">
              <p>Proposal Acceptance Rate: <strong>{proposalAcceptanceRate}%</strong></p>
              <p>Avg Proposals / Project: <strong>{avgProposalsPerProject}</strong></p>
              <p>Avg Time to First Proposal: <strong>{avgTimeToFirstProposalHrs} hrs</strong></p>
            </div>
          </div>
        </div>

        {/* Core Marketplace Funnel Metrics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Registered Accounts', value: accounts.length },
            { label: 'Verified Professionals', value: `${verifiedCount} / ${pros.length}` },
            { label: 'Project Views', value: totalProjectViews.toLocaleString() },
            { label: 'Publish Conversion', value: `${publicationConversion}% (${publishedProjects}/${projects.length})` },
            { label: 'Submitted Proposals', value: submittedProposals.length },
            { label: 'Published Reviews (Avg)', value: `${reviews.length} (${avgRating} ★)` },
            { label: 'Moderation Reports', value: `${openReports} open / ${reports.length} total` },
            { label: 'Logged Telemetry Events', value: events.length },
          ].map((m) => (
            <div key={m.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {m.label}
              </p>
              <p className="mt-2 font-Jakarta text-2xl font-extrabold text-slate-900 tabular-nums">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Country & Category Breakdowns */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-Jakarta text-base font-bold text-slate-900">Projects by Country</h2>
            {countryCounts.size > 0 ? (
              <div className="mt-4 divide-y divide-slate-100 font-Roboto text-xs">
                {Array.from(countryCounts.entries())
                  .sort((a, b) => b[1] - a[1])
                  .map(([code, cnt]) => (
                    <div key={code} className="flex justify-between py-2">
                      <span className="font-semibold text-slate-800">{code}</span>
                      <span className="font-bold text-[#0E5A87]">{cnt}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="mt-3 font-Roboto text-xs text-slate-500">No project country metrics yet.</p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-Jakarta text-base font-bold text-slate-900">Projects by Category</h2>
            {categoryCounts.size > 0 ? (
              <div className="mt-4 divide-y divide-slate-100 font-Roboto text-xs">
                {Array.from(categoryCounts.entries())
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, cnt]) => (
                    <div key={name} className="flex justify-between py-2">
                      <span className="font-semibold text-slate-800">{name}</span>
                      <span className="font-bold text-[#C7510C]">{cnt}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="mt-3 font-Roboto text-xs text-slate-500">No category distribution yet.</p>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
