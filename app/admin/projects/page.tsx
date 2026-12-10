import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatBudgetDisplay, formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ProjectModerationControls } from '@/components/dakiyx/admin/AdminActionControls'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Project Moderation | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams?: { status?: string; q?: string }
}) {
  const viewer = await requireAdminAccess('projects.moderate')
  const adminSb = createServiceRoleSupabase()
  const statusFilter = searchParams?.status || ''
  const q = (searchParams?.q || '').trim()

  let query = adminSb
    .from('marketplace_projects')
    .select('*, marketplace_project_categories(name)')
    .order('created_at', { ascending: false })

  if (statusFilter) query = query.eq('moderation_status', statusFilter)
  if (q) query = query.or(`title.ilike.%${q}%,reference_code.ilike.%${q}%`)

  const { data: projects } = await query.limit(80)

  return (
    <AdminShell viewer={viewer} title="Project & Listing Moderation">
      <div className="space-y-6">
        <form method="GET" className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search reference code or title..."
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
          />
          <select
            name="status"
            defaultValue={statusFilter}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
          >
            <option value="">All Moderation States</option>
            <option value="pending">Pending Moderation</option>
            <option value="approved">Approved</option>
            <option value="flagged_suspicious">Flagged Suspicious</option>
            <option value="rejected">Rejected</option>
            <option value="removed">Removed</option>
          </select>
          <button type="submit" className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2 font-Roboto text-xs font-bold text-white">
            Filter
          </button>
        </form>

        <div className="space-y-4">
          {(projects || []).map((proj: any) => (
            <div key={proj.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-Roboto text-xs font-bold text-[#0E5A87]">
                    {proj.reference_code} · {proj.marketplace_project_categories?.name}
                  </span>
                  <h2 className="mt-1 font-Jakarta text-base font-bold text-slate-900">{proj.title}</h2>
                  <p className="mt-1 font-Roboto text-xs text-slate-600 line-clamp-2">{proj.description}</p>
                  <p className="mt-1 font-Roboto text-[11px] text-slate-400">
                    {[proj.city, proj.country].filter(Boolean).join(', ')} ·{' '}
                    {formatBudgetDisplay({
                      budgetType: proj.budget_type,
                      currency: proj.budget_currency,
                      budgetMin: proj.budget_min,
                      budgetMax: proj.budget_max,
                    })}{' '}
                    · Submitted {formatIntlDate(proj.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={proj.moderation_status} />
                  <StatusPill status={proj.project_status} />
                </div>
              </div>
              <ProjectModerationControls projectId={proj.id} />
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  )
}
