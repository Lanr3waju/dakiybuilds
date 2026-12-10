'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/professional', label: 'Overview' },
  { href: '/professional/profile', label: 'Profile' },
  { href: '/professional/credentials', label: 'Credentials' },
  { href: '/professional/portfolio', label: 'Portfolio' },
  { href: '/professional/proposals', label: 'My Proposals' },
  { href: '/projects', label: 'Browse Projects' },
]

export function ProfessionalPortalNav() {
  const pathname = usePathname()

  return (
    <div className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
      {LINKS.map((l) => {
        const active = pathname === l.href
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-xl px-4 py-2 font-Roboto text-xs font-bold transition-colors ${
              active
                ? 'bg-[#0E5A87] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {l.label}
          </Link>
        )
      })}
    </div>
  )
}
