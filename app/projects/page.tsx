import Link from 'next/link'
import type { Metadata } from 'next'
import { createServerSupabase } from '@/lib/dakiyx/supabaseServer'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { formatBudgetDisplay, formatIntlDate, formatTimelineLabel } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Explore Construction Projects | DakiyX',
  description:
    'Browse open construction, civil engineering, architectural, renovation, and trade opportunities worldwide on DakiyX.',
  alternates: { canonical: 'https://dakiybuilds.online/projects' },
}

export default async function ExploreProjectsPage({
  searchParams,
}: {
  searchParams?: Record<string, string | undefined>
}) {
  const q = (searchParams?.q || '').trim()
  const categorySlug = (searchParams?.category || '').trim()
  const country = (searchParams?.country || '').trim().toUpperCase()
  const region = (searchParams?.region || '').trim()
  const city = (searchParams?.city || '').trim()
  const statusFilter = (searchParams?.status || '').trim()
  const budgetMin = searchParams?.budgetMin ? Number(searchParams.budgetMin) : null
  const sort = searchParams?.sort === 'budget_high' ? 'budget_high' : 'newest'
  const page = Math.max(1, Number(searchParams?.page || 1))
  const pageSize = 12

  const [viewer, taxonomies, supabase] = await Promise.all([
    getMarketplaceViewer(),
    getMarketplaceTaxonomies(),
    createServerSupabase(),
  ])

  const selectedCategory = taxonomies.projectCategories.find((c) => c.slug === categorySlug)

  let query = supabase
    .from('marketplace_projects')
    .select(
      'id, title, slug, description, country, state_province, city, budget_min, budget_max, budget_currency, budget_type, timeline, project_status, proposal_count, published_at, created_at, marketplace_project_categories(name, slug)',
      { count: 'exact' }
    )
    .eq('moderation_status', 'approved')
    .in('project_status', ['published', 'open_for_proposals', 'proposal_under_review', 'awarded'])

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)
  }
  if (selectedCategory) {
    query = query.eq('category_id', selectedCategory.id)
  }
  if (country) {
    query = query.eq('country', country)
  }
  if (region) {
    query = query.ilike('state_province', `%${region}%`)
  }
  if (city) {
    query = query.ilike('city', `%${city}%`)
  }
  if (statusFilter) {
    query = query.eq('project_status', statusFilter)
  }
  if (budgetMin != null && !Number.isNaN(budgetMin)) {
    query = query.gte('budget_min', budgetMin)
  }

  if (sort === 'budget_high') {
    query = query.order('budget_max', { ascending: false, nullsFirst: false })
  } else {
    query = query
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
  }

  const from = (page - 1) * pageSize
  const { data: projects, count } = await query.range(from, from + pageSize - 1)
  const totalPages = Math.max(1, Math.ceil((count || 0) / pageSize))

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-7xl px-4 py-10 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
              Marketplace Directory
            </p>
            <h1 className="mt-1 font-Jakarta text-3xl font-extrabold text-slate-900">
              Explore Construction Projects
            </h1>
            <p className="mt-1 font-Roboto text-sm text-slate-600">
              Showing {count || 0} published opportunities. Search by trade, location, or budget currency.
            </p>
          </div>
          <Link
            href="/post-project"
            className="rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
          >
            Post a Project →
          </Link>
        </div>

        {/* Filter Bar */}
        <form
          method="GET"
          action="/projects"
          className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
        >
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Keyword (e.g. foundation, electrical)"
            className="rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs lg:col-span-2"
          />
          <select
            name="category"
            defaultValue={categorySlug}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-Roboto text-xs"
          >
            <option value="">All Categories</option>
            {taxonomies.projectCategories.map((c) => (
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
            placeholder="City / Region"
            className="rounded-xl border border-slate-300 px-3 py-2 font-Roboto text-xs"
          />
          <div className="flex gap-2">
            <select
              name="sort"
              defaultValue={sort}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-Roboto text-xs"
            >
              <option value="newest">Newest</option>
              <option value="budget_high">Highest Budget</option>
            </select>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#0E5A87] px-4 py-2 font-Roboto text-xs font-bold text-white hover:bg-[#0b486d]"
            >
              Filter
            </button>
          </div>
        </form>

        {/* Results */}
        {projects && projects.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((proj: any) => (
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
                  <h2 className="mt-3 font-Jakarta text-base font-bold text-slate-900 line-clamp-2">
                    {proj.title}
                  </h2>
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
                      {proj.proposal_count} proposals · {formatIntlDate(proj.published_at || proj.created_at)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-Jakarta text-lg font-bold text-slate-900">
              No matching construction projects found
            </p>
            <p className="mt-1 font-Roboto text-sm text-slate-600">
              Try widening your country or category filters, or publish a new project now.
            </p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3 font-Roboto text-xs">
            {page > 1 && (
              <Link
                href={`/projects?page=${page - 1}&q=${encodeURIComponent(q)}&category=${encodeURIComponent(categorySlug)}&country=${country}`}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              >
                ← Previous
              </Link>
            )}
            <span className="text-slate-600">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/projects?page=${page + 1}&q=${encodeURIComponent(q)}&category=${encodeURIComponent(categorySlug)}&country=${country}`}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Next →
              </Link>
            )}
          </div>
        )}
      </main>

      <DakiyXFooter />
    </div>
  )
}
