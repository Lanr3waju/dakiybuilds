'use client'

import {
  ArrowForwardRounded,
  CalculateRounded,
  CheckCircleRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'
import ScrollRevealComponent from './ScrollRevealComponent'

const plans = [
  {
    name: 'Project Workspace',
    audience: 'For individual builders, site engineers & single-site teams',
    tierBadge: 'Single Build',
    subtitle: 'Tailored onboarding per active project',
    highlighted: false,
    ctaLabel: 'Get Started',
    ctaHref: 'https://dakiybuilds.app/login?mode=signup',
    ctaType: 'link',
    features: [
      'Full project setup with currency, dates & contract sum tracking',
      'Category budgets & receipt-backed expenditure ledger',
      'Daily site logs with automatic weather snapshots',
      'Trade schedule, Critical Path Gantt & MS Project XML import',
      'Searchable Document Vault for drawings, contracts & receipts',
      'Role-based access controls across project collaborators',
    ],
  },
  {
    name: 'Contractor & Firm Rollout',
    audience: 'For contracting firms, multi-site managers & consultants',
    tierBadge: 'Multi-Site & Teams',
    subtitle: 'Custom firm pricing based on project scope & team size',
    highlighted: true,
    ctaLabel: 'Book a 1-on-1 demo',
    ctaType: 'demo',
    features: [
      'Guided 1-on-1 onboarding loading your active builds & budgets',
      'AI Project Intelligence: Daily Summaries, Forecasting & Reports',
      'Project-Aware Chatbot grounded in your live job data',
      'Dedicated Team Boardrooms & automated task assignment alerts',
      'Granular role & per-person permission controls (6 role presets)',
      '1-click PDF, Word (.doc), & CSV exports with zero lock-in',
    ],
  },
]

export default function PricingAndConversionSection() {
  return (
    <section
      id="pricing"
      className="relative w-full bg-white px-4 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <ScrollRevealComponent>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-wider text-[#0E5A87]">
              Plans &amp; Getting Started
            </span>
            <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Clear who it is built for, how subscriptions work, and everything included.
            </h2>
            <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
              Pricing scales with active projects and team coordination needs. Book a walkthrough for a tailored quote or create your account to begin setting up your workspace.
            </p>
          </div>
        </ScrollRevealComponent>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {plans.map((plan, idx) => (
            <ScrollRevealComponent key={plan.name} delay={idx * 90}>
              <div
                className={`card-lift flex h-full flex-col justify-between rounded-2xl border p-7 shadow-sm md:p-9 ${
                  plan.highlighted
                    ? 'border-[#0E5A87] bg-slate-50/60 ring-1 ring-[#0E5A87]/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-Jakarta text-xl font-bold text-slate-900">
                      {plan.name}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 font-Roboto text-[10px] font-bold uppercase tracking-wider ${
                        plan.highlighted
                          ? 'bg-[#0E5A87] text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {plan.tierBadge}
                    </span>
                  </div>

                  <p className="mt-1.5 font-Roboto text-sm text-slate-600">
                    {plan.audience}
                  </p>

                  <div className="mt-6 border-y border-slate-200 py-4">
                    <p className="font-Jakarta text-lg font-bold text-slate-900">
                      {plan.subtitle}
                    </p>
                  </div>

                  <p className="mt-6 font-Roboto text-xs font-bold uppercase tracking-wider text-slate-500">
                    What you get
                  </p>

                  <ul className="mt-3 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 font-Roboto text-sm text-slate-700"
                      >
                        <CheckCircleRounded
                          style={{ fontSize: 18 }}
                          className={`mt-0.5 shrink-0 ${
                            plan.highlighted ? 'text-[#0E5A87]' : 'text-[#C7510C]'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  {plan.ctaType === 'demo' ? (
                    <button
                      type="button"
                      onClick={() => {
                        track('demo_modal_opened', { location: 'pricing_team_cta' })
                        document.getElementById('request_demo_modal')?.showModal()
                      }}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0E5A87] px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-300 hover:bg-[#0b486d]"
                    >
                      <span>{plan.ctaLabel}</span>
                      <ArrowForwardRounded fontSize="small" />
                    </button>
                  ) : (
                    <a
                      href={plan.ctaHref}
                      onClick={() => track('pricing_get_started_clicked')}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C7510C] px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-300 hover:bg-[#a84309]"
                    >
                      <span>{plan.ctaLabel}</span>
                      <ArrowForwardRounded fontSize="small" />
                    </a>
                  )}
                </div>
              </div>
            </ScrollRevealComponent>
          ))}
        </div>

        {/* Subscription terms & companion calculator bar */}
        <ScrollRevealComponent delay={120}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center">
            <p className="font-Roboto text-xs leading-relaxed text-slate-600 sm:text-sm">
              <strong className="text-slate-900">Flexible subscription terms:</strong> Billed monthly or annually with cancel-anytime terms, zero lock-in, and full 30-day data export if you ever leave.
            </p>
            <a
              href="https://dakiybuilds.online"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-Roboto text-xs font-bold text-slate-800 transition-colors hover:border-[#0E5A87] hover:text-[#0E5A87]"
            >
              <CalculateRounded style={{ fontSize: 16 }} className="text-[#C7510C]" />
              <span>Open Free Calculators</span>
            </a>
          </div>
        </ScrollRevealComponent>
      </div>
    </section>
  )
}
