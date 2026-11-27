import { createBrowserClient } from '@supabase/ssr'

// One client per browser tab is the documented pattern for
// @supabase/ssr - createBrowserClient() internally reuses a single
// instance across calls in the same module, so importing this from
// many client components does not create duplicate GoTrueClient
// instances the way manually calling createClient() everywhere would.

function checkIsDemo() {
  if (typeof window === 'undefined') return false
  if (window.__DAKIY_IS_DEMO === true) return true
  if (typeof document !== 'undefined' && document.cookie.includes('dakiy-is-demo=true')) return true
  try {
    if (window.localStorage?.getItem('dakiy-is-demo') === 'true') return true
  } catch (err) {
    void err
  }
  return false
}

export function createClient() {
  const client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  if (typeof window !== 'undefined') {
    // Check session to confirm demo user
    client.auth.getSession().then(({ data: { session } }) => {
      const demoEmail = (process.env.NEXT_PUBLIC_DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
      if (session?.user?.email && session.user.email.toLowerCase() === demoEmail) {
        window.__DAKIY_IS_DEMO = true
        document.cookie = 'dakiy-is-demo=true; path=/; max-age=604800; SameSite=Lax'
        try {
          window.localStorage?.setItem('dakiy-is-demo', 'true')
        } catch (err) {
          void err
        }
      }
    }).catch(() => {})

    const originalFrom = client.from.bind(client)

    client.from = function (table) {
      const builder = originalFrom(table)
      const isDemo = checkIsDemo()

      // Exempt telemetry / analytics tables so demo events can still be recorded
      const isExempt = table === 'calculator_events' || table === 'demo_requests'

      if (isDemo && !isExempt) {
        const blockMutation = (actionName) => {
          return function () {
            // Trigger DemoGuardModal so user is prompted to sign up or request a demo
            window.dispatchEvent(
              new CustomEvent('dakiy-demo-guard', {
                detail: {
                  action: actionName,
                  table,
                  trigger: 'mutation',
                },
              })
            )

            // Return a safe dummy chainable object so caller's chained methods (.eq, .select, etc.)
            // resolve without throwing errors or executing actual mutations in Supabase
            const result = {
              data: null,
              error: {
                message:
                  'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.',
                code: 'DEMO_RESTRICTED',
              },
            }
            const promise = Promise.resolve(result)
            const chainable = {
              then: (onFulfill, onReject) => promise.then(onFulfill, onReject),
              catch: (onReject) => promise.catch(onReject),
              finally: (onFinally) => promise.finally(onFinally),
              eq: () => chainable,
              neq: () => chainable,
              gt: () => chainable,
              lt: () => chainable,
              gte: () => chainable,
              lte: () => chainable,
              in: () => chainable,
              is: () => chainable,
              match: () => chainable,
              select: () => chainable,
              order: () => chainable,
              limit: () => chainable,
              single: () => Promise.resolve(result),
              maybeSingle: () => Promise.resolve(result),
            }
            return chainable
          }
        }

        builder.insert = blockMutation('insert')
        builder.update = blockMutation('update')
        builder.upsert = blockMutation('upsert')
        builder.delete = blockMutation('delete')
      }

      return builder
    }

    // Also guard storage uploads in demo sandbox
    if (client.storage) {
      const originalStorageFrom = client.storage.from.bind(client.storage)
      client.storage.from = function (bucket) {
        const storageBucket = originalStorageFrom(bucket)
        if (checkIsDemo()) {
          storageBucket.upload = async function () {
            window.dispatchEvent(
              new CustomEvent('dakiy-demo-guard', {
                detail: {
                  action: 'upload files',
                  bucket,
                  trigger: 'mutation',
                },
              })
            )
            return {
              data: null,
              error: {
                message: 'Demo Sandbox is read-only. Please create an account or request a demo to upload files.',
                code: 'DEMO_RESTRICTED',
              },
            }
          }
        }
        return storageBucket
      }
    }
  }

  return client
}
