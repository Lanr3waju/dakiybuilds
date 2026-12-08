import { updateSession } from './app/components/utils/supabase/middleware'
import { NextResponse } from 'next/server'

// Copy cookies safely from sessionRes onto a redirect/rewrite response
// without passing `name`/`value` inside the `options` object.
function copySessionCookies(fromRes, toRes) {
  if (!fromRes?.cookies) return
  try {
    fromRes.cookies.getAll().forEach((cookie) => {
      try {
        const { name, value, ...options } = cookie
        if (name) {
          toRes.cookies.set(name, value, options)
        }
      } catch {
        // Never fail a navigation because of a single cookie attribute
      }
    })
  } catch {
    // Ignore cookie iteration errors
  }
}

export async function middleware(req) {
  try {
    const host = (req.headers.get('host') || '').toLowerCase()
    const { pathname, search } = req.nextUrl

    const isCom = host.includes('dakiybuilds.com')
    const isApp = host.includes('dakiybuilds.app')
    const isOnline = host.includes('dakiybuilds.online')

    // Routes that handle their own auth/session state (or don't use user cookies)
    // should skip the remote getUser() round-trip in Edge Middleware so rapid
    // redirects like /demo -> /auth/demo -> /dakiyboard stay fast and resilient.
    const skipSessionRefresh =
      pathname === '/demo' ||
      pathname.startsWith('/auth/') ||
      pathname.startsWith('/api/')

    const sessionRes = skipSessionRefresh
      ? NextResponse.next({ request: req })
      : await updateSession(req)

    const createRedirect = (targetUrl) => {
      const url = targetUrl instanceof URL ? targetUrl : new URL(targetUrl, req.url)
      const redirectRes = NextResponse.redirect(url)
      copySessionCookies(sessionRes, redirectRes)
      return redirectRes
    }

    const createRewrite = (targetPath) => {
      const rewriteRes = NextResponse.rewrite(new URL(targetPath, req.url))
      copySessionCookies(sessionRes, rewriteRes)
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
      const isAppRoute =
        pathname === '/login' ||
        pathname === '/signup' ||
        pathname === '/demo' ||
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

    // 3. DOMAIN: dakiybuilds.app (Web application only)
    if (isApp) {
      if (pathname === '/') {
        const hasAuthCookie = req.cookies
          .getAll()
          .some((c) => c.name.startsWith('sb-') && c.name.includes('-auth-token'))
        return createRedirect(hasAuthCookie ? '/dakiyboard' : '/login')
      }
    }

    return sessionRes
  } catch (err) {
    console.error('[middleware] Recovered from unexpected middleware error:', err)
    return NextResponse.next()
  }
}

// Scoping the middleware to actual page navigations (excluding static assets, images, etc.)
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
