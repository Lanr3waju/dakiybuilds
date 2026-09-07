'use client'

import { EventAvailableRounded } from '@mui/icons-material'
import LiveBlueprint from './LiveBlueprint'
import { track } from '@vercel/analytics'

const trades = [
  'General contractors',
  'Electricians',
  'Plumbers',
  'HVAC',
  'Masonry',
  'Roofing',
  'Landscaping',
]

function HeroSection() {
  return (
    <section className="relative flex flex-col justify-center px-4 py-16 text-left md:flex-row md:items-center md:px-12 md:py-24 lg:py-28">
      <div className="md:max-w-xl lg:max-w-2xl">
        {/* Architectural Sheet Stamp */}
        <div className="flex items-center gap-2.5 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <span className="h-2 w-2 animate-pulse rounded-full bg-safety" />
          <span>[ SHEET 00 / 03 ]</span>
          <span className="text-line">/</span>
          <span className="text-steel">Construction Project Management</span>
        </div>

        <h1 className="mt-4 font-Jakarta text-4xl font-black uppercase leading-[1.06] tracking-tight text-concrete md:text-5xl lg:text-6xl">
          Run every job <br />
          <span className="text-safety">from one screen</span>
        </h1>

        <p className="mt-5 max-w-lg font-Roboto text-base font-normal leading-relaxed text-steel md:text-lg">
          Whether you run the whole build or just the electrical, dakiyBuilds
          tracks budgets, crews, schedules, and site logs in real time, so
          decisions get made from what&apos;s happening today, not a
          two-week-old spreadsheet.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            onClick={() => {
              track('demo_modal_opened', { location: 'hero' })
              document.getElementById('request_demo_modal').showModal()
            }}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-safety px-7 py-3.5 font-Roboto text-sm font-bold uppercase tracking-widest text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-safety/90"
          >
            Request a demo <EventAvailableRounded fontSize="small" />
          </button>
          <a
            href="#sheet-01"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('sheet-01')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="flex items-center gap-2 rounded-lg border border-line bg-panel/70 px-5 py-3.5 font-Roboto text-xs font-semibold uppercase tracking-widest text-concrete transition-colors hover:border-chalk hover:text-chalk"
          >
            View Specification
          </a>
        </div>

        <div className="mt-9 flex flex-wrap gap-2.5 font-Roboto text-xs uppercase tracking-widest text-steel">
          <span className="rounded-md border border-line bg-panel/60 px-3 py-1.5">
            Real-time site logs
          </span>
          <span className="rounded-md border border-line bg-panel/60 px-3 py-1.5">
            Live budget tracking
          </span>
          <span className="rounded-md border border-safety/40 bg-safety/5 px-3 py-1.5 font-semibold text-safety">
            AI daily summaries
          </span>
        </div>

        {/* Trades ticker */}
        <div className="relative mt-8 w-full max-w-xl overflow-hidden border-y border-line/60 py-2.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="marquee-track flex w-max gap-8 font-Roboto text-xs uppercase tracking-widest text-steel">
            {[...trades, ...trades, ...trades].map((trade, i) => (
              <span key={`${trade}-${i}`} className="flex items-center gap-8">
                {trade}
                <span className="text-line">/</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Signature Live Blueprint Drawing Visual */}
      <div className="mt-12 md:ml-6 md:mt-0 lg:ml-10">
        <LiveBlueprint />
      </div>
    </section>
  )
}

export default HeroSection
