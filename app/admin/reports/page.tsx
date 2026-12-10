import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ReportResolutionControls } from '@/components/dakiyx/admin/AdminSubPanels'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Reports & Complaints | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminReportsPage() {
  const viewer = await requireAdminAccess('reports.manage')
  const adminSb = createServiceRoleSupabase()

  const { data: reports } = await adminSb
    .from('marketplace_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <AdminShell viewer={viewer} title="Reports & Abuse Complaints">
      <div className="space-y-4">
        {reports && reports.length > 0 ? (
          reports.map((rep: any) => (
            <div key={rep.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-rose-700">
                    {rep.reported_entity_type} · {rep.reason.replace(/_/g, ' ')}
                  </p>
                  <p className="mt-1 font-Roboto text-sm text-slate-800">{rep.description}</p>
                  <p className="mt-1 font-Roboto text-[11px] text-slate-400">
                    Entity ID: {rep.reported_entity_id} · Reported {formatIntlDate(rep.created_at)}
                    {rep.reporter_email ? ` · By ${rep.reporter_email}` : ''}
                  </p>
                </div>
                <StatusPill status={rep.report_status} />
              </div>
              <ReportResolutionControls reportId={rep.id} currentStatus={rep.report_status} />
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center font-Roboto text-sm text-slate-500">
            No abuse reports or complaints open.
          </div>
        )}
      </div>
    </AdminShell>
  )
}
