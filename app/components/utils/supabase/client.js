import { createBrowserClient } from '@supabase/ssr'

// One client per browser tab is the documented pattern for
// @supabase/ssr - createBrowserClient() internally reuses a single
// instance across calls in the same module, so importing this from
// many client components does not create duplicate GoTrueClient
// instances the way manually calling createClient() everywhere would.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}
