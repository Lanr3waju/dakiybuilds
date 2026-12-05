import { redirect } from 'next/navigation'
import { createClient } from '../components/utils/supabase/server'
import HomePageLoginForm from '../components/homepage/HomePageLoginForm'
import Link from 'next/link'

export const metadata = {
  title: 'Save & Sync Your Build Plan | dakiyBuilds',
  description: 'Create a free account or sign in to save and sync your client build plan, milestone guard, and site checklists across devices.',
}

export default async function LoginPage({ searchParams }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isExplicitLogin = searchParams?.mode === 'login'
  const isExplicitSignup = searchParams?.mode === 'signup'
  const mode = isExplicitLogin ? 'login' : 'signup'

  // Redirect an already authenticated user straight to the companion app
  // unless they explicitly opened signup/login mode
  if (user && !isExplicitSignup && !isExplicitLogin) {
    redirect('/companion')
  }

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-y-auto bg-canvas px-4 py-8 text-concrete sm:px-6">
      {/* Background blueprint grid styling */}
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:20px_20px]" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center justify-center">
        {/* Prominent Logo & Slogan Header */}
        <div className="mb-5 flex flex-col items-center text-center">
          <Link
            href="https://dakiybuilds.com"
            className="group inline-flex flex-col items-center transition-transform hover:scale-[1.01]"
            title="dakiyBuilds - Return to homepage"
          >
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 48 48"
                className="h-9 w-9 shrink-0 md:h-10 md:w-10"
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
              <span className="font-Jakarta text-2xl font-black leading-none tracking-tight text-concrete md:text-3xl">
                dakiy<span className="font-light text-safety">Builds</span>
              </span>
            </div>
            <span className="mt-1 font-Roboto text-[10px] font-medium uppercase tracking-[0.25em] text-steel">
              Client & Landlord Build Companion
            </span>
          </Link>
        </div>

        {/* Primary Auth Card */}
        <div className="w-full rounded-2xl border border-line bg-panel/95 p-6 shadow-2xl backdrop-blur-md sm:p-7">
          <HomePageLoginForm initialMode={mode} />
        </div>

        {/* Secondary Links Below Auth Card */}
        <div className="mt-4 flex flex-col items-center gap-2 text-center font-Roboto text-xs">
          <Link
            href="/companion"
            className="text-chalk/90 underline-offset-4 transition-colors hover:text-chalk hover:underline"
          >
            ← Continue using the Build Companion without an account
          </Link>

          <div className="mt-2 flex items-center justify-center gap-3 text-[11px] text-steel">
            <Link
              href="https://dakiybuilds.com"
              className="transition-colors hover:text-concrete"
            >
              dakiybuilds.com
            </Link>
            <span>•</span>
            <a
              href="https://dakiybuilds.online"
              className="transition-colors hover:text-concrete"
            >
              dakiybuilds.online
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
