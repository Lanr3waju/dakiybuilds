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
    <section className="bg-canvas px-4 py-16 md:px-12 md:py-24">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-steel">
        Sheet 01 — The case for going digital
      </p>
      <h2 className="mt-2 max-w-2xl font-Jakarta text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
        Your site already moved online. Your paperwork hasn&apos;t.
      </h2>

      <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, title, body }, i) => (
          <ScrollRevealComponent key={title} delay={i * 90}>
            <li className="card-lift h-full rounded-lg border border-ink/10 bg-white/60 p-6 text-left hover:border-safety/50">
              <Icon className="text-safety" fontSize="large" />
              <h3 className="mt-3 font-Roboto text-lg font-semibold text-ink">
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
