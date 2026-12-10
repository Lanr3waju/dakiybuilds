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

  const isMarketplaceRoute =
    Boolean(pathname?.startsWith('/dakiyx')) ||
    Boolean(pathname?.startsWith('/projects')) ||
    Boolean(pathname?.startsWith('/professionals')) ||
    pathname === '/post-project' ||
    pathname === '/how-it-works' ||
    Boolean(pathname?.startsWith('/client')) ||
    Boolean(pathname?.startsWith('/professional')) ||
    Boolean(pathname?.startsWith('/admin')) ||
    pathname === '/forgot-password'

  const isPublicWhiteRoute =
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/analytics' ||
    Boolean(pathname?.startsWith('/analytics')) ||
    Boolean(pathname?.startsWith('/auth')) ||
    Boolean(pathname?.startsWith('/calculators')) ||
    isMarketplaceRoute

  const isNoHeaderRoute =
    isPublicWhiteRoute ||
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
    title = 'Retired Service | DakiyX'
  } else if (pathname === '/calculators') {
    title = 'DakiyCalculator Retired — Replaced by DakiyX'
  } else if (isMarketplaceRoute) {
    title = 'DakiyX — Global Construction Services Marketplace'
  }

  const effectiveTheme = isPublicWhiteRoute ? 'dakiy' : theme
  const bodyClass = isPublicWhiteRoute ? 'bg-white text-slate-900' : 'bg-base-100'

  return (
    <html data-theme={effectiveTheme} id="app" lang="en" className={`${bodyClass} ${fontVariables}`}>
      <head>
        <title>{title}</title>
        <meta name="application-name" content={isMarketplaceRoute ? 'DakiyX' : 'DakiyBuilds'} />
        <meta name="apple-mobile-web-app-title" content={isMarketplaceRoute ? 'DakiyX' : 'DakiyBuilds'} />
        <meta property="og:site_name" content={isMarketplaceRoute ? 'DakiyX' : 'DakiyBuilds'} />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#FF6B00" />
        <meta name="google-site-verification" content="bbtqEfiTeo-LGg_EzJ5UE-jPXO65wZh074_bkgVXZ0A" />
      </head>
      <Context>
        <body className={`!scroll-smooth font-Jakarta ${isPublicWhiteRoute ? 'bg-white text-slate-900' : 'text-concrete'}`}>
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
