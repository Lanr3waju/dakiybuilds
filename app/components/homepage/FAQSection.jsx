'use client'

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
    <section id="faq" className="relative px-4 py-16 md:px-12 md:py-24">
      {/* Title Block Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-line/60 pb-3 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
        <div className="flex items-center gap-2">
          <span>[ SHEET 04 / 04 ]</span>
          <span className="text-line">/</span>
          <span className="text-steel">SPECIFICATION INQUIRIES</span>
        </div>
        <span className="text-[11px] text-steel/60">REV. 03 // SECTION D</span>
      </div>

      <div className="mt-8 max-w-2xl text-left">
        <h2 className="font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
          Before you ask, <br className="hidden md:inline" />
          <span className="text-safety">we figured we would</span>
        </h2>
        <p className="mt-4 font-Roboto text-base leading-relaxed text-steel">
          Direct answers to common questions about beta testing, security, and team access.
        </p>
      </div>

      <div className="mt-10 max-w-3xl rounded-xl border border-line/70 bg-panel/90 p-6 shadow-sm backdrop-blur-sm md:p-8">
        <div className="flex flex-col divide-y divide-line/60">
          {faqs.map(({ q, a }, i) => (
            <ScrollRevealComponent key={q} delay={i * 50}>
              <details className="group py-5 text-left first:pt-0 last:pb-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-Roboto text-base font-bold text-concrete marker:content-none hover:text-chalk">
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
      </div>
    </section>
  )
}

export default FAQSection
