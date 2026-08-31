import ScrollRevealComponent from './ScrollRevealComponent'
import {
  AutoAwesomeSharp,
  EngineeringSharp,
  GroupsSharp,
  ShieldSharp,
  SupportAgentSharp,
  FileUploadSharp,
  AssignmentIndSharp,
  TimelineSharp,
  ListAltSharp,
} from '@mui/icons-material'

const items = [
  {
    icon: EngineeringSharp,
    title: 'Built for every trade on site',
    body: 'General contractors, electricians, plumbers, HVAC, masons, roofers: dakiyBuilds fits how each trade actually runs a project, not just the main build.',
  },
  {
    icon: AutoAwesomeSharp,
    title: 'AI daily summaries & forecasting',
    body: 'Automatically generates end-of-day project summaries and provides intelligent forecasts to help you anticipate upcoming progress, budgets, and milestones before they become issues.',
  },
  {
    icon: ListAltSharp,
    title: 'Never start a schedule from a blank page',
    body: 'Create a new project and a phase-by-phase schedule is already sitting there, tailored to the trade and scale of the job. Fine-tune it in a few clicks instead of building one from nothing every time.',
  },
  {
    icon: FileUploadSharp,
    title: 'Already planning in Microsoft Project? Bring it with you.',
    body: 'Upload an existing schedule and every phase, date, and resource lands straight on your Gantt chart. Switching to dakiyBuilds doesn\u2019t mean redoing months of planning from zero.',
  },
  {
    icon: AssignmentIndSharp,
    title: 'Nobody wonders who\u2019s supposed to be doing what',
    body: 'Assign any task on the schedule to someone on your team and they\u2019re notified straight away by email, with the task and who assigned it. No more relying on a phone call that only reaches one person.',
  },
  {
    icon: TimelineSharp,
    title: 'Know which delay actually threatens your finish date',
    body: 'One tap highlights the tasks where a delay pushes back the whole project, versus the ones with room to breathe, so you know exactly where to focus on a tight week.',
  },
  {
    icon: GroupsSharp,
    title: 'Shape the roadmap with us',
    body: 'We\u2019re building this in the open with a small group of early access partners. What ships next comes directly from what beta users tell us they need.',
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
    <section className="bg-blueprint-grid bg-canvas px-4 py-16 md:px-12 md:py-24">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        Sheet 02 — Why teams choose dakiyBuilds
      </p>
      <h2 className="mt-2 max-w-2xl font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
        Software that understands what a job site actually needs
      </h2>

      <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, title, body }, i) => (
          <ScrollRevealComponent key={title} delay={i * 90}>
            <li className="card-lift h-full rounded-lg border border-line bg-panel p-6 text-left hover:border-safety/50">
              <Icon className="text-safety" fontSize="large" />
              <h3 className="mt-3 font-Roboto text-lg font-semibold text-concrete">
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

export default DakiybuildsPromoSection
