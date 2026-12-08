'use client'

import { ArrowForwardRounded, CalculateRounded, CheckCircleRounded } from '@mui/icons-material'
import { track } from '@vercel/analytics'

const benefits = [
  'Zero credit card required for setup',
  'Real-time budget burn & change order tracking',
  'Mobile field logs for site supervisors & crews',
  'AI daily briefings sent with your morning coffee',
]

function GetStartedSection() {
  return (
    <section
      id="get-started"
      className="relative border-t border-line/40 bg-canvas px-6 py-20 text-concrete md:px-12 md:py-28"
    >
      <div className="mx-auto max-w-4xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-line/40 bg-panel/70 px-3.5 py-1 font-Roboto text-xs font-medium text-steel">
          <span className="h-1.5 w-1.5 rounded-full bg-safety" />
          <span>Instant Setup</span>
        </div>

        <h2 className="mt-5 font-Jakarta text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-concrete">
          Ready to run your site with total clarity?
        </h2>

        <p className="mx-auto mt-4 max-w-xl font-Roboto text-sm sm:text-base leading-relaxed text-steel">
          Set up your first job in minutes. Add contract sums, track variations, and keep your crews aligned without spreadsheet chaos.
        </p>

        {/* 4 simple value bullets */}
        <div className="mx-auto mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2.5 max-w-2xl text-left">
          {benefits.map((b) => (
            <div key={b} className="flex items-center gap-2 font-Roboto text-xs sm:text-sm text-steel">
              <CheckCircleRounded fontSize="small" className="text-safety shrink-0" />
              <span>{b}</span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="https://dakiybuilds.app/login?mode=signup"
            onClick={() => track('get_started_signup_clicked')}
            className="flex items-center gap-2 rounded-xl bg-safety px-8 py-4 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-safety/20 transition-all hover:bg-safety/90 hover:shadow-safety/30"
          >
            <span>Start Free Project</span>
            <ArrowForwardRounded fontSize="small" />
          </a>

          <button
            type="button"
            onClick={() => {
              track('demo_modal_opened', { location: 'get_started_cta' })
              document.getElementById('request_demo_modal')?.showModal()
            }}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-chalk px-8 py-4 font-Roboto text-xs font-bold uppercase tracking-wider text-canvas shadow-lg shadow-chalk/20 transition-all hover:bg-chalk/90 hover:shadow-chalk/30"
          >
            <span>Request a Demo</span>
            <ArrowForwardRounded fontSize="small" />
          </button>

          <a
            href="https://dakiybuilds.online"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-line bg-panel/80 px-6 py-4 font-Roboto text-xs font-medium tracking-wide text-concrete transition-all hover:border-chalk hover:text-chalk"
          >
            <CalculateRounded fontSize="small" className="text-safety" />
            <span>Try Free Calculators</span>
          </a>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 font-Roboto text-xs text-steel">
          <a
            href="https://dakiybuilds.app/login"
            className="hover:text-chalk transition-colors underline decoration-line underline-offset-4"
          >
            Already have an account? Sign in
          </a>
          <span>•</span>
          <button
            onClick={() => {
              track('demo_modal_opened', { location: 'get_started_footer' })
              document.getElementById('request_demo_modal')?.showModal()
            }}
            className="cursor-pointer hover:text-chalk transition-colors underline decoration-line underline-offset-4"
          >
            Need a personalized walkthrough?
          </button>
        </div>
      </div>
    </section>
  )
}

export default GetStartedSection
