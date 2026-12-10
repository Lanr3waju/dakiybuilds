import Link from 'next/link'
import type { Metadata } from 'next'
import { createServerSupabase } from '@/lib/dakiyx/supabaseServer'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { VerificationBadge } from '@/components/dakiyx/ui/StatusBadge'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Find Construction Professionals | DakiyX Directory',
  description:
    'Search architects, civil & structural engineers, quantity surveyors, builders, contractors, and skilled trades worldwide on DakiyX.',
  alternates: { canonical: 'https://dakiybuilds.online/professionals' },
}

export default async function ProfessionalsDirectoryPage({
  searchParams,
}: {
  searchParams?: Record<string, string | undefined>
}) {
  const q = (searchParams?.q || '').trim()
  const categorySlug = (searchParams?.category || '').trim()
  const country = (searchParams?.country || '').trim().toUpperCase()
  const city = (searchParams?.city || '').trim()
  const verifiedOnly = searchParams?.verified === 'true'
  const minExp = searchParams?.minExp ? Number(searchParams.minExp) : 0

  const [viewer, taxonomies, supabase] = await Promise.all([
    getMarketplaceViewer(),
    getMarketplaceTaxonomies(),
    createServerSupabase(),
  ])

  const selectedCat = taxonomies.professionalCategories.find((c) => c.slug === categorySlug)

  let query = supabase
    .from('marketplace_professional_profiles')
    .select(
      'id, slug, display_name, business_name, profile_entity_type, country, state_province, city, experience_years, verification_status, biography, specialisations, marketplace_professional_categories(name, slug), marketplace_accounts!inner(account_status, rating_avg, rating_count)',
      { count: 'exact' }
    )
    .eq('profile_visibility', 'public')
    .eq('marketplace_accounts.account_status', 'active')

  if (q) {
    query = query.or(`display_name.ilike.%${q}%,business_name.ilike.%${q}%,biography.ilike.%${q}%`)
  }
  if (selectedCat) {
    query = query.eq('category_id', selectedCat.id)
  }
  if (country) {
    query = query.eq('country', country)
  }
  if (city) {
    query = query.or(`city.ilike.%${city}%,state_province.ilike.%${city}%`)
  }
  if (verifiedOnly) {
    query = query.eq('verification_status', 'verified')
  }
  if (minExp > 0) {
    query = query.gte('experience_years', minExp)
  }

  const { data: pros, count } = await query
    .order('verification_status', { ascending: false })
    .order('experience_years', { ascending: false })
    .limit(24)

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-7xl px-4 py-10 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
              Global Talent Directory
            </p>
            <h1 className="mt-1 font-Jakarta text-3xl font-extrabold text-slate-900">
              Find Construction Professionals
            </h1>
            <p className="mt-1 font-Roboto text-sm text-slate-600">
              {count || 0} registered professionals and contracting companies across specialties.
            </p>
          </div>
          <Link
            href="/signup"
            className="rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d]"
          >
            Join Directory →
          </Link>
        </div>

        <form
          method="GET"
          action="/professionals"
          className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
        >
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Name, firm, or expertise"
            className="rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs lg:col-span-2"
          />
          <select
            name="category"
            defaultValue={categorySlug}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
          >
            <option value="">All Professions</option>
            {taxonomies.professionalCategories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            name="country"
            defaultValue={country}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
          >
            <option value="">All Countries</option>
            {taxonomies.countries.map((co) => (
              <option key={co.code} value={co.code}>
                {co.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            name="city"
            defaultValue={city}
            placeholder="City or State"
            className="rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
          />
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 font-Roboto text-xs text-slate-700">
              <input
                type="checkbox"
                name="verified"
                value="true"
                defaultChecked={verifiedOnly}
                className="rounded border-slate-300"
              />
              Verified
            </label>
            <button
              type="submit"
              className="ml-auto cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2 font-Roboto text-xs font-bold text-white hover:bg-[#0b486d]"
            >
              Search
            </button>
          </div>
        </form>

        {pros && pros.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pros.map((pro: any) => (
              <Link
                key={pro.id}
                href={`/professionals/${pro.slug}`}
                className="card-lift flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-Jakarta text-base font-bold text-slate-900">
                        {pro.business_name || pro.display_name}
                      </h2>
                      <p className="font-Roboto text-xs font-semibold text-[#0E5A87]">
                        {pro.marketplace_professional_categories?.name || 'Professional'}
                      </p>
                    </div>
                    <VerificationBadge status={pro.verification_status} />
                  </div>
                  {pro.biography && (
                    <p className="mt-3 line-clamp-3 font-Roboto text-xs leading-relaxed text-slate-600">
                      {pro.biography}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <RatingStars
                    rating={pro.marketplace_accounts?.rating_avg || 0}
                    count={pro.marketplace_accounts?.rating_count || 0}
                  />
                  <span className="font-Roboto text-xs text-slate-500">
                    {[pro.city, pro.country].filter(Boolean).join(', ')} · {pro.experience_years} yrs
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-Jakarta text-lg font-bold text-slate-900">
              No professionals match those filters yet
            </p>
          </div>
        )}
      </main>

      <DakiyXFooter />
    </div>
  )
}
