import ScrollRevealComponent from './ScrollRevealComponent'
import { AddRounded } from '@mui/icons-material'

const faqs = [
  {
    q: 'What does it cost?',
    a: 'We\u2019re not publishing pricing yet - dakiyBuilds is in early access, and we\u2019d rather figure out what\u2019s fair with the people actually using it than guess in advance. Request a demo and we\u2019ll talk it through.',
  },
  {
    q: 'Is there a free trial?',
    a: 'Not in the traditional sense. Instead, request a demo and we\u2019ll set you up as a beta tester - full access, direct line to us, no card required.',
  },
  {
    q: 'What does "beta" actually mean here?',
    a: 'The core is live and working: budgets, schedules, site logs, documents, team permissions, and AI-generated summaries and forecasts. It\u2019s still early, so you\u2019ll deal with occasional rough edges - and in exchange, your feedback has a real, direct say in what we build next.',
  },
  {
    q: 'Can my whole crew use it, not just me?',
    a: 'Yes. Invite team members by email and give each person exactly the access they need - schedule, budget, logs, documents, and more can all be granted independently, per person.',
  },
  {
    q: 'What happens to project data sent to the AI features?',
    a: 'Daily summaries, forecasts, and the project chat run on Google\u2019s Gemini API. We\u2019ll always be upfront with beta users about exactly what that means for their data before they turn it on.',
  },
  {
    q: 'Does it work on my phone?',
    a: 'The whole app is responsive and works in a mobile browser, so logging from the site doesn\u2019t need a laptop. A couple of screens (the Gantt chart, mainly) are still more comfortable on a larger screen for now - that\u2019s actively being worked on.',
  },
]

function FAQSection() {
  return (
    <section id="faq" className="bg-canvas px-4 py-16 md:px-12 md:py-24">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        Sheet 04 — Questions worth asking
      </p>
      <h2 className="mt-2 max-w-2xl font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
        Before you ask, we figured we would
      </h2>

      <div className="mt-10 flex max-w-3xl flex-col divide-y divide-line border-y border-line">
        {faqs.map(({ q, a }, i) => (
          <ScrollRevealComponent key={q} delay={i * 60}>
            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-Roboto text-base font-semibold text-concrete marker:content-none">
                {q}
                <AddRounded
                  fontSize="small"
                  className="shrink-0 text-steel transition-transform duration-300 group-open:rotate-45 group-open:text-safety"
                />
              </summary>
              <p className="mt-3 max-w-2xl font-Roboto text-sm leading-relaxed text-steel">
                {a}
              </p>
            </details>
          </ScrollRevealComponent>
        ))}
      </div>
    </section>
  )
}

export default FAQSection
