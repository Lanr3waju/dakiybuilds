import { redirect } from 'next/navigation'
import { createClient } from '../components/utils/supabase/server'
import HomePageLoginForm from '../components/homepage/HomePageLoginForm'
import Link from 'next/link'

export const metadata = {
  title: 'Sign In | dakiyBuilds Web App',
  description: 'Log in or create your account on dakiyBuilds.',
}

export default async function LoginPage({ searchParams }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    if (user.email === 'dakiybuilds@gmail.com') {
      // If the visitor was exploring the demo sandbox and clicked Sign Up or Log In,
      // clear the demo session so they can create or access their personal account
      await supabase.auth.signOut()
    } else {
      redirect('/dakiyboard')
    }
  }

  const mode = searchParams?.mode === 'signup' || searchParams?.signup === 'true' ? 'signup' : 'login'

  return (
    <div className="relative flex h-[100dvh] max-h-screen w-full flex-col items-center justify-center overflow-hidden bg-canvas px-4 text-concrete sm:px-6">
      {/* Background blueprint grid styling */}
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center justify-center">
        {/* Prominent Logo & Slogan Header */}
        <div className="mb-6 flex flex-col items-center">
          <Link
            href="https://dakiybuilds.com"
            className="group inline-flex flex-col items-end transition-transform hover:scale-[1.02]"
            title="dakiyBuilds - Return to homepage"
          >
            <div className="flex items-center gap-3">
              <svg
                viewBox="0 0 48 48"
                className="h-10 w-10 shrink-0 md:h-12 md:w-12"
                role="img"
                aria-label="dakiyBuilds Logo Mark"
              >
                <path
                  d="M6 16V6h10"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M42 16V6H32"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M6 32v10h10"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M42 32v10H32"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="24" r="5" fill="#FF6A13" />
              </svg>
              <span className="font-Jakarta text-3xl font-black leading-none tracking-tight text-concrete md:text-4xl">
                dakiy<span className="font-light text-safety">Builds</span>
              </span>
            </div>
            <span className="mt-1.5 font-Roboto text-[11px] font-medium tracking-[0.22em] uppercase text-steel/80">
              Build Smart. Build Great.
            </span>
          </Link>
        </div>

        {/* Instant 1-Click Demo Sandbox Card */}
        <div className="mb-4 w-full">
          <a
            href="/demo?from=login"
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-chalk/40 bg-chalk/10 px-4 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk shadow-sm transition-all hover:bg-chalk hover:text-ink hover:shadow-chalk/20"
          >
            <span>⚡ Test-Drive Live Demo Project (No sign-up)</span>
          </a>
          <div className="relative my-4 flex items-center justify-center">
            <div className="w-full border-t border-line/50" />
            <span className="absolute bg-canvas px-3 font-Roboto text-[11px] font-medium uppercase tracking-wider text-steel">
              or continue with account
            </span>
          </div>
        </div>

        {/* Centralized Form Card */}
        <div className="w-full rounded-2xl border border-line bg-panel/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <HomePageLoginForm initialMode={mode} />
        </div>

        {/* Founder Walkthrough & Return Links */}
        <div className="mt-4 flex flex-col items-center gap-2 text-center">
          <a
            href="https://dakiybuilds.com/#get-started"
            className="rounded-lg border border-safety/30 bg-safety/10 px-3.5 py-1.5 font-Roboto text-xs font-semibold text-safety transition-colors hover:bg-safety hover:text-white"
          >
            New here? Request a 1-on-1 founder walkthrough &amp; free project setup →
          </a>
          <Link
            href="https://dakiybuilds.com"
            className="font-Roboto text-xs tracking-wider text-steel transition-colors hover:text-chalk"
          >
            ← Return to dakiybuilds.com
          </Link>
        </div>
      </div>
    </div>
  )
}
