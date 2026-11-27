'use client'
import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircleSharp, ErrorSharp, InfoSharp } from '@mui/icons-material'

const ToastContext = createContext(null)

const icons = {
  success: CheckCircleSharp,
  error: ErrorSharp,
  info: InfoSharp,
}

const toneClasses = {
  success: 'border-chalk/40 bg-chalk/10 text-chalk',
  error: 'border-red-500/40 bg-red-500/10 text-red-700',
  info: 'border-steel/40 bg-panel text-concrete',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'info') => {
    if (typeof window !== 'undefined') {
      const msg = String(message || '').toLowerCase()
      const isDemo = Boolean(
        window.__DAKIY_IS_DEMO ||
        document.cookie.includes('dakiy-is-demo=true') ||
        window.localStorage?.getItem('dakiy-is-demo') === 'true'
      )
      if (
        msg.includes('demo sandbox') ||
        msg.includes('demo_restricted') ||
        ((msg.includes('read-only') || msg.includes('violates row-level security')) && isDemo)
      ) {
        window.dispatchEvent(
          new CustomEvent('dakiy-demo-guard', {
            detail: {
              trigger: 'mutation',
              action: 'modify data in demo sandbox',
              message,
            },
          })
        )
      }
    }

    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 md:items-end md:pr-6">
        {toasts.map(({ id, message, type }) => {
          const Icon = icons[type] || InfoSharp
          return (
            <div
              key={id}
              onClick={() => dismissToast(id)}
              className={`pointer-events-auto flex w-full max-w-sm cursor-pointer items-start gap-2 rounded-lg border px-4 py-3 shadow-lg backdrop-blur ${toneClasses[type] || toneClasses.info}`}
            >
              <Icon fontSize="small" className="mt-0.5 shrink-0" />
              <p className="font-Roboto text-sm">{message}</p>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

// Falls back to a no-op-safe alert if used outside the provider, so
// nothing crashes if a component somehow renders before it mounts.
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    return { showToast: (message) => console.warn('Toast (no provider):', message) }
  }
  return ctx
}
