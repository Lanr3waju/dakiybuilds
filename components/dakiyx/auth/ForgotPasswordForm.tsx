'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { createBrowserSupabase } from '@/lib/dakiyx/supabaseClient'
import { DakiyXLogo } from '@/components/dakiyx/ui/DakiyXLogo'

export function ForgotPasswordForm({ isDakiyX = true }: { isDakiyX?: boolean }) {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    try {
      const supabase = createBrowserSupabase()
      const redirectTo = `${window.location.origin}/auth/callback?next=/auth/set-password`
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo,
      })

      if (resetErr) {
        if (resetErr.message.toLowerCase().includes('rate limit')) {
          setError(
            'Password reset requests are temporarily rate-limited for this email. Please wait a minute and try again.'
          )
        } else {
          setError(resetErr.message)
        }
        setSubmitting(false)
        return
      }

      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request password reset.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white px-4 py-12 text-slate-900 flex flex-col items-center justify-center">
      <div className="mb-6">
        {isDakiyX ? (
          <DakiyXLogo href="/" showSubtitle size="lg" />
        ) : (
          <Link href="/" className="font-Jakarta text-2xl font-black text-[#112B49]">
            Dakiy<span className="font-normal">Builds</span>
          </Link>
        )}
      </div>

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <h1 className="font-Jakarta text-xl font-bold text-slate-900">
          Reset your password
        </h1>
        <p className="mt-1.5 font-Roboto text-xs leading-relaxed text-slate-600">
          Enter the email associated with your user, professional, or administrator account. We will send a secure password recovery link.
        </p>

        {sent ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-Roboto text-xs leading-relaxed text-emerald-800">
            <p className="font-bold">Recovery link sent</p>
            <p className="mt-1">
              If an account matches <strong>{email}</strong>, check your inbox (and spam folder) for a link to choose a new password.
            </p>
            <Link
              href="/login"
              className="mt-3 inline-block font-semibold text-[#0E5A87] hover:underline"
            >
              ← Return to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 font-Roboto text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 focus:border-[#0E5A87] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer rounded-xl bg-[#C7510C] px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[#a84309] disabled:opacity-50"
            >
              {submitting ? 'Sending recovery link…' : 'Send Reset Link'}
            </button>

            <div className="text-center font-Roboto text-xs text-slate-500">
              Remembered your password?{' '}
              <Link href="/login" className="font-semibold text-[#0E5A87] hover:underline">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
