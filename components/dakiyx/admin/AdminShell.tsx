'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MenuRounded, CloseRounded } from '@mui/icons-material'
import { DakiyXLogo } from '../ui/DakiyXLogo'
import type { AdminPermissionKey, ViewerSession } from '@/lib/dakiyx/types'

interface NavItem {
  href: string
  label: string
  perm?: AdminPermissionKey
  superOnly?: boolean
}

const ADMIN_NAV: NavItem[] = [
  { href: '/admin', label: 'Overview & Queues' },
  { href: '/admin/analytics', label: 'Analytics', perm: 'analytics.read' },
  { href: '/admin/verifications', label: 'Verifications', perm: 'verification.review' },
  { href: '/admin/projects', label: 'Projects', perm: 'projects.moderate' },
  { href: '/admin/proposals', label: 'Proposals', perm: 'proposals.moderate' },
  { href: '/admin/users', label: 'Users', perm: 'users.manage' },
  { href: '/admin/reviews', label: 'Ratings & Reviews', perm: 'reviews.moderate' },
  { href: '/admin/reports', label: 'Reports & Abuse', perm: 'reports.manage' },
  { href: '/admin/categories', label: 'Categories', perm: 'taxonomy.manage' },
  { href: '/admin/admins', label: 'Administrators', superOnly: true },
  { href: '/admin/audit-logs', label: 'Audit Logs', perm: 'audit.read' },
  { href: '/admin/settings', label: 'Settings', perm: 'settings.manage' },
]

export function AdminShell({
  viewer,
  title,
  children,
}: {
  viewer: ViewerSession
  title: string
  children: ReactNode
}) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const allowedNav = ADMIN_NAV.filter((item) => {
    if (viewer.adminRole === 'super_admin') return true
    if (item.superOnly) return false
    if (!item.perm) return true
    return viewer.adminPermissions.includes(item.perm)
  })

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="border-b border-slate-200 px-5 py-4">
            <DakiyXLogo href="/" />
            <span className="mt-1.5 inline-block rounded bg-[#0E5A87]/10 px-2 py-0.5 font-Roboto text-[10px] font-bold uppercase tracking-wider text-[#0E5A87]">
              {viewer.adminRole === 'super_admin' ? 'Super Admin Portal' : 'Admin Portal'}
            </span>
          </div>

          <nav className="p-3 space-y-1">
            {allowedNav.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-xl px-3.5 py-2.5 font-Roboto text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0E5A87] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4 font-Roboto text-xs">
          <p className="truncate font-semibold text-slate-800">{viewer.user?.email}</p>
          <div className="mt-2 flex items-center gap-3">
            <Link href="/" className="font-semibold text-[#0E5A87] hover:underline">
              Marketplace Home
            </Link>
            <a href="/auth/logout" className="text-slate-500 hover:text-slate-900">
              Sign out
            </a>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="rounded-lg border border-slate-200 p-2 lg:hidden"
              aria-label="Toggle Admin Menu"
            >
              {mobileOpen ? <CloseRounded fontSize="small" /> : <MenuRounded fontSize="small" />}
            </button>
            <h1 className="font-Jakarta text-lg font-extrabold text-slate-900 md:text-xl">
              {title}
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-lg border border-slate-200 px-3 py-1.5 font-Roboto text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Public Site →
          </Link>
        </header>

        {mobileOpen && (
          <div className="border-b border-slate-200 bg-white p-3 lg:hidden">
            <nav className="grid grid-cols-2 gap-1.5">
              {allowedNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 font-Roboto text-xs font-semibold ${
                    pathname === item.href
                      ? 'bg-[#0E5A87] text-white'
                      : 'bg-slate-50 text-slate-700'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}

        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
