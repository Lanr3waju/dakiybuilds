'use client'
import { useState } from 'react'
import RequestDemoForm from './RequestDemoForm'
import ScrollRevealComponent from './ScrollRevealComponent'
import HomePageLoginForm from './HomePageLoginForm'
import {
  ExpandMoreRounded,
  CheckCircleRounded,
  LoginRounded,
} from '@mui/icons-material'

const included = [
  'A short walkthrough on a real project, not a canned demo',
  'Full beta access - budgets, schedule, logs, and AI insights',
  'A direct line to us, not a support ticket queue',
]

function GetStartedSection() {
  const [showLogin, setShowLogin] = useState(false)

  return (
    <section
      id="get-started"
      className="border-y border-line bg-panel px-4 py-16 text-concrete md:flex md:items-center md:justify-between md:gap-12 md:px-12 md:py-24"
    >
      <section className="w-full text-left md:w-2/5">
        <ScrollRevealComponent>
          <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
            Get started
          </p>
          <h2 className="mt-2 font-Shoulders text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
            Let&apos;s get you on site
          </h2>
          <p className="mt-4 max-w-md font-Plex text-base leading-relaxed text-steel">
            We&apos;re bringing on early access partners a few at a time. Tell us a bit
            about your work and we&apos;ll set you up - as a live demo, a beta tester,
            or just a heads-up when we open up further.
          </p>
        </ScrollRevealComponent>

        <ScrollRevealComponent delay={90}>
          <ul className="mt-7 flex flex-col gap-3">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-2.5 font-Plex text-sm text-steel">
                <CheckCircleRounded fontSize="small" className="mt-0.5 shrink-0 text-chalk" />
                {item}
              </li>
            ))}
          </ul>
        </ScrollRevealComponent>

        <ScrollRevealComponent delay={120}>
          <p className="mt-7 max-w-md border-l-2 border-safety/60 pl-4 font-Plex text-sm italic leading-relaxed text-steel">
            We&apos;re a small team, not a call center. When you request a demo,
            one of us calls or emails you directly - there&apos;s no sales team
            in between.
          </p>
        </ScrollRevealComponent>

        <ScrollRevealComponent delay={150}>
          <button
            id="login-signup"
            onClick={() => setShowLogin(!showLogin)}
            className="mt-8 flex items-center gap-2 rounded-sm border border-line px-4 py-2.5 font-Mono text-xs uppercase tracking-widest text-concrete transition-colors hover:border-chalk hover:text-chalk"
          >
            <LoginRounded fontSize="small" />
            Already testing dakiyBuilds? Log in
            <ExpandMoreRounded
              fontSize="small"
              className={`transition-transform duration-300 ${showLogin ? 'rotate-180' : ''}`}
            />
          </button>
          <div
            className={`grid transition-all duration-500 ease-in-out ${
              showLogin ? 'mt-6 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <HomePageLoginForm />
            </div>
          </div>
        </ScrollRevealComponent>
      </section>

      <div className="mt-10 md:mt-0 md:w-3/5 md:max-w-lg">
        <ScrollRevealComponent delay={60}>
          <div className="rounded-sm border border-line bg-ink p-6">
            <RequestDemoForm />
          </div>
        </ScrollRevealComponent>
      </div>
    </section>
  )
}

export default GetStartedSection
