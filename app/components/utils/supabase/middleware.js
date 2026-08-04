import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

// @supabase/ssr's documented middleware pattern: cookies written by
// a refreshed session have to land on both the outgoing request (so
// this same request sees them) and the response (so the browser
// does). Re-creating `response` after every setAll keeps the two in
// sync - unlike auth-helpers' createMiddlewareClient, this never
// silently drops a refreshed cookie.
export async function updateSession(request) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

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
    request.cookies.getAll().forEach(({ name }) => {
      if (name.startsWith('sb-')) {
        response.cookies.delete(name)
      }
    })
  }

  return response
}
