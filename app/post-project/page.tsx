import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { getMarketplaceTaxonomies } from '@/lib/dakiyx/taxonomies'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'
import { PostProjectWizard } from '@/components/dakiyx/projects/PostProjectWizard'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Post a Construction Project | DakiyX',
  description:
    'Publish your building, renovation, structural, or trade project on DakiyX in minutes and receive proposals from construction professionals worldwide.',
  alternates: { canonical: 'https://dakiybuilds.online/post-project' },
}

export default async function PostProjectPage() {
  const [viewer, taxonomies] = await Promise.all([
    getMarketplaceViewer(),
    getMarketplaceTaxonomies(),
  ])

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />

      <main className="mx-auto max-w-6xl px-4 py-10 md:px-10 md:py-14">
        <div className="mb-8 text-center">
          <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
            Client Project Publishing
          </p>
          <h1 className="mt-2 font-Jakarta text-3xl font-extrabold text-slate-900">
            Post a Construction Project
          </h1>
          <p className="mx-auto mt-2 max-w-2xl font-Roboto text-sm text-slate-600">
            Guided step-by-step setup—no registration required up front. Your contact info stays private until you award a proposal.
          </p>
        </div>

        <PostProjectWizard
          categories={taxonomies.projectCategories}
          countries={taxonomies.countries}
          currencies={taxonomies.currencies}
          authenticatedUserEmail={viewer.user?.email || null}
          authenticatedUserName={viewer.account?.full_name || null}
        />
      </main>

      <DakiyXFooter />
    </div>
  )
}
