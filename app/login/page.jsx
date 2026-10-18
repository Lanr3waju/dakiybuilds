import { redirect } from 'next/navigation'
import userSession from '../components/utils/userSession'
import HomePageLoginForm from '../components/homepage/HomePageLoginForm'
import Logo from '../components/utils/Logo'
import Link from 'next/link'

export const metadata = {
  title: 'Sign In | dakiyBuilds Web App',
  description: 'Log in or create your account on dakiyBuilds.',
}

export default async function LoginPage({ searchParams }) {
  const isLoggedIn = await userSession()
  if (isLoggedIn) {
    redirect('/dakiyboard')
  }

  const mode = searchParams?.mode === 'signup' || searchParams?.signup === 'true' ? 'signup' : 'login'

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12 text-concrete sm:px-6 lg:px-8">
      {/* Background blueprint grid styling */}
      <div className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="https://dakiybuilds.com" className="transition-transform hover:scale-105">
            <Logo tone="light" />
          </Link>
          <p className="mt-3 font-Roboto text-xs uppercase tracking-widest text-steel">
            Web Application Portal
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-panel/95 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
          <HomePageLoginForm initialMode={mode} />
        </div>

        <div className="mt-6 text-center">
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
