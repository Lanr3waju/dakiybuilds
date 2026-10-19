import RequestDemoForm from './RequestDemoForm'
import ScrollRevealComponent from './ScrollRevealComponent'
import { CheckCircleRounded, LoginRounded } from '@mui/icons-material'

const included = [
  'A short walkthrough on a real project, not a canned demo',
  'Full platform access - budgets, schedule, logs, and AI insights',
  'A direct line to us, not a support ticket queue',
]

function GetStartedSection() {
  return (
    <section
      id="get-started"
      className="relative border-t border-line/60 bg-canvas px-4 py-16 text-concrete md:px-10 md:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-7xl grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* =========================================================
            COLUMN 1: NARRATIVE & ACCESS (7 COLS)
            ========================================================= */}
        <section className="text-left lg:col-span-7">
          <ScrollRevealComponent>
            <div className="flex items-center gap-2 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
              <span>[ HANDOVER &amp; ACCESS ]</span>
              <span className="text-line">/</span>
              <span className="text-steel">PROJECT INITIATION</span>
            </div>
            <h2 className="mt-4 font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-5xl">
              Let&apos;s get you on site
            </h2>
            <p className="mt-4 max-w-xl font-Roboto text-base leading-relaxed text-steel">
              Tell us a bit about your work and we&apos;ll set up a tailored walkthrough
              on your schedule.
            </p>
          </ScrollRevealComponent>

          <ScrollRevealComponent delay={90}>
            <ul className="mt-6 flex flex-col gap-3.5">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-2.5 font-Roboto text-sm text-steel">
                  <CheckCircleRounded fontSize="small" className="mt-0.5 shrink-0 text-safety" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </ScrollRevealComponent>

          <ScrollRevealComponent delay={120}>
            <p className="mt-8 max-w-xl border-l-2 border-safety/60 pl-4 font-Roboto text-sm italic leading-relaxed text-steel">
              We&apos;re a small team, not a call center. When you request a demo,
              one of us calls or emails you directly - there&apos;s no sales team
              in between.
            </p>
          </ScrollRevealComponent>

          <ScrollRevealComponent delay={150}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                id="login-signup"
                href="https://dakiybuilds.app/login"
                className="flex items-center gap-2 rounded-lg border border-line bg-panel px-5 py-3 font-Roboto text-xs uppercase tracking-widest text-concrete transition-colors hover:border-chalk hover:text-chalk"
              >
                <LoginRounded fontSize="small" />
                Already have an account? Log in
              </a>
              <a
                href="https://dakiybuilds.app/signup"
                className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-5 py-3 font-Roboto text-xs uppercase tracking-widest text-steel transition-colors hover:border-chalk hover:text-chalk"
              >
                Create Account →
              </a>
            </div>
          </ScrollRevealComponent>
        </section>

        {/* =========================================================
            COLUMN 2: REQUEST DEMO FORM (5 COLS)
            ========================================================= */}
        <div className="text-left lg:col-span-5">
          <ScrollRevealComponent delay={80}>
            <div className="rounded-xl border border-line/80 bg-panel p-6 shadow-xl backdrop-blur-sm sm:p-8">
              <RequestDemoForm />
            </div>
          </ScrollRevealComponent>
        </div>
      </div>
    </section>
  )
}

export default GetStartedSection
