'use client'
import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowBack, Close, ChevronLeft, Menu } from '@mui/icons-material'
import { SidebarNav, ProjectSwitcher } from './ListItems.js'
import TopProjectSelector from './TopProjectSelector'
import Logo from '../utils/Logo'
import removeForwardSlash from '../utils/removeForwardSlash.js'

function getTitle(pathname) {
  if (pathname.toLowerCase().includes('project-logs/')) return 'Log Details'
  if (pathname.toLowerCase().includes('/update-sheet'))
    return 'Job Details (Progress Update Sheet)'
  if (pathname.toLowerCase().includes('all-jobs/')) return 'Job Details'
  return removeForwardSlash(pathname)
}

export default function DashboardComponent({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const title = getTitle(pathname)
  const isDashboardHome = pathname.toLowerCase().includes('/dakiyboard')

  return (
    <div className="min-h-screen">
      {/* ---------- Mobile top bar ---------- */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-line bg-canvas px-3 py-2.5 md:hidden">
        <div className="flex items-center gap-2 truncate">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg border border-line bg-panel p-2 text-concrete shadow-sm shrink-0"
          >
            <Menu fontSize="small" />
          </button>
          <h1 className="truncate font-Jakarta text-xs font-bold text-concrete">
            {title}
          </h1>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <TopProjectSelector isMobile={true} />
          <button
            disabled={isDashboardHome}
            onClick={() => router.back()}
            aria-label="Go back"
            className="rounded-lg border border-line bg-panel p-2 text-concrete shadow-sm disabled:opacity-30 shrink-0"
          >
            <ArrowBack fontSize="small" />
          </button>
        </div>
      </header>

      {/* ---------- Mobile drawer ---------- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-ink/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col bg-canvas">
            <div className="flex items-center justify-between border-b border-line p-4">
              <Logo />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="text-concrete"
              >
                <Close />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
              <ProjectSwitcher onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* ---------- Desktop sidebar ---------- */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-canvas transition-[width] duration-200 md:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line p-4">
          {!collapsed && <Logo />}
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            className="ml-auto text-steel transition-colors hover:text-concrete"
          >
            <ChevronLeft
              className={`transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <SidebarNav collapsed={collapsed} />
          <ProjectSwitcher collapsed={collapsed} />
        </div>
      </aside>

      {/* ---------- Desktop top bar + content ---------- */}
      <div
        className={`transition-[margin] duration-200 md:min-h-screen ${
          collapsed ? 'md:ml-[76px]' : 'md:ml-64'
        }`}
      >
        <header className="sticky top-0 z-20 hidden items-center justify-between border-b border-line bg-canvas px-6 py-3.5 md:flex">
          <div>
            <h1 className="font-Jakarta text-lg font-bold uppercase tracking-wide text-concrete">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <TopProjectSelector isMobile={false} />
            <button
              disabled={isDashboardHome}
              onClick={() => router.back()}
              className="flex items-center gap-2 rounded-lg border border-line bg-panel px-3.5 py-2 font-Roboto text-sm font-medium text-concrete shadow-sm transition-colors hover:border-chalk hover:text-chalk disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowBack fontSize="small" /> Back
            </button>
          </div>
        </header>
        <main className="min-h-screen bg-base-100">{children}</main>
      </div>
    </div>
  )
}
