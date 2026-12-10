import Link from 'next/link'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import crypto from 'node:crypto'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatBudgetDisplay, formatIntlDate } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'
import { ClientProposalComparison } from '@/components/dakiyx/client/ClientProposalComparison'
import { ReviewForm } from '@/components/dakiyx/reviews/ReviewForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Manage Project & Proposals | DakiyX Client Portal',
  robots: { index: false, follow: false },
}

export default async function ClientProjectManagePage({
  params,
}: {
  params: { id: string }
}) {
  const viewer = await getMarketplaceViewer()
  const adminSb = createServiceRoleSupabase()

  let guestIdentityId: string | null = null
  const guestToken = (await cookies()).get('dakiyx_guest_token')?.value
  if (guestToken) {
    const hash = crypto.createHash('sha256').update(guestToken).digest('hex')
    const { data: tok } = await adminSb
      .from('marketplace_guest_access_tokens')
      .select('guest_identity_id, expires_at, revoked_at')
      .eq('token_hash', hash)
      .is('revoked_at', null)
      .maybeSingle()
    if (tok && new Date(tok.expires_at).getTime() > Date.now()) {
      guestIdentityId = tok.guest_identity_id
    }
  }

  const { data: project } = await adminSb
    .from('marketplace_projects')
    .select('*, marketplace_project_categories(name)')
    .eq('id', params.id)
    .maybeSingle()

  if (!project) notFound()

  const authorized =
    (viewer.user && project.client_user_id === viewer.user.id) ||
    (guestIdentityId && project.guest_identity_id === guestIdentityId)

  if (!authorized) {
    redirect('/client')
  }

  const [{ data: proposals }, { data: contactRelease }] = await Promise.all([
    adminSb
      .from('marketplace_proposals')
      .select(
        '*, marketplace_professional_profiles(id, slug, display_name, business_name, city, country, experience_years, verification_status, marketplace_accounts(rating_avg, rating_count))'
      )
      .eq('project_id', project.id)
      .neq('proposal_status', 'draft')
      .order('created_at', { ascending: false }),
    adminSb
      .from('marketplace_contact_releases')
      .select('*')
      .eq('project_id', project.id)
      .eq('award_status', 'active')
      .maybeSingle(),
  ])

  let alreadyReviewed = false
  if (contactRelease) {
    const { data: rev } = await adminSb
      .from('marketplace_reviews')
      .select('id')
      .eq('contact_release_id', contactRelease.id)
      .eq('reviewer_role', 'client')
      .maybeSingle()
    alreadyReviewed = Boolean(rev)
  }

  const proContact = contactRelease?.professional_contact_snapshot as any

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-10 space-y-8">
        <div>
          <Link href="/client" className="font-Roboto text-xs font-semibold text-[#0E5A87] hover:underline">
            ← Back to My Projects
          </Link>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-Roboto text-xs font-bold text-[#0E5A87]">{project.reference_code}</span>
                <StatusPill status={project.project_status} />
                <span className="rounded bg-slate-100 px-2 py-0.5 font-Roboto text-[11px] text-slate-600">
                  Moderation: {project.moderation_status}
                </span>
              </div>
              <h1 className="mt-2 font-Jakarta text-2xl font-extrabold text-slate-900">{project.title}</h1>
              <p className="mt-1 font-Roboto text-xs text-slate-500">
                {(project as any).marketplace_project_categories?.name} · {[project.city, project.country].filter(Boolean).join(', ')} ·{' '}
                {formatBudgetDisplay({
                  budgetType: project.budget_type,
                  currency: project.budget_currency,
                  budgetMin: project.budget_min,
                  budgetMax: project.budget_max,
                })}
              </p>
            </div>
            <Link
              href={`/projects/${project.slug}`}
              className="rounded-xl border border-slate-300 px-4 py-2 font-Roboto text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Public Listing →
            </Link>
          </div>
        </div>

        {/* Awarded Contact Card + Bidirectional Client Review + DakiyBuilds Demo CTA */}
        {contactRelease && proContact && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-emerald-800">
                Awarded Professional Contact Details (Released {formatIntlDate(contactRelease.released_at)})
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 font-Roboto text-sm text-emerald-950 sm:grid-cols-4">
                <div><strong>Name / Firm:</strong> {proContact.business_name || proContact.display_name}</div>
                <div><strong>Email:</strong> {proContact.email}</div>
                <div><strong>Phone:</strong> {proContact.phone || '—'}</div>
                <div><strong>Location:</strong> {[proContact.city, proContact.country].filter(Boolean).join(', ')}</div>
              </div>
            </div>

            <ReviewForm
              contactReleaseId={contactRelease.id}
              targetLabel={proContact.business_name || proContact.display_name || 'the Professional'}
              alreadyReviewed={alreadyReviewed}
            />

            <DakiyBuildsBanner
              variant="card"
              headline="Awarded your build? Manage execution cleanly with DakiyBuilds."
              description="Keep track of budgets, supplier receipts, Gantt schedules, site daily logs, and automated AI project briefings right from Day 1—book a walkthrough with our team."
            />
          </div>
        )}

        <ClientProposalComparison
          projectId={project.id}
          projectStatus={project.project_status}
          proposals={proposals || []}
        />
      </main>

      <DakiyXFooter />
    </div>
  )
}
