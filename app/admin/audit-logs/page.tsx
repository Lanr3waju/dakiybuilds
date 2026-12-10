import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Immutable Audit Logs | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminAuditLogsPage() {
  const viewer = await requireAdminAccess('audit.read')
  const adminSb = createServiceRoleSupabase()

  const { data: logs } = await adminSb
    .from('marketplace_audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(150)

  return (
    <AdminShell viewer={viewer} title="Immutable Security & Moderation Audit Logs">
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[780px] border-collapse text-left font-Roboto text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor Role</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Reason / Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(logs || []).map((log: any) => (
              <tr key={log.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                  {formatIntlDate(log.created_at)}
                </td>
                <td className="px-4 py-3 font-semibold uppercase text-[#0E5A87]">
                  {log.actor_role}
                </td>
                <td className="px-4 py-3 font-bold text-slate-900">{log.action}</td>
                <td className="px-4 py-3 text-slate-600">
                  {log.entity_type} {log.entity_id ? `(${String(log.entity_id).slice(0, 8)}…)` : ''}
                </td>
                <td className="px-4 py-3 text-slate-700">{log.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}
