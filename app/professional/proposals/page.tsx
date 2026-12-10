import Link from 'next/link'
import { requireMarketplaceUser } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { ProfessionalPortalNav } from '@/components/dakiyx/professional/ProfessionalPortalNav'
import { ProProposalActions } from '@/components/dakiyx/professional/ProProposalActions'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ReviewForm } from '@/components/dakiyx/reviews/ReviewForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'My Proposals | DakiyX Professional Portal',
  robots: { index: false, follow: false },
}

export default async function ProfessionalProposalsPage() {
  const viewer = await requireMarketplaceUser({ nextPath: '/professional/proposals' })
  const adminSb = createServiceRoleSupabase()

  const { data: proposals } = viewer.professionalProfileId
    ? await adminSb
        .from('marketplace_proposals')
        .select(
          '*, marketplace_projects(id, title, slug, reference_code, country, city), marketplace_contact_releases(id, client_contact_snapshot, released_at, award_status)'
        )
        .eq('professional_id', viewer.professionalProfileId)
        .order('created_at', { ascending: false })
    : { data: [] }

  // Check which awarded contact releases already have a review by this professional
  const releaseIds = (proposals || [])
    .map((p: any) => p.marketplace_contact_releases?.[0]?.id)
    .filter(Boolean)

  const { data: existingReviews } = releaseIds.length > 0
    ? await adminSb
        .from('marketplace_reviews')
        .select('contact_release_id')
        .in('contact_release_id', releaseIds)
        .eq('reviewer_role', 'professional')
    : { data: [] }

  const reviewedSet = new Set((existingReviews || []).map((r: any) => r.contact_release_id))

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-5xl px-4 py-10 md:px-10">
        <h1 className="mb-6 font-Jakarta text-2xl font-extrabold text-slate-900">
          Submitted Proposals &amp; Awarded Contacts
        </h1>
        <ProfessionalPortalNav />

        {proposals && proposals.length > 0 ? (
          <div className="space-y-5">
            {proposals.map((prop: any) => {
              const release = Array.isArray(prop.marketplace_contact_releases)
                ? prop.marketplace_contact_releases[0]
                : prop.marketplace_contact_releases
              const clientContact = release?.client_contact_snapshot

              return (
                <div key={prop.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/projects/${prop.marketplace_projects?.slug}`}
                        className="font-Jakarta text-lg font-bold text-slate-900 hover:text-[#0E5A87]"
                      >
                        {prop.marketplace_projects?.title}
                      </Link>
                      <p className="font-Roboto text-xs text-slate-500">
                        {prop.marketplace_projects?.reference_code} · Submitted{' '}
                        {formatIntlDate(prop.submitted_at || prop.created_at)}
                      </p>
                    </div>
                    <StatusPill status={prop.proposal_status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-3.5 font-Roboto text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">Proposed Price</span>
                      <p className="font-bold text-slate-900">
                        {prop.currency} {Number(prop.proposed_price).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Estimated Duration</span>
                      <p className="font-bold text-slate-900">{prop.estimated_duration}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Project Location</span>
                      <p className="font-semibold text-slate-800">
                        {[prop.marketplace_projects?.city, prop.marketplace_projects?.country]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    </div>
                  </div>

                  <ProProposalActions
                    proposalId={prop.id}
                    status={prop.proposal_status}
                    initialPrice={prop.proposed_price}
                    initialDuration={prop.estimated_duration}
                  />

                  {prop.proposal_status === 'accepted' && clientContact && (
                    <div className="mt-5 space-y-4 border-t border-slate-200 pt-5">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-Roboto text-xs">
                        <p className="font-bold uppercase tracking-wider text-emerald-800">
                          Authorised Client Contact Details (Released {formatIntlDate(release.released_at)})
                        </p>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 text-emerald-950">
                          <div><strong>Name:</strong> {clientContact.name || clientContact.organisation}</div>
                          <div><strong>Email:</strong> {clientContact.email}</div>
                          <div><strong>Phone:</strong> {clientContact.phone || '—'}</div>
                        </div>
                      </div>

                      <ReviewForm
                        contactReleaseId={release.id}
                        targetLabel={clientContact.name || 'the Client'}
                        alreadyReviewed={reviewedSet.has(release.id)}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="font-Jakarta text-base font-bold text-slate-900">No proposals submitted yet</p>
            <Link
              href="/projects"
              className="mt-4 inline-block rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase text-white"
            >
              Browse Open Projects →
            </Link>
          </div>
        )}
      </main>
      <DakiyXFooter />
    </div>
  )
}
