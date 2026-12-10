import Link from 'next/link'
import { requireMarketplaceUser } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { ProfessionalPortalNav } from '@/components/dakiyx/professional/ProfessionalPortalNav'
import { PortfolioManager } from '@/components/dakiyx/professional/PortfolioManager'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Portfolio | DakiyX Professional Portal',
  robots: { index: false, follow: false },
}

export default async function ProfessionalPortfolioPage() {
  const [viewer, taxonomies] = await Promise.all([
    requireMarketplaceUser({ nextPath: '/professional/portfolio' }),
    getMarketplaceTaxonomies(),
  ])

  const adminSb = createServiceRoleSupabase()
  const { data: items } = viewer.professionalProfileId
    ? await adminSb
        .from('marketplace_professional_portfolios')
        .select('*')
        .eq('professional_id', viewer.professionalProfileId)
        .order('created_at', { ascending: false })
    : { data: [] }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-5xl px-4 py-10 md:px-10">
        <h1 className="mb-6 font-Jakarta text-2xl font-extrabold text-slate-900">
          Portfolio Showcase
        </h1>
        <ProfessionalPortalNav />
        {!viewer.professionalProfileId ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="font-Roboto text-sm text-slate-800">
              Complete your profile setup first before adding portfolio builds.
            </p>
            <Link href="/professional/profile" className="mt-3 inline-block rounded-xl bg-[#0E5A87] px-5 py-2.5 text-xs font-bold text-white">
              Setup Profile →
            </Link>
          </div>
        ) : (
          <PortfolioManager categories={taxonomies.projectCategories} initialItems={items || []} />
        )}
      </main>
      <DakiyXFooter />
    </div>
  )
}
