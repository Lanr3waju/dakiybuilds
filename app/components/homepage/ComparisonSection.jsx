'use client'

import {
  CheckCircleRounded,
  CancelRounded,
  RemoveCircleOutlineRounded,
  ArrowForwardRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'

const comparisonRows = [
  {
    feature: 'Job Setup & Time to Value',
    spreadsheet: {
      text: 'Hours spent tweaking broken Excel sheets',
      status: 'negative',
    },
    legacy: {
      text: '4–6 weeks required training & onboarding consultants',
      status: 'neutral',
    },
    dakiy: {
      text: '2 minutes flat. Add contract sum, milestones & invite crew',
      status: 'positive',
    },
  },
  {
    feature: 'Subcontractor & Crew Adoption',
    spreadsheet: {
      text: 'Chaotic. Lost photos & buried voice notes in group chats',
      status: 'negative',
    },
    legacy: {
      text: 'Low. Trades resist clunky 200-menu enterprise apps',
      status: 'negative',
    },
    dakiy: {
      text: 'High. 1-tap field logs & zero training needed for foremen',
      status: 'positive',
    },
  },
  {
    feature: 'Scope Creep & Change Orders',
    spreadsheet: {
      text: 'Disputed at final billing; contractor absorbs the loss',
      status: 'negative',
    },
    legacy: {
      text: 'Complex multi-step approvals buried in desktop menus',
      status: 'neutral',
    },
    dakiy: {
      text: 'Live variation ledger with client sign-off audit trail',
      status: 'positive',
    },
  },
  {
    feature: 'Client Evening Briefings',
    spreadsheet: {
      text: '3+ hours every Sunday manually assembling updates',
      status: 'negative',
    },
    legacy: {
      text: 'Bloated 40-page PDF reports that clients never read',
      status: 'neutral',
    },
    dakiy: {
      text: 'AI evening summary ready to WhatsApp to clients in 1 click',
      status: 'positive',
    },
  },
  {
    feature: 'Annual Cost & Commitment',
    spreadsheet: {
      text: 'Hidden cost: thousands lost in unbilled variations',
      status: 'negative',
    },
    legacy: {
      text: '$8,000 – $20,000/yr locked annual contract per seat',
      status: 'negative',
    },
    dakiy: {
      text: 'Free founder setup + transparent, scalable pricing',
      status: 'positive',
    },
  },
  {
    feature: 'Job Site Data & Blueprints',
    spreadsheet: {
      text: 'Scattered across personal phones and hard drives',
      status: 'negative',
    },
    legacy: {
      text: 'Vendor locked in proprietary databases',
      status: 'neutral',
    },
    dakiy: {
      text: '100% contractor IP ownership with 1-click data export',
      status: 'positive',
    },
  },
]

export default function ComparisonSection() {
  return (
    <section id="comparison" className="relative w-full border-b border-line/20 px-4 py-20 text-left md:px-12 md:py-28 lg:py-32 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.25)]">
      <div className="mx-auto w-full max-w-[1700px]">
        {/* Title Block Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-line/40 pb-4 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <div className="flex items-center gap-2">
            <span>[ SHEET 03 / 05 ]</span>
            <span className="text-line">/</span>
            <span className="text-steel">FIELD COMPARISON MATRIX // WHY CONTRACTORS SWITCH</span>
          </div>
          <span className="text-[11px] text-steel/60">REV. 2026 // BENCHMARK</span>
        </div>

        {/* Section Header */}
        <div className="mt-10 max-w-4xl text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-safety/30 bg-safety/10 px-4 py-1.5 font-Roboto text-xs font-semibold uppercase tracking-widest text-safety shadow-sm shadow-safety/10">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-safety" />
            Clear Architectural Decision
          </div>
          <h2 className="mt-5 font-Jakarta text-3xl font-black uppercase leading-[1.1] text-concrete md:text-5xl lg:text-6xl">
            Why run your job on dakiyBuilds <br className="hidden md:inline" />
            <span className="text-safety">instead of spreadsheets or $12k enterprise bloat?</span>
          </h2>
          <p className="mt-5 font-Roboto text-lg leading-relaxed text-steel md:text-xl">
            Most software either does too little (WhatsApp chaos) or demands a 6-week training seminar before your crew can log a single bag of cement. Here is where dakiyBuilds stands.
          </p>
        </div>

        {/* Comparison Table Grid */}
        <div className="mt-14 overflow-x-auto rounded-2xl border border-line/50 bg-panel/60 shadow-xl backdrop-blur">
          <table className="w-full min-w-[760px] border-collapse text-left font-Roboto">
            <thead>
              <tr className="border-b border-line/60 bg-[#0c121e]">
                <th className="py-5 px-6 text-xs font-bold uppercase tracking-wider text-steel w-1/4">
                  Workflow Capability
                </th>
                <th className="py-5 px-6 text-xs font-bold uppercase tracking-wider text-rose-400 w-1/4 bg-rose-950/15">
                  <div className="flex items-center gap-1.5">
                    <CancelRounded fontSize="small" />
                    <span>WhatsApp &amp; Excel</span>
                  </div>
                </th>
                <th className="py-5 px-6 text-xs font-bold uppercase tracking-wider text-steel w-1/4">
                  <div className="flex items-center gap-1.5">
                    <RemoveCircleOutlineRounded fontSize="small" />
                    <span>Legacy Enterprise</span>
                  </div>
                </th>
                <th className="py-5 px-6 text-xs font-bold uppercase tracking-wider text-safety w-1/4 bg-safety/15 border-x border-safety/40">
                  <div className="flex items-center gap-2">
                    <CheckCircleRounded fontSize="small" className="text-safety" />
                    <span className="text-white font-extrabold">dakiyBuilds</span>
                    <span className="rounded bg-safety px-1.5 py-0.5 text-[9px] text-white font-bold uppercase">Modern</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/30 text-xs sm:text-sm">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-panel/80 transition-colors">
                  <td className="py-4 px-6 font-bold text-concrete">
                    {row.feature}
                  </td>
                  <td className="py-4 px-6 text-steel/80 bg-rose-950/10">
                    <div className="flex items-start gap-2">
                      <span className="text-rose-400 mt-0.5 font-bold">✕</span>
                      <span>{row.spreadsheet.text}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-steel">
                    <div className="flex items-start gap-2">
                      <span className="text-steel/60 mt-0.5">—</span>
                      <span>{row.legacy.text}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-medium text-concrete bg-safety/10 border-x border-safety/30">
                    <div className="flex items-start gap-2">
                      <CheckCircleRounded fontSize="small" className="text-safety shrink-0 mt-0.5" />
                      <span className="text-concrete font-semibold">{row.dakiy.text}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Action Callout */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line/40 bg-panel/40 p-4 text-xs text-steel">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-semibold text-concrete">Zero Vendor Lock-In:</span>
            <span>You can export all daily logs, budget ledgers, and site records to CSV &amp; PDF at any time.</span>
          </div>
          <button
            onClick={() => {
              track('comparison_demo_clicked')
              document.getElementById('request_demo_modal')?.showModal()
            }}
            className="flex items-center gap-1.5 font-bold uppercase text-safety hover:underline"
          >
            <span>See how it replaces your current setup</span>
            <ArrowForwardRounded fontSize="inherit" />
          </button>
        </div>
      </div>
    </section>
  )
}
