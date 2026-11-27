'use client'

import { useState, useEffect, useContext } from 'react'
import { DakiyStore } from '@/context/context'
import { RocketLaunchRounded, CloseRounded, AutoAwesomeRounded, CalendarMonthRounded } from '@mui/icons-material'
import { track } from '@vercel/analytics'
import { createClient } from './supabase/client'

export default function DemoBanner() {
  const { isDemo } = useContext(DakiyStore)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (isDemo) {
      track('demo_sandbox_active')
    }
  }, [isDemo])

  if (!isDemo || dismissed) return null

  const handleCtaClick = () => {
    track('demo_banner_signup_clicked')
    // Log conversion attempt from demo to signup
    fetch('/api/calculator-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'cta_click',
        calculatorType: 'demo_sandbox',
        details: { action: 'signup_from_demo_banner' },
      }),
    }).catch(() => {})
  }

  const handleStartOwnJob = async (e) => {
    e.preventDefault()
    handleCtaClick()

    // 1. Client-side sign out from demo user
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (err) {
      void err
    }

    // 2. Clear client-side demo cookies & storage
    if (typeof window !== 'undefined') {
      window.__DAKIY_IS_DEMO = false
      document.cookie = 'dakiy-is-demo=; path=/; max-age=0'
      try {
        localStorage.removeItem('dakiy-is-demo')
      } catch (err) {
        void err
      }

      // 3. Navigate cleanly to logout endpoint with redirect to signup mode
      window.location.href = '/auth/logout?next=' + encodeURIComponent('/login?mode=signup')
    }
  }

  const handleRequestDemo = (e) => {
    e.preventDefault()
    track('demo_banner_walkthrough_clicked')
    window.location.href = 'https://dakiybuilds.com/#get-started'
  }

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
        <button
          onClick={handleRequestDemo}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 font-Roboto text-xs font-semibold text-concrete transition-colors hover:border-chalk hover:text-chalk"
        >
          <CalendarMonthRounded style={{ fontSize: 14 }} className="text-chalk" />
          <span>Request Demo</span>
        </button>

        <button
          onClick={handleStartOwnJob}
          className="flex items-center gap-1.5 rounded-lg bg-safety px-3 py-1.5 font-Roboto text-xs font-bold text-white shadow-md shadow-safety/20 transition-all hover:bg-safety/90"
        >
          <RocketLaunchRounded style={{ fontSize: 14 }} />
          <span>Start Your Own Job Free</span>
        </button>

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
