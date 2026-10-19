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
    <section className="relative w-full border-b border-line/20 px-6 py-20 text-left md:px-12 lg:px-16 xl:px-20 md:py-28 lg:py-32 shadow-[0_15px_40px_-15px_rgba(0,0,0,0.25)]">
      <div className="mx-auto flex w-full max-w-[1700px] flex-col justify-between gap-12 lg:flex-row lg:items-center xl:gap-20">
        <div className="w-full flex-1 max-w-3xl lg:max-w-[56%]">
          {/* Architectural Sheet Stamp */}
          <div className="flex items-center gap-2.5 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
            <span className="h-2 w-2 animate-pulse rounded-full bg-safety" />
            <span>[ SHEET 00 / 05 ]</span>
            <span className="text-line">/</span>
            <span className="text-steel">Construction Project Management</span>
          </div>

          {/* Online Calculator Hub Announcement Banner */}
          <div className="mt-4">
            <a
              href="https://dakiybuilds.online"
              className="group inline-flex items-center gap-2 rounded-lg border border-safety/40 bg-panel/90 px-3.5 py-1.5 font-Roboto text-xs text-concrete shadow-sm backdrop-blur transition-all hover:border-safety hover:bg-safety/10"
            >
              <span className="rounded bg-safety px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">Free Tool</span>
              <span className="text-steel group-hover:text-chalk">Need to estimate materials?</span>
              <span className="font-semibold text-safety underline decoration-safety/50 underline-offset-2">Try Free Contractor Calculators →</span>
            </a>
          </div>

          <h1 className="mt-5 font-Jakarta text-3xl font-black uppercase leading-[1.08] tracking-tight text-concrete sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl">
            Run every job <br />
            <span className="text-safety">from one screen</span>
          </h1>

          <p className="mt-6 max-w-2xl font-Roboto text-base font-normal leading-relaxed text-steel md:text-xl">
            Whether you run the whole build or just the electrical, dakiyBuilds
            tracks budgets, crews, schedules, and site logs in real time, so
            decisions get made from what&apos;s happening today, not a
            two-week-old spreadsheet.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              onClick={() => {
                track('demo_modal_opened', { location: 'hero' })
                document.getElementById('request_demo_modal').showModal()
              }}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-safety px-8 py-4 font-Roboto text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-safety/25 transition-all hover:-translate-y-0.5 hover:bg-safety/90 hover:shadow-safety/40"
            >
              Request 1-on-1 Founder Walkthrough <EventAvailableRounded fontSize="small" />
            </button>
            <a
              href="#get-started"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById('get-started')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="flex items-center gap-2 rounded-xl border border-line/60 bg-panel/80 px-6 py-4 font-Roboto text-xs font-semibold uppercase tracking-widest text-concrete shadow-md shadow-black/20 backdrop-blur-md transition-all hover:border-chalk hover:text-chalk"
            >
              Meet the Founder &amp; Free Setup
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 font-Roboto text-xs text-steel">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Pre-Launch Founder Cohort · Free 1-on-1 Project Setup · Zero Credit Card Required</span>
          </div>

          <div className="mt-10 flex flex-wrap gap-3 font-Roboto text-xs uppercase tracking-widest text-steel">
            <span className="rounded-lg border border-line/50 bg-panel/70 px-3.5 py-2 shadow-sm shadow-black/20 backdrop-blur-sm">
              Real-time site logs
            </span>
            <span className="rounded-lg border border-line/50 bg-panel/70 px-3.5 py-2 shadow-sm shadow-black/20 backdrop-blur-sm">
              Live budget tracking
            </span>
            <span className="rounded-lg border border-safety/40 bg-safety/10 px-3.5 py-2 font-semibold text-safety shadow-sm shadow-safety/10">
              AI daily summaries
            </span>
          </div>

          {/* Trades ticker */}
          <div className="relative mt-10 w-full max-w-2xl overflow-hidden border-y border-line/40 py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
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
        <div className="w-full flex-1 flex justify-center lg:justify-end lg:max-w-[44%]">
          <LiveBlueprint />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
