import Link from 'next/link'
import { requireMarketplaceUser } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { VerificationBadge, StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ProfessionalPortalNav } from '@/components/dakiyx/professional/ProfessionalPortalNav'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Professional Portal | DakiyX',
  robots: { index: false, follow: false },
}

export default async function ProfessionalDashboardPage() {
  const viewer = await requireMarketplaceUser({ nextPath: '/professional' })
  const adminSb = createServiceRoleSupabase()

  const { data: proProfile } = viewer.professionalProfileId
    ? await adminSb
        .from('marketplace_professional_profiles')
        .select('*, marketplace_professional_categories(name)')
        .eq('id', viewer.professionalProfileId)
        .maybeSingle()
    : { data: null }

  const [proposalsRes, savedRes, notifRes] = await Promise.all([
    viewer.professionalProfileId
      ? adminSb
          .from('marketplace_proposals')
          .select('id, proposal_status, proposed_price, currency, created_at, marketplace_projects(title, slug)')
          .eq('professional_id', viewer.professionalProfileId)
          .order('created_at', { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] }),
    viewer.professionalProfileId
      ? adminSb
          .from('marketplace_saved_projects')
          .select('id, marketplace_projects(title, slug, country, city)')
          .eq('professional_id', viewer.professionalProfileId)
          .limit(5)
      : Promise.resolve({ data: [] }),
    adminSb
      .from('marketplace_notifications')
      .select('id, title, message, created_at, read_at')
      .eq('user_id', viewer.user!.id)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const proposals = proposalsRes.data || []
  const saved = savedRes.data || []
  const notifications = notifRes.data || []

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
              Professional Workspace
            </p>
            <h1 className="mt-1 font-Jakarta text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {proProfile?.business_name || proProfile?.display_name || viewer.account?.full_name || 'Welcome'}
            </h1>
            {viewer.account && (
              <div className="mt-1.5">
                <RatingStars
                  rating={viewer.account.rating_avg || 0}
                  count={viewer.account.rating_count || 0}
                />
              </div>
            )}
          </div>
          {proProfile && <VerificationBadge status={proProfile.verification_status} />}
        </div>

        <ProfessionalPortalNav />

        {!proProfile || !proProfile.is_profile_complete ? (
          <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="font-Jakarta text-base font-bold text-slate-900">
              Complete your professional profile to submit proposals
            </h2>
            <p className="mt-1 font-Roboto text-sm text-slate-700">
              Add your category, biography, location, and experience. Verification credentials are optional before bidding.
            </p>
            <Link
              href="/professional/profile"
              className="mt-4 inline-block rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white"
            >
              Complete Profile →
            </Link>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-Jakarta text-base font-bold text-slate-900">Recent Proposals</h2>
                <Link href="/professional/proposals" className="font-Roboto text-xs font-semibold text-[#0E5A87] hover:underline">
                  Manage all →
                </Link>
              </div>
              {proposals.length > 0 ? (
                <div className="mt-4 divide-y divide-slate-100">
                  {proposals.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <Link
                          href={`/projects/${p.marketplace_projects?.slug}`}
                          className="font-semibold text-slate-900 hover:text-[#0E5A87]"
                        >
                          {p.marketplace_projects?.title}
                        </Link>
                        <p className="text-slate-500">
                          {p.currency} {Number(p.proposed_price).toLocaleString()}
                        </p>
                      </div>
                      <StatusPill status={p.proposal_status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 font-Roboto text-sm text-slate-500">
                  No proposals submitted yet.{' '}
                  <Link href="/projects" className="font-semibold text-[#C7510C] underline">
                    Browse open projects →
                  </Link>
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-Jakarta text-base font-bold text-slate-900">Saved Opportunities</h2>
              {saved.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {saved.map((s: any) => (
                    <Link
                      key={s.id}
                      href={`/projects/${s.marketplace_projects?.slug}`}
                      className="block rounded-xl border border-slate-200 px-4 py-2.5 font-Roboto text-xs font-semibold text-slate-800 hover:border-[#0E5A87]"
                    >
                      {s.marketplace_projects?.title} —{' '}
                      <span className="font-normal text-slate-500">
                        {s.marketplace_projects?.city}, {s.marketplace_projects?.country}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="mt-3 font-Roboto text-sm text-slate-500">No saved projects yet.</p>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-Jakarta text-base font-bold text-slate-900">Notifications</h2>
              {notifications.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {notifications.map((n: any) => (
                    <div key={n.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 font-Roboto text-xs">
                      <p className="font-bold text-slate-900">{n.title}</p>
                      <p className="mt-0.5 text-slate-600">{n.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 font-Roboto text-sm text-slate-500">No new notifications.</p>
              )}
            </div>

            <DakiyBuildsBanner
              variant="card"
              headline="Won a build? Run execution smoothly with DakiyBuilds."
              description="Manage Gantt schedules, cash budgets, daily field logs, and client updates once awarded."
            />
          </div>
        </div>
      </main>

      <DakiyXFooter />
    </div>
  )
}
