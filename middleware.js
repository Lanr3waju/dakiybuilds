import { updateSession } from './app/components/utils/supabase/middleware'
import { NextResponse } from 'next/server'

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
        // Ignore single cookie attribute failures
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
    const isOnline =
      host.includes('dakiybuilds.online') || host.includes('dakibuilds.online')

    const skipSessionRefresh =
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

    // 1. DOMAIN: dakiybuilds.online (DakiyX Global Construction Marketplace)
    if (isOnline) {
      if (pathname === '/') return createRewrite('/dakiyx')
      if (pathname === '/login') return createRewrite('/dakiyx/login')
      if (pathname === '/signup') return createRewrite('/dakiyx/signup')
      if (pathname === '/privacy') return createRewrite('/dakiyx/privacy')
      if (pathname === '/terms') return createRewrite('/dakiyx/terms')

      // DakiyBuilds PM workspace routes still bounce to dakiybuilds.app
      const isPmAppRoute =
        pathname.startsWith('/dakiyboard') ||
        pathname.startsWith('/all-jobs') ||
        pathname.startsWith('/add-job') ||
        pathname.startsWith('/project-') ||
        pathname.startsWith('/boardrooms') ||
        pathname.startsWith('/ai-insights') ||
        pathname.startsWith('/portfolio') ||
        pathname.startsWith('/account-settings') ||
        pathname.startsWith('/create-profile')

      if (isPmAppRoute) {
        return createRedirect(`https://dakiybuilds.app${pathname}${search}`)
      }
    }

    // 2. DOMAIN: dakiybuilds.com (DakiyBuilds Marketing website)
    if (isCom) {
      const isAppRoute =
        pathname === '/login' ||
        pathname === '/signup' ||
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

    // 3. DOMAIN: dakiybuilds.app (DakiyBuilds PM application)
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

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
