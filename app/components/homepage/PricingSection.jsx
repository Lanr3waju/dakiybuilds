import ScrollRevealComponent from './ScrollRevealComponent'
import { CheckSharp } from '@mui/icons-material'
import { Link } from 'react-scroll'

const included = [
  'Unlimited projects and job sites',
  'Budget and expenditure tracking',
  'Site logs and daily records',
  'Team and crew management',
  'Document and photo storage',
  'AI daily site summaries',
]

function PricingSection() {
  return (
    <section className="bg-concrete px-4 py-16 md:px-12 md:py-24">
      <p className="font-Mono text-xs uppercase tracking-[0.2em] text-steel">
        Sheet 03 — Pricing
      </p>
      <h2 className="mt-2 max-w-2xl font-Shoulders text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
        One plan. Every trade. No surprises.
      </h2>

      <ScrollRevealComponent>
        <div className="mt-10 max-w-md border border-ink/15 bg-white/70 p-8 text-left">
          <div className="flex items-baseline gap-2">
            <span className="font-Shoulders text-5xl font-black text-ink">$29.99</span>
            <span className="font-Mono text-sm text-steel">/ month</span>
          </div>
          <p className="mt-2 font-Plex text-sm text-steel">
            Per organization. Add as many projects and crew members as you need.
          </p>

          <ul className="mt-6 flex flex-col gap-3">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-2 font-Plex text-sm text-ink">
                <CheckSharp fontSize="small" className="mt-0.5 text-safety" />
                {item}
              </li>
            ))}
          </ul>

          <Link
            to="get-started"
            spy={true}
            smooth={true}
            offset={0}
            duration={1000}
            className="mt-7 block cursor-pointer rounded-sm bg-safety px-6 py-3 text-center font-Mono text-sm uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5"
          >
            Start 14-day free trial
          </Link>
          <p className="mt-3 text-center font-Mono text-[11px] uppercase tracking-widest text-steel">
            No card required to start
          </p>
        </div>
      </ScrollRevealComponent>
    </section>
  )
}

export default PricingSection
