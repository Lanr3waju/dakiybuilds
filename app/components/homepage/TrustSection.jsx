'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  EngineeringRounded,
  VerifiedUserRounded,
  FileDownloadOutlined,
  HandshakeOutlined,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'

const trustPillars = [
  {
    icon: EngineeringRounded,
    title: 'Rooted in ground-up project delivery',
    body: 'DakiyBuilds is shaped by direct hands-on construction management experience from foundation excavation to handover—built around the exact daily logs, cost overruns, and crew coordination headaches project managers actually face.',
  },
  {
    icon: FileDownloadOutlined,
    title: 'Full ownership & zero data lock-in',
    body: 'Your budgets, expenditure records, Gantt schedules, documents, and AI reports stay 100% yours. Export clean CSV spreadsheets, PDF executive reports, or Word documents whenever you need.',
  },
  {
    icon: VerifiedUserRounded,
    title: 'Role isolation & transparent audit history',
    body: 'Every variation approval, logged expense, document upload, and Boardroom discussion carries clear accountability—while sensitive margins remain hidden from roles that should not see them.',
  },
]

export default function TrustSection() {
  return (
    <section
      id="trust"
      className="relative w-full border-b border-slate-200/80 bg-slate-50/70 px-4 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <ScrollRevealComponent>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-wider text-slate-600">
                Trust &amp; Engineering Integrity
              </span>
              <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Built honestly for real site teams—no inflated claims or invented case studies.
              </h2>
              <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
                Verified customer case studies and measured site benchmarks will be published here strictly as documented client builds complete. Until then, you can inspect the software directly and onboard on an active job with the founder.
              </p>
            </div>
          </div>
        </ScrollRevealComponent>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {trustPillars.map((pillar, idx) => {
            const Icon = pillar.icon
            return (
              <ScrollRevealComponent key={pillar.title} delay={idx * 80}>
                <div className="card-lift flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#0E5A87]">
                    <Icon fontSize="small" />
                  </div>
                  <h3 className="mt-5 font-Jakarta text-lg font-bold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
                    {pillar.body}
                  </p>
                </div>
              </ScrollRevealComponent>
            )
          })}
        </div>

        {/* Pilot Case Study Callout */}
        <ScrollRevealComponent delay={150}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center md:px-8">
            <div className="flex items-start gap-4">
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0E5A87] sm:flex">
                <HandshakeOutlined />
              </div>
              <div>
                <p className="font-Jakarta text-base font-bold text-slate-900">
                  Managing an active project this quarter?
                </p>
                <p className="mt-1 font-Roboto text-sm text-slate-600">
                  Book a guided walkthrough: we will review your active project schedule, budget structure, and team roles together so you can evaluate DakiyBuilds on real work.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                track('demo_modal_opened', { location: 'trust_cohort_cta' })
                document.getElementById('request_demo_modal')?.showModal()
              }}
              className="shrink-0 cursor-pointer rounded-xl border border-[#0E5A87] bg-white px-5 py-2.5 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] transition-all duration-200 hover:bg-[#0E5A87] hover:text-white"
            >
              Book Guided Setup →
            </button>
          </div>
        </ScrollRevealComponent>
      </div>
    </section>
  )
}
