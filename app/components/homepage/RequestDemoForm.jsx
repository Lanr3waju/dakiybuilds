'use client'
import { useState } from 'react'
import { track } from '@vercel/analytics'
import { CheckCircleOutline, WhatsApp } from '@mui/icons-material'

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
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircleOutline className="text-emerald-600" fontSize="large" />
        <h4 className="mt-2 font-Jakarta text-base font-bold text-slate-900 sm:text-lg">
          Demo Request Received
        </h4>
        <p className="mt-2 font-Roboto text-xs leading-relaxed text-slate-600 sm:text-sm">
          Thank you for reaching out. Our team will contact you on WhatsApp shortly to walk through DakiyBuilds and help set up your active project.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1">
        <span className="h-2 w-2 rounded-full bg-[#0E5A87]" />
        <p className="font-Roboto text-xs font-semibold text-[#0E5A87]">
          Guided Project Onboarding
        </p>
      </div>
      <h3 className="mt-3 font-Jakarta text-lg font-bold text-slate-900 sm:text-xl">
        Book a 1-on-1 Walkthrough
      </h3>
      <p className="mt-1 font-Roboto text-xs leading-relaxed text-slate-600 sm:text-sm">
        Share your contact details and we will walk you through how budgets, schedules, field logs, and AI briefings run on a real build.
      </p>

      <form className="mt-5 flex flex-col" onSubmit={handleSubmit}>
        <div className="mb-3.5">
          <label htmlFor="demo_name" className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Your Name <span className="text-[#C7510C]">*</span>
          </label>
          <input
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0E5A87] focus:outline-none"
            id="demo_name"
            type="text"
            name="name"
            placeholder="e.g. Samuel Adeyemi"
            required
          />
        </div>

        <div className="mb-3.5">
          <label htmlFor="demo_phone" className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            WhatsApp / Phone Number <span className="text-[#C7510C]">*</span>
          </label>
          <input
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0E5A87] focus:outline-none"
            id="demo_phone"
            type="tel"
            name="phone"
            placeholder="e.g. +234 801 234 5678 or +1 (555) 019-2834"
            required
          />
        </div>

        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="demo_email" className="block font-Roboto text-xs font-semibold text-slate-700">
              Work Email
            </label>
            <span className="font-Roboto text-[11px] text-slate-400">Optional</span>
          </div>
          <input
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0E5A87] focus:outline-none"
            id="demo_email"
            type="email"
            name="email"
            placeholder="e.g. samuel@buildfirm.com"
          />
        </div>

        {status === 'error' && (
          <p className="mb-3 font-Roboto text-xs font-medium text-red-600">{errorMsg}</p>
        )}

        <button
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#C7510C] px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-200 hover:bg-[#a84309] disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={status === 'submitting'}
        >
          <WhatsApp fontSize="small" />
          <span>{status === 'submitting' ? 'Submitting…' : 'Book Walkthrough →'}</span>
        </button>

        <p className="mt-3 text-center font-Roboto text-[11px] text-slate-500">
          Direct 1-on-1 walkthrough · Live workspace demo · Scoped to your builds
        </p>
      </form>
    </div>
  )
}

export default RequestDemoForm
