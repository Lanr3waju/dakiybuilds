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
    title: 'One live truth across field & office',
    body: 'No more building off a superseded PDF or outdated schedule someone forgot to email. When any trade logs progress on site, numbers sync instantly across every screen.',
  },
  {
    icon: Diversity1Sharp,
    title: 'Your entire site cabin in your pocket',
    body: 'Budgets, milestone tracking, and daily subcontractor logs accessible from the muddy site, your truck, or the boardroom. Zero paper binders to misplace.',
  },
  {
    icon: HubSharp,
    title: 'Every decision permanently auditable',
    body: 'Client variation requests, site photos, and contractor approvals live directly inside the project ledger—not lost in someone’s personal chat backup.',
  },
  {
    icon: EqualizerSharp,
    title: 'Catch cost overruns while work is happening',
    body: 'Discover that concrete expenditures are running 12% over budget on day two of the pour—not when supplier invoices land thirty days later.',
  },
  {
    icon: InsightsSharp,
    title: 'Automated site memory that never fades by Friday',
    body: 'Weather delays, crew headcounts, and material deliveries captured in 30-second site logs, so project history is permanent and dispute-proof.',
  },
  {
    icon: ErrorOutlineSharp,
    title: 'Zero manual data re-entry or broken formulas',
    body: 'Site expenditures automatically roll into category budgets (Labor, Material, Equipment, Subs). Less retyping between spreadsheets means zero formula blunders.',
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
