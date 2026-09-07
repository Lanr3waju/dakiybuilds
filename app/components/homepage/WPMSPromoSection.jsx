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
    title: 'One live truth across field and office',
    body: 'No more pouring concrete off a superseded drawing or a schedule someone forgot to forward. When any trade logs progress on site, numbers sync instantly across every supervisor and executive screen.',
  },
  {
    icon: Diversity1Sharp,
    title: 'Your entire site cabin in your pocket',
    body: 'Live budgets, trade milestones, and daily subcontractor logs accessible from the mud, your truck, or the boardroom. No paper binders to leave in the rain.',
  },
  {
    icon: HubSharp,
    title: 'Every decision permanently auditable',
    body: 'Client variations, delivery manifests, and structural approvals live directly inside the project record—never lost in someone’s personal phone chat backup.',
  },
  {
    icon: EqualizerSharp,
    title: 'Catch cost overruns while the pour is happening',
    body: 'Discover that material expenditures are tracking 12% over budget on day two of excavation—not four weeks later when the supplier invoice lands on your desk.',
  },
  {
    icon: InsightsSharp,
    title: 'Automated site memory that never fades by Friday',
    body: 'Weather stoppages, crew headcounts, and crane deliveries recorded in seconds, transforming fragmented daily logs into dispute-proof project history.',
  },
  {
    icon: ErrorOutlineSharp,
    title: 'Zero manual data re-entry or broken formulas',
    body: 'Field tickets automatically roll into master cost categories across Labor, Materials, and Equipment. Less spreadsheet retyping means zero formula errors.',
  },
]

function WPMSPromoSection() {
  return (
    <section id="sheet-01" className="relative w-full border-b border-line/20 px-6 py-20 text-left md:px-12 md:py-28 lg:py-32 shadow-[0_20px_45px_-20px_rgba(0,0,0,0.25)]">
      <div className="mx-auto w-full max-w-[1700px]">
        {/* Title Block Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-line/40 pb-4 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
          <div className="flex items-center gap-2">
            <span>[ SHEET 01 / 03 ]</span>
            <span className="text-line">/</span>
            <span className="text-steel">FIELD SYNCHRONIZATION</span>
          </div>
          <span className="text-[11px] text-steel/60">REV. 03 // SECTION A</span>
        </div>

        <div className="mt-10 max-w-3xl text-left">
          <h2 className="font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl lg:text-5xl">
            Your site already moved online. <br className="hidden md:inline" />
            <span className="text-safety">Your paperwork hasn&apos;t.</span>
          </h2>
          <p className="mt-5 font-Roboto text-lg leading-relaxed text-steel md:text-xl">
            Replace disjointed binders and fragmented messages with a single,
            continuously synchronized field workspace.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, title, body }, i) => (
            <ScrollRevealComponent key={title} delay={i * 70}>
              <li className="card-lift group h-full rounded-2xl border border-line/40 bg-panel/85 p-8 text-left shadow-[0_12px_35px_-10px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-300 hover:border-safety/50 hover:shadow-[0_20px_45px_-12px_rgba(230,81,0,0.12)] md:p-9">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line/50 bg-canvas/80 text-safety shadow-sm transition-colors group-hover:border-safety/50">
                  <Icon fontSize="medium" />
                </div>
                <h3 className="mt-5 font-Jakarta text-lg font-bold text-concrete md:text-xl">
                  {title}
                </h3>
                <p className="mt-3 font-Roboto text-sm leading-relaxed text-steel md:text-base">
                  {body}
                </p>
              </li>
            </ScrollRevealComponent>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default WPMSPromoSection
