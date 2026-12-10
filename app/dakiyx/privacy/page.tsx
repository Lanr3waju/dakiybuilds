import Link from 'next/link'
import { DakiyXHeader } from '@/components/dakiyx/layout/DakiyXHeader'
import { DakiyXFooter } from '@/components/dakiyx/layout/DakiyXFooter'
import { getMarketplaceViewer } from '@/lib/dakiyx/auth'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Privacy Policy | DakiyX',
  description: 'How DakiyX protects client project documents, contact information, and professional credentials.',
}

export default async function DakiyXPrivacyPage() {
  const viewer = await getMarketplaceViewer()

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <DakiyXHeader viewer={viewer} />
      <main className="mx-auto max-w-4xl px-4 py-12 md:px-8 md:py-16">
        <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87]">
          Legal &amp; Data Protection
        </p>
        <h1 className="mt-2 font-Jakarta text-3xl font-extrabold text-slate-900">
          DakiyX Privacy Policy
        </h1>
        <div className="mt-8 space-y-6 font-Roboto text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-Jakarta text-lg font-bold text-slate-900">1. Contact Information Isolation</h2>
            <p className="mt-1">
              Client and professional email addresses, phone numbers, and private street addresses are never displayed in public project listings or directory searches. Contact exchange occurs only after an explicit project award confirmation.
            </p>
          </section>
          <section>
            <h2 className="font-Jakarta text-lg font-bold text-slate-900">2. Credential &amp; Private Document Access</h2>
            <p className="mt-1">
              Professional registration certificates, licences, and private tender drawings are stored in private storage and accessed exclusively via expiring server-authorized signed URLs for the document owner and authorized verification/moderation administrators.
            </p>
          </section>
          <section>
            <h2 className="font-Jakarta text-lg font-bold text-slate-900">3. Audit &amp; Security Logs</h2>
            <p className="mt-1">
              Contact releases, verification decisions, and moderation actions are preserved in append-only audit logs for dispute resolution and fraud prevention.
            </p>
          </section>
          <p className="pt-4">
            Questions? Contact <a href="mailto:dakiybuilds@gmail.com" className="font-semibold text-[#0E5A87] underline">dakiybuilds@gmail.com</a> or return to <Link href="/" className="font-semibold text-[#C7510C] underline">DakiyX Home</Link>.
          </p>
        </div>
      </main>
      <DakiyXFooter />
    </div>
  )
}
