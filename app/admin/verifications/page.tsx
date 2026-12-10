import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { StatusPill, VerificationBadge } from '@/components/dakiyx/ui/StatusBadge'
import { CredentialReviewControls } from '@/components/dakiyx/admin/AdminActionControls'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Verification Management | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminVerificationsPage({
  searchParams,
}: {
  searchParams?: { status?: string; q?: string }
}) {
  const viewer = await requireAdminAccess('verification.review')
  const adminSb = createServiceRoleSupabase()
  const statusFilter = searchParams?.status || ''
  const q = (searchParams?.q || '').trim()

  let query = adminSb
    .from('marketplace_professional_credentials')
    .select(
      '*, marketplace_professional_profiles(id, display_name, business_name, country, verification_status, marketplace_professional_categories(name))'
    )
    .order('submitted_at', { ascending: false })

  if (statusFilter) {
    query = query.eq('verification_status', statusFilter)
  }
  if (q) {
    query = query.or(`title.ilike.%${q}%,registration_number.ilike.%${q}%,issuing_body.ilike.%${q}%`)
  }

  const { data: submissions } = await query.limit(100)

  return (
    <AdminShell viewer={viewer} title="Professional Verification Management">
      <div className="space-y-6">
        <form method="GET" className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search credential title, registration number, issuing body..."
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
          />
          <select
            name="status"
            defaultValue={statusFilter}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
          >
            <option value="">All Statuses</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="info_requested">Info Requested</option>
            <option value="rejected">Rejected</option>
          </select>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2 font-Roboto text-xs font-bold text-white"
          >
            Filter
          </button>
        </form>

        {submissions && submissions.length > 0 ? (
          <div className="space-y-4">
            {submissions.map((sub: any) => (
              <div key={sub.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-Roboto text-xs font-semibold text-[#0E5A87]">
                      {sub.marketplace_professional_profiles?.business_name ||
                        sub.marketplace_professional_profiles?.display_name}{' '}
                      ({sub.marketplace_professional_profiles?.marketplace_professional_categories?.name || 'Pro'} ·{' '}
                      {sub.country})
                    </p>
                    <h2 className="mt-1 font-Jakarta text-base font-bold text-slate-900">
                      {sub.title}
                    </h2>
                    <p className="font-Roboto text-xs text-slate-600">
                      {sub.credential_type.replace(/_/g, ' ')} · Issuing Body: {sub.issuing_body}
                      {sub.registration_number ? ` · Reg #: ${sub.registration_number}` : ''} · Submitted{' '}
                      {formatIntlDate(sub.submitted_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <VerificationBadge
                      status={sub.marketplace_professional_profiles?.verification_status || 'unverified'}
                    />
                    <StatusPill status={sub.verification_status} />
                  </div>
                </div>

                <CredentialReviewControls
                  credentialId={sub.id}
                  professionalId={sub.professional_id}
                  documentPath={sub.document_path}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center font-Roboto text-sm text-slate-500">
            No credential verification submissions match those filters.
          </div>
        )}
      </div>
    </AdminShell>
  )
}
