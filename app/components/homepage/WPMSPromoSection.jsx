'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  Diversity1Sharp,
  EqualizerSharp,
  ErrorOutlineSharp,
  HubSharp,
  InsightsSharp,
  UpdateSharp,
} from '@mui/icons-material'

const items = [
  {
    icon: UpdateSharp,
    title: 'Everyone sees the same numbers',
    body: 'A change one person makes shows up for everyone else instantly. No more working off a version someone forgot to send.',
  },
  {
    icon: Diversity1Sharp,
    title: 'Manage from anywhere',
    body: 'Check budgets, logs, and schedules from the site, the office, or the road. No binder to carry, no file to hunt for.',
  },
  {
    icon: HubSharp,
    title: 'One place for every conversation',
    body: 'Client updates, site notes, and payment records live in the same project, not scattered across calls and chats.',
  },
  {
    icon: InsightsSharp,
    title: 'Routine work runs itself',
    body: 'Scheduling, progress tracking, and document filing happen automatically, so your time goes to decisions that need it.',
  },
  {
    icon: EqualizerSharp,
    title: 'See patterns before they cost you',
    body: 'Spending and timeline data stay organized as you go, so overruns and delays show up early, not at handover.',
  },
  {
    icon: ErrorOutlineSharp,
    title: 'Fewer manual mistakes',
    body: 'One shared system means less retyping numbers between spreadsheets, and fewer errors from doing it by hand.',
  },
]

function WPMSPromoSection() {
  return (
    <section id="sheet-01" className="relative px-4 py-16 md:px-12 md:py-24">
      {/* Title Block Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-line/60 pb-3 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
        <div className="flex items-center gap-2">
          <span>[ SHEET 01 / 03 ]</span>
          <span className="text-line">/</span>
          <span className="text-steel">FIELD SYNCHRONIZATION</span>
        </div>
        <span className="text-[11px] text-steel/60">REV. 03 // SECTION A</span>
      </div>

      <div className="mt-8 max-w-2xl text-left">
        <h2 className="font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
          Your site already moved online. <br className="hidden md:inline" />
          <span className="text-safety">Your paperwork hasn&apos;t.</span>
        </h2>
        <p className="mt-4 font-Roboto text-base leading-relaxed text-steel">
          Replace disjointed binders and fragmented messages with a single,
          continuously synchronized field workspace.
        </p>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, title, body }, i) => (
          <ScrollRevealComponent key={title} delay={i * 70}>
            <li className="card-lift group h-full rounded-xl border border-line/70 bg-panel/90 p-6 text-left shadow-sm backdrop-blur-sm hover:border-safety/60 hover:shadow-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line/60 bg-canvas text-safety transition-colors group-hover:border-safety/50">
                <Icon fontSize="medium" />
              </div>
              <h3 className="mt-4 font-Roboto text-lg font-bold text-concrete">
                {title}
              </h3>
              <p className="mt-2 font-Roboto text-sm leading-relaxed text-steel">
                {body}
              </p>
            </li>
          </ScrollRevealComponent>
        ))}
      </ul>
    </section>
  )
}

export default WPMSPromoSection
