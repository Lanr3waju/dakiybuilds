import Link from 'next/link'
import Logo from '../components/utils/Logo'
import { ArrowBackRounded, ShieldRounded, VerifiedUserRounded } from '@mui/icons-material'

export const metadata = {
  title: 'Privacy Policy & Data Protection | dakiyBuilds',
  description:
    'dakiyBuilds privacy policy: Contractor project data, blueprints, financial ledgers, and site records confidentiality. Zero AI training on proprietary customer data.',
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-Roboto">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-md md:px-12">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:border-[#0E5A87] hover:text-[#0E5A87] transition-all"
            >
              <ArrowBackRounded fontSize="inherit" />
              <span>Back to Home</span>
            </Link>
            <Logo tone="dark" />
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://dakiybuilds.app/login"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0E5A87] hover:text-[#0E5A87] transition-all"
            >
              Log in
            </a>
            <a
              href="https://dakiybuilds.app/signup"
              className="rounded-lg bg-safety px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-safety/90 transition-all"
            >
              Sign up
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-6 py-12 md:py-20">
        {/* Title Block Header */}
        <div className="flex items-center gap-2 border-b border-line/40 pb-3 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <ShieldRounded fontSize="small" className="text-safety" />
          <span>LEGAL COMPLIANCE // DOCUMENT REF: PRIV-2026-V1</span>
        </div>

        <h1 className="mt-6 font-Jakarta text-3xl font-black uppercase tracking-tight text-concrete md:text-5xl">
          Privacy Policy &amp; <br />
          <span className="text-safety">Data Protection Guarantee</span>
        </h1>
        <p className="mt-3 font-Roboto text-xs text-steel uppercase tracking-widest">
          Effective Date: October 2026 · Rev. 2.1
        </p>

        {/* Executive Guarantee Card */}
        <div className="mt-8 rounded-2xl border border-safety/40 bg-safety/10 p-6 md:p-8">
          <div className="flex items-center gap-2 text-safety font-bold text-sm uppercase tracking-wider">
            <VerifiedUserRounded />
            <span>The Contractor IP &amp; Privacy Pledge</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-concrete">
            In the construction and engineering industry, your architectural plans, subcontractor labor rates, material vendor bids, and change order ledgers are trade secrets. <strong>dakiyBuilds treats your project data as strictly confidential and proprietary.</strong> We never sell, monetize, or train public AI models on your plans, photos, or financial records.
          </p>
        </div>

        <div className="mt-12 space-y-10 text-sm leading-relaxed text-steel">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">01.</span> Information We Collect
            </h2>
            <p>
              When you use dakiyBuilds (via dakiybuilds.com, dakiybuilds.app, or dakiybuilds.online), we collect information necessary to deliver construction management services:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-concrete/90">
              <li><strong>Account Credentials:</strong> Full name, professional email address, company or trading entity name, phone number, and password hashes (managed securely via Supabase Auth).</li>
              <li><strong>Project Data:</strong> Project titles, contract sums, site locations, Gantt schedules, task milestones, daily field logs, crew headcounts, weather telemetry, and uploaded site photographs.</li>
              <li><strong>Financial Ledgers:</strong> Budget line items, disbursement records, vendor invoices, and change order variations you submit into your project registers.</li>
              <li><strong>Usage Telemetry:</strong> Anonymized performance telemetry (via Vercel Analytics) to monitor server uptime, page speed, and marketplace reliability.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">02.</span> How Your Data is Used
            </h2>
            <p>We use your information strictly to:</p>
            <ul className="list-disc pl-5 space-y-1 text-concrete/90">
              <li>Deliver real-time field synchronization between your job site crew and office management.</li>
              <li>Process your project schedules, critical path calculations, and budget balances.</li>
              <li>Generate evening executive summaries and risk forecasts that you can share with clients.</li>
              <li>Dispatch critical task assignment notifications and project briefing emails via Resend.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">03.</span> Artificial Intelligence &amp; Google Gemini Guarantee
            </h2>
            <div className="rounded-xl border border-line/50 bg-panel/70 p-5 space-y-2">
              <p className="text-concrete font-medium">
                dakiyBuilds utilizes Google Gemini enterprise AI APIs to draft evening site briefings and detect schedule risks.
              </p>
              <p>
                <strong>Zero AI Training:</strong> Under our enterprise API configuration, customer project logs, financial numbers, and architectural data submitted for analysis are processed ephemerally. They are <strong>never</strong> retained, cached, or utilized by Google or dakiyBuilds to train or improve foundation AI models.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">04.</span> Data Ownership &amp; Export Rights
            </h2>
            <p>
              <strong>You own 100% of your data.</strong> dakiyBuilds claims zero intellectual property rights over any blueprint drawings, CAD files, photographs, or financial ledgers uploaded to your account.
            </p>
            <p>
              You retain the right to export all daily site logs, budget registers, and change order records to CSV or PDF at any time. If you choose to close your account, you can request full permanent deletion of all project databases and stored files.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">05.</span> Security &amp; Storage Architecture
            </h2>
            <p>
              All data transmitted to and from dakiyBuilds is encrypted in transit using TLS 1.3 cryptographic protocols. Databases and file storage buckets are hosted on enterprise infrastructure with AES-256 encryption at rest, Row-Level Security (RLS) enforcement at the database layer, and isolated workspace boundaries.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">06.</span> Contact &amp; Data Protection Officer
            </h2>
            <p>
              For privacy inquiries, data deletion requests, or compliance audits, please reach out directly:
            </p>
            <div className="rounded-xl border border-line/40 bg-panel/50 p-4 font-Mono text-xs text-concrete space-y-1">
              <div>Entity: dakiyBuilds Technologies</div>
              <div>Email: dakiybuilds@gmail.com</div>
              <div>Phone: +234 070-DakiyBuilds</div>
              <div>Response Time: Within 24 business hours</div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} dakiyBuilds Technologies. All rights reserved.</p>
        <div className="mt-2 flex justify-center gap-4 text-slate-600">
          <Link href="/terms" className="hover:text-[#0E5A87]">Terms of Service</Link>
          <span>·</span>
          <Link href="/" className="hover:text-[#0E5A87]">Home</Link>
        </div>
      </footer>
    </div>
  )
}
