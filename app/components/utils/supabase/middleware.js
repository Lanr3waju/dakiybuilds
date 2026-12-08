import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

// @supabase/ssr's documented middleware pattern with defensive Edge
// Runtime guards: missing env vars, malformed cookies, or a transient
// Supabase network timeout must never crash Edge Middleware with 500.
export async function updateSession(request) {
  let response = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return response
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value }) => {
              try {
                request.cookies.set(name, value)
              } catch {
                // Ignore read-only request cookie mutation in edge subrequests
              }
            })
            response = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) => {
              try {
                response.cookies.set(name, value, options)
              } catch {
                // Ignore invalid cookie option edge cases
              }
            })
          } catch {
            response = NextResponse.next({ request })
          }
        },
      },
    })

    // Race getUser() against a short timeout so a slow/unreachable upstream
    // never trips Vercel's MIDDLEWARE_INVOCATION_FAILED timeout.
    const timeoutPromise = new Promise((resolve) =>
      setTimeout(() => resolve({ data: { user: null }, error: null, timedOut: true }), 3500)
    )

    const result = await Promise.race([
      supabase.auth.getUser().catch((err) => ({ data: { user: null }, error: err })),
      timeoutPromise,
    ])

    // Clear stale/corrupted sb-* cookies only on explicit auth errors (not network timeouts)
    if (result?.error && !result?.timedOut) {
      const status = result.error?.status
      if (status === 400 || status === 401 || status === 403 || String(result.error?.message || '').toLowerCase().includes('refresh token')) {
        request.cookies.getAll().forEach(({ name }) => {
          if (name.startsWith('sb-')) {
            try {
              response.cookies.delete(name)
            } catch {
              // Ignore delete failures
            }
          }
        })
      }
    }
  } catch (err) {
    console.warn('[supabase middleware] Non-fatal session refresh error:', err?.message || err)
    return NextResponse.next({ request })
  }

  return response
}
