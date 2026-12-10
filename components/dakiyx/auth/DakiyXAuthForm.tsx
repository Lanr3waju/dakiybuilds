'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createBrowserSupabase } from '@/lib/dakiyx/supabaseClient'
import type { CountryOption } from '@/lib/dakiyx/types'

interface DakiyXAuthFormProps {
  initialMode?: 'login' | 'signup'
  nextPath?: string
  countries: CountryOption[]
}

export function DakiyXAuthForm({
  initialMode = 'login',
  nextPath = '',
  countries,
}: DakiyXAuthFormProps) {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [accountType, setAccountType] = useState<'professional' | 'client'>('professional')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('US')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const safeNext = nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : ''

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!email.trim() || !password) {
      setError('Email and password are required.')
      return
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name or company contact name.')
        return
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
    }

    setLoading(true)
    try {
      const supabase = createBrowserSupabase()
      const selectedCountry = countries.find((c) => c.code === country)
      const preferredCurrency = selectedCountry?.default_currency || 'USD'

      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInErr) {
          setError(signInErr.message)
          setLoading(false)
          return
        }

        // Verify role/destination on the server
        const roleRes = await fetch('/api/dakiyx/auth/me')
        const roleData = await roleRes.json().catch(() => ({}))

        if (safeNext) {
          router.push(safeNext)
        } else if (roleData?.adminRole) {
          router.push('/admin')
        } else if (roleData?.account?.account_type === 'client') {
          router.push('/client')
        } else {
          router.push('/professional')
        }
        router.refresh()
        return
      }

      // Sign up flow
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            safeNext || (accountType === 'professional' ? '/professional/profile' : '/client')
          )}`,
          data: {
            full_name: fullName.trim(),
            marketplace_account_type: accountType,
          },
        },
      })

      if (signUpErr) {
        setError(signUpErr.message)
        setLoading(false)
        return
      }

      if (signUpData.session) {
        const acctRes = await fetch('/api/dakiyx/auth/account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: fullName.trim(),
            phone: phone.trim(),
            accountType,
            country,
            preferredCurrency,
          }),
        })
        const acctJson = await acctRes.json().catch(() => ({}))
        if (!acctRes.ok) {
          setError(acctJson.error || 'Could not initialize marketplace profile.')
          setLoading(false)
          return
        }

        const dest = safeNext || (accountType === 'professional' ? '/professional/profile' : '/client')
        router.push(dest)
        router.refresh()
        return
      }

      setNotice(
        'Check your email inbox to confirm your address, then sign in to complete your DakiyX setup.'
      )
      setLoading(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication error occurred.')
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      <div className="mb-6 flex rounded-xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login')
            setError('')
            setNotice('')
          }}
          className={`flex-1 cursor-pointer rounded-lg py-2 font-Roboto text-xs font-bold uppercase tracking-wider transition-all ${
            mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup')
            setError('')
            setNotice('')
          }}
          className={`flex-1 cursor-pointer rounded-lg py-2 font-Roboto text-xs font-bold uppercase tracking-wider transition-all ${
            mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Create Account
        </button>
      </div>

      <h1 className="font-Jakarta text-xl font-bold text-slate-900">
        {mode === 'login' ? 'Sign in to DakiyX' : 'Create your DakiyX account'}
      </h1>
      <p className="mt-1 font-Roboto text-xs text-slate-600">
        {mode === 'login'
          ? 'Access your professional bids, client projects, or administration workspace.'
          : 'Clients and construction professionals worldwide can register below.'}
      </p>

      {notice && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 font-Roboto text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 font-Roboto text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === 'signup' && (
          <>
            <div>
              <label className="mb-1.5 block font-Roboto text-xs font-semibold text-slate-700">
                I am registering as
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'professional', label: 'Construction Pro / Firm' },
                  { id: 'client', label: 'Client / Project Owner' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAccountType(opt.id as 'professional' | 'client')}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left font-Roboto text-xs font-semibold transition-all ${
                      accountType === opt.id
                        ? 'border-[#0E5A87] bg-blue-50 text-[#0E5A87]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                Full Name <span className="text-[#C7510C]">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Elena Rostova"
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 focus:border-[#0E5A87] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  Country <span className="text-[#C7510C]">*</span>
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-Roboto text-sm text-slate-900 focus:border-[#0E5A87] focus:outline-none"
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.phone_dial_code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
                  International Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +447700900077"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 focus:border-[#0E5A87] focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
            Email Address <span className="text-[#C7510C]">*</span>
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

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="block font-Roboto text-xs font-semibold text-slate-700">
              Password <span className="text-[#C7510C]">*</span>
            </label>
            {mode === 'login' && (
              <Link
                href="/forgot-password"
                className="font-Roboto text-xs font-semibold text-[#0E5A87] hover:underline"
              >
                Forgot password?
              </Link>
            )}
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 focus:border-[#0E5A87] focus:outline-none"
          />
        </div>

        {mode === 'signup' && (
          <div>
            <label className="mb-1 block font-Roboto text-xs font-semibold text-slate-700">
              Confirm Password <span className="text-[#C7510C]">*</span>
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Retype password"
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-Roboto text-sm text-slate-900 focus:border-[#0E5A87] focus:outline-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-xl bg-[#C7510C] px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-[#a84309] disabled:opacity-50"
        >
          {loading
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign In'
              : 'Create DakiyX Account'}
        </button>
      </form>

      <div className="mt-5 border-t border-slate-200 pt-4 text-center font-Roboto text-xs text-slate-500">
        Looking to publish a project without creating an account first?{' '}
        <Link href="/post-project" className="font-semibold text-[#0E5A87] hover:underline">
          Post a Project as Guest →
        </Link>
      </div>
    </div>
  )
}
