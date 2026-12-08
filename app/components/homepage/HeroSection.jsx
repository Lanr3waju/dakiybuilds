'use client'

import { useState } from 'react'
import {
  ArrowForwardRounded,
  CalculateRounded,
  AutoAwesome,
  AccountBalanceWalletSharp,
  CalendarMonthSharp,
  GroupsSharp,
  DescriptionSharp,
  TrendingUpSharp,
  DashboardRounded,
  ViewTimelineRounded,
  ReceiptLongRounded,
  CheckCircleRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'

const dashboardViews = [
  { id: 'overview', label: 'Dashboard', icon: DashboardRounded },
  { id: 'finance', label: 'Budgets', icon: AccountBalanceWalletSharp },
  { id: 'schedule', label: 'Schedule', icon: ViewTimelineRounded },
]

function DashboardPreviewFrame() {
  const [activeView, setActiveView] = useState('overview')

  return (
    <div className="relative w-full">
      {/* Subtle architectural frame shadow on clean white */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F2] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] transition-shadow duration-500 hover:shadow-[0_28px_70px_-15px_rgba(15,23,42,0.18)]">
        {/* Browser & App Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <div className="ml-2 flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-Roboto text-[11px] font-medium text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>dakiybuilds.app/dakiyboard</span>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {dashboardViews.map((v) => {
              const Icon = v.icon
              const isSelected = activeView === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setActiveView(v.id)
                    track('hero_dashboard_tab_switched', { tab: v.id })
                  }}
                  className={`flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-Roboto text-[11px] font-semibold transition-all duration-200 ${
                    isSelected
                      ? 'bg-white text-[#112B49] shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon style={{ fontSize: 13 }} />
                  <span>{v.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Simulated App Layout: Left Sidebar + Real Dashboard Main */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* App Sidebar Mirror */}
          <aside className="hidden border-r border-[#D7DEE7] bg-[#FAF8F2] p-3.5 md:col-span-3 md:flex md:flex-col md:justify-between">
            <div>
              <div className="rounded-lg border border-[#D7DEE7] bg-white px-2.5 py-2">
                <p className="font-Roboto text-[10px] font-semibold uppercase tracking-wider text-[#526176]">
                  Active Project
                </p>
                <p className="mt-0.5 truncate font-Jakarta text-xs font-bold text-[#112B49]">
                  Admiralty Annex II
                </p>
              </div>

              <div className="mt-4 space-y-1 font-Roboto text-xs">
                {[
                  { label: 'Dashboard', active: activeView === 'overview', onClick: () => setActiveView('overview') },
                  { label: 'Project Schedule', active: activeView === 'schedule', onClick: () => setActiveView('schedule') },
                  { label: 'Project Finances', active: activeView === 'finance', onClick: () => setActiveView('finance') },
                  { label: 'Daily Site Logs', active: false },
                  { label: 'Documents', active: false },
                  { label: 'Boardrooms', active: false },
                  { label: 'AI Insights', active: false },
                ].map((nav) => (
                  <button
                    key={nav.label}
                    type="button"
                    onClick={nav.onClick}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                      nav.active
                        ? 'bg-[#C7510C]/10 font-semibold text-[#C7510C]'
                        : 'text-[#526176] hover:bg-white hover:text-[#112B49]'
                    }`}
                  >
                    <span>{nav.label}</span>
                    {nav.label === 'AI Insights' && (
                      <AutoAwesome style={{ fontSize: 12 }} className="text-[#0E5A87]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-[#D7DEE7] bg-white p-2.5">
              <p className="font-Roboto text-[10px] font-semibold uppercase tracking-wider text-[#0E5A87]">
                Sample Workspace
              </p>
              <p className="mt-0.5 font-Roboto text-[11px] leading-snug text-[#526176]">
                12 team members · Role permissions enabled
              </p>
            </div>
          </aside>

          {/* Main Screen Canvas */}
          <div className="p-4 sm:p-5 md:col-span-9 bg-[#FAF8F2]">
            {activeView === 'overview' && (
              <div key="overview" className="panel-enter space-y-3.5">
                {/* Real AIInsightsSummary Card Mirror */}
                <div className="rounded-lg border border-[#D7DEE7] bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 font-Roboto text-[11px] font-semibold uppercase tracking-widest text-[#0E5A87]">
                      <AutoAwesome style={{ fontSize: 14 }} />
                      AI Insights
                    </p>
                    <span className="font-Roboto text-[10px] font-semibold uppercase tracking-wider text-[#C7510C]">
                      View all →
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-md bg-slate-50/90 p-2.5">
                      <p className="font-Roboto text-[10px] font-semibold uppercase tracking-widest text-[#526176]">
                        Today
                      </p>
                      <p className="mt-1 font-Roboto text-xs leading-relaxed text-[#162944]">
                        First-floor slab formwork reached 85% completion. Steel delivery logged; MEP conduit rough-in requires inspection tomorrow.
                      </p>
                    </div>
                    <div className="rounded-md bg-slate-50/90 p-2.5">
                      <p className="font-Roboto text-[10px] font-semibold uppercase tracking-widest text-[#526176]">
                        This Week
                      </p>
                      <p className="mt-1 font-Roboto text-xs leading-relaxed text-[#162944]">
                        Spend tracks 4.1% below allocation across labor and concrete. Electrical rough-in is the critical path item to watch.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Real StatCards Grid Mirror */}
                <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                  {[
                    { label: 'Contract sum', value: 'USD 485,000', icon: AccountBalanceWalletSharp, tone: 'text-[#162944]' },
                    { label: 'Spent so far', value: 'USD 312,400', icon: TrendingUpSharp, tone: 'text-[#162944]' },
                    { label: 'Remaining', value: 'USD 172,600', icon: AccountBalanceWalletSharp, tone: 'text-[#0E5A87]' },
                    { label: 'Days remaining', value: '54', icon: CalendarMonthSharp, tone: 'text-[#C7510C]' },
                  ].map((card) => {
                    const Icon = card.icon
                    return (
                      <div key={card.label} className="rounded-xl border border-[#D7DEE7] bg-white p-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-Jakarta text-[10px] font-semibold uppercase tracking-wider text-[#526176]">
                            {card.label}
                          </span>
                          <Icon style={{ fontSize: 14 }} className="text-[#526176]" />
                        </div>
                        <p className={`mt-2 font-Jakarta text-sm font-bold tabular-nums sm:text-base ${card.tone}`}>
                          {card.value}
                        </p>
                      </div>
                    )
                  })}
                </div>

                {/* Main Split: Spend Breakdown + Progress & Milestones */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                  <div className="rounded-xl border border-[#D7DEE7] bg-white p-3.5 lg:col-span-7">
                    <div className="flex items-center justify-between">
                      <p className="font-Jakarta text-xs font-bold uppercase tracking-wider text-[#112B49]">
                        Budget vs. Expenditure
                      </p>
                      <span className="font-Roboto text-[10px] text-[#526176]">By Category</span>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {[
                        { cat: 'Material', budget: '195k', actual: '142k', pct: 73, barColor: 'bg-[#0E5A87]' },
                        { cat: 'Labor', budget: '130k', actual: '88k', pct: 68, barColor: 'bg-[#1D4ED8]' },
                        { cat: 'Subcontractor', budget: '95k', actual: '54k', pct: 57, barColor: 'bg-[#0E5A87]' },
                        { cat: 'Equipment', budget: '45k', actual: '28.4k', pct: 63, barColor: 'bg-[#C7510C]' },
                      ].map((row) => (
                        <div key={row.cat}>
                          <div className="flex items-center justify-between font-Roboto text-[11px]">
                            <span className="font-medium text-[#162944]">{row.cat}</span>
                            <span className="tabular-nums text-[#526176]">
                              ${row.actual} / ${row.budget}
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full rounded-full ${row.barColor}`} style={{ width: `${row.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#D7DEE7] bg-white p-3.5 lg:col-span-5">
                    <div className="flex items-center justify-between">
                      <p className="font-Jakarta text-xs font-bold uppercase tracking-wider text-[#112B49]">
                        Overall Progress
                      </p>
                      <span className="rounded bg-blue-50 px-2 py-0.5 font-Roboto text-[10px] font-bold text-[#0E5A87]">
                        68%
                      </span>
                    </div>
                    <div className="mt-3 space-y-2">
                      {[
                        { name: 'Foundation & Plinth', pct: 100, done: true },
                        { name: 'Superstructure Frame', pct: 85, done: false },
                        { name: 'MEP First Fix', pct: 45, done: false },
                      ].map((m) => (
                        <div key={m.name} className="rounded-lg border border-slate-100 bg-slate-50 p-2">
                          <div className="flex items-center justify-between font-Roboto text-[11px]">
                            <span className="flex items-center gap-1.5 font-medium text-[#162944]">
                              <CheckCircleRounded
                                style={{ fontSize: 13 }}
                                className={m.done ? 'text-emerald-600' : 'text-[#C7510C]'}
                              />
                              {m.name}
                            </span>
                            <span className="font-bold tabular-nums text-[#112B49]">{m.pct}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeView === 'finance' && (
              <div key="finance" className="panel-enter space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-[#D7DEE7] bg-white p-3">
                    <p className="font-Roboto text-[10px] uppercase tracking-wider text-[#526176]">Approved Budget</p>
                    <p className="mt-1 font-Jakarta text-base font-bold text-[#112B49]">USD 465,000</p>
                  </div>
                  <div className="rounded-xl border border-[#D7DEE7] bg-white p-3">
                    <p className="font-Roboto text-[10px] uppercase tracking-wider text-[#526176]">Logged Spend</p>
                    <p className="mt-1 font-Jakarta text-base font-bold text-[#C7510C]">USD 312,400</p>
                  </div>
                  <div className="rounded-xl border border-[#D7DEE7] bg-white p-3">
                    <p className="font-Roboto text-[10px] uppercase tracking-wider text-[#526176]">Variations Approved</p>
                    <p className="mt-1 font-Jakarta text-base font-bold text-[#0E5A87]">+ USD 14,200</p>
                  </div>
                </div>
                <div className="rounded-xl border border-[#D7DEE7] bg-white p-3.5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <p className="flex items-center gap-1.5 font-Jakarta text-xs font-bold uppercase text-[#112B49]">
                      <ReceiptLongRounded style={{ fontSize: 14 }} className="text-[#C7510C]" />
                      Recent Expenditure Ledger
                    </p>
                    <span className="font-Roboto text-[10px] text-[#526176]">Receipt Attached</span>
                  </div>
                  <div className="mt-2.5 divide-y divide-slate-100 font-Roboto text-xs">
                    {[
                      { item: '420 Bags Dangote 42.5N Cement', cat: 'Material', amount: 'USD 3,920', date: 'Today' },
                      { item: 'Structural Rebar Crew — Week 14', cat: 'Labor', amount: 'USD 4,850', date: 'Yesterday' },
                      { item: 'Excavator Rental (3 Days)', cat: 'Equipment', amount: 'USD 1,650', date: '2 days ago' },
                    ].map((tx) => (
                      <div key={tx.item} className="flex items-center justify-between py-2">
                        <div>
                          <p className="font-medium text-[#162944]">{tx.item}</p>
                          <p className="text-[10px] text-[#526176]">{tx.cat} · {tx.date}</p>
                        </div>
                        <span className="font-bold tabular-nums text-[#112B49]">{tx.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeView === 'schedule' && (
              <div key="schedule" className="panel-enter space-y-3">
                <div className="rounded-xl border border-[#D7DEE7] bg-white p-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <p className="font-Jakarta text-xs font-bold uppercase text-[#112B49]">
                      Critical Path &amp; Trade Sequencing
                    </p>
                    <span className="rounded bg-amber-50 px-2 py-0.5 font-Roboto text-[10px] font-semibold text-[#C7510C]">
                      Critical Path Highlighted
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {[
                      { task: '1st Floor Slab Rebar & Concrete Pour', span: 'left-0 w-[62%]', critical: true, status: '85%' },
                      { task: 'Electrical Conduit Rough-In', span: 'left-[28%] w-[44%]', critical: true, status: '45%' },
                      { task: 'Plumbing Riser Pressure Test', span: 'left-[35%] w-[38%]', critical: false, status: '60%' },
                      { task: 'Roof Truss Fabrication', span: 'left-[58%] w-[35%]', critical: false, status: 'Scheduled' },
                    ].map((bar) => (
                      <div key={bar.task} className="space-y-1">
                        <div className="flex items-center justify-between font-Roboto text-[11px]">
                          <span className="font-medium text-[#162944]">{bar.task}</span>
                          <span className="font-semibold text-[#526176]">{bar.status}</span>
                        </div>
                        <div className="relative h-3 w-full rounded bg-slate-100">
                          <div
                            className={`absolute top-0.5 bottom-0.5 rounded ${
                              bar.critical ? 'bg-[#C7510C]' : 'bg-[#0E5A87]'
                            } ${bar.span}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 font-Roboto text-xs">
                  <div className="flex items-center gap-2 rounded-xl border border-[#D7DEE7] bg-white p-3">
                    <GroupsSharp style={{ fontSize: 16 }} className="text-[#0E5A87]" />
                    <span className="text-[#162944]">Auto-synced to team task alerts</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-[#D7DEE7] bg-white p-3">
                    <DescriptionSharp style={{ fontSize: 16 }} className="text-[#C7510C]" />
                    <span className="text-[#162944]">Supports MS Project XML import</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function HeroSection() {
  return (
    <section className="relative w-full border-b border-slate-200/80 bg-white px-4 py-14 md:px-10 md:py-20 lg:py-24">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 lg:flex-row lg:items-center lg:gap-12">
        {/* Left: Outcome-Focused Value Proposition */}
        <div className="w-full max-w-xl flex-1 text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 font-Roboto text-xs font-semibold text-[#0E5A87]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C7510C]" />
            <span>Construction Visibility, Coordination &amp; Control</span>
          </div>

          <h1 className="mt-5 font-Jakarta text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl lg:text-[44px]">
            Full visibility and control over every{' '}
            <span className="text-[#0E5A87]">construction build</span>.
          </h1>

          <p className="mt-5 font-Roboto text-base leading-relaxed text-slate-600">
            Coordinate schedules, budgets, documents, daily site logs, and AI project oversight in one workspace—so project managers and contractors stop chasing scattered updates and run jobs cleanly.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                track('demo_modal_opened', { location: 'hero_cta' })
                document.getElementById('request_demo_modal')?.showModal()
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C7510C] px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a84309] hover:shadow-md"
            >
              <span>Book a demo</span>
              <ArrowForwardRounded fontSize="small" />
            </button>

            <a
              href="https://dakiybuilds.app/login?mode=signup"
              onClick={() => track('hero_get_started_clicked')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0E5A87]/40 bg-white px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0E5A87] hover:bg-blue-50/50"
            >
              <span>Get Started</span>
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-Roboto text-xs text-slate-500">
            <span>Guided 1-on-1 onboarding</span>
            <span className="text-slate-300">•</span>
            <span>Role-based permissions &amp; full data export</span>
            <span className="text-slate-300">•</span>
            <a
              href="https://dakiybuilds.online"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#0E5A87] hover:underline"
            >
              <CalculateRounded style={{ fontSize: 14 }} className="text-[#C7510C]" />
              Free construction calculators
            </a>
          </div>
        </div>

        {/* Right: Actual Dashboard Preview */}
        <div className="w-full flex-1 lg:max-w-[56%]">
          <DashboardPreviewFrame />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
