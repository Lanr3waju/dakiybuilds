import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'

export async function middleware(req) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  // getUser() revalidates against Supabase rather than trusting the
  // local cookie, keeping this consistent with the rest of the app's
  // auth checks and avoiding stale-session redirect loops.
  const { error } = await supabase.auth.getUser()

  // A stale or already-invalid refresh token (leftover from an old
  // project, an already-used token, etc.) makes getUser() fail on
  // every single request forever, since the bad cookie never gets
  // cleared on its own. Clear it here so the next request starts
  // clean instead of repeating the same auth error indefinitely.
  if (error) {
    req.cookies.getAll().forEach(({ name }) => {
      if (name.startsWith('sb-')) {
        res.cookies.delete(name)
      }
    })
  }

  return res
}

// Without a matcher, this middleware runs on *every* request the
// browser makes for a page — the document, every static asset,
// every prefetched RSC payload, etc. A single visit to the home
// page fires several of these in parallel, and each one
// independently calls supabase.auth.getUser(), which refreshes the
// session's tokens when they're close to expiring. Supabase rotates
// the refresh token on use, so when two of these near-simultaneous
// requests race to refresh with the same (still-cached-in-cookie)
// token, the second one fails with an "already used" error — which
// the block above then reads as an invalid session and deletes the
// cookies for. That drops a perfectly valid, logged-in visitor back
// to "logged out" mid-load, which on the home page shows up as a
// redirect loop between "/" and "/dakiyboard" (i.e. the page
// continuously reloading itself). Scoping the middleware to actual
// page navigations — and skipping static assets, images, and other
// non-page requests — means it only runs once per navigation, so
// there's nothing left to race against.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}