import Link from 'next/link'
import type { Metadata } from 'next'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { DakiyBuildsBanner } from '@/components/dakiyx/ui/DakiyBuildsBanner'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'How DakiyX Works | Global Construction Marketplace',
  description:
    'Learn how clients publish construction projects without friction, how professionals submit competitive proposals, and how verified awards unlock contact exchange.',
  alternates: { canonical: 'https://dakiybuilds.online/how-it-works' },
}

export default async function HowItWorksPage() {
  const viewer = await getMarketplaceViewer()

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DakiyBuildsBanner variant="strip" />
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-6xl px-4 py-12 md:px-10 md:py-16">
        <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
          Marketplace Guide
        </p>
        <h1 className="mt-2 font-Jakarta text-3xl font-extrabold text-slate-900 sm:text-4xl">
          How DakiyX Connects Construction Clients &amp; Professionals
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-8">
            <span className="rounded-full bg-[#C7510C]/10 px-3 py-1 font-Roboto text-xs font-bold text-[#C7510C]">
              For Project Owners &amp; Clients
            </span>
            <ol className="mt-5 space-y-4 font-Roboto text-sm text-slate-700">
              <li><strong>1. Complete the guided project wizard:</strong> Specify category, scope, location, original budget currency, timeline, and optional plans or photos.</li>
              <li><strong>2. Quick contact verification:</strong> Confirm your email so you receive a private, token-protected link to manage proposals.</li>
              <li><strong>3. Compare proposals side by side:</strong> Review prices, estimated durations, verification badges, portfolios, and ratings.</li>
              <li><strong>4. Explicit award confirmation:</strong> Selecting a winner confirms contact exchange cleanly while closing other active bids.</li>
              <li><strong>5. Rate &amp; review after award:</strong> Leave verified feedback after collaboration.</li>
            </ol>
            <Link
              href="/post-project"
              className="mt-6 inline-block rounded-xl bg-[#C7510C] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#a84309]"
            >
              Post a Project →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 md:p-8">
            <span className="rounded-full bg-blue-100 px-3 py-1 font-Roboto text-xs font-bold text-[#0E5A87]">
              For Architects, Engineers, Builders &amp; Trades
            </span>
            <ol className="mt-5 space-y-4 font-Roboto text-sm text-slate-700">
              <li><strong>1. Register &amp; build your profile:</strong> Individual specialists and contracting companies add skills, experience, biography, and service areas.</li>
              <li><strong>2. Showcase portfolio &amp; upload credentials:</strong> Upload past work photos plus optional licences/registrations for review (you can start bidding even while unverified).</li>
              <li><strong>3. Filter opportunities globally or locally:</strong> Save matching projects and submit detailed methodology + price proposals.</li>
              <li><strong>4. Unlock client contacts upon award:</strong> Receive instant notification and direct client contact info once selected.</li>
              <li><strong>5. Build trusted reputation:</strong> Earn ratings and reviews tied to real awarded builds.</li>
            </ol>
            <Link
              href="/signup"
              className="mt-6 inline-block rounded-xl bg-[#0E5A87] px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0b486d]"
            >
              Join as Professional →
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <DakiyBuildsBanner variant="card" />
        </div>
      </main>
      <DakiyXFooter />
    </div>
  )
}
