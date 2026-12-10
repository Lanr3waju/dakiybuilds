import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createServerSupabase, createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { formatBudgetDisplay, formatIntlDate, formatTimelineLabel } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ProposalSubmissionForm } from '@/components/dakiyx/projects/ProposalSubmissionForm'
import { ReportButtonModal } from '@/components/dakiyx/projects/ReportButtonModal'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const supabase = await createServerSupabase()
  const { data: project } = await supabase
    .from('marketplace_projects')
    .select('title, description, city, country, slug')
    .eq('slug', params.slug)
    .eq('moderation_status', 'approved')
    .maybeSingle()

  if (!project) {
    return { title: 'Project Not Found | DakiyX' }
  }

  return {
    title: `${project.title} — ${[project.city, project.country].filter(Boolean).join(', ')} | DakiyX`,
    description: project.description.slice(0, 155),
    alternates: { canonical: `https://dakiybuilds.online/projects/${project.slug}` },
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  const [viewer, taxonomies, supabase] = await Promise.all([
    getMarketplaceViewer(),
    getMarketplaceTaxonomies(),
    createServerSupabase(),
  ])

  const { data: project } = await supabase
    .from('marketplace_projects')
    .select('*, marketplace_project_categories(name, slug)')
    .eq('slug', params.slug)
    .eq('moderation_status', 'approved')
    .maybeSingle()

  if (!project) notFound()

  // Increment view count & record analytics safely server-side
  const adminSb = createServiceRoleSupabase()
  await Promise.all([
    adminSb
      .from('marketplace_projects')
      .update({ view_count: (project.view_count || 0) + 1 })
      .eq('id', project.id),
    adminSb.from('marketplace_analytics_events').insert({
      event_type: 'project_view',
      entity_type: 'marketplace_projects',
      entity_id: project.id,
      user_id: viewer.user?.id || null,
      country: project.country,
      category_slug: (project as any).marketplace_project_categories?.slug || null,
    }),
  ])

  const { data: publicAttachments } = await supabase
    .from('marketplace_project_attachments')
    .select('id, file_path, file_name, attachment_kind')
    .eq('project_id', project.id)
    .eq('visibility', 'public')

  let hasActiveProposal = false
  let isSaved = false
  if (viewer.professionalProfileId) {
    const [propRes, savedRes] = await Promise.all([
      adminSb
        .from('marketplace_proposals')
        .select('id')
        .eq('project_id', project.id)
        .eq('professional_id', viewer.professionalProfileId)
        .not('proposal_status', 'in', '("withdrawn","rejected","expired","removed_by_admin")')
        .maybeSingle(),
      adminSb
        .from('marketplace_saved_projects')
        .select('id')
        .eq('project_id', project.id)
        .eq('professional_id', viewer.professionalProfileId)
        .maybeSingle(),
    ])
    hasActiveProposal = Boolean(propRes.data)
    isSaved = Boolean(savedRes.data)
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const acceptingProposals = ['published', 'open_for_proposals', 'proposal_under_review'].includes(
    project.project_status
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: project.title,
    description: project.description,
    areaServed: [project.city, project.state_province, project.country].filter(Boolean).join(', '),
    provider: { '@type': 'Organization', name: 'DakiyX', url: 'https://dakiybuilds.online' },
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-10">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 font-Roboto text-xs text-slate-500">
          <Link href="/" className="hover:text-[#0E5A87]">Home</Link>
          <span>/</span>
          <Link href="/projects" className="hover:text-[#0E5A87]">Projects</Link>
          <span>/</span>
          <span className="text-slate-800">{project.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Main Content */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-blue-50 px-3 py-1 font-Roboto text-xs font-bold text-[#0E5A87]">
                  {(project as any).marketplace_project_categories?.name || 'Construction'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-Roboto text-xs text-slate-400">{project.reference_code}</span>
                  <StatusPill status={project.project_status} />
                </div>
              </div>

              <h1 className="mt-4 font-Jakarta text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {project.title}
              </h1>

              <p className="mt-4 whitespace-pre-line font-Roboto text-sm leading-relaxed text-slate-700 sm:text-base">
                {project.description}
              </p>

              {project.work_required && (
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <h2 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-slate-900">
                    Work Required
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line font-Roboto text-sm text-slate-600">
                    {project.work_required}
                  </p>
                </div>
              )}

              {project.specifications && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h2 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-slate-900">
                    Specifications
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line font-Roboto text-sm text-slate-600">
                    {project.specifications}
                  </p>
                </div>
              )}

              {project.materials_labor_notes && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h2 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-slate-900">
                    Materials &amp; Labour Scope
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line font-Roboto text-sm text-slate-600">
                    {project.materials_labor_notes}
                  </p>
                </div>
              )}

              {/* Public Images */}
              {publicAttachments && publicAttachments.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h2 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-slate-900">
                    Public Site Photos
                  </h2>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {publicAttachments.map((att) => (
                      <div key={att.id} className="overflow-hidden rounded-xl border border-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`${supabaseUrl}/storage/v1/object/public/marketplace-public-media/${att.file_path}`}
                          alt={att.file_name}
                          className="h-48 w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <ReportButtonModal
                  entityType="project"
                  entityId={project.id}
                  label="Report suspicious project"
                />
                <span className="font-Roboto text-xs text-slate-400">
                  Private drawings/specs accessible only after award
                </span>
              </div>
            </div>

            <ProposalSubmissionForm
              projectId={project.id}
              defaultCurrency={project.budget_currency}
              currencies={taxonomies.currencies}
              isAuthenticated={Boolean(viewer.user)}
              isProfessionalComplete={viewer.professionalComplete}
              hasExistingActiveProposal={hasActiveProposal}
              isSavedInitially={isSaved}
              projectSlug={project.slug}
              projectAcceptingProposals={acceptingProposals}
            />
          </div>

          {/* Right Summary Sidebar (Zero Client Contact Info Exposed!) */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div>
                <p className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Budget
                </p>
                <p className="mt-1 font-Jakarta text-xl font-extrabold text-slate-900">
                  {formatBudgetDisplay({
                    budgetType: project.budget_type,
                    currency: project.budget_currency,
                    budgetMin: project.budget_min,
                    budgetMax: project.budget_max,
                  })}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Location
                </p>
                <p className="mt-1 font-Roboto text-sm font-semibold text-slate-800">
                  {[project.locality, project.city, project.state_province, project.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Timeline &amp; Duration
                </p>
                <p className="mt-1 font-Roboto text-sm text-slate-800">
                  {formatTimelineLabel(project.timeline)}
                  {project.expected_duration ? ` · ${project.expected_duration}` : ''}
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Proposals &amp; Published Date
                </p>
                <p className="mt-1 font-Roboto text-sm text-slate-800">
                  {project.proposal_count} proposals · Published{' '}
                  {formatIntlDate(project.published_at || project.created_at)}
                </p>
              </div>

              {acceptingProposals && (
                <a
                  href="#propose"
                  className="block w-full rounded-xl bg-[#C7510C] py-3 text-center font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
                >
                  Submit a Proposal ↓
                </a>
              )}
            </div>
          </aside>
        </div>
      </main>

      <DakiyXFooter />
    </div>
  )
}
