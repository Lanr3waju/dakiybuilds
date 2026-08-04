import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Works for Server Components, Server Actions, and Route Handlers.
// cookies().set() throws when called from a plain Server Component
// (Next.js only allows writing cookies from a Server Action or Route
// Handler) - the try/catch below is the documented way to handle
// that: middleware (see middleware.js) is what actually keeps the
// session cookie fresh on every request, so a no-op here in the
// Server Component case is safe, not silently broken.
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component - middleware refreshes
            // the session on the next request instead.
          }
        },
      },
    }
  )
}
