'use client'
import { useState } from 'react'
import { track } from '@vercel/analytics'

function RequestDemoForm() {
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('submitting')
    setErrorMsg('')

    const form = e.target
    const trade = form.trade?.value || 'Not specified'
    const contactPref = form.contactPref?.value || 'WhatsApp/Call'
    const docRef = typeof document !== 'undefined' ? document.referrer : ''
    const fullSource = `[Trade: ${trade} | Contact: ${contactPref}] ${docRef ? `Referrer: ${docRef}` : 'Direct landing'}`.slice(0, 500)

    const payload = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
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
      track('demo_request_submitted', { trade, contactPref })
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
        <h4 className="mt-2 font-Jakarta text-lg font-bold text-concrete uppercase">
          Walkthrough Request Received!
        </h4>
        <p className="mt-2 font-Roboto text-sm text-steel leading-relaxed">
          Thanks for reaching out! Our founder personally handles every onboarding session. We will review your project details and reach out within a few hours to schedule your 1-on-1 walkthrough.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-safety animate-pulse" />
        <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
          Pre-Launch Founder Onboarding
        </p>
      </div>
      <h3 className="mt-2 font-Jakarta text-xl font-bold uppercase text-concrete">
        Get a 1-on-1 Founder Walkthrough
      </h3>
      <p className="mt-1 font-Roboto text-sm text-steel leading-relaxed">
        Skip the trial-and-error. We will personally set up your first active project, load your schedule &amp; trades, and give you free VIP pilot access in a 15-minute call.
      </p>

      <form className="mt-5 flex flex-col" onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="name" className="mb-1 block font-Roboto text-[11px] font-semibold uppercase tracking-wider text-steel">
            Your Name *
          </label>
          <input
            className="w-full rounded-lg border border-line bg-canvas px-4 py-2.5 font-Roboto text-sm text-concrete placeholder:text-steel/60 focus:border-chalk focus:outline-none"
            id="name"
            type="text"
            name="name"
            placeholder="e.g. Marcus Vance"
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="email" className="mb-1 block font-Roboto text-[11px] font-semibold uppercase tracking-wider text-steel">
            Work Email *
          </label>
          <input
            className="w-full rounded-lg border border-line bg-canvas px-4 py-2.5 font-Roboto text-sm text-concrete placeholder:text-steel/60 focus:border-chalk focus:outline-none"
            id="email"
            type="email"
            name="email"
            placeholder="marcus@vancecontracting.com"
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="phone" className="mb-1 block font-Roboto text-[11px] font-semibold uppercase tracking-wider text-steel">
            Phone / WhatsApp Number (Fastest site connection)
          </label>
          <input
            className="w-full rounded-lg border border-line bg-canvas px-4 py-2.5 font-Roboto text-sm text-concrete placeholder:text-steel/60 focus:border-chalk focus:outline-none"
            id="phone"
            type="tel"
            name="phone"
            placeholder="+1 (555) 019-2834 or WhatsApp"
          />
        </div>

        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="trade" className="mb-1 block font-Roboto text-[11px] font-semibold uppercase tracking-wider text-steel">
              Primary Trade / Role
            </label>
            <select
              id="trade"
              name="trade"
              defaultValue="General Contractor"
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
            >
              <option value="General Contractor">General Contractor</option>
              <option value="Project Manager / Builder">Project Manager / Builder</option>
              <option value="Electrician">Electrician</option>
              <option value="Plumber">Plumber</option>
              <option value="Concrete & Masonry">Concrete &amp; Masonry</option>
              <option value="HVAC / Mechanical">HVAC / Mechanical</option>
              <option value="Roofing & Framing">Roofing &amp; Framing</option>
              <option value="Other Trade">Other Trade</option>
            </select>
          </div>

          <div>
            <label htmlFor="contactPref" className="mb-1 block font-Roboto text-[11px] font-semibold uppercase tracking-wider text-steel">
              Preferred Format
            </label>
            <select
              id="contactPref"
              name="contactPref"
              defaultValue="WhatsApp / Phone Call"
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2.5 font-Roboto text-xs text-concrete focus:border-chalk focus:outline-none"
            >
              <option value="WhatsApp / Phone Call">WhatsApp / Phone (Fastest)</option>
              <option value="Google Meet Video">Google Meet / Video</option>
              <option value="Email Setup">Direct Email Walkthrough</option>
            </select>
          </div>
        </div>

        {status === 'error' && (
          <p className="mb-3 font-Roboto text-xs text-red-500">{errorMsg}</p>
        )}

        <button
          className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-safety px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-safety/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={status === 'submitting'}
        >
          {status === 'submitting' ? 'Booking your walkthrough…' : 'Lock in Founder Walkthrough →'}
        </button>

        <p className="mt-3 text-center font-Roboto text-[11px] text-steel">
          🔒 100% free pilot setup · Zero credit card · We personally set up your first job
        </p>
      </form>
    </>
  )
}

export default RequestDemoForm
