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