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
    name: 'Starter Workspace',
    audience: 'For individual builders, site engineers & first projects',
    priceLabel: '$0',
    priceSub: 'Free self-serve trial account · No credit card needed',
    highlighted: false,
    ctaLabel: 'Start your free trial',
    ctaHref: 'https://dakiybuilds.app/login?mode=signup',
    ctaType: 'link',
    features: [
      'Project setup with currency, dates & contract value',
      'Category budgets & receipt-backed expenditure tracking',
      'Daily site logs with automatic weather snapshots',
      'Trade schedule & Critical Path Gantt view',
      'Searchable Document Vault for drawings & receipts',
      'Full free access to DakiyCalculator material estimators',
    ],
  },
  {
    name: 'Founder Cohort Team Rollout',
    audience: 'For contracting firms, multi-site managers & consultants',
    priceLabel: 'Complimentary Setup',
    priceSub: 'Free onboarding for pre-launch founder cohort members',
    highlighted: true,
    ctaLabel: 'Book a 1-on-1 demo',
    ctaType: 'demo',
    features: [
      '1-on-1 founder walkthrough loading your active build',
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
              Pricing &amp; Getting Started
            </span>
            <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Clear who it is built for, what you pay today, and everything included.
            </h2>
            <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
              Start running your own project workspace free with no credit card required—or book a guided setup where our team loads your first live job and trains your supervisors.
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
                    {plan.highlighted && (
                      <span className="rounded-full bg-[#0E5A87] px-3 py-1 font-Roboto text-[10px] font-bold uppercase tracking-wider text-white">
                        Recommended For Teams
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 font-Roboto text-sm text-slate-600">
                    {plan.audience}
                  </p>

                  <div className="mt-6 border-y border-slate-200 py-5">
                    <p className="font-Jakarta text-3xl font-extrabold text-slate-900">
                      {plan.priceLabel}
                    </p>
                    <p className="mt-1 font-Roboto text-xs font-medium text-slate-500">
                      {plan.priceSub}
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
                      onClick={() => track('pricing_start_trial_clicked')}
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

        {/* Transparent subscription policy & free calculator bar */}
        <ScrollRevealComponent delay={120}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:flex-row sm:items-center">
            <p className="font-Roboto text-xs leading-relaxed text-slate-600 sm:text-sm">
              <strong className="text-slate-900">Transparent policy:</strong> Pre-launch founder cohort members receive complimentary setup. When paid commercial plans roll out, teams get advance notice, cancel-anytime terms, and full 30-day data export.
            </p>
            <a
              href="https://dakiybuilds.online"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-Roboto text-xs font-bold text-slate-800 transition-colors hover:border-[#0E5A87] hover:text-[#0E5A87]"
            >
              <CalculateRounded style={{ fontSize: 16 }} className="text-[#C7510C]" />
              <span>Use Free Calculators ($0)</span>
            </a>
          </div>
        </ScrollRevealComponent>
      </div>
    </section>
  )
}
