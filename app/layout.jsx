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
  let bodyClass

  if (pathname === '/') {
    title = 'Homepage'
    bodyClass = 'bg-base-100'
  } else if (pathname === '/project-schedule/gantt-chart') {
    title = 'gantt-chart'
    bodyClass = 'bg-canvas'
  } else {
    bodyClass = 'bg-base-100'
  }

  return (
    <html data-theme={theme} id="app" lang="en" className={`${bodyClass} ${fontVariables}`}>
      <head>
        <title>{title}</title>
        <meta name="google-site-verification" content="bbtqEfiTeo-LGg_EzJ5UE-jPXO65wZh074_bkgVXZ0A" />
      </head>
      <Context>
        <body
          className={
            pathname === '/'
              ? '!scroll-smooth font-Roboto'
              : '!scroll-smooth font-Roboto'
          }
        >
          <ToastProvider>
            {pathname !== '/project-schedule/gantt-chart' &&

              pathname !== '/' &&
              pathname !== 'create-profile' &&
              pathname !== '/add-job' &&
              pathname !== '/create-profile' &&
              pathname !== '/auth/set-password' ? (
              <Header children={children} />
            ) : (
              children
            )}
          </ToastProvider>
          <Analytics />
          <SpeedInsights />
        </body>
      </Context>
    </html>
  )
}
