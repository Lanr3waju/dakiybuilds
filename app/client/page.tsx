import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import crypto from 'node:crypto'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { formatBudgetDisplay } from '@/lib/dakiyx/format'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { StatusPill } from '@/components/dakiyx/ui/StatusBadge'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Client Project Dashboard | DakiyX',
  robots: { index: false, follow: false },
}

export default async function ClientDashboardPage({
  searchParams,
}: {
  searchParams?: { token?: string; error?: string }
}) {
  // Exchange URL ?token= safely via route handler so HttpOnly cookie is set and URL stays clean
  if (searchParams?.token) {
    redirect(`/api/dakiyx/guest/session?token=${encodeURIComponent(searchParams.token)}`)
  }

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

  if (!viewer.user && !guestIdentityId) {
    return (
      <div className="min-h-screen bg-slate-50/50 text-slate-900">
        <DakiyXHeader viewer={viewer} />
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <h1 className="font-Jakarta text-2xl font-extrabold text-slate-900">
            Client Project Management Portal
          </h1>
          <p className="mt-2 font-Roboto text-sm text-slate-600">
            {searchParams?.error
              ? 'Your guest access link is invalid or expired. Sign in or open the link from your confirmation email.'
              : 'Sign in with your client account, use your secure project management link, or publish a new project.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login?next=/client"
              className="rounded-xl bg-[#0E5A87] px-6 py-3 font-Roboto text-xs font-bold uppercase text-white"
            >
              Sign In
            </Link>
            <Link
              href="/post-project"
              className="rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase text-white"
            >
              Post a Project
            </Link>
          </div>
        </main>
        <DakiyXFooter />
      </div>
    )
  }

  let projectsQuery = adminSb
    .from('marketplace_projects')
    .select('*, marketplace_project_categories(name)')
    .order('created_at', { ascending: false })

  if (viewer.user && guestIdentityId) {
    projectsQuery = projectsQuery.or(
      `client_user_id.eq.${viewer.user.id},guest_identity_id.eq.${guestIdentityId}`
    )
  } else if (viewer.user) {
    projectsQuery = projectsQuery.eq('client_user_id', viewer.user.id)
  } else if (guestIdentityId) {
    projectsQuery = projectsQuery.eq('guest_identity_id', guestIdentityId)
  }

  const { data: projects } = await projectsQuery

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
              Client Workspace
            </p>
            <h1 className="mt-1 font-Jakarta text-2xl font-extrabold text-slate-900 sm:text-3xl">
              My Construction Projects
            </h1>
          </div>
          <Link
            href="/post-project"
            className="rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
          >
            + Post Another Project
          </Link>
        </div>

        {projects && projects.length > 0 ? (
          <div className="space-y-4">
            {projects.map((p: any) => (
              <Link
                key={p.id}
                href={`/client/projects/${p.id}`}
                className="card-lift flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-[#0E5A87]/40 md:flex-row md:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-Roboto text-xs font-bold text-[#0E5A87]">
                      {p.reference_code}
                    </span>
                    <StatusPill status={p.project_status} />
                  </div>
                  <h2 className="mt-1.5 font-Jakarta text-lg font-bold text-slate-900">{p.title}</h2>
                  <p className="mt-1 font-Roboto text-xs text-slate-500">
                    {p.marketplace_project_categories?.name} · {[p.city, p.country].filter(Boolean).join(', ')} ·{' '}
                    {formatBudgetDisplay({
                      budgetType: p.budget_type,
                      currency: p.budget_currency,
                      budgetMin: p.budget_min,
                      budgetMax: p.budget_max,
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-right font-Roboto text-xs">
                  <div>
                    <p className="font-Jakarta text-lg font-extrabold text-slate-900">
                      {p.proposal_count}
                    </p>
                    <p className="text-slate-500">Proposals</p>
                  </div>
                  <span className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-[#0E5A87]">
                    Manage →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-Jakarta text-lg font-bold text-slate-900">
              You have not published any projects yet
            </p>
            <Link
              href="/post-project"
              className="mt-4 inline-block rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase text-white"
            >
              Publish Your First Project →
            </Link>
          </div>
        )}

        <div className="mt-10">
          <DakiyBuildsBanner variant="card" />
        </div>
      </main>

      <DakiyXFooter />
    </div>
  )
}
