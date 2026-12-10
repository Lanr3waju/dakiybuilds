import Link from 'next/link'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Terms of Service | DakiyX',
  description: 'Marketplace terms governing project publishing, professional proposals, verification badges, and user conduct on DakiyX.',
}

export default async function DakiyXTermsPage() {
  const viewer = await getMarketplaceViewer()

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-4xl px-4 py-12 md:px-8 md:py-16">
        <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
          Marketplace Terms
        </p>
        <h1 className="mt-2 font-Jakarta text-3xl font-extrabold text-slate-900">
          DakiyX Terms of Service
        </h1>
        <div className="mt-8 space-y-6 font-Roboto text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-Jakarta text-lg font-bold text-slate-900">1. Role of DakiyX</h2>
            <p className="mt-1">
              DakiyX is a construction services discovery and proposal marketplace. DakiyX does not process construction payments, guarantee workmanship, or act as a contracting party between clients and construction professionals.
            </p>
          </section>
          <section>
            <h2 className="font-Jakarta text-lg font-bold text-slate-900">2. Verification Badges</h2>
            <p className="mt-1">
              A Verified Credentials badge indicates that submitted certificates or licences were reviewed against platform criteria. It does not imply statutory engineering sign-off or guarantee project outcomes. Clients remain responsible for local compliance checks and contracting directly.
            </p>
          </section>
          <section>
            <h2 className="font-Jakarta text-lg font-bold text-slate-900">3. Free Marketplace Access &amp; Conduct</h2>
            <p className="mt-1">
              Marketplace usage is currently free for both clients and construction professionals. Submitting misleading credentials, duplicate proposal spam, or abusive reviews may result in suspension or permanent removal.
            </p>
          </section>
          <p className="pt-4">
            <Link href="/post-project" className="font-semibold text-[#C7510C] underline">Post a Project</Link> or <Link href="/projects" className="font-semibold text-[#0E5A87] underline">Explore Opportunities</Link>.
          </p>
        </div>
      </main>
      <DakiyXFooter />
    </div>
  )
}
