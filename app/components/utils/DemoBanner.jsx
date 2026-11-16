'use client'

import { useState, useContext } from 'react'
import { DakiyStore } from '@/context/context'
import { RocketLaunchRounded, CloseRounded, AutoAwesomeRounded } from '@mui/icons-material'

export default function DemoBanner() {
  const { isDemo } = useContext(DakiyStore)
  const [dismissed, setDismissed] = useState(false)

  if (!isDemo || dismissed) return null

  return (
    <div className="relative z-30 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chalk/40 bg-panel/95 px-4 py-3 shadow-lg backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-chalk/15 text-chalk">
          <AutoAwesomeRounded fontSize="small" />
        </div>
        <div>
          <p className="font-Jakarta text-xs sm:text-sm font-bold text-concrete">
            Interactive Demo Sandbox
          </p>
          <p className="font-Roboto text-[11px] sm:text-xs text-steel">
            You are exploring live pre-populated projects. Feel free to inspect the Gantt schedule, budgets, daily logs, and AI summaries.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <a
          href="/login?mode=signup"
          className="flex items-center gap-1.5 rounded-lg bg-safety px-3 py-1.5 font-Roboto text-xs font-bold text-white shadow-md shadow-safety/20 transition-all hover:bg-safety/90"
        >
          <RocketLaunchRounded style={{ fontSize: 14 }} />
          <span>Start Your Own Job Free</span>
        </a>

        <button
          onClick={() => setDismissed(true)}
          className="p-1 text-steel hover:text-concrete transition-colors"
          title="Dismiss banner"
        >
          <CloseRounded fontSize="small" />
        </button>
      </div>
    </div>
  )
}

