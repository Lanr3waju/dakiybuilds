'use client'
import { useState } from 'react'
import { track } from '@vercel/analytics'
import { WhatsApp } from '@mui/icons-material'

function RequestDemoForm() {
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('submitting')
    setErrorMsg('')

    const form = e.target
    const name = form.name?.value?.trim()
    const phone = form.phone?.value?.trim()
    const email = form.email?.value?.trim()
    const docRef = typeof document !== 'undefined' ? document.referrer : ''
    const fullSource = `[Lead via WhatsApp Walkthrough Modal] ${docRef ? `Referrer: ${docRef}` : 'Direct'}`.slice(0, 500)

    if (!name || !phone) {
      setErrorMsg('Please enter your name and WhatsApp number.')
      setStatus('error')
      return
    }

    const payload = {
      name,
      phone,
      email: email || '',
      interest: 'demo',
      source: fullSource,
    }

    try {
      const res = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Something went wrong. Please try again.')
      }
      track('demo_request_submitted', { hasEmail: Boolean(email) })
      setStatus('success')
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <div className="text-2xl">🎉</div>
        <h4 className="mt-2 font-Jakarta text-base sm:text-lg font-bold text-concrete">
          Walkthrough Request Received!
        </h4>
        <p className="mt-2 font-Roboto text-xs sm:text-sm text-steel leading-relaxed">
          Thanks for reaching out! Our founder personally connects with every new team. We will message you on WhatsApp shortly to schedule your quick walkthrough and help set up your first build.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-safety animate-pulse" />
        <p className="font-Roboto text-xs font-medium text-steel">
          Founder Project Onboarding
        </p>
      </div>
      <h3 className="mt-2 font-Jakarta text-lg sm:text-xl font-bold text-concrete">
        Get a 1-on-1 Walkthrough
      </h3>
      <p className="mt-1 font-Roboto text-xs sm:text-sm text-steel leading-relaxed">
        We will personally set up your first active project, load your schedule &amp; trades, and give you a fast 15-minute walkthrough.
      </p>

      <form className="mt-5 flex flex-col" onSubmit={handleSubmit}>
        <div className="mb-3.5">
          <label htmlFor="name" className="mb-1 block font-Roboto text-xs font-medium text-steel">
            Your Name <span className="text-safety">*</span>
          </label>
          <input
            className="w-full rounded-lg border border-line/60 bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-concrete placeholder:text-steel/50 focus:border-chalk focus:outline-none"
            id="name"
            type="text"
            name="name"
            placeholder="e.g. Marcus Vance"
            required
          />
        </div>

        <div className="mb-3.5">
          <label htmlFor="phone" className="mb-1 block font-Roboto text-xs font-medium text-steel">
            WhatsApp / Phone Number <span className="text-safety">*</span>
          </label>
          <input
            className="w-full rounded-lg border border-line/60 bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-concrete placeholder:text-steel/50 focus:border-chalk focus:outline-none"
            id="phone"
            type="tel"
            name="phone"
            placeholder="e.g. +234 801 234 5678 or +1 (555) 019-2834"
            required
          />
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="email" className="block font-Roboto text-xs font-medium text-steel">
              Work Email
            </label>
            <span className="font-Roboto text-[11px] text-steel/60">Optional</span>
          </div>
          <input
            className="w-full rounded-lg border border-line/60 bg-canvas px-3.5 py-2.5 font-Roboto text-sm text-concrete placeholder:text-steel/50 focus:border-chalk focus:outline-none"
            id="email"
            type="email"
            name="email"
            placeholder="e.g. marcus@vancecontracting.com"
          />
        </div>

        {status === 'error' && (
          <p className="mb-3 font-Roboto text-xs text-red-400">{errorMsg}</p>
        )}

        <button
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-safety px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-safety/20 transition-all hover:bg-safety/90 disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={status === 'submitting'}
        >
          <WhatsApp fontSize="small" />
          <span>{status === 'submitting' ? 'Submitting…' : 'Connect on WhatsApp →'}</span>
        </button>

        <p className="mt-3 text-center font-Roboto text-[11px] text-steel/70">
          🔒 100% free · Direct chat with the founder · No pushy sales calls
        </p>
      </form>
    </div>
  )
}

export default RequestDemoForm
