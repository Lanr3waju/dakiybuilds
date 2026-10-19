'use client'

import { useState } from 'react'
import {
  DashboardRounded,
  ViewTimelineRounded,
  AccountBalanceWalletRounded,
  FactCheckRounded,
  AutoAwesomeRounded,
  CheckCircleRounded,
  ArrowForwardRounded,
  TrendingUpRounded,
  WbSunnyRounded,
  EngineeringRounded,
  ReceiptLongRounded,
  CloudDoneRounded,
  SendRounded,
  AddRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'

const showcaseTabs = [
  {
    id: 'dashboard',
    label: 'Executive Dashboard',
    tag: 'Single Screen',
    icon: DashboardRounded,
    subtitle: 'Real-time project health, budget burn, and active trades at a glance.',
  },
  {
    id: 'gantt',
    label: 'Gantt Schedule',
    tag: 'Live Timeline',
    icon: ViewTimelineRounded,
    subtitle: 'Critical path tracking, trade dependencies, and milestone forecasts.',
  },
  {
    id: 'finance',
    label: 'Budgets & Change Orders',
    tag: 'Margin Protector',
    icon: AccountBalanceWalletRounded,
    subtitle: 'Stop profit bleeding. Track every dollar and change order with proof.',
  },
  {
    id: 'logs',
    label: 'Field Daily Logs',
    tag: 'Field-First',
    icon: FactCheckRounded,
    subtitle: '1-tap crew counts, weather conditions, deliveries, and photo logs.',
  },
  {
    id: 'ai',
    label: 'AI Evening Briefings',
    tag: 'Gemini Powered',
    icon: AutoAwesomeRounded,
    subtitle: 'Automated executive site summaries ready to WhatsApp to clients.',
  },
]

export default function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <section id="product-showcase" className="relative w-full border-b border-line/20 px-4 py-20 text-left md:px-12 md:py-28 lg:py-32 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.25)]">
      <div className="mx-auto w-full max-w-[1700px]">
        {/* Title Block Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-line/40 pb-4 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <div className="flex items-center gap-2">
            <span>[ SHEET 01 / 05 ]</span>
            <span className="text-line">/</span>
            <span className="text-steel">INTERACTIVE PRODUCT RUNTIME // LIVE INTERFACE PREVIEW</span>
          </div>
          <span className="text-[11px] text-steel/60">REV. 2026 // PRODUCTION BUILD</span>
        </div>

        {/* Section Header */}
        <div className="mt-10 max-w-4xl text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-safety/30 bg-safety/10 px-4 py-1.5 font-Roboto text-xs font-semibold uppercase tracking-widest text-safety shadow-sm shadow-safety/10">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-safety" />
            Interactive Live Tour
          </div>
          <h2 className="mt-5 font-Jakarta text-3xl font-black uppercase leading-[1.1] text-concrete md:text-5xl lg:text-6xl">
            See the actual screen <br className="hidden md:inline" />
            <span className="text-safety">before you move a single piece of equipment.</span>
          </h2>
          <p className="mt-5 font-Roboto text-lg leading-relaxed text-steel md:text-xl">
            No vague stock graphics. Click below to explore the actual dakiyBuilds workspace designed for contractors, foremen, and project engineers who need clarity on site.
          </p>
        </div>

        {/* Interactive Tab Navigation */}
        <div className="mt-12 flex flex-wrap gap-2 border-b border-line/40 pb-3">
          {showcaseTabs.map((tab) => {
            const IconComponent = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  track('showcase_tab_switched', { tab: tab.id })
                }}
                className={`group flex items-center gap-2.5 rounded-xl px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider transition-all md:px-5 md:text-sm ${
                  isActive
                    ? 'border border-safety bg-safety/15 text-safety shadow-md shadow-safety/10'
                    : 'border border-line/40 bg-panel/70 text-steel hover:border-line hover:bg-panel hover:text-chalk'
                }`}
              >
                <IconComponent
                  fontSize="small"
                  className={isActive ? 'text-safety' : 'text-steel group-hover:text-chalk'}
                />
                <span>{tab.label}</span>
                <span
                  className={`hidden rounded px-1.5 py-0.5 text-[9px] uppercase tracking-normal md:inline-block ${
                    isActive ? 'bg-safety text-white' : 'bg-line/40 text-steel'
                  }`}
                >
                  {tab.tag}
                </span>
              </button>
            )
          })}
        </div>

        {/* Dynamic Subtitle Banner */}
        <div className="mt-4 flex items-center justify-between rounded-lg border border-line/30 bg-panel/40 px-4 py-2.5 text-xs text-steel">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-safety animate-pulse" />
            <span className="font-semibold text-concrete">Current View:</span>
            <span>{showcaseTabs.find((t) => t.id === activeTab)?.subtitle}</span>
          </div>
          <span className="hidden font-Mono text-[11px] text-chalk/80 sm:inline">Interactive Mode Active</span>
        </div>

        {/* App Window Frame Mockup */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-line/60 bg-canvas shadow-2xl shadow-black/80">
          {/* Mock Window Top Bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-line/50 bg-[#0d131f] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-500/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              <div className="ml-3 flex items-center gap-2 rounded-md border border-line/40 bg-panel/60 px-3 py-1 font-Roboto text-xs text-concrete">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="font-bold">Victoria Island Commercial Plaza</span>
                <span className="text-steel">/ Phase 2 Superstructure</span>
              </div>
            </div>

            <div className="flex items-center gap-3 font-Roboto text-xs text-steel">
              <div className="hidden items-center gap-1.5 sm:flex">
                <CloudDoneRounded fontSize="inherit" className="text-emerald-400" />
                <span>Field Sync Live</span>
              </div>
              <span className="text-line">|</span>
              <span className="font-Mono text-[11px] text-chalk">07:42 AM WAT</span>
            </div>
          </div>

          {/* Window Body Canvas */}
          <div className="p-4 sm:p-6 lg:p-8 bg-[#0a0f19]">
            {/* VIEW 1: EXECUTIVE DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-line/50 bg-panel/80 p-4">
                    <div className="flex items-center justify-between text-xs text-steel">
                      <span className="uppercase tracking-wider">Overall Progress</span>
                      <span className="text-chalk font-Mono">Week 18 of 26</span>
                    </div>
                    <div className="mt-2 text-2xl font-black text-concrete">68.4%</div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-canvas">
                      <div className="h-full rounded-full bg-safety" style={{ width: '68.4%' }} />
                    </div>
                    <p className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1">
                      <TrendingUpRounded fontSize="inherit" /> 3.2% ahead of structural schedule
                    </p>
                  </div>

                  <div className="rounded-xl border border-line/50 bg-panel/80 p-4">
                    <div className="flex items-center justify-between text-xs text-steel">
                      <span className="uppercase tracking-wider">Contract Value</span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-400">Under Budget</span>
                    </div>
                    <div className="mt-2 text-2xl font-black text-concrete">$485,000</div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-steel">
                      <span>Disbursed: $312,400</span>
                      <span className="font-Mono text-concrete">64.4%</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-canvas">
                      <div className="h-full rounded-full bg-chalk" style={{ width: '64.4%' }} />
                    </div>
                  </div>

                  <div className="rounded-xl border border-line/50 bg-panel/80 p-4">
                    <div className="flex items-center justify-between text-xs text-steel">
                      <span className="uppercase tracking-wider">Active On-Site</span>
                      <EngineeringRounded fontSize="small" className="text-safety" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-concrete">28 Personnel</div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                      <span className="rounded bg-line/40 px-2 py-0.5 text-concrete">Masonry: 14</span>
                      <span className="rounded bg-line/40 px-2 py-0.5 text-concrete">MEP: 8</span>
                      <span className="rounded bg-line/40 px-2 py-0.5 text-concrete">Steel: 6</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line/50 bg-panel/80 p-4">
                    <div className="flex items-center justify-between text-xs text-steel">
                      <span className="uppercase tracking-wider">Site Conditions</span>
                      <WbSunnyRounded fontSize="small" className="text-amber-400" />
                    </div>
                    <div className="mt-2 text-2xl font-black text-concrete">31°C Clear</div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-steel">
                      <span>Humidity 78% · Wind 11 km/h</span>
                      <span className="font-semibold text-emerald-400">Pour Ready</span>
                    </div>
                    <div className="mt-1 text-[10px] text-steel">Forecast: 0% rain probability today</div>
                  </div>
                </div>

                {/* Main Dashboard Split: Active Milestone + Live Feed */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-8 rounded-xl border border-line/50 bg-panel/60 p-5">
                    <div className="flex items-center justify-between border-b border-line/40 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-safety" />
                        <h4 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-concrete">
                          Critical Path Milestones
                        </h4>
                      </div>
                      <span className="text-xs text-steel">Phase 2: Level 4 Slab Pour</span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {[
                        { title: 'Sub-structure Piling & Raft Foundation', status: 'Completed', date: 'Jul 15', badge: 'bg-emerald-500/20 text-emerald-400', progress: 100 },
                        { title: 'Level 1–3 Reinforced Concrete Framing', status: 'Completed', date: 'Aug 28', badge: 'bg-emerald-500/20 text-emerald-400', progress: 100 },
                        { title: 'Level 4 Slab Formwork & Rebar Binding', status: 'In Progress', date: 'Oct 22', badge: 'bg-safety/20 text-safety', progress: 85 },
                        { title: 'MEP Electrical & Plumbing Conduit Rough-Ins', status: 'In Progress', date: 'Oct 26', badge: 'bg-chalk/20 text-chalk', progress: 50 },
                        { title: 'Exterior Glass Curtain Wall Installation', status: 'Upcoming', date: 'Nov 12', badge: 'bg-line/40 text-steel', progress: 0 },
                      ].map((m, idx) => (
                        <div key={idx} className="flex flex-col gap-2 rounded-lg border border-line/30 bg-canvas/60 p-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-Roboto text-xs font-semibold text-concrete">{m.title}</span>
                              <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${m.badge}`}>{m.status}</span>
                            </div>
                            <div className="mt-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-panel">
                              <div className={`h-full rounded-full ${m.progress === 100 ? 'bg-emerald-400' : 'bg-safety'}`} style={{ width: `${m.progress}%` }} />
                            </div>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-steel sm:text-right">
                            <span className="font-Mono text-[11px]">{m.date}</span>
                            <span className="font-bold text-concrete">{m.progress}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right side live site alerts */}
                  <div className="lg:col-span-4 rounded-xl border border-line/50 bg-panel/60 p-5">
                    <div className="flex items-center justify-between border-b border-line/40 pb-3">
                      <h4 className="font-Jakarta text-sm font-bold uppercase tracking-wider text-concrete">
                        Live Site Telemetry
                      </h4>
                      <span className="rounded bg-safety/20 px-2 py-0.5 text-[10px] font-bold text-safety uppercase">Verified</span>
                    </div>

                    <div className="mt-4 space-y-3 font-Roboto text-xs">
                      <div className="rounded-lg border border-line/40 bg-canvas/70 p-3">
                        <div className="flex items-center justify-between text-steel text-[11px]">
                          <span>SITE ENGINEER NOTE</span>
                          <span className="font-Mono">07:15 AM</span>
                        </div>
                        <p className="mt-1 text-concrete font-medium">
                          Slump test on ready-mix truck #03 confirmed at 110mm. Concrete batch accepted for Grid 4-8 beam pour.
                        </p>
                      </div>

                      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                        <div className="flex items-center justify-between text-emerald-400 text-[11px] font-bold">
                          <span>DELIVERY VERIFIED</span>
                          <span className="font-Mono">06:45 AM</span>
                        </div>
                        <p className="mt-1 text-concrete font-medium">
                          32 Tons 16mm High-Tensile Rebar received &amp; staged in Yard B. Delivery note signed and photographed.
                        </p>
                      </div>

                      <div className="rounded-lg border border-line/40 bg-canvas/70 p-3">
                        <div className="flex items-center justify-between text-steel text-[11px]">
                          <span>SAFETY AUDIT</span>
                          <span className="font-Mono">TODAY</span>
                        </div>
                        <p className="mt-1 text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircleRounded fontSize="inherit" /> Zero lost-time incidents (Day 114)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 2: GANTT SCHEDULE */}
            {activeTab === 'gantt' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/40 bg-panel/60 p-4">
                  <div className="flex items-center gap-3">
                    <span className="font-Roboto text-xs font-bold uppercase tracking-wider text-concrete">Timeline Scale:</span>
                    <div className="flex rounded-lg border border-line/50 bg-canvas p-0.5 text-xs">
                      {['Days', 'Weeks', 'Months'].map((scale, i) => (
                        <button key={scale} className={`px-3 py-1 rounded-md text-[11px] font-bold uppercase ${i === 1 ? 'bg-safety text-white' : 'text-steel hover:text-concrete'}`}>
                          {scale}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-steel">
                    <span className="h-2 w-2 rounded-full bg-safety animate-pulse" />
                    <span>Critical Path: Active</span>
                    <span className="text-line">|</span>
                    <span className="text-emerald-400 font-medium">0 Schedule Conflicts</span>
                  </div>
                </div>

                {/* Gantt Bar Rows Mockup */}
                <div className="overflow-x-auto rounded-xl border border-line/50 bg-panel/40">
                  <table className="w-full min-w-[700px] border-collapse text-left font-Roboto text-xs">
                    <thead>
                      <tr className="border-b border-line/60 bg-[#0c121e] text-[11px] uppercase tracking-wider text-steel">
                        <th className="py-3 px-4 w-64">Task / Work Package</th>
                        <th className="py-3 px-3 w-28">Trade</th>
                        <th className="py-3 px-3 w-24">Duration</th>
                        <th className="py-3 px-4 text-center">Interactive Gantt Horizon (Oct - Nov 2026)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/30">
                      {[
                        { name: '1. Foundation & Sub-grade Piling', trade: 'Civil Works', days: '24 days', start: 0, width: 28, color: 'bg-emerald-500', done: true },
                        { name: '2. L1-L3 Column & Beam Reinforcement', trade: 'Structural', days: '32 days', start: 24, width: 35, color: 'bg-emerald-500', done: true },
                        { name: '3. Level 4 Suspended Slab Cast', trade: 'Concrete', days: '12 days', start: 54, width: 20, color: 'bg-safety', done: false, active: true },
                        { name: '4. Electrical Conduits & Junction Boxes', trade: 'Electrical', days: '16 days', start: 62, width: 22, color: 'bg-chalk', done: false },
                        { name: '5. Plumbing Waste & Vent Stacks', trade: 'Plumbing', days: '14 days', start: 66, width: 20, color: 'bg-sky-400', done: false },
                        { name: '6. Unit Masonry Blockwork Partitions', trade: 'Masonry', days: '20 days', start: 72, width: 25, color: 'bg-amber-500', done: false },
                      ].map((row, i) => (
                        <tr key={i} className="hover:bg-panel/80 transition-colors">
                          <td className="py-3 px-4 font-medium text-concrete flex items-center gap-2">
                            {row.done && <CheckCircleRounded fontSize="inherit" className="text-emerald-400" />}
                            {row.active && <span className="h-2 w-2 rounded-full bg-safety animate-ping" />}
                            <span>{row.name}</span>
                          </td>
                          <td className="py-3 px-3 text-steel">{row.trade}</td>
                          <td className="py-3 px-3 font-Mono text-steel">{row.days}</td>
                          <td className="py-3 px-4">
                            <div className="relative h-6 w-full rounded bg-canvas/80 border border-line/30 flex items-center">
                              {/* Today Line */}
                              <div className="absolute top-0 bottom-0 left-[60%] w-0.5 bg-rose-500 z-10">
                                <span className="absolute -top-4 -left-3 text-[9px] font-bold text-rose-400 uppercase tracking-widest">TODAY</span>
                              </div>
                              {/* Bar */}
                              <div
                                className={`h-4 rounded ${row.color} opacity-90 transition-all flex items-center justify-between px-2 text-[10px] font-bold text-white shadow-sm`}
                                style={{ marginLeft: `${row.start}%`, width: `${row.width}%` }}
                              >
                                <span className="truncate">{row.trade}</span>
                                <span className="hidden sm:inline font-Mono">{row.done ? '100%' : 'In Flight'}</span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line/40 bg-panel/60 p-4 text-xs text-steel">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-emerald-500" /> Completed</span>
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-safety" /> Active Work</span>
                    <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-chalk" /> Subcontractor Handoff</span>
                  </div>
                  <span className="text-concrete font-medium">Automatic Subcontractor Delay Cascading Enabled</span>
                </div>
              </div>
            )}

            {/* VIEW 3: BUDGETS & CHANGE ORDERS */}
            {activeTab === 'finance' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-line/50 bg-panel/80 p-4">
                    <span className="text-xs text-steel uppercase tracking-wider">Base Contract Sum</span>
                    <div className="mt-1 text-2xl font-black text-concrete">$485,000.00</div>
                    <span className="text-[11px] text-steel">Original signed bid tender</span>
                  </div>
                  <div className="rounded-xl border border-safety/40 bg-safety/10 p-4">
                    <span className="text-xs text-safety font-bold uppercase tracking-wider">Approved Scope Variations</span>
                    <div className="mt-1 text-2xl font-black text-concrete">+$38,400.00</div>
                    <span className="text-[11px] text-safety">4 Client Change Orders Approved</span>
                  </div>
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                    <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Protected Gross Margin</span>
                    <div className="mt-1 text-2xl font-black text-concrete">19.4% ($101,530)</div>
                    <span className="text-[11px] text-emerald-400">Locked against unbilled scope creep</span>
                  </div>
                </div>

                {/* Change Order Register Table */}
                <div className="overflow-hidden rounded-xl border border-line/50 bg-panel/40">
                  <div className="flex items-center justify-between border-b border-line/50 bg-[#0c121e] px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ReceiptLongRounded fontSize="small" className="text-safety" />
                      <h4 className="font-Jakarta text-xs font-bold uppercase tracking-wider text-concrete">
                        Live Change Orders &amp; Scope Variations
                      </h4>
                    </div>
                    <button className="flex items-center gap-1 rounded bg-safety/20 border border-safety/40 px-2.5 py-1 text-[11px] font-bold text-safety uppercase hover:bg-safety hover:text-white transition-all">
                      <AddRounded fontSize="inherit" /> New Change Order
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] border-collapse text-left font-Roboto text-xs">
                      <thead>
                        <tr className="border-b border-line/40 text-[10px] uppercase tracking-wider text-steel bg-panel/20">
                          <th className="py-2.5 px-4">CO #</th>
                          <th className="py-2.5 px-4">Description of Variation</th>
                          <th className="py-2.5 px-4">Originator</th>
                          <th className="py-2.5 px-4 text-right">Cost Impact</th>
                          <th className="py-2.5 px-4 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line/30">
                        {[
                          { id: 'CO-001', desc: 'Soil condition discrepancy: deepened piles to 18m', orig: 'Structural Eng.', cost: '+$14,200.00', status: 'Approved & Billed', badge: 'bg-emerald-500/20 text-emerald-400' },
                          { id: 'CO-002', desc: 'Client requested upgraded acoustic ceiling tile', orig: 'Architect / Client', cost: '+$6,800.00', status: 'Approved & Billed', badge: 'bg-emerald-500/20 text-emerald-400' },
                          { id: 'CO-003', desc: 'HVAC branch ductwork relocation around beam #4', orig: 'Mechanical Sub', cost: '+$4,500.00', status: 'Approved & Billed', badge: 'bg-emerald-500/20 text-emerald-400' },
                          { id: 'CO-004', desc: 'Upgrade Main Distribution Panel from 250A to 400A', orig: 'Client Request', cost: '+$12,900.00', status: 'Under Client Review', badge: 'bg-amber-500/20 text-amber-400 animate-pulse' },
                        ].map((co) => (
                          <tr key={co.id} className="hover:bg-panel/70">
                            <td className="py-3 px-4 font-Mono font-bold text-chalk">{co.id}</td>
                            <td className="py-3 px-4 text-concrete font-medium">{co.desc}</td>
                            <td className="py-3 px-4 text-steel">{co.orig}</td>
                            <td className="py-3 px-4 font-Mono font-bold text-right text-concrete">{co.cost}</td>
                            <td className="py-3 px-4 text-center">
                              <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${co.badge}`}>
                                {co.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 4: FIELD DAILY LOGS */}
            {activeTab === 'logs' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/40 pb-4">
                  <div>
                    <span className="font-Mono text-xs text-safety">DAILY SITE REPORT #114</span>
                    <h3 className="font-Jakarta text-lg font-bold text-concrete">Tuesday Field Execution Log</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-400 uppercase">
                      Sync Status: Complete
                    </span>
                    <span className="font-Mono text-xs text-steel">Submitted 17:45 WAT</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div className="rounded-xl border border-line/40 bg-panel/60 p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-steel">Weather Conditions</span>
                    <div className="mt-2 text-xl font-bold text-concrete flex items-center gap-2">
                      <WbSunnyRounded className="text-amber-400" /> 31°C Dry &amp; Sunny
                    </div>
                    <p className="mt-1 text-xs text-steel">Ground moisture index: optimal for concrete curing.</p>
                  </div>

                  <div className="rounded-xl border border-line/40 bg-panel/60 p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-steel">Crews Logged</span>
                    <div className="mt-2 text-xl font-bold text-concrete">28 Headcount</div>
                    <p className="mt-1 text-xs text-steel">1 Lead Foreman, 2 Engineers, 25 Subcontractor trades.</p>
                  </div>

                  <div className="rounded-xl border border-line/40 bg-panel/60 p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-steel">Heavy Plant On Site</span>
                    <div className="mt-2 text-xl font-bold text-concrete">4 Machines Active</div>
                    <p className="mt-1 text-xs text-steel">50T Mobile Crane, 2x Transit Mixers, 1x Scissor Lift.</p>
                  </div>
                </div>

                {/* Work Completed vs Work Planned */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-line/40 bg-panel/40 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-chalk">Work Completed Today</h4>
                    <ul className="mt-3 space-y-2 text-xs text-concrete">
                      <li className="flex items-start gap-2">
                        <CheckCircleRounded fontSize="small" className="text-emerald-400 mt-0.5" />
                        <span>Completed Level 4 rebar tying on Grid Lines 1 to 6. Inspected by Lead Structural Eng.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircleRounded fontSize="small" className="text-emerald-400 mt-0.5" />
                        <span>Electricians completed 120m of PVC conduit runs with draw-wires in place for lighting risers.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircleRounded fontSize="small" className="text-emerald-400 mt-0.5" />
                        <span>Formwork edge shutters installed on North elevation. Verified plumb with laser level.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-line/40 bg-panel/40 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Site Directives &amp; Tomorrow&apos;s Plan</h4>
                    <ul className="mt-3 space-y-2 text-xs text-concrete">
                      <li className="flex items-start gap-2">
                        <span className="h-2 w-2 rounded-full bg-safety mt-1.5" />
                        <span>08:00 AM: Concrete pump truck arrival for Grid 4-8 deck pour. Ensure Access Gate 2 remains clear.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="h-2 w-2 rounded-full bg-safety mt-1.5" />
                        <span>Plumbing team to pressure-test soil stacks before final backfill around inspection chamber #2.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="h-2 w-2 rounded-full bg-safety mt-1.5" />
                        <span>Client rep site visit scheduled for 14:00 PM for acoustic partition sample review.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 5: GEMINI AI BRIEFING */}
            {activeTab === 'ai' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-safety/40 bg-safety/10 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-safety font-bold">
                      <AutoAwesomeRounded />
                      <span className="font-Jakarta uppercase tracking-wider text-sm">Gemini AI Executive Briefing</span>
                    </div>
                    <span className="rounded bg-safety/20 px-2 py-0.5 font-Mono text-[11px] font-bold text-safety">
                      Generated 18:30 WAT · Source: 4 Field Logs + Financial Ledger
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 font-Roboto text-sm text-concrete leading-relaxed">
                    <p className="font-medium">
                      <strong className="text-safety">Executive Summary:</strong> Project is currently running <strong>3.2 days ahead of schedule</strong> and <strong>$14,200 under initial cost allowances</strong>. Concrete pour for Level 4 remains on track for Thursday.
                    </p>
                    <p className="text-steel text-xs">
                      <strong>AI Risk Detection:</strong> Heavy rain is forecast for Friday afternoon (70% probability). We recommend shifting exterior glass sealant work forward by 24 hours to prevent moisture entrapment on the north facade.
                    </p>
                    <p className="text-steel text-xs">
                      <strong>Client Action Item:</strong> Change Order CO-004 ($12,900 electrical upgrade) is awaiting client signature. Approval needed within 48 hours to avoid delaying the electrical sub-panel procurement timeline.
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-safety/20 pt-4">
                    <button
                      onClick={() => {
                        track('ai_briefing_whatsapp_clicked')
                        alert('Briefing formatted for WhatsApp and copied to clipboard!')
                      }}
                      className="flex items-center gap-2 rounded-lg bg-safety px-4 py-2 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-safety/90 transition-all"
                    >
                      <SendRounded fontSize="small" /> WhatsApp Briefing to Client
                    </button>
                    <button
                      onClick={() => alert('PDF report downloaded')}
                      className="flex items-center gap-2 rounded-lg border border-line/60 bg-panel px-4 py-2 font-Roboto text-xs font-semibold uppercase tracking-wider text-concrete hover:border-chalk hover:text-chalk transition-all"
                    >
                      Export PDF Executive Dossier
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-line/50 bg-panel/70 p-6 md:p-8 backdrop-blur">
          <div>
            <h4 className="font-Jakarta text-xl font-bold uppercase text-concrete">
              Ready to replace chaos with single-screen control?
            </h4>
            <p className="mt-1 font-Roboto text-sm text-steel">
              Join the pre-launch cohort. We help you set up your first active project 1-on-1 for free.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => {
                track('showcase_cta_demo_clicked')
                document.getElementById('request_demo_modal')?.showModal()
              }}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-safety px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-safety/20 transition-all hover:bg-safety/90"
            >
              Book 1-on-1 Founder Walkthrough <ArrowForwardRounded fontSize="small" />
            </button>
            <a
              href="https://dakiybuilds.app/login"
              className="rounded-xl border border-line/60 bg-panel px-5 py-3.5 font-Roboto text-xs font-semibold uppercase tracking-widest text-concrete hover:border-chalk hover:text-chalk transition-all"
            >
              Sign In to App
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
