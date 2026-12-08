'use client'

import { useState } from 'react'
import {
  AutoAwesome,
  SummarizeRounded,
  TimelineRounded,
  AssessmentOutlined,
  ChatBubbleOutlineRounded,
  PictureAsPdfRounded,
  DescriptionRounded,
  CheckCircleRounded,
  WarningAmberRounded,
  SendRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'
import ScrollRevealComponent from './ScrollRevealComponent'

const FORECAST_EXAMPLES = {
  week: {
    label: 'This Week',
    badge: 'AT RISK',
    badgeClass: 'border-amber-200 bg-amber-50 text-[#C7510C]',
    summary:
      'Level 2 formwork is tracking on pace, but electrical first-fix conduit delivery is delayed 2 days, placing Friday slab inspection at risk.',
    milestone: 'Level 2 Electrical Rough-In',
    dueDate: 'Friday, Nov 14',
    action:
      'Manager action: Re-sequence West Wing conduit bay first and instruct concrete crew to hold East Wing soffit closing until inspection clears.',
    risks: [
      { severity: 'HIGH', text: 'Conduit supplier delay narrows slab pour buffer to 18 hours.' },
      { severity: 'MEDIUM', text: 'Heavy rain forecast Thursday afternoon affects outdoor curing.' },
    ],
  },
  month: {
    label: 'This Month',
    badge: 'ON TRACK',
    badgeClass: 'border-blue-200 bg-blue-50 text-[#0E5A87]',
    summary:
      'Monthly burn rate aligns with structural progress at 68%. Two variation orders raised net contract sum by $14,200 with healthy cash reserve.',
    milestone: 'Superstructure Roof Beam Pour',
    dueDate: 'Nov 30',
    action:
      'Manager action: Lock steel truss fabricator deposit this week to preserve zero slack on December roofing window.',
    risks: [
      { severity: 'LOW', text: 'Steel rate fluctuation on secondary purlins (variance within contingency).' },
    ],
  },
  project: {
    label: 'Whole Project',
    badge: 'ON TRACK',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    summary:
      'Current pace projects practical completion 4 days ahead of contractual handover date provided MEP rough-ins close within November.',
    milestone: 'Final MEP Commissioning & Handover',
    dueDate: 'Jan 28',
    action:
      'Manager action: Maintain weekly milestone reviews across MEP and plastering trades during December holidays.',
    risks: [
      { severity: 'MEDIUM', text: 'Public holiday crew slowdown can reduce finish output unless scheduled early.' },
    ],
  },
}

const CHAT_QA = [
  {
    id: 'overdue',
    question: 'Which tasks are overdue on this project?',
    answer:
      '2 schedule tasks are currently overdue: (1) "Main Distribution Board Conduit Routing" — due 3 days ago, currently at 75% (Assigned: Electrical Team); (2) "Boundary Drainage Sump Proofing" — due yesterday, currently at 40% (Assigned: Civil Crew). Neither blocks today\'s concrete batching, but conduit routing blocks Friday\'s Level 2 slab pour.',
    sources: ['Live Project Schedule', 'Task Assignments', 'Latest Daily Logs'],
  },
  {
    id: 'budget',
    question: 'How much Material budget is left after this week’s spend?',
    answer:
      'Material budget allocated is $195,000. Total logged material expenditure stands at $142,000 (72.8%), leaving $53,000 remaining—including today’s $3,920 cement consignment entry.',
    sources: ['Budget Allocations', 'Expenditure Ledger'],
  },
  {
    id: 'logs',
    question: 'What did the site supervisor log yesterday?',
    answer:
      'Yesterday\'s site log noted 14 masonry staff and 6 steel fixers on site under clear weather (31°C). Completed rebar tying on Grid B–D and flagged pending delivery of 25mm conduit pipes before Thursday inspection.',
    sources: ['Site Daily Logs', 'Weather Snapshot'],
  },
]

export default function AIIntelligenceSection() {
  const [forecastHorizon, setForecastHorizon] = useState('week')
  const [activeChatId, setActiveChatId] = useState('overdue')
  const [reportDepth, setReportDepth] = useState('summary')

  const activeForecast = FORECAST_EXAMPLES[forecastHorizon]
  const activeChat = CHAT_QA.find((q) => q.id === activeChatId) || CHAT_QA[0]

  return (
    <section
      id="ai-intelligence"
      className="relative w-full border-b border-slate-200/80 bg-white px-4 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <ScrollRevealComponent>
          <div className="max-w-3xl text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-wider text-[#0E5A87]">
              <AutoAwesome style={{ fontSize: 14 }} />
              AI Project Intelligence
            </span>
            <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Four practical AI tools built on your real project records—ordered by immediate daily impact.
            </h2>
            <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
              No generic chatbots disconnected from the site. Every summary, forecast, report, and answer reads directly from your logged schedule, budgets, site notes, and weather context.
            </p>
          </div>
        </ScrollRevealComponent>

        {/* Priority 1 & Priority 2: Flagship Two-Column Prominence */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 1. AUTOMATIC DAILY SUMMARIES */}
          <ScrollRevealComponent className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-[#0E5A87]/40 hover:shadow-md md:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#0E5A87]">
                    <SummarizeRounded style={{ fontSize: 16 }} />
                    <span>01 · AUTOMATIC DAILY SUMMARIES</span>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-Roboto text-[11px] font-medium text-slate-500">
                    Generated Daily &amp; Weekly
                  </span>
                </div>

                <h3 className="mt-5 font-Jakarta text-xl font-bold text-slate-900 sm:text-2xl">
                  Raw site activity turned into a crisp morning briefing.
                </h3>
                <p className="mt-2.5 font-Roboto text-sm leading-relaxed text-slate-600">
                  Stop reading through 40 chat messages every morning. DakiyBuilds automatically condenses yesterday&apos;s daily logs, budget entries, and task progress into one clear update.
                </p>

                {/* Concrete Input -> Output Visual */}
                <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex flex-wrap items-center gap-2 font-Roboto text-[11px] text-slate-500">
                    <span className="font-semibold uppercase tracking-wider text-slate-700">Input captured:</span>
                    <span className="rounded-md bg-white px-2 py-0.5 border border-slate-200">3 Daily Site Logs</span>
                    <span className="rounded-md bg-white px-2 py-0.5 border border-slate-200">2 Expense Receipts</span>
                    <span className="rounded-md bg-white px-2 py-0.5 border border-slate-200">4 Schedule Updates</span>
                  </div>

                  <div className="rounded-xl border border-blue-200/80 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="font-Roboto text-[11px] font-bold uppercase tracking-wider text-[#0E5A87]">
                        Daily Executive Summary
                      </span>
                      <span className="font-Roboto text-[11px] text-slate-400">Auto-generated 06:00 AM</span>
                    </div>
                    <p className="mt-2.5 font-Roboto text-xs leading-relaxed text-slate-700 sm:text-sm">
                      &ldquo;Formwork &amp; rebar completed on Grid B–D (20 workers on site, clear weather). Cement purchase ($3,920) logged under Materials. Watch: Electrical conduit routing slipped 2 days—confirm delivery status before Friday slab inspection.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>

          {/* 2. PROJECT FORECASTING */}
          <ScrollRevealComponent delay={80} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-[#0E5A87]/40 hover:shadow-md md:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#C7510C]">
                    <TimelineRounded style={{ fontSize: 16 }} />
                    <span>02 · PROJECT FORECASTING</span>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    {Object.entries(FORECAST_EXAMPLES).map(([key, item]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setForecastHorizon(key)
                          track('ai_forecast_horizon_clicked', { horizon: key })
                        }}
                        className={`cursor-pointer rounded-md px-2.5 py-1 font-Roboto text-[11px] font-semibold transition-all duration-200 ${
                          forecastHorizon === key
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <h3 className="mt-5 font-Jakarta text-xl font-bold text-slate-900 sm:text-2xl">
                  Predict schedule risks early—and see what to do next.
                </h3>
                <p className="mt-2.5 font-Roboto text-sm leading-relaxed text-slate-600">
                  Run Day, Week, Month, Year, or Whole-Project feasibility checks against task velocity, spend rate, local holidays, and weather forecasts before a minor slip stalls four trades.
                </p>

                {/* Concrete Forecast Output */}
                <div key={forecastHorizon} className="panel-enter mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-md border px-2.5 py-0.5 font-Roboto text-[11px] font-bold uppercase tracking-wider ${activeForecast.badgeClass}`}>
                      {activeForecast.badge}
                    </span>
                    <span className="font-Roboto text-xs text-slate-500">
                      Next Milestone: <strong className="text-slate-800">{activeForecast.milestone}</strong> ({activeForecast.dueDate})
                    </span>
                  </div>

                  <p className="font-Roboto text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {activeForecast.summary}
                  </p>

                  <div className="space-y-1.5">
                    {activeForecast.risks.map((risk, idx) => (
                      <div key={idx} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-Roboto text-xs text-slate-700">
                        <WarningAmberRounded style={{ fontSize: 15 }} className="mt-0.5 shrink-0 text-[#C7510C]" />
                        <span>
                          <strong className="text-slate-900">{risk.severity}:</strong> {risk.text}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2 font-Roboto text-xs text-[#112B49]">
                    <strong>{activeForecast.action}</strong>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* Priority 3 & Priority 4: Secondary Row */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 3. AI-GENERATED REPORTS */}
          <ScrollRevealComponent delay={100} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-[#0E5A87]/40 hover:shadow-md md:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800">
                    <AssessmentOutlined style={{ fontSize: 16 }} className="text-[#0E5A87]" />
                    <span>03 · AI-GENERATED REPORTS</span>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    {['summary', 'comprehensive'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setReportDepth(mode)}
                        className={`cursor-pointer rounded-md px-2.5 py-1 font-Roboto text-[11px] font-semibold capitalize transition-all ${
                          reportDepth === mode
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <h3 className="mt-5 font-Jakarta text-xl font-bold text-slate-900">
                  Client-ready PDF and Word reports in seconds—without manual copy-pasting.
                </h3>
                <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
                  Pick a date range, choose which sections to include, and export a structured report combining financial variance, schedule milestones, deliveries, field logs, and an AI executive commentary.
                </p>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="grid grid-cols-2 gap-2 font-Roboto text-xs">
                    {[
                      'Executive Overview & KPIs',
                      'Budget & Variance Table',
                      'Milestone Execution Status',
                      'Material Consignments',
                      ...(reportDepth === 'comprehensive'
                        ? ['Full Site Daily Logs', 'AI Forward Risk Guidance']
                        : []),
                    ].map((section) => (
                      <div key={section} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-700">
                        <CheckCircleRounded style={{ fontSize: 14 }} className="shrink-0 text-[#0E5A87]" />
                        <span className="truncate">{section}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                    <span className="font-Roboto text-[11px] text-slate-500">
                      Ready to share with clients &amp; stakeholders
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-Roboto text-[11px] font-semibold text-slate-700">
                        <PictureAsPdfRounded style={{ fontSize: 14 }} className="text-[#C7510C]" />
                        Export PDF
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-Roboto text-[11px] font-semibold text-slate-700">
                        <DescriptionRounded style={{ fontSize: 14 }} className="text-[#0E5A87]" />
                        Export Word
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>

          {/* 4. PROJECT-AWARE CHATBOT */}
          <ScrollRevealComponent delay={140} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-[#0E5A87]/40 hover:shadow-md md:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800">
                    <ChatBubbleOutlineRounded style={{ fontSize: 16 }} className="text-[#0E5A87]" />
                    <span>04 · PROJECT-AWARE CHATBOT</span>
                  </div>
                  <span className="font-Roboto text-[11px] font-medium text-slate-500">
                    Click a sample question
                  </span>
                </div>

                <h3 className="mt-5 font-Jakarta text-xl font-bold text-slate-900">
                  Ask plain questions and get answers grounded in your live job data.
                </h3>
                <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
                  Instead of hunting through folders or spreadsheets, ask directly about overdue tasks, remaining budget, recent site deliveries, or schedule impacts.
                </p>

                {/* Sample question chips */}
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {CHAT_QA.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setActiveChatId(q.id)
                        track('ai_chatbot_prompt_clicked', { prompt: q.id })
                      }}
                      className={`cursor-pointer rounded-full border px-3 py-1 font-Roboto text-xs transition-all duration-200 ${
                        activeChatId === q.id
                          ? 'border-[#0E5A87] bg-[#0E5A87] font-semibold text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      &ldquo;{q.question}&rdquo;
                    </button>
                  ))}
                </div>

                {/* Chat transcript preview */}
                <div key={activeChat.id} className="panel-enter mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex justify-end">
                    <div className="inline-flex items-center gap-2 rounded-xl rounded-tr-none bg-[#112B49] px-3.5 py-2 font-Roboto text-xs font-medium text-white">
                      <span>{activeChat.question}</span>
                      <SendRounded style={{ fontSize: 12 }} className="opacity-70" />
                    </div>
                  </div>
                  <div className="rounded-xl rounded-tl-none border border-slate-200 bg-white p-3.5 shadow-sm">
                    <p className="font-Roboto text-xs leading-relaxed text-slate-700 sm:text-sm">
                      {activeChat.answer}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2 font-Roboto text-[10px] text-slate-500">
                      <span className="font-semibold uppercase tracking-wider text-[#0E5A87]">Grounded in:</span>
                      {activeChat.sources.map((src) => (
                        <span key={src} className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                          {src}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>
      </div>
    </section>
  )
}
