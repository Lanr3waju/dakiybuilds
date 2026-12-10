'use client'

import Logo from '../utils/Logo'
import { track } from '@vercel/analytics'

const navItems = [
  { href: '#problem', label: 'The Problem' },
  { href: '#ai-intelligence', label: 'AI Intelligence' },
  { href: '#platform', label: 'Platform' },
  { href: '#workflow', label: 'Workflow' },
  { href: '#pricing', label: 'Pricing' },
]

function HomePageHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3.5 md:px-10">
        <a href="#" aria-label="DakiyBuilds Home" className="shrink-0">
          <Logo tone="dark" />
        </a>

        <nav className="hidden items-center gap-7 font-Roboto text-xs font-medium text-slate-600 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors duration-200 hover:text-slate-950"
            >
              {item.label}
            </a>
          ))}
          <a
            href="https://dakiybuilds.online"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors duration-200 hover:text-[#0E5A87]"
          >
            <span>DakiyX Marketplace</span>
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0E5A87]">
              Free
            </span>
          </a>
        </nav>

        <div className="flex items-center gap-2 md:gap-2.5">
          <button
            type="button"
            onClick={() => {
              track('demo_modal_opened', { location: 'header_cta' })
              document.getElementById('request_demo_modal')?.showModal()
            }}
            className="hidden cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-Roboto text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-[#0E5A87] hover:text-[#0E5A87] sm:inline-flex"
          >
            Book a Demo
          </button>

          <a
            href="https://dakiybuilds.app/login"
            className="rounded-lg px-3 py-2 font-Roboto text-xs font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 md:px-3.5"
          >
            Log in
          </a>

          <a
            href="https://dakiybuilds.app/login?mode=signup"
            onClick={() => track('header_get_started_clicked')}
            className="rounded-lg bg-[#C7510C] px-4 py-2 font-Roboto text-xs font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#a84309] md:px-5"
          >
            Get Started
          </a>
        </div>
      </div>
    </header>
  )
}

export default HomePageHeader
