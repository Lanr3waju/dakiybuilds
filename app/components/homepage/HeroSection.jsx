import { ArrowForwardRounded, EventAvailableRounded } from '@mui/icons-material'
import LiveBlueprint from './LiveBlueprint'
import { Link } from 'react-scroll'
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
    <section className="bg-blueprint-grid flex flex-col justify-center overflow-hidden bg-ink px-4 py-14 text-left md:flex-row md:items-center md:px-10 md:py-24">
      <section className="md:mx-4 md:max-w-xl md:text-left">
        <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
          Now taking on early access partners
        </p>
        <h1 className="mt-3 max-w-[560px] font-Shoulders text-4xl font-black uppercase leading-[1.05] tracking-tight text-concrete md:text-6xl">
          Run every job from one screen
        </h1>
        <p className="mx-auto mt-5 max-w-[520px] font-Plex text-lg font-normal leading-relaxed text-steel md:mx-0">
          Whether you run the whole build or just the electrical, dakiyBuilds
          tracks budgets, crews, schedules, and site logs in real time, so
          decisions get made from what&apos;s happening today, not a
          two-week-old spreadsheet.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            onClick={() => {
              track('demo_modal_opened', { location: 'hero' })
              document.getElementById('request_demo_modal').showModal()
            }}
            className="flex cursor-pointer items-center gap-2 rounded-sm bg-safety px-7 py-3 font-Mono text-sm uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5"
          >
            Request a demo <EventAvailableRounded fontSize="small" />
          </button>
          <Link
            to="get-started"
            spy={true}
            smooth={true}
            offset={0}
            duration={1000}
            onClick={() => track('waitlist_link_clicked', { location: 'hero' })}
            className="flex cursor-pointer items-center gap-1 font-Mono text-sm uppercase tracking-widest text-chalk underline underline-offset-4"
          >
            Join the beta waitlist <ArrowForwardRounded fontSize="small" />
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 font-Mono text-xs uppercase tracking-widest text-steel">
          <span className="rounded-sm border border-line px-3 py-1.5">Real-time site logs</span>
          <span className="rounded-sm border border-line px-3 py-1.5">Live budget tracking</span>
          <span className="rounded-sm border border-safety/40 px-3 py-1.5 text-safety">AI daily summaries</span>
        </div>

        {/* Trades ticker - a continuous strip rather than a static
            wrapped list, so "every trade" reads as an actual breadth
            claim rather than a static tag row. */}
        <div className="relative mt-9 w-full max-w-[560px] overflow-hidden border-y border-line/60 py-2.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="marquee-track flex w-max gap-8 font-Mono text-xs uppercase tracking-widest text-steel">
            {[...trades, ...trades].map((trade, i) => (
              <span key={`${trade}-${i}`} className="flex items-center gap-8">
                {trade}
                <span className="text-line">/</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-10 md:mt-0">
        <LiveBlueprint />
      </div>
    </section>
  )
}

export default HeroSection
