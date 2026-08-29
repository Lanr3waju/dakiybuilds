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
    const payload = {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
      interest: form.interest.value,
      source: typeof document !== 'undefined' ? document.referrer : '',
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
      track('demo_request_submitted', { interest: payload.interest })
      setStatus('success')
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p className="font-Plex text-concrete">
        Thanks, we&apos;ve got your request. We personally read every one of these
        and reply within one business day.
      </p>
    )
  }

  return (
    <>
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        Early access
      </p>
      <h3 className="mt-2 font-Shoulders text-xl font-bold uppercase text-concrete">
        Request a demo
      </h3>
      <p className="mt-1 font-Plex text-sm text-steel">
        Leave your details and tell us what you&apos;re after - we&apos;ll set up a short call
        or add you straight to the beta. No card, no sales team.
      </p>
      <form className="mt-4 flex flex-col" onSubmit={handleSubmit}>
        <input
          className="mb-3 w-full rounded-sm border border-line bg-ink px-4 py-3 font-Plex text-concrete placeholder:text-steel focus:border-chalk focus:outline-none"
          id="name"
          type="text"
          name="name"
          placeholder="Enter your full name"
          required
        />
        <input
          className="mb-3 w-full rounded-sm border border-line bg-ink px-4 py-3 font-Plex text-concrete placeholder:text-steel focus:border-chalk focus:outline-none"
          id="email"
          type="email"
          name="email"
          placeholder="Enter your email address"
          required
        />
        <input
          className="mb-3 w-full rounded-sm border border-line bg-ink px-4 py-3 font-Plex text-concrete placeholder:text-steel focus:border-chalk focus:outline-none"
          id="phone"
          type="tel"
          name="phone"
          placeholder="Phone number (optional - fastest way to reach you)"
        />

        <fieldset className="mb-3">
          <legend className="mb-2 font-Mono text-xs uppercase tracking-widest text-steel">
            I&apos;m looking to
          </legend>
          <div className="flex flex-col gap-2">
            {[
              { value: 'demo', label: 'See a live demo' },
              { value: 'beta', label: 'Join as a beta tester' },
              { value: 'waitlist', label: 'Just get on the waitlist for now' },
            ].map(({ value, label }) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 font-Plex text-sm text-concrete"
              >
                <input
                  type="radio"
                  name="interest"
                  value={value}
                  defaultChecked={value === 'demo'}
                  className="h-4 w-4 accent-safety"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {status === 'error' && (
          <p className="mb-3 font-Mono text-xs text-red-400">{errorMsg}</p>
        )}

        <button
          className="mt-1 rounded-sm bg-safety px-4 py-3 font-Mono text-sm uppercase tracking-widest text-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          type="submit"
          disabled={status === 'submitting'}
        >
          {status === 'submitting' ? 'Sending…' : 'Send request'}
        </button>

        <p className="mt-3 font-Mono text-[11px] uppercase tracking-widest text-steel">
          No card required · No sales calls · Reply within 1 business day
        </p>
      </form>
    </>
  )
}

export default RequestDemoForm
