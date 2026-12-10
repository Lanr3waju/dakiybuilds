import { requireMarketplaceUser } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { ProfessionalPortalNav } from '@/components/dakiyx/professional/ProfessionalPortalNav'
import { ProfileEditorForm } from '@/components/dakiyx/professional/ProfileEditorForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Edit Professional Profile | DakiyX',
  robots: { index: false, follow: false },
}

export default async function ProfessionalProfileEditorPage() {
  const [viewer, taxonomies] = await Promise.all([
    requireMarketplaceUser({ nextPath: '/professional/profile' }),
    getMarketplaceTaxonomies(),
  ])

  const adminSb = createServiceRoleSupabase()
  const { data: initialProfile } = viewer.professionalProfileId
    ? await adminSb
        .from('marketplace_professional_profiles')
        .select('*')
        .eq('id', viewer.professionalProfileId)
        .maybeSingle()
    : { data: null }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-4xl px-4 py-10 md:px-10">
        <h1 className="mb-6 font-Jakarta text-2xl font-extrabold text-slate-900">
          Professional Profile Setup
        </h1>
        <ProfessionalPortalNav />
        <ProfileEditorForm
          categories={taxonomies.professionalCategories}
          countries={taxonomies.countries}
          initialProfile={initialProfile}
          defaultName={viewer.account?.full_name || ''}
        />
      </main>
      <DakiyXFooter />
    </div>
  )
}
