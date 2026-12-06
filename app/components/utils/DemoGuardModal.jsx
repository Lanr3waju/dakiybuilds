'use client'

import { useState, useEffect } from 'react'
import {
  RocketLaunchRounded,
  CalendarMonthRounded,
  CloseRounded,
  AutoAwesomeRounded,
  ArrowForwardRounded,
  ShieldRounded,
} from '@mui/icons-material'
import { track } from '@vercel/analytics'
import { createClient } from './supabase/client'

export default function DemoGuardModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [modalDetails, setModalDetails] = useState({
    title: 'Ready to Run Your Own Construction Projects?',
    message:
      'You are currently exploring live sample projects. To add custom tasks, track actual expenses, or collaborate with your site team, start your free project or request a live walkthrough.',
    trigger: 'general',
  })

  useEffect(() => {
    const handleGuardEvent = (event) => {
      const detail = event?.detail || {}
      const isMutation = detail.trigger === 'mutation' || detail.action || detail.trigger === 'toast_error'

      setModalDetails({
        title: isMutation
          ? 'Demo Sandbox is Read-Only'
          : 'Ready to Run Your Own Construction Projects?',
        message: isMutation
          ? 'You are exploring a shared demo sandbox. Creating, editing, and deleting records is disabled to protect sample data. Sign up for a free account or request a demo to set up your own project and save your data!'
          : 'You are currently exploring live sample projects. To create your own project, track real budgets, or schedule trades, start your free workspace or request a 1-on-1 walkthrough.',
        trigger: detail.trigger || 'unknown',
      })

      setIsOpen(true)
      track('demo_guard_modal_opened', {
        trigger: detail.trigger || 'unknown',
        action: detail.action || 'view',
      })
    }

    window.addEventListener('dakiy-demo-guard', handleGuardEvent)
    return () => window.removeEventListener('dakiy-demo-guard', handleGuardEvent)
  }, [])

  if (!isOpen) return null

  const handleSignUpClick = async () => {
    track('demo_guard_signup_clicked', { from_trigger: modalDetails.trigger })
    // Log conversion event to telemetry
    fetch('/api/calculator-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'cta_click',
        calculatorType: 'demo_sandbox',
        details: { action: 'signup_from_demo_guard_modal', trigger: modalDetails.trigger },
      }),
    }).catch(() => {})

    // 1. Client-side sign out from demo user
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (err) {
      void err
    }

    // 2. Clear client-side demo markers
    if (typeof window !== 'undefined') {
      window.__DAKIY_IS_DEMO = false
      document.cookie = 'dakiy-is-demo=; path=/; max-age=0'
      try {
        localStorage.removeItem('dakiy-is-demo')
      } catch (err) {
        void err
      }

      // 3. Logout from demo account and navigate cleanly to signup
      window.location.href = '/auth/logout?next=' + encodeURIComponent('/login?mode=signup')
    }
  }

  const handleWalkthroughClick = () => {
    track('demo_guard_walkthrough_clicked', { from_trigger: modalDetails.trigger })
    window.location.href = 'https://dakiybuilds.com/#get-started'
  }

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-canvas/80 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-line bg-panel p-6 shadow-2xl md:p-8">
        {/* Close Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute right-4 top-4 rounded-lg p-1 text-steel transition-colors hover:bg-canvas hover:text-concrete"
          title="Dismiss"
        >
          <CloseRounded fontSize="small" />
        </button>

        {/* Badge & Icon Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chalk/15 text-chalk shadow-sm">
            <AutoAwesomeRounded fontSize="small" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-chalk/30 bg-chalk/10 px-2.5 py-0.5 font-Roboto text-[10px] font-bold uppercase tracking-wider text-chalk">
              <ShieldRounded style={{ fontSize: 12 }} />
              Interactive Demo Sandbox
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <h2 className="mt-4 font-Jakarta text-xl font-black uppercase tracking-tight text-concrete md:text-2xl">
          {modalDetails.title}
        </h2>
        <p className="mt-2 font-Roboto text-sm leading-relaxed text-steel">
          {modalDetails.message}
        </p>

        {/* Feature Highlights */}
        <div className="my-5 rounded-xl border border-line/60 bg-canvas/60 p-4 text-xs font-Roboto text-steel">
          <p className="font-semibold text-concrete">What you get when you set up your own project:</p>
          <ul className="mt-2 space-y-1.5 pl-4 list-disc marker:text-chalk">
            <li>Unlimited construction projects with interactive Gantt schedules</li>
            <li>Real-time budget tracking with category variance forecasting</li>
            <li>30-second mobile daily logs with weather telemetry and photos</li>
            <li>Automated AI daily briefings sent to your team boardrooms</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            onClick={handleSignUpClick}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-safety px-5 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-safety/20 transition-all hover:bg-safety/90 hover:shadow-safety/30"
          >
            <RocketLaunchRounded fontSize="small" />
            <span>Start Free Project</span>
            <ArrowForwardRounded fontSize="small" />
          </button>

          <button
            onClick={handleWalkthroughClick}
            className="flex items-center justify-center gap-2 rounded-xl border border-line bg-canvas px-4 py-3 font-Roboto text-xs font-semibold text-concrete transition-colors hover:border-chalk hover:text-chalk"
          >
            <CalendarMonthRounded fontSize="small" className="text-chalk" />
            <span>Request Demo</span>
          </button>
        </div>

        {/* Secondary Dismiss Action */}
        <div className="mt-4 text-center">
          <button
            onClick={() => setIsOpen(false)}
            className="font-Roboto text-xs text-steel transition-colors hover:text-concrete underline underline-offset-4"
          >
            Continue exploring demo sandbox
          </button>
        </div>
      </div>
    </div>
  )
}
