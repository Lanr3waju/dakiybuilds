'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  AddBusinessSharp,
  ForumSharp,
  QueryStatsSharp,
} from '@mui/icons-material'

const steps = [
  {
    number: '01',
    icon: AddBusinessSharp,
    title: 'Set up your first job',
    body: 'Add the contract sum, timeline, and client details. Takes minutes, not a spreadsheet template you have to build yourself.',
  },
  {
    number: '02',
    icon: ForumSharp,
    title: 'Your crew logs from the site',
    body: 'Budgets, expenditures, schedule updates, and daily notes go in as the work happens, not reconstructed from memory at the end of the week.',
  },
  {
    number: '03',
    icon: QueryStatsSharp,
    title: 'AI keeps you briefed',
    body: 'A daily summary waits for you every morning, and you can ask for a forecast on the schedule, budget, or next milestone whenever you need one.',
  },
]

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative px-4 py-16 md:px-12 md:py-24">
      {/* Title Block Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-line/60 pb-3 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
        <div className="flex items-center gap-2">
          <span>[ SHEET 05 / 05 ]</span>
          <span className="text-line">/</span>
          <span className="text-steel">WORKFLOW SPECIFICATION</span>
        </div>
        <span className="text-[11px] text-steel/60">REV. 03 // SECTION C</span>
      </div>

      <div className="mt-8 max-w-2xl text-left">
        <h2 className="font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
          Three steps from spreadsheet <br className="hidden md:inline" />
          <span className="text-safety">to site-wide visibility</span>
        </h2>
        <p className="mt-4 font-Roboto text-base leading-relaxed text-steel">
          Simple onboarding built for contractors on the move.
        </p>
      </div>

      <div className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
        {/* Connecting architectural dimension line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-8 hidden h-px bg-line/80 md:block"
        />

        {steps.map(({ number, icon: Icon, title, body }, i) => (
          <ScrollRevealComponent key={number} delay={i * 100}>
            <div className="group relative rounded-xl border border-line/70 bg-panel/90 p-6 text-left shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-safety/60">
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas font-Roboto text-base font-bold text-steel">
                  {number}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line/60 bg-canvas text-safety">
                  <Icon fontSize="medium" />
                </div>
              </div>
              <h3 className="mt-5 font-Roboto text-lg font-bold text-concrete">
                {title}
              </h3>
              <p className="mt-2 font-Roboto text-sm leading-relaxed text-steel">
                {body}
              </p>
            </div>
          </ScrollRevealComponent>
        ))}
      </div>
    </section>
  )
}

export default HowItWorksSection
