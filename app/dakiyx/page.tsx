import Link from 'next/link'
import {
  SearchRounded,
  VerifiedUserRounded,
  PublicRounded,
  HandshakeRounded,
  ArrowForwardRounded,
  WorkOutlineRounded,
  EngineeringRounded,
  CategoryRounded,
} from '@mui/icons-material'
import type { Metadata } from 'next'
import { createServerSupabase } from '@/lib/dakiyx/supabaseServer'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { formatBudgetDisplay, formatIntlDate, formatTimelineLabel } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { StatusPill, VerificationBadge } from '@/components/dakiyx/ui/StatusBadge'
import { RatingStars } from '@/components/dakiyx/ui/RatingStars'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'DakiyX — Find the Right Professionals for Your Construction Project',
  description:
    'Global construction services marketplace connecting clients and organizations with architects, engineers, builders, trades, and contracting firms. Post projects free and compare competitive proposals.',
  alternates: { canonical: 'https://dakiybuilds.online/' },
  openGraph: {
    title: 'DakiyX — Global Construction Services Marketplace',
    description:
      'Publish construction projects, discover opportunities worldwide, compare verified professionals, and award contracts with clarity.',
    url: 'https://dakiybuilds.online',
    siteName: 'DakiyX',
    type: 'website',
  },
}

const FAQS = [
  {
    q: 'Do clients have to create an account before posting a construction project?',
    a: 'No. Clients can publish a construction project using our guided wizard and verify ownership via a quick email code. A secure private management link is issued right away, and you can link an account later if you want.',
  },
  {
    q: 'Does DakiyX charge fees or process construction payments?',
    a: 'DakiyX is free to use initially for both clients and professionals. DakiyX does not hold or process construction funds—contracting terms and payments happen directly between you and your chosen professional after project award.',
  },
  {
    q: 'Can unverified professionals submit proposals?',
    a: 'Yes. Professionals who complete their profile can submit proposals immediately. Credentials submitted for review display an Under Review or Verified Credentials badge once checked by administrators.',
  },
  {
    q: 'When are personal contact details shared?',
    a: 'Phone numbers, email addresses, and street addresses remain private in public listings and during bidding. Contact information is released only when a client formally confirms a project award.',
  },
  {
    q: 'How can I manage budgets and schedules after awarding my project?',
    a: 'You can request a demo of DakiyBuilds directly from banners across DakiyX to track budgets, Gantt schedules, site logs, documents, and AI daily summaries.',
  },
]

export default async function DakiyXHomePage() {
  const [viewer, taxonomies, supabase] = await Promise.all([
    getMarketplaceViewer(),
    getMarketplaceTaxonomies(),
    createServerSupabase(),
  ])

  const [{ data: recentProjects }, { data: featuredPros }] = await Promise.all([
    supabase
      .from('marketplace_projects')
      .select(
        'id, title, slug, description, country, state_province, city, budget_min, budget_max, budget_currency, budget_type, timeline, project_status, proposal_count, published_at, created_at, marketplace_project_categories(name, slug)'
      )
      .eq('moderation_status', 'approved')
      .in('project_status', ['published', 'open_for_proposals', 'proposal_under_review'])
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('marketplace_professional_profiles')
      .select(
        'id, slug, display_name, business_name, profile_entity_type, country, state_province, city, experience_years, verification_status, biography, marketplace_professional_categories(name), marketplace_accounts!inner(account_status, rating_avg, rating_count)'
      )
      .eq('profile_visibility', 'public')
      .eq('marketplace_accounts.account_status', 'active')
      .order('verification_status', { ascending: false })
      .order('experience_years', { ascending: false })
      .limit(6),
  ])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'DakiyX',
    url: 'https://dakiybuilds.online',
    description:
      'Global construction services marketplace connecting project owners with construction professionals, engineers, builders, and specialty trades.',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://dakiybuilds.online/projects?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main>
        {/* 1. Hero Section */}
        <section className="border-b border-slate-200 bg-white px-4 py-14 md:px-10 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 font-Roboto text-xs font-semibold text-[#0E5A87]">
                <PublicRounded style={{ fontSize: 15 }} />
                <span>Worldwide Construction Services Marketplace</span>
              </div>

              <h1 className="mt-5 font-Jakarta text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                Find the Right Professionals for Your Construction Project.
              </h1>

              <p className="mt-4 max-w-2xl font-Roboto text-base leading-relaxed text-slate-600 sm:text-lg">
                Connect with experienced construction professionals, discover opportunities and bring your building projects to life.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/post-project"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C7510C] px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[#a84309]"
                >
                  <span>Post a Project</span>
                  <ArrowForwardRounded fontSize="small" />
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0E5A87] bg-white px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] transition-colors hover:bg-blue-50"
                >
                  <span>Explore Projects</span>
                </Link>
                <Link
                  href="/professionals"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-Roboto text-xs font-semibold uppercase tracking-wider text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
                >
                  <span>Find Professionals</span>
                </Link>
              </div>
            </div>

            {/* 2. Marketplace Search Bar */}
            <form
              action="/projects"
              method="GET"
              className="mt-10 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:grid-cols-12"
            >
              <div className="relative sm:col-span-5">
                <SearchRounded
                  style={{ fontSize: 18 }}
                  className="pointer-events-none absolute top-3 left-3 text-slate-400"
                />
                <input
                  type="text"
                  name="q"
                  placeholder="Search builds, structural work, renovation, roofing..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 font-Roboto text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0E5A87] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  name="category"
                  defaultValue=""
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-Roboto text-sm text-slate-800 focus:border-[#0E5A87] focus:outline-none"
                >
                  <option value="">All Categories</option>
                  {taxonomies.projectCategories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <select
                  name="country"
                  defaultValue=""
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-Roboto text-sm text-slate-800 focus:border-[#0E5A87] focus:outline-none"
                >
                  <option value="">All Countries</option>
                  {taxonomies.countries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0b486d] sm:col-span-2"
              >
                Search
              </button>
            </form>
          </div>
        </section>

        {/* 3. Popular Construction Categories (Dynamic from DB) */}
        <section className="border-b border-slate-200 bg-slate-50/70 px-4 py-14 md:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
                  Categories
                </p>
                <h2 className="mt-1 font-Jakarta text-2xl font-bold text-slate-900">
                  Popular Construction Services
                </h2>
              </div>
              <Link
                href="/projects"
                className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#C7510C] hover:underline"
              >
                Browse all projects →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {taxonomies.projectCategories.slice(0, 10).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/projects?category=${encodeURIComponent(cat.slug)}`}
                  className="card-lift flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md"
                >
                  <CategoryRounded style={{ fontSize: 20 }} className="text-[#0E5A87]" />
                  <div className="mt-3">
                    <p className="font-Jakarta text-sm font-bold text-slate-900">{cat.name}</p>
                    {cat.description && (
                      <p className="mt-1 line-clamp-2 font-Roboto text-xs text-slate-500">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Recently Published Projects (Real DB Data Only) */}
        <section className="border-b border-slate-200 bg-white px-4 py-14 md:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
                  Live Opportunities
                </p>
                <h2 className="mt-1 font-Jakarta text-2xl font-bold text-slate-900">
                  Recently Published Projects
                </h2>
              </div>
              <Link
                href="/projects"
                className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] hover:underline"
              >
                View all opportunities →
              </Link>
            </div>

            {recentProjects && recentProjects.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {recentProjects.map((proj: any) => (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.slug}`}
                    className="card-lift flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded bg-blue-50 px-2.5 py-0.5 font-Roboto text-[11px] font-semibold text-[#0E5A87]">
                          {proj.marketplace_project_categories?.name || 'Construction'}
                        </span>
                        <StatusPill status={proj.project_status} />
                      </div>
                      <h3 className="mt-3 font-Jakarta text-base font-bold text-slate-900 line-clamp-2">
                        {proj.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 font-Roboto text-xs leading-relaxed text-slate-600">
                        {proj.description}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2 border-t border-slate-100 pt-3 font-Roboto text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Location</span>
                        <span className="font-medium text-slate-800">
                          {[proj.city, proj.state_province, proj.country].filter(Boolean).join(', ')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Budget</span>
                        <span className="font-bold text-slate-900">
                          {formatBudgetDisplay({
                            budgetType: proj.budget_type,
                            currency: proj.budget_currency,
                            budgetMin: proj.budget_min,
                            budgetMax: proj.budget_max,
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>{formatTimelineLabel(proj.timeline)}</span>
                        <span>
                          {proj.proposal_count} {proj.proposal_count === 1 ? 'proposal' : 'proposals'} ·{' '}
                          {formatIntlDate(proj.published_at || proj.created_at)}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <WorkOutlineRounded style={{ fontSize: 32 }} className="text-[#0E5A87]" />
                <h3 className="mt-3 font-Jakarta text-lg font-bold text-slate-900">
                  No published projects yet
                </h3>
                <p className="mx-auto mt-1 max-w-md font-Roboto text-sm text-slate-600">
                  Be the first client or organization to publish a construction project and start receiving proposals from professionals.
                </p>
                <Link
                  href="/post-project"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
                >
                  Post a Project →
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* 5. Featured Professional Profiles (Real DB Data Only) */}
        <section className="border-b border-slate-200 bg-slate-50/70 px-4 py-14 md:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
                  Talent &amp; Firms
                </p>
                <h2 className="mt-1 font-Jakarta text-2xl font-bold text-slate-900">
                  Featured Construction Professionals
                </h2>
              </div>
              <Link
                href="/professionals"
                className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] hover:underline"
              >
                Explore directory →
              </Link>
            </div>

            {featuredPros && featuredPros.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featuredPros.map((pro: any) => (
                  <Link
                    key={pro.id}
                    href={`/professionals/${pro.slug}`}
                    className="card-lift flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-Jakarta text-base font-bold text-slate-900">
                            {pro.business_name || pro.display_name}
                          </h3>
                          <p className="font-Roboto text-xs font-semibold text-[#0E5A87]">
                            {pro.marketplace_professional_categories?.name || 'Construction Specialist'}
                          </p>
                        </div>
                        <VerificationBadge status={pro.verification_status} />
                      </div>
                      {pro.biography && (
                        <p className="mt-3 line-clamp-2 font-Roboto text-xs leading-relaxed text-slate-600">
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
                        {[pro.city, pro.country].filter(Boolean).join(', ')} · {pro.experience_years} yrs exp
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <EngineeringRounded style={{ fontSize: 32 }} className="text-[#C7510C]" />
                <h3 className="mt-3 font-Jakarta text-lg font-bold text-slate-900">
                  Register as a Construction Professional
                </h3>
                <p className="mx-auto mt-1 max-w-md font-Roboto text-sm text-slate-600">
                  Create your public profile, showcase completed projects, upload credentials for verification, and start submitting proposals worldwide.
                </p>
                <Link
                  href="/signup"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d]"
                >
                  Create Professional Profile →
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* 6. How DakiyX Works */}
        <section className="border-b border-slate-200 bg-white px-4 py-14 md:px-10">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-Jakarta text-2xl font-bold text-slate-900">How DakiyX Works</h2>
            <p className="mt-2 max-w-2xl font-Roboto text-sm text-slate-600">
              Built so anyone planning a build can publish clearly and compare qualified professionals safely.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Publish your project in minutes',
                  desc: 'Use our guided multi-step wizard to describe your scope, location, currency budget, timeline, and attachments—no complex signup required beforehand.',
                },
                {
                  step: '02',
                  title: 'Receive & compare structured proposals',
                  desc: 'Qualified professionals and firms submit itemized durations, work methodologies, prices, and portfolio examples side by side.',
                },
                {
                  step: '03',
                  title: 'Confirm award & exchange contacts safely',
                  desc: 'Only when you confirm an award does DakiyX unlock direct client and professional contact details, plus verified post-award reviews.',
                },
              ].map((s) => (
                <div key={s.step} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E5A87] font-Jakarta text-xs font-bold text-white">
                    {s.step}
                  </span>
                  <h3 className="mt-4 font-Jakarta text-lg font-bold text-slate-900">{s.title}</h3>
                  <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7 & 8. Why Use DakiyX + Verification & Trust */}
        <section className="border-b border-slate-200 bg-slate-50/70 px-4 py-14 md:px-10">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
                <HandshakeRounded fontSize="small" />
                <span>Why Choose DakiyX</span>
              </div>
              <h2 className="mt-3 font-Jakarta text-2xl font-bold text-slate-900">
                Transparent discovery without middleman payment lock-in
              </h2>
              <ul className="mt-4 space-y-2.5 font-Roboto text-sm text-slate-600">
                <li>• Global support across international currencies, regions, and regulatory bodies.</li>
                <li>• Free initially for both project owners and construction professionals.</li>
                <li>• Direct contracting once awarded—DakiyX does not withhold project funds.</li>
                <li>• Bidirectional ratings &amp; reviews between clients and professionals post-award.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <VerifiedUserRounded fontSize="small" />
                <span>Verification &amp; Trust Policy</span>
              </div>
              <h2 className="mt-3 font-Jakarta text-2xl font-bold text-slate-900">
                Documented credential review—honestly scoped
              </h2>
              <p className="mt-3 font-Roboto text-sm leading-relaxed text-slate-600">
                Professionals can submit university degrees, licences, regulatory registration numbers, trade certificates, and company registrations stored securely in private verification storage. Unverified artisans and builders can still compete fairly by showcasing portfolios, while verified credentials earn a clear badge indicating documents were checked by administrators.
              </p>
            </div>
          </div>
        </section>

        {/* Embedded DakiyBuilds Project Management Demo Banner */}
        <section className="border-b border-slate-200 bg-white px-4 py-12 md:px-10">
          <div className="mx-auto max-w-7xl">
            <DakiyBuildsBanner variant="card" />
          </div>
        </section>

        {/* 9. FAQs */}
        <section className="border-b border-slate-200 bg-slate-50/70 px-4 py-14 md:px-10">
          <div className="mx-auto max-w-4xl">
            <h2 className="font-Jakarta text-2xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl border border-slate-200 bg-white p-5"
                >
                  <summary className="cursor-pointer list-none font-Jakarta text-sm font-bold text-slate-900 flex items-center justify-between">
                    <span>{item.q}</span>
                    <span className="ml-4 text-[#0E5A87] group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-3 font-Roboto text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Final Call To Action */}
        <section className="bg-white px-4 py-16 text-center md:px-10">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-Jakarta text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Ready to launch your next construction build—or bid on live opportunities?
            </h2>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/post-project"
                className="rounded-xl bg-[#C7510C] px-7 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#a84309]"
              >
                Post a Project
              </Link>
              <Link
                href="/signup"
                className="rounded-xl border border-[#0E5A87] bg-white px-7 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] hover:bg-blue-50"
              >
                Register as Professional
              </Link>
            </div>
          </div>
        </section>
      </main>

      <DakiyXFooter />
    </div>
  )
}
