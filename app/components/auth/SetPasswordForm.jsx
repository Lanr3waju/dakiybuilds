'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import Logo from '../utils/Logo'

const supabase = createClientComponentClient()

// This page is where every invite and password-recovery email lands.
// Supabase delivers those links with the session tokens in the URL's
// hash fragment (#access_token=...), which only ever exists in the
// browser - a server route handler can never see it. Because this is
// a plain client component mounted directly at the link's target URL,
// the Supabase browser client (detectSessionInUrl: true by default)
// picks the tokens up automatically on load and establishes a real
// session, which then gets written to cookies so the rest of the app
// (server components, middleware) sees it too.
function SetPasswordForm() {
  const router = useRouter()
  const [status, setStatus] = useState('checking') // checking | ready | invalid
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let resolved = false

    const finish = (session) => {
      if (resolved) return
      resolved = true
      setStatus(session ? 'ready' : 'invalid')
    }

    // The hash may already be parsed by the time this runs, or it may
    // arrive a moment later via the auth state change event - cover
    // both instead of assuming one or the other.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) finish(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        finish(session)
      }
    })

    // If neither fires within a few seconds, the link is genuinely
    // invalid or expired.
    const timeout = setTimeout(() => finish(null), 4000)

    return () => {
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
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

    // Invited users (identified by the metadata the invite email set)
    // still need to finish their profile. Anyone else setting a
    // password this way (e.g. a future "forgot password" flow) just
    // goes straight to their dashboard.
    const isInvitedUser = !!data.user?.user_metadata?.invited_project_id
    router.push(isInvitedUser ? '/create-profile' : '/dakiyboard')
  }

  return (
    <div className="bg-blueprint-grid flex min-h-screen items-center justify-center bg-ink p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Logo tone="light" />
        </div>

        {status === 'checking' && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <span className="loading loading-dots loading-md text-chalk"></span>
            <p className="font-Plex text-sm text-steel">Verifying your link...</p>
          </div>
        )}

        {status === 'invalid' && (
          <div className="mt-8 rounded-sm border-2 border-safety bg-safety/10 p-5 text-center">
            <p className="font-Plex text-sm font-bold text-safety">
              This link is invalid or has expired.
            </p>
            <p className="mt-2 font-Plex text-sm text-steel">
              Ask whoever invited you to send a fresh invite from the project&apos;s Team page.
            </p>
          </div>
        )}

        {status === 'ready' && (
          <form onSubmit={handleSubmit} className="mt-8 rounded-sm border border-line bg-panel p-6">
            <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
              Set your password
            </p>
            <p className="mt-2 font-Plex text-sm text-steel">
              Choose a password to finish setting up your account.
            </p>

            <label className="mt-4 block font-Mono text-xs uppercase tracking-widest text-steel">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input input-bordered mt-1 w-full"
              autoFocus
            />

            <label className="mt-4 block font-Mono text-xs uppercase tracking-widest text-steel">
              Confirm password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input input-bordered mt-1 w-full"
            />

            {error && <p className="mt-3 font-Plex text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-sm bg-safety px-5 py-2.5 font-Mono text-xs uppercase tracking-widest text-ink disabled:opacity-40"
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
