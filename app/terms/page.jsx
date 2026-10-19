import Link from 'next/link'
import Logo from '../components/utils/Logo'
import { ArrowBackRounded, GavelRounded, VerifiedUserRounded } from '@mui/icons-material'

export const metadata = {
  title: 'Terms of Service | dakiyBuilds',
  description:
    'dakiyBuilds terms of service: Master SaaS agreement, contractor data ownership, software licensing, and operational disclaimers.',
}

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-canvas text-concrete font-Roboto">
      {/* Top Navigation Bar */}
      <header className="border-b border-line/40 bg-panel/70 px-6 py-4 backdrop-blur md:px-12">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg border border-line/40 bg-canvas/60 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-steel hover:border-chalk hover:text-chalk transition-all"
            >
              <ArrowBackRounded fontSize="inherit" />
              <span>Back to Home</span>
            </Link>
            <Logo tone="light" />
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://dakiybuilds.app/login"
              className="rounded-lg border border-line/40 bg-panel px-3.5 py-1.5 text-xs font-semibold text-concrete hover:border-chalk hover:text-chalk transition-all"
            >
              Log in
            </a>
            <a
              href="https://dakiybuilds.app/signup"
              className="rounded-lg bg-safety px-3.5 py-1.5 text-xs font-bold text-white shadow hover:bg-safety/90 transition-all"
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
          <GavelRounded fontSize="small" className="text-safety" />
          <span>LEGAL COMPLIANCE // DOCUMENT REF: TERMS-2026-V1</span>
        </div>

        <h1 className="mt-6 font-Jakarta text-3xl font-black uppercase tracking-tight text-concrete md:text-5xl">
          Terms of Service &amp; <br />
          <span className="text-safety">Master Subscription Agreement</span>
        </h1>
        <p className="mt-3 font-Roboto text-xs text-steel uppercase tracking-widest">
          Effective Date: October 2026 · Rev. 2.1
        </p>

        {/* Highlight Card */}
        <div className="mt-8 rounded-2xl border border-line/50 bg-panel/70 p-6 md:p-8">
          <div className="flex items-center gap-2 text-chalk font-bold text-sm uppercase tracking-wider">
            <VerifiedUserRounded />
            <span>Plain-English Summary</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-steel">
            dakiyBuilds provides cloud software to help contractors, engineers, and project managers organize site logs, schedules, and budgets. You own your project drawings and records 100%. We provide the platform, maintain high uptime and security, and never hold your data hostage.
          </p>
        </div>

        <div className="mt-12 space-y-10 text-sm leading-relaxed text-steel">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">01.</span> Agreement to Terms
            </h2>
            <p>
              By accessing or using dakiyBuilds across our web applications (dakiybuilds.com, dakiybuilds.app, and dakiybuilds.online), you agree to be bound by these Terms of Service. If you are entering into this agreement on behalf of a construction firm, contracting company, or other legal entity, you represent that you possess the legal authority to bind that entity.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">02.</span> Scope of Software Service
            </h2>
            <p>
              dakiyBuilds is an administrative, organizational, and collaboration tool designed for construction project management, field daily reporting, schedule visualization, budget tracking, and AI-assisted summary drafting.
            </p>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-concrete space-y-1">
              <strong className="text-amber-400 uppercase tracking-wider">Professional Engineering Notice:</strong>
              <p>
                dakiyBuilds provides administrative tools and estimators. It does not provide professional structural, architectural, MEP, or civil engineering sign-offs. All building decisions, load-bearing calculations, and safety certifications must be reviewed and stamped by duly licensed professional engineers and architects in accordance with local municipal building codes.
              </p>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">03.</span> User Accounts &amp; Security
            </h2>
            <p>
              You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use or security breach.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">04.</span> Intellectual Property &amp; Content Ownership
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-concrete/90">
              <li><strong>Your Content:</strong> You retain complete and exclusive ownership of all project schedules, daily logs, photographs, blueprints, CAD drawings, change orders, and financial data you upload. We claim no intellectual property rights over your project assets.</li>
              <li><strong>Our Platform:</strong> dakiyBuilds and its proprietary code, visual layouts, drafting design system, and algorithms remain the exclusive intellectual property of dakiyBuilds Technologies.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">05.</span> Free Construction Tools &amp; Calculators
            </h2>
            <p>
              Tools hosted on dakiybuilds.online are made available to the global construction community free of charge. Calculations (concrete volume, rebar tonnage, block counts, mortar batches) are based on standard industry material constants and are intended as preliminary planning estimates. Contractors should always account for site wastage, uneven excavation depths, and specific supplier tolerances.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">06.</span> Subscriptions, Upgrades, &amp; Cancellation
            </h2>
            <p>
              Pre-launch founder cohort members receive complimentary onboarding and free setup. When paid tier subscriptions are activated, charges will be billed on a recurring monthly or annual basis. You may cancel your subscription at any time without penalty. Upon cancellation, your project data remains accessible for export for 30 calendar days.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">07.</span> Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by applicable law, dakiyBuilds Technologies shall not be liable for any indirect, incidental, punitive, or consequential damages resulting from job site delays, subcontractor disputes, structural defects, or weather-induced project disruptions. In all events, our total aggregate liability shall not exceed the total fees paid by you to dakiyBuilds in the 12 months preceding the claim.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="font-Jakarta text-xl font-bold uppercase text-concrete flex items-center gap-2">
              <span className="text-safety font-Mono text-sm">08.</span> Governing Law &amp; Legal Inquiries
            </h2>
            <p>
              These Terms shall be governed and interpreted in accordance with the laws applicable to commercial software agreements. Inquiries regarding legal terms may be addressed to:
            </p>
            <div className="rounded-xl border border-line/40 bg-panel/50 p-4 font-Mono text-xs text-concrete space-y-1">
              <div>Entity: dakiyBuilds Technologies</div>
              <div>Legal Counsel Contact: dakiybuilds@gmail.com</div>
              <div>Phone: +234 070-DakiyBuilds</div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-line/40 bg-canvas py-8 text-center text-xs text-steel">
        <p>© {new Date().getFullYear()} dakiyBuilds Technologies. All rights reserved.</p>
        <div className="mt-2 flex justify-center gap-4 text-steel">
          <Link href="/privacy" className="hover:text-chalk">Privacy Policy</Link>
          <span>·</span>
          <Link href="/" className="hover:text-chalk">Home</Link>
        </div>
      </footer>
    </div>
  )
}
