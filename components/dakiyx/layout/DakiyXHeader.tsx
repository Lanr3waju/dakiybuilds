'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MenuRounded, CloseRounded, AdminPanelSettingsRounded } from '@mui/icons-material'
import { DakiyXLogo } from '../ui/DakiyXLogo'
import type { ViewerSession } from '@/lib/dakiyx/types'

const NAV_LINKS = [
  { href: '/projects', label: 'Explore Projects' },
  { href: '/professionals', label: 'Find Professionals' },
  { href: '/how-it-works', label: 'How DakiyX Works' },
]

export function DakiyXHeader({ viewer }: { viewer?: ViewerSession | null }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const portalHref = viewer?.adminRole
    ? '/admin'
    : viewer?.account?.account_type === 'professional'
      ? '/professional'
      : viewer?.user
        ? '/client'
        : null

  const portalLabel = viewer?.adminRole
    ? 'Admin Portal'
    : viewer?.account?.account_type === 'professional'
      ? 'Pro Portal'
      : 'Client Portal'

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3.5 md:px-10">
        <div className="flex items-center gap-8">
          <DakiyXLogo href="/" showSubtitle />
          <nav className="hidden items-center gap-6 font-Roboto text-xs font-medium text-slate-600 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-slate-950"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/post-project"
            className="rounded-lg border border-[#0E5A87]/35 bg-blue-50/70 px-3.5 py-2 font-Roboto text-xs font-bold text-[#0E5A87] transition-colors hover:bg-[#0E5A87] hover:text-white"
          >
            Post a Project
          </Link>

          {viewer?.user && portalHref ? (
            <>
              {viewer.adminRole && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-Roboto text-xs font-semibold text-slate-800 hover:border-[#0E5A87] hover:text-[#0E5A87]"
                >
                  <AdminPanelSettingsRounded style={{ fontSize: 15 }} />
                  <span>Admin</span>
                </Link>
              )}
              <Link
                href={portalHref}
                className="rounded-lg bg-[#C7510C] px-4 py-2 font-Roboto text-xs font-bold text-white shadow-sm hover:bg-[#a84309]"
              >
                {portalLabel}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 font-Roboto text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-[#C7510C] px-4 py-2 font-Roboto text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#a84309]"
              >
                Join as Professional
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden"
        >
          {mobileOpen ? <CloseRounded fontSize="small" /> : <MenuRounded fontSize="small" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3 font-Roboto text-sm text-slate-700">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1 font-medium"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/post-project"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-[#0E5A87]/40 bg-blue-50 px-4 py-2.5 text-center font-bold text-[#0E5A87]"
            >
              Post a Project
            </Link>
            {viewer?.user && portalHref ? (
              <Link
                href={portalHref}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#C7510C] px-4 py-2.5 text-center font-bold text-white"
              >
                Open {portalLabel}
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-center font-semibold text-slate-700"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#C7510C] px-3 py-2 text-center font-bold text-white"
                >
                  Join Now
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
