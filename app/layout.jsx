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

  const isPermanentDarkRoute =
    pathname === '/' ||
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
    pathname === '/create-profile' ||
    pathname === '/add-job' ||
    pathname === '/project-schedule/gantt-chart'

  if (pathname === '/') {
    title = 'Homepage'
  } else if (pathname === '/login') {
    title = 'Sign In'
  } else if (pathname === '/signup') {
    title = 'Create Account'
  } else if (pathname === '/privacy') {
    title = 'Privacy Policy'
  } else if (pathname === '/terms') {
    title = 'Terms of Service'
  } else if (pathname === '/analytics' || pathname === '/calculators/analytics') {
    title = 'Usage Telemetry & Analytics'
  } else if (pathname === '/calculators') {
    title = 'Free Construction Calculators'
  }

  const effectiveTheme = isPermanentDarkRoute ? 'dakiy-dark' : theme
  const bodyClass = isPermanentDarkRoute ? 'bg-canvas text-concrete' : 'bg-base-100'

  return (
    <html data-theme={effectiveTheme} id="app" lang="en" className={`${bodyClass} ${fontVariables}`}>
      <head>
        <title>{title}</title>
        <meta name="google-site-verification" content="bbtqEfiTeo-LGg_EzJ5UE-jPXO65wZh074_bkgVXZ0A" />
      </head>
      <Context>
        <body className="!scroll-smooth font-Jakarta text-concrete">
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
