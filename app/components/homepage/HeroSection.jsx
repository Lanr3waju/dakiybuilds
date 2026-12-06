'use client'

import { ArrowForwardRounded, CalculateRounded } from '@mui/icons-material'
import LiveBlueprint from './LiveBlueprint'
import { track } from '@vercel/analytics'

const trades = [
  'General Contractors',
  'Civil & Structural Engineers',
  'Electricians',
  'Plumbers & Mechanical',
  'Concrete & Masonry',
  'Framing & Roofing',
  'Site Supervisors',
]

function HeroSection() {
  return (
    <section className="relative w-full border-b border-line/20 px-6 py-16 md:px-12 md:py-24 lg:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-12 lg:flex-row lg:items-center xl:gap-16">
        <div className="w-full flex-1 max-w-2xl text-left">
          {/* Subtle architectural badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-line/40 bg-panel/70 px-3 py-1 font-Roboto text-xs font-medium text-steel">
            <span className="h-1.5 w-1.5 rounded-full bg-safety" />
            <span>Modern Construction Management</span>
          </div>

          <h1 className="mt-6 font-Jakarta text-3xl font-bold tracking-tight text-concrete sm:text-4xl md:text-5xl lg:text-5xl leading-tight">
            Run every build <br />
            <span className="text-safety">from one clean screen.</span>
          </h1>

          <p className="mt-5 max-w-xl font-Roboto text-sm sm:text-base font-normal leading-relaxed text-steel">
            Real-time budgets, trade schedules, and 30-second mobile daily logs. Built for contractors, builders, and site engineers who want to build—not fight spreadsheets.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="https://dakiybuilds.app/demo?from=hero_cta"
              onClick={() => track('hero_explore_demo_clicked')}
              className="flex items-center gap-2 rounded-xl bg-chalk/15 border border-chalk/50 px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk shadow-md transition-all hover:bg-chalk hover:text-ink hover:shadow-chalk/20"
            >
              <span>⚡ Explore Live Demo Sandbox</span>
            </a>

            <a
              href="https://dakiybuilds.app/login?mode=signup"
              onClick={() => track('hero_start_free_clicked')}
              className="flex items-center gap-2 rounded-xl bg-safety px-6 py-3.5 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-safety/20 transition-all hover:bg-safety/90 hover:shadow-safety/30"
            >
              <span>Start Free Project</span>
              <ArrowForwardRounded fontSize="small" />
            </a>

            <a
              href="https://dakiybuilds.online"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-line/70 bg-panel/80 px-5 py-3.5 font-Roboto text-xs font-medium tracking-wide text-concrete transition-all hover:border-chalk hover:text-chalk"
            >
              <CalculateRounded fontSize="small" className="text-safety" />
              <span>Try Free Calculators</span>
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 font-Roboto text-xs text-steel/80">
            <span>Instant guest access</span>
            <span>•</span>
            <span>Zero sign-up required</span>
            <span>•</span>
            <span>Pre-populated budgets &amp; Gantt schedule</span>
          </div>

          <div className="mt-6 flex items-center gap-2 font-Roboto text-xs text-steel">
            <span>Running a multi-crew project?</span>
            <button
              onClick={() => {
                track('demo_modal_opened', { location: 'hero_subtle' })
                document.getElementById('request_demo_modal')?.showModal()
              }}
              className="cursor-pointer text-chalk underline decoration-chalk/40 underline-offset-2 hover:text-white"
            >
              Request a 1-on-1 walkthrough
            </button>
          </div>

          {/* Clean, quiet trades ticker */}
          <div className="mt-10 max-w-lg border-t border-line/30 pt-4">
            <p className="font-Roboto text-[11px] font-medium uppercase tracking-wider text-steel/60 mb-2">
              Built for trades across the site:
            </p>
            <div className="flex flex-wrap gap-1.5 font-Roboto text-xs text-steel">
              {trades.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-line/30 bg-panel/40 px-2.5 py-1 text-[11px] text-steel"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Signature Live Blueprint Drawing Visual */}
        <div className="w-full flex-1 flex justify-center lg:justify-end lg:max-w-[48%]">
          <LiveBlueprint />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
