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
    <section id="how-it-works" className="bg-canvas px-4 py-16 md:px-12 md:py-24">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-steel">
        Sheet 03 — How it works
      </p>
      <h2 className="mt-2 max-w-2xl font-Jakarta text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
        Three steps from spreadsheet to site-wide visibility
      </h2>

      <div className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
        {/* Connecting line - purely decorative, echoes the site-plan
            dimension lines from the hero's LiveBlueprint visual. */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 top-8 hidden h-px bg-canvas/10 md:block"
        />

        {steps.map(({ number, icon: Icon, title, body }, i) => (
          <ScrollRevealComponent key={number} delay={i * 120}>
            <div className="relative pl-0 text-left">
              <div className="relative z-10 flex items-center gap-3">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-canvas font-Roboto text-lg text-steel">
                  {number}
                </span>
                <Icon className="text-safety" fontSize="large" />
              </div>
              <h3 className="mt-4 font-Roboto text-lg font-semibold text-ink">
                {title}
              </h3>
              <p className="mt-2 max-w-sm font-Roboto text-sm leading-relaxed text-steel">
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
