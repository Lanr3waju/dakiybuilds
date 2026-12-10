import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createServerSupabase, createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { formatIntlDate } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { VerificationBadge } from '@/components/dakiyx/ui/StatusBadge'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'
import { ReportButtonModal } from '@/components/dakiyx/projects/ReportButtonModal'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const supabase = await createServerSupabase()
  const { data: pro } = await supabase
    .from('marketplace_professional_profiles')
    .select('display_name, business_name, biography, city, country, slug')
    .eq('slug', params.slug)
    .eq('profile_visibility', 'public')
    .maybeSingle()

  if (!pro) return { title: 'Professional Not Found | DakiyX' }

  const titleName = pro.business_name || pro.display_name
  return {
    title: `${titleName} — ${[pro.city, pro.country].filter(Boolean).join(', ')} | DakiyX`,
    description: (pro.biography || `${titleName} on DakiyX`).slice(0, 155),
    alternates: { canonical: `https://dakiybuilds.online/professionals/${pro.slug}` },
  }
}

export default async function ProfessionalProfilePage({
  params,
}: {
  params: { slug: string }
}) {
  const [viewer, supabase] = await Promise.all([
    getMarketplaceViewer(),
    createServerSupabase(),
  ])

  const { data: pro } = await supabase
    .from('marketplace_professional_profiles')
    .select(
      '*, marketplace_professional_categories(name), marketplace_accounts!inner(account_status, rating_avg, rating_count)'
    )
    .eq('slug', params.slug)
    .eq('profile_visibility', 'public')
    .maybeSingle()

  if (!pro) notFound()

  const adminSb = createServiceRoleSupabase()
  await adminSb.from('marketplace_analytics_events').insert({
    event_type: 'profile_view',
    entity_type: 'marketplace_professional_profiles',
    entity_id: pro.id,
    user_id: viewer.user?.id || null,
    country: pro.country,
  })

  const [{ data: portfolioItems }, { data: reviews }] = await Promise.all([
    supabase
      .from('marketplace_professional_portfolios')
      .select('id, title, description, location, completion_date, media_paths')
      .eq('professional_id', pro.id)
      .eq('visibility', 'public')
      .order('completion_date', { ascending: false }),
    supabase
      .from('marketplace_reviews')
      .select('id, rating, communication_rating, timeliness_rating, quality_rating, title, comment, created_at')
      .eq('reviewee_professional_id', pro.id)
      .eq('moderation_status', 'published')
      .order('created_at', { ascending: false }),
  ])

  const titleName = pro.business_name || pro.display_name
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-10">
        <nav className="mb-6 flex items-center gap-2 font-Roboto text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0E5A87]">Home</Link>
          <span>/</span>
          <Link href="/professionals" className="hover:text-[#0E5A87]">Professionals</Link>
          <span>/</span>
          <span className="text-slate-800">{titleName}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
                    {(pro as any).marketplace_professional_categories?.name || 'Professional'} ·{' '}
                    {pro.profile_entity_type === 'company' ? 'Company' : 'Independent Professional'}
                  </span>
                  <h1 className="mt-1 font-Jakarta text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {titleName}
                  </h1>
                  <div className="mt-2">
                    <RatingStars
                      rating={(pro as any).marketplace_accounts?.rating_avg || 0}
                      count={(pro as any).marketplace_accounts?.rating_count || 0}
                    />
                  </div>
                </div>
                <VerificationBadge status={pro.verification_status} />
              </div>

              {pro.biography && (
                <p className="mt-5 whitespace-pre-line font-Roboto text-sm leading-relaxed text-slate-700">
                  {pro.biography}
                </p>
              )}

              {pro.qualifications && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h2 className="font-Jakarta text-sm font-bold uppercase text-slate-900">
                    Education &amp; Qualifications
                  </h2>
                  <p className="mt-1 font-Roboto text-sm text-slate-600">{pro.qualifications}</p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <ReportButtonModal
                  entityType="professional"
                  entityId={pro.id}
                  label="Report suspicious profile"
                />
                <span className="font-Roboto text-[11px] text-slate-400">
                  Contact details shared only upon formal project award
                </span>
              </div>
            </div>

            {/* Portfolio */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-Jakarta text-lg font-bold text-slate-900">Portfolio &amp; Past Builds</h2>
              {portfolioItems && portfolioItems.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {portfolioItems.map((item: any) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                      {Array.isArray(item.media_paths) && item.media_paths[0] && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={`${supabaseUrl}/storage/v1/object/public/marketplace-public-media/${item.media_paths[0]}`}
                          alt={item.title}
                          className="mb-3 h-40 w-full rounded-lg object-cover"
                        />
                      )}
                      <h3 className="font-Jakarta text-sm font-bold text-slate-900">{item.title}</h3>
                      {item.description && (
                        <p className="mt-1 font-Roboto text-xs text-slate-600">{item.description}</p>
                      )}
                      <p className="mt-2 font-Roboto text-[11px] text-slate-400">
                        {[item.location, item.completion_date ? formatIntlDate(item.completion_date) : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 font-Roboto text-sm text-slate-500">
                  No public portfolio items added yet.
                </p>
              )}
            </div>

            {/* Verified Client Reviews */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-Jakarta text-lg font-bold text-slate-900">Ratings &amp; Reviews</h2>
              {reviews && reviews.length > 0 ? (
                <div className="mt-4 space-y-4">
                  {reviews.map((rev: any) => (
                    <div key={rev.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className="flex items-center justify-between">
                        <RatingStars rating={rev.rating} showCount={false} />
                        <span className="font-Roboto text-xs text-slate-400">
                          {formatIntlDate(rev.created_at)}
                        </span>
                      </div>
                      {rev.title && (
                        <p className="mt-2 font-Jakarta text-sm font-bold text-slate-900">{rev.title}</p>
                      )}
                      <p className="mt-1 font-Roboto text-xs leading-relaxed text-slate-700">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 font-Roboto text-sm text-slate-500">
                  No reviews submitted yet. Reviews can only be left after an awarded project engagement.
                </p>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 font-Roboto text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Location</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {[pro.city, pro.state_province, pro.country].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Experience</p>
                <p className="mt-1 font-semibold text-slate-800">{pro.experience_years} years</p>
              </div>
              {pro.regulatory_body && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Regulatory Registration
                  </p>
                  <p className="mt-1 text-slate-800">
                    {pro.regulatory_body}
                    {pro.registration_number ? ` · Ref: ${pro.registration_number}` : ''}
                  </p>
                </div>
              )}
              <div className="border-t border-slate-100 pt-3">
                <Link
                  href="/post-project"
                  className="block w-full rounded-xl bg-[#C7510C] py-3 text-center font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
                >
                  Post a Project to Invite Bids
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <DakiyXFooter />
    </div>
  )
}
