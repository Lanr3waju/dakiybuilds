/* eslint-disable react/no-children-prop */
'use client'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Header from './components/layout/Header'
import './styles/globals.css'
import removeForwardSlash from './components/utils/removeForwardSlash'
import Context from '@/context/context'
import { ToastProvider } from './components/utils/Toast'
import { fontVariables } from './fonts'

export const dynamic = 'force-dynamic'

export default function RootLayout({ children }) {
  const pathname = usePathname()
  const [theme, setTheme] = useState('dakiy')

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('dakiy-theme')
    if (savedTheme === 'dakiy-dark') setTheme(savedTheme)

    const handleThemeChange = (event) => {
      if (event.detail === 'dakiy' || event.detail === 'dakiy-dark') {
        setTheme(event.detail)
      }
    }
    window.addEventListener('dakiy-theme-change', handleThemeChange)
    return () => window.removeEventListener('dakiy-theme-change', handleThemeChange)
  }, [])
  let title = removeForwardSlash(pathname)

  const isWhiteMarketingRoute = pathname === '/'

  const isPermanentDarkRoute =
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/analytics' ||
    Boolean(pathname?.startsWith('/analytics')) ||
    Boolean(pathname?.startsWith('/auth')) ||
    Boolean(pathname?.startsWith('/calculators'))

  const isNoHeaderRoute =
    isPermanentDarkRoute ||
    isWhiteMarketingRoute ||
    pathname === '/create-profile' ||
    pathname === '/add-job' ||
    pathname === '/project-schedule/gantt-chart'

  if (pathname === '/') {
    title = 'DakiyBuilds — Construction Project Visibility, Control & AI Intelligence'
  } else if (pathname === '/login') {
    title = 'Sign In | DakiyBuilds'
  } else if (pathname === '/signup') {
    title = 'Create Account | DakiyBuilds'
  } else if (pathname === '/privacy') {
    title = 'Privacy Policy | DakiyBuilds'
  } else if (pathname === '/terms') {
    title = 'Terms of Service | DakiyBuilds'
  } else if (pathname === '/analytics' || pathname === '/calculators/analytics') {
    title = 'Usage Telemetry | DakiyCalculator'
  } else if (pathname === '/calculators') {
    title = 'DakiyCalculator — Free Construction & Contractor Calculators'
  }

  const effectiveTheme = isPermanentDarkRoute ? 'dakiy-dark' : theme
  const bodyClass = isWhiteMarketingRoute
    ? 'bg-white text-slate-900'
    : isPermanentDarkRoute
      ? 'bg-canvas text-concrete'
      : 'bg-base-100'

  const isCalc = pathname.startsWith('/calculators') || pathname === '/analytics'

  return (
    <html data-theme={effectiveTheme} id="app" lang="en" className={`${bodyClass} ${fontVariables}`}>
      <head>
        <title>{title}</title>
        <meta name="application-name" content={isCalc ? 'DakiyCalculator' : 'DakiyBuilds'} />
        <meta name="apple-mobile-web-app-title" content={isCalc ? 'DakiyCalculator' : 'DakiyBuilds'} />
        <meta property="og:site_name" content={isCalc ? 'DakiyCalculator' : 'DakiyBuilds'} />
        <link rel="icon" type="image/svg+xml" href={isCalc ? '/dakiycalculator-icon.svg' : '/favicon.svg'} />
        <link rel="icon" type="image/png" sizes="48x48" href={isCalc ? '/dakiycalculator-48x48.png' : '/favicon-48x48.png'} />
        <link rel="icon" type="image/png" sizes="32x32" href={isCalc ? '/dakiycalculator-48x48.png' : '/favicon-32x32.png'} />
        <link rel="icon" type="image/png" sizes="192x192" href={isCalc ? '/dakiycalculator-192x192.png' : '/android-chrome-192x192.png'} />
        <link rel="apple-touch-icon" sizes="180x180" href={isCalc ? '/dakiycalculator-apple-touch-icon.png' : '/apple-touch-icon.png'} />
        <link rel="manifest" href={isCalc ? '/dakiycalculator.webmanifest' : '/site.webmanifest'} />
        <meta name="theme-color" content="#FF6B00" />
        <meta name="google-site-verification" content="bbtqEfiTeo-LGg_EzJ5UE-jPXO65wZh074_bkgVXZ0A" />
      </head>
      <Context>
        <body className={`!scroll-smooth font-Jakarta ${isWhiteMarketingRoute ? 'bg-white text-slate-900' : 'text-concrete'}`}>
          <ToastProvider>
            {!isNoHeaderRoute ? <Header>{children}</Header> : children}
          </ToastProvider>
          <Analytics />
          <SpeedInsights />
        </body>
      </Context>
    </html>
  )
}
