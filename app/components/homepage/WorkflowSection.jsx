'use client'

import ScrollRevealComponent from './ScrollRevealComponent'
import {
  AddBusinessRounded,
  GroupAddRounded,
  EditNoteRounded,
  InsightsRounded,
} from '@mui/icons-material'

const workflowStages = [
  {
    step: '01',
    icon: AddBusinessRounded,
    phase: 'Project Setup · 5 mins',
    title: 'Set contract sum, dates, budget, and schedule',
    detail:
      'Create the job with client info and currency, load your planned budgets by category (Labor, Material, Equipment, Subcontractor, Others), and launch a trade schedule from templates or MS Project XML.',
  },
  {
    step: '02',
    icon: GroupAddRounded,
    phase: 'Team Onboarding · 2 mins',
    title: 'Invite engineers, supervisors, and clients safely',
    detail:
      'Assign each collaborator a role preset—or customize exact View vs. Edit permissions—so field staff log site progress cleanly without seeing confidential financial sheets.',
  },
  {
    step: '03',
    icon: EditNoteRounded,
    phase: 'Daily Site Monitoring · 30 secs/day',
    title: 'Capture logs, receipts, documents, and variations as work happens',
    detail:
      'Supervisors submit daily logs on site, attach supplier receipts to expenditures, log client change orders, and upload revised drawings to the Document Vault.',
  },
  {
    step: '04',
    icon: InsightsRounded,
    phase: 'Briefings & Control · Automated',
    title: 'Review AI summaries, forecasts, and export client reports',
    detail:
      'Start every morning with an automated daily summary, run schedule/budget forecasts when risks appear, ask the AI chatbot about overdue tasks, and export client-ready PDF or Word reports.',
  },
]

export default function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="relative w-full border-b border-slate-200/80 bg-white px-4 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <ScrollRevealComponent>
          <div className="max-w-3xl text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 font-Roboto text-xs font-semibold uppercase tracking-wider text-[#0E5A87]">
              A Real Project Workflow
            </span>
            <h2 className="mt-4 font-Jakarta text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              How a construction manager runs a job from Day 1 to handover.
            </h2>
            <p className="mt-3 font-Roboto text-base leading-relaxed text-slate-600">
              Designed to feel intuitive even if your crew dislikes complex software. Every step feeds live information into the next without double entry.
            </p>
          </div>
        </ScrollRevealComponent>

        <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {workflowStages.map((stage, idx) => {
            const Icon = stage.icon
            return (
              <ScrollRevealComponent key={stage.step} delay={idx * 80}>
                <div className="card-lift flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-[#0E5A87]/40 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-Jakarta text-xs font-bold text-[#0E5A87]">
                      {stage.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#0E5A87]">
                      <Icon style={{ fontSize: 18 }} />
                    </div>
                  </div>
                  <p className="mt-4 font-Roboto text-[11px] font-semibold uppercase tracking-wider text-[#C7510C]">
                    {stage.phase}
                  </p>
                  <h3 className="mt-1.5 font-Jakarta text-lg font-bold text-slate-900">
                    {stage.title}
                  </h3>
                  <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
                    {stage.detail}
                  </p>
                </div>
              </ScrollRevealComponent>
            )
          })}
        </div>
      </div>
    </section>
  )
}
