'use client'

import { useState } from 'react'
import RequestDemoForm from './RequestDemoForm'
import ScrollRevealComponent from './ScrollRevealComponent'
import HomePageLoginForm from './HomePageLoginForm'
import {
  ExpandMoreRounded,
  CheckCircleRounded,
  LoginRounded,
  SupportAgentSharp,
  FileUploadSharp,
  AutoAwesomeSharp,
  VerifiedUserSharp,
} from '@mui/icons-material'

const included = [
  'A short walkthrough on a real project, not a canned demo',
  'Full beta access - budgets, schedule, logs, and AI insights',
  'A direct line to us, not a support ticket queue',
]

const onboardingSteps = [
  {
    step: '01',
    icon: SupportAgentSharp,
    title: '15-Min Real Project Walkthrough',
    desc: 'One of the founders walks you through on a real site scenario tailored to your trade.',
  },
  {
    step: '02',
    icon: FileUploadSharp,
    title: '1-Click Schedule Import',
    desc: 'Bring your MS Project or Excel file. We configure your live Gantt chart with you.',
  },
  {
    step: '03',
    icon: AutoAwesomeSharp,
    title: 'Live Field Sync & AI Briefings',
    desc: 'Deploy your crew and receive automated morning AI site summaries from day one.',
  },
]

function GetStartedSection() {
  const [showLogin, setShowLogin] = useState(false)

  return (
    <section
      id="get-started"
      className="relative border-t border-line/60 bg-canvas px-4 py-16 text-concrete md:px-10 md:py-24 lg:px-12"
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8">
        {/* =========================================================
            COLUMN 1: NARRATIVE & ACCESS (4 COLS)
            ========================================================= */}
        <section className="text-left lg:col-span-4">
          <ScrollRevealComponent>
            <div className="flex items-center gap-2 font-Roboto text-xs font-semibold uppercase tracking-[0.22em] text-chalk">
              <span>[ HANDOVER &amp; ACCESS ]</span>
              <span className="text-line">/</span>
              <span className="text-steel">PROJECT INITIATION</span>
            </div>
            <h2 className="mt-4 font-Jakarta text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
              Let&apos;s get you on site
            </h2>
            <p className="mt-4 font-Roboto text-base leading-relaxed text-steel">
              We&apos;re bringing on early access partners a few at a time. Tell us a
              bit about your work and we&apos;ll set up a short demo on your
              schedule.
            </p>
          </ScrollRevealComponent>

          <ScrollRevealComponent delay={90}>
            <ul className="mt-6 flex flex-col gap-3">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-2.5 font-Roboto text-sm text-steel">
                  <CheckCircleRounded fontSize="small" className="mt-0.5 shrink-0 text-safety" />
                  {item}
                </li>
              ))}
            </ul>
          </ScrollRevealComponent>

          <ScrollRevealComponent delay={120}>
            <p className="mt-6 border-l-2 border-safety/60 pl-4 font-Roboto text-sm italic leading-relaxed text-steel">
              We&apos;re a small team, not a call center. When you request a demo,
              one of us calls or emails you directly - there&apos;s no sales team
              in between.
            </p>
          </ScrollRevealComponent>

          <ScrollRevealComponent delay={150}>
            <button
              id="login-signup"
              onClick={() => setShowLogin(!showLogin)}
              className="mt-7 flex items-center gap-2 rounded-lg border border-line bg-panel px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-concrete transition-colors hover:border-chalk hover:text-chalk"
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
                showLogin ? 'mt-5 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <HomePageLoginForm />
              </div>
            </div>
          </ScrollRevealComponent>
        </section>

        {/* =========================================================
            COLUMN 2: WHAT HAPPENS NEXT PROTOCOL (4 COLS)
            ========================================================= */}
        <div className="text-left lg:col-span-4">
          <ScrollRevealComponent delay={40}>
            <div className="rounded-xl border border-line/80 bg-panel/90 p-6 shadow-sm backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-line/60 pb-3">
                <span className="font-Roboto text-xs font-bold uppercase tracking-wider text-chalk">
                  Protocol // What Happens Next
                </span>
                <span className="rounded bg-safety/10 px-2 py-0.5 font-Roboto text-[10px] font-bold text-safety">
                  14-DAY ONBOARDING
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-5">
                {onboardingSteps.map(({ step, icon: Icon, title, desc }) => (
                  <div key={step} className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas font-Roboto text-xs font-bold text-chalk">
                      {step}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Icon fontSize="small" className="text-safety" />
                        <h4 className="font-Roboto text-sm font-bold text-concrete">
                          {title}
                        </h4>
                      </div>
                      <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Partner Guarantee Seal */}
              <div className="mt-6 rounded-lg border border-line/60 bg-canvas/70 p-3.5">
                <div className="flex items-center gap-2 text-concrete">
                  <VerifiedUserSharp fontSize="small" className="text-chalk" />
                  <span className="font-Roboto text-xs font-bold uppercase tracking-wider">
                    Beta Partner Guarantee
                  </span>
                </div>
                <p className="mt-1 font-Roboto text-[11px] leading-relaxed text-steel">
                  Direct WhatsApp/phone founder line • Zero credit card required • No sales call pressure.
                </p>
              </div>
            </div>
          </ScrollRevealComponent>
        </div>

        {/* =========================================================
            COLUMN 3: REQUEST DEMO FORM (4 COLS)
            ========================================================= */}
        <div className="text-left lg:col-span-4">
          <ScrollRevealComponent delay={80}>
            <div className="rounded-xl border border-line/80 bg-panel p-6 shadow-sm backdrop-blur-sm">
              <RequestDemoForm />
            </div>
          </ScrollRevealComponent>
        </div>
      </div>
    </section>
  )
}

export default GetStartedSection
