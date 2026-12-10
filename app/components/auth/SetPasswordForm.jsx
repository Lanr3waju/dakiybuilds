'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/app/components/utils/supabase/client'
import Logo from '../utils/Logo'

const supabase = createClient()

// Parses Supabase's #access_token=...&refresh_token=...&type=... hash
// fragment by hand, rather than relying on the client's automatic
// detectSessionInUrl behavior, which is built around the server-side
// PKCE (?code=) flow and may not auto-parse implicit/hash tokens the
// way plain @supabase/supabase-js does - so depending on that being
// enabled silently failed here. Parsing and calling setSession()
// ourselves works regardless of that default.
function parseHashTokens() {
  if (typeof window === 'undefined' || !window.location.hash) return null

  const params = new URLSearchParams(window.location.hash.slice(1))
  const access_token = params.get('access_token')
  const refresh_token = params.get('refresh_token')

  if (!access_token || !refresh_token) return null
  return { access_token, refresh_token }
}

function SetPasswordForm() {
  const router = useRouter()
  const [status, setStatus] = useState('checking') // checking | ready | invalid
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const establishSession = async () => {
      const tokens = parseHashTokens()

      if (tokens) {
        const { data, error: sessionError } = await supabase.auth.setSession(tokens)

        // Strip the tokens from the URL bar regardless of outcome -
        // they shouldn't linger in browser history either way.
        window.history.replaceState(null, '', window.location.pathname)

        if (!sessionError && data.session) {
          setStatus('ready')
          return
        }
      }

      // Fall back to checking for an existing session, in case one
      // was already established some other way.
      const {
        data: { session },
      } = await supabase.auth.getSession()

      setStatus(session ? 'ready' : 'invalid')
    }

    establishSession()
  }, [])

  const validate = () => {
    if (password.length < 8) return 'Password must be at least 8 characters.'
    if (password !== confirmPassword) return 'Passwords do not match.'
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)
    setError('')

    const { data, error: updateError } = await supabase.auth.updateUser({ password })

    setIsSubmitting(false)

    if (updateError) {
      setError(updateError.message)
      return
    }

    const isOnline =
      typeof window !== 'undefined' &&
      (window.location.host.includes('dakiybuilds.online') ||
        window.location.host.includes('dakibuilds.online') ||
        window.location.host.includes('localhost'))

    if (isOnline) {
      const meRes = await fetch('/api/dakiyx/auth/me').catch(() => null)
      const me = meRes ? await meRes.json().catch(() => ({})) : {}
      if (me?.adminRole) {
        router.push('/admin')
      } else if (me?.account?.account_type === 'client') {
        router.push('/client')
      } else if (me?.account?.account_type === 'professional') {
        router.push('/professional')
      } else {
        router.push('/login')
      }
      return
    }

    const isInvitedUser = !!data.user?.user_metadata?.invited_project_id
    router.push(isInvitedUser ? '/create-profile' : '/dakiyboard')
  }

  return (
    <div className="bg-blueprint-grid flex min-h-screen items-center justify-center bg-white p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Logo tone="dark" />
        </div>

        {status === 'checking' && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <span className="loading loading-dots loading-md text-chalk"></span>
            <p className="font-Roboto text-sm text-steel">Verifying your link...</p>
          </div>
        )}

        {status === 'invalid' && (
          <div className="mt-8 rounded-lg border-2 border-safety bg-safety/10 p-5 text-center">
            <p className="font-Roboto text-sm font-bold text-safety">
              This link is invalid or has expired.
            </p>
            <p className="mt-2 font-Roboto text-sm text-steel">
              Ask whoever invited you to send a fresh invite from the project&apos;s Team page.
            </p>
          </div>
        )}

        {status === 'ready' && (
          <form onSubmit={handleSubmit} className="mt-8 rounded-lg border border-line bg-panel p-6">
            <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
              Set your password
            </p>
            <p className="mt-2 font-Roboto text-sm text-steel">
              Choose a password to finish setting up your account.
            </p>

            <label className="mt-4 block font-Roboto text-xs uppercase tracking-widest text-steel">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input input-bordered mt-1 w-full"
              autoFocus
            />

            <label className="mt-4 block font-Roboto text-xs uppercase tracking-widest text-steel">
              Confirm password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input input-bordered mt-1 w-full"
            />

            {error && <p className="mt-3 font-Roboto text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
            >
              {isSubmitting ? 'Saving...' : 'Set password & continue'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default SetPasswordForm
