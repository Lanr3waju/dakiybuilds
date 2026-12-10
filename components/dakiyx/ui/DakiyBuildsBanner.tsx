'use client'

import { ArrowForwardRounded, ViewTimelineRounded } from '@mui/icons-material'
import RequestDemoModal from '@/app/components/homepage/RequestDemoModal'

interface DakiyBuildsBannerProps {
  variant?: 'strip' | 'card'
  headline?: string
  description?: string
}

/**
 * Direct DakiyBuilds PM lead capture banner embedded on DakiyX.
 * Reuses the verified RequestDemoModal (`POST /api/demo-request`).
 */
export function DakiyBuildsBanner({
  variant = 'card',
  headline = 'Manage your construction projects with DakiyBuilds',
  description = 'Track project budgets, Gantt schedules, daily field logs, team permissions, and AI briefings in one control screen once your build kicks off.',
}: DakiyBuildsBannerProps) {
  const openDemo = () => {
    const dialog = document.getElementById('request_demo_modal') as HTMLDialogElement | null
    dialog?.showModal?.()
  }

  if (variant === 'strip') {
    return (
      <>
        <div className="w-full border-b border-blue-200/80 bg-[#F4F8FB] px-4 py-2.5 text-slate-800">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-Roboto">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#0E5A87] text-[10px] font-bold text-white">
                DB
              </span>
              <span className="font-semibold text-slate-900">
                Manage your construction projects with DakiyBuilds.
              </span>
              <span className="hidden text-slate-600 sm:inline">
                Budgets, Gantt timelines, daily site logs &amp; AI project briefings.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#C7510C] px-3 py-1 font-Roboto text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#a84309]"
              >
                <span>Request a Demo Now</span>
                <ArrowForwardRounded style={{ fontSize: 13 }} />
              </button>
              <a
                href="https://dakiybuilds.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden font-Roboto text-[11px] font-semibold text-[#0E5A87] hover:underline md:inline"
              >
                Explore DakiyBuilds →
              </a>
            </div>
          </div>
        </div>
        <RequestDemoModal />
      </>
    )
  }

  return (
    <>
      <section className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#F4F8FB] via-white to-orange-50/40 p-6 shadow-sm md:p-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1 font-Roboto text-[11px] font-bold uppercase tracking-wider text-[#0E5A87]">
              <ViewTimelineRounded style={{ fontSize: 14 }} />
              <span>By DakiyBuilds · Construction Project Management</span>
            </div>
            <h3 className="mt-3 font-Jakarta text-xl font-bold text-slate-900 sm:text-2xl">
              {headline}
            </h3>
            <p className="mt-2 font-Roboto text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openDemo}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-200 hover:bg-[#a84309]"
            >
              <span>Request a Demo Now</span>
              <ArrowForwardRounded fontSize="small" />
            </button>
            <a
              href="https://dakiybuilds.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-xl border border-[#0E5A87]/40 bg-white px-5 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] transition-colors hover:border-[#0E5A87] hover:bg-blue-50/40"
            >
              Learn About DakiyBuilds
            </a>
          </div>
        </div>
      </section>
      <RequestDemoModal />
    </>
  )
}
