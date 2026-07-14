import { ArrowForwardRounded } from '@mui/icons-material'
import LiveBlueprint from './LiveBlueprint'
import { Link } from 'react-scroll'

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
    <section className="bg-blueprint-grid flex flex-col justify-center bg-ink px-4 py-14 text-left md:flex-row md:items-center md:px-10 md:py-24">
      <section className="md:mx-4 md:max-w-xl md:text-left">
        <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
          Construction operations, run live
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

        <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-Mono text-[11px] uppercase tracking-widest text-steel">
          {trades.map((trade) => (
            <span key={trade}>{trade}</span>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            to="get-started"
            spy={true}
            smooth={true}
            offset={0}
            duration={1000}
            className="flex cursor-pointer items-center gap-2 rounded-sm bg-safety px-7 py-3 font-Mono text-sm uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5"
          >
            Start free trial <ArrowForwardRounded fontSize="small" />
          </Link>
          <Link
            to="get-started"
            spy={true}
            smooth={true}
            offset={0}
            duration={1000}
            className="cursor-pointer font-Mono text-sm uppercase tracking-widest text-chalk underline underline-offset-4"
          >
            See a live demo
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 font-Mono text-[11px] uppercase tracking-widest text-steel">
          <span className="rounded-sm border border-line px-3 py-1.5">Real-time site logs</span>
          <span className="rounded-sm border border-line px-3 py-1.5">Live budget tracking</span>
          <span className="rounded-sm border border-safety/40 px-3 py-1.5 text-safety">AI daily summaries</span>
        </div>
      </section>

      <div className="mt-10 md:mt-0">
        <LiveBlueprint />
      </div>
    </section>
  )
}

export default HeroSection
