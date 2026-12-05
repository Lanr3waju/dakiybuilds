import { updateSession } from './app/components/utils/supabase/middleware'
import { NextResponse } from 'next/server'

export async function middleware(req) {
  const sessionRes = await updateSession(req)

  const host = (req.headers.get('host') || '').toLowerCase()
  const { pathname, search } = req.nextUrl

  const isCom = host.includes('dakiybuilds.com')
  const isApp = host.includes('dakiybuilds.app')
  const isOnline = host.includes('dakiybuilds.online')

  // Helper to construct a redirect while preserving refreshed Supabase session cookies
  const createRedirect = (targetUrl) => {
    const redirectRes = NextResponse.redirect(new URL(targetUrl, req.url))
    sessionRes.cookies.getAll().forEach((c) => {
      redirectRes.cookies.set(c.name, c.value, c)
    })
    return redirectRes
  }

  // Helper to construct a rewrite while preserving refreshed Supabase session cookies
  const createRewrite = (targetPath) => {
    const rewriteRes = NextResponse.rewrite(new URL(targetPath, req.url))
    sessionRes.cookies.getAll().forEach((c) => {
      rewriteRes.cookies.set(c.name, c.value, c)
    })
    return rewriteRes
  }

  // 1. DOMAIN: dakiybuilds.online (Free Contractor Calculators & Telemetry)
  if (isOnline) {
    if (pathname === '/') {
      return createRewrite('/calculators')
    }
    if (pathname === '/analytics') {
      return createRewrite('/calculators/analytics')
    }

    const isAppRoute =
      pathname === '/login' ||
      pathname === '/signup' ||
      pathname === '/demo' ||
      pathname.startsWith('/companion') ||
      pathname.startsWith('/auth') ||
      pathname.startsWith('/dakiyboard') ||
      pathname.startsWith('/all-jobs') ||
      pathname.startsWith('/add-job') ||
      pathname.startsWith('/project-') ||
      pathname.startsWith('/boardrooms') ||
      pathname.startsWith('/ai-insights') ||
      pathname.startsWith('/portfolio') ||
      pathname.startsWith('/account-settings') ||
      pathname.startsWith('/create-profile')

    if (isAppRoute) {
      return createRedirect(`https://dakiybuilds.app${pathname}${search}`)
    }
  }

  // 2. DOMAIN: dakiybuilds.com (Marketing website only)
  if (isCom) {
    // If a visitor attempts to access app or auth routes on .com, redirect to dakiybuilds.app
    const isAppRoute =
      pathname === '/login' ||
      pathname === '/signup' ||
      pathname === '/demo' ||
      pathname.startsWith('/companion') ||
      pathname.startsWith('/auth') ||
      pathname.startsWith('/dakiyboard') ||
      pathname.startsWith('/all-jobs') ||
      pathname.startsWith('/add-job') ||
      pathname.startsWith('/project-') ||
      pathname.startsWith('/boardrooms') ||
      pathname.startsWith('/ai-insights') ||
      pathname.startsWith('/portfolio') ||
      pathname.startsWith('/account-settings') ||
      pathname.startsWith('/create-profile')

    if (isAppRoute) {
      return createRedirect(`https://dakiybuilds.app${pathname}${search}`)
    }
  }

  // 3. DOMAIN: dakiybuilds.app (Web application only — open access, no login wall)
  if (isApp) {
    // Root always goes straight to the companion app — no login required
    if (pathname === '/') {
      return createRewrite('/companion')
    }
    // Redirect any legacy ERP/dashboard routes to companion
    const isLegacyRoute =
      pathname.startsWith('/dakiyboard') ||
      pathname.startsWith('/all-jobs') ||
      pathname.startsWith('/add-job') ||
      pathname.startsWith('/project-') ||
      pathname.startsWith('/boardrooms') ||
      pathname.startsWith('/ai-insights') ||
      pathname.startsWith('/portfolio') ||
      pathname.startsWith('/account-settings') ||
      pathname.startsWith('/create-profile') ||
      pathname === '/demo'
    if (isLegacyRoute) {
      return createRedirect('/companion')
    }
  }

  return sessionRes
}

// Scoping the middleware to actual page navigations (excluding static assets, images, etc.)
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}