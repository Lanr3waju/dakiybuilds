import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ProposalRemovalControl } from '@/components/dakiyx/admin/AdminSubPanels'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Proposal Management | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminProposalsPage() {
  const viewer = await requireAdminAccess('proposals.moderate')
  const adminSb = createServiceRoleSupabase()

  const { data: proposals } = await adminSb
    .from('marketplace_proposals')
    .select(
      '*, marketplace_projects(title, reference_code), marketplace_professional_profiles(display_name, business_name)'
    )
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <AdminShell viewer={viewer} title="Proposal Management">
      <div className="space-y-4">
        {(proposals || []).map((prop: any) => (
          <div key={prop.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-Roboto text-xs font-bold text-[#0E5A87]">
                  {prop.marketplace_projects?.reference_code} — {prop.marketplace_projects?.title}
                </p>
                <h2 className="mt-1 font-Jakarta text-base font-bold text-slate-900">
                  {prop.marketplace_professional_profiles?.business_name ||
                    prop.marketplace_professional_profiles?.display_name}{' '}
                  · {prop.currency} {Number(prop.proposed_price).toLocaleString()} ({prop.estimated_duration})
                </h2>
                <p className="mt-1 font-Roboto text-xs text-slate-600">{prop.methodology}</p>
                <p className="mt-1 font-Roboto text-[11px] text-slate-400">
                  Created {formatIntlDate(prop.created_at)}
                </p>
              </div>
              <StatusPill status={prop.proposal_status} />
            </div>
            {prop.proposal_status !== 'removed_by_admin' && (
              <ProposalRemovalControl proposalId={prop.id} />
            )}
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
