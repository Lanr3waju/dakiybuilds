import ScrollRevealComponent from './ScrollRevealComponent'
import {
  AirSharp,
  AutoAwesomeSharp,
  EngineeringSharp,
  PriceCheck,
  ShieldSharp,
  SupportAgentSharp,
} from '@mui/icons-material'

const items = [
  {
    icon: EngineeringSharp,
    title: 'Built for every trade on site',
    body: 'General contractors, electricians, plumbers, HVAC, masons, roofers: dakiyBuilds fits how each trade actually runs a project, not just the main build.',
  },
  {
    icon: AutoAwesomeSharp,
    title: 'AI daily summaries',
    body: 'Each evening, dakiyBuilds turns the day\u2019s logs, spend, and progress into a short written summary, so nothing gets lost between site visits.',
  },
  {
    icon: AirSharp,
    title: 'No training day required',
    body: 'If you can use a phone, you can use dakiyBuilds. No IT department, no onboarding call, no manual to read first.',
  },
  {
    icon: PriceCheck,
    title: 'Plans that scale with you',
    body: 'Start at $29.99/month as a solo operator, move up as your crew and project count grow. No feature paywalled behind a sales call.',
  },
  {
    icon: ShieldSharp,
    title: 'Built to keep pace',
    body: 'The platform ships new modules and integrations on an ongoing basis, so it keeps working the way your business grows.',
  },
  {
    icon: SupportAgentSharp,
    title: 'Support that answers',
    body: 'Reach a real person when something breaks or a workflow doesn\u2019t make sense. We\u2019d rather fix it than leave you guessing.',
  },
]

function DakiybuildsPromoSection() {
  return (
    <section className="bg-blueprint-grid bg-ink px-4 py-16 md:px-12 md:py-24">
      <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
        Sheet 02 — Why teams choose dakiyBuilds
      </p>
      <h2 className="mt-2 max-w-2xl font-Shoulders text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
        Software that understands what a job site actually needs
      </h2>

      <ScrollRevealComponent>
        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="rounded-sm border border-line bg-panel p-6 text-left"
            >
              <Icon className="text-safety" fontSize="large" />
              <h3 className="mt-3 font-Plex text-lg font-semibold text-concrete">
                {title}
              </h3>
              <p className="mt-2 font-Plex text-sm leading-relaxed text-steel">
                {body}
              </p>
            </li>
          ))}
        </ul>
      </ScrollRevealComponent>
    </section>
  )
}

export default DakiybuildsPromoSection
