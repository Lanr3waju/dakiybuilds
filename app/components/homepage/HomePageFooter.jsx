import Link from 'next/link'
import Logo from '../utils/Logo'
import { MailSharp, PhoneAndroidSharp } from '@mui/icons-material'

const HomePageFooter = () => (
  <footer className="border-t border-slate-200 bg-slate-50 px-4 py-12 text-slate-700 md:px-12">
    <div className="mx-auto max-w-7xl">
      <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="p-6">
          <Logo tone="dark" />
          <p className="mt-4 font-Roboto text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Product
          </p>
          <p className="mt-1.5 font-Roboto text-sm leading-relaxed text-slate-600">
            Built for general contractors, site engineers, and trades: monitor
            budgets, documents, schedules, permissions, and AI briefings from
            one structured workspace.
          </p>
        </div>

        <div className="p-6">
          <p className="font-Roboto text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Contact &amp; Support
          </p>
          <Link
            href="tel:+23407041444880"
            target="_blank"
            className="mt-3 flex items-center gap-2 font-Roboto text-sm font-medium text-slate-800 transition-colors hover:text-[#0E5A87]"
          >
            <PhoneAndroidSharp fontSize="small" className="text-slate-400" />
            +234 070 - DakiyBuilds
          </Link>
          <Link
            href="mailto:dakiybuilds@gmail.com"
            target="_blank"
            className="mt-2.5 flex items-center gap-2 font-Roboto text-sm font-medium text-slate-800 transition-colors hover:text-[#0E5A87]"
          >
            <MailSharp fontSize="small" className="text-slate-400" />
            dakiybuilds@gmail.com
          </Link>
          <p className="mt-4 font-Roboto text-xs uppercase tracking-widest text-slate-400">
            Mon – Fri, 9am – 5pm WAT
          </p>
        </div>

        <div className="p-6">
          <p className="font-Roboto text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Navigate
          </p>
          <nav className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 font-Roboto text-sm text-slate-700">
            <a href="#problem" className="w-fit transition-colors hover:text-[#0E5A87]">
              The Problem
            </a>
            <a href="#ai-intelligence" className="w-fit transition-colors hover:text-[#0E5A87]">
              AI Intelligence
            </a>
            <a href="#platform" className="w-fit transition-colors hover:text-[#0E5A87]">
              Platform &amp; Controls
            </a>
            <a href="#workflow" className="w-fit transition-colors hover:text-[#0E5A87]">
              Project Workflow
            </a>
            <a href="#pricing" className="w-fit transition-colors hover:text-[#0E5A87]">
              Pricing &amp; Plans
            </a>
            <a
              href="https://dakiybuilds.online"
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit font-semibold text-[#C7510C] hover:underline"
            >
              DakiyX Marketplace →
            </a>
            <a
              href="https://dakiybuilds.app/login"
              className="w-fit transition-colors hover:text-[#0E5A87]"
            >
              App Login
            </a>
            <button
              type="button"
              className="w-fit cursor-pointer text-left transition-colors hover:text-[#0E5A87]"
              onClick={() => document.getElementById('request_demo_modal')?.showModal()}
            >
              Book a Demo
            </button>
          </nav>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-2 font-Roboto text-xs text-slate-500">
        <p>
          DakiyBuilds Technologies — © {new Date().getFullYear()} — Built for Contractors, Engineers &amp; Site Teams
        </p>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="transition-colors hover:text-slate-900">
            Privacy Policy
          </Link>
          <span className="text-slate-300">/</span>
          <Link href="/terms" className="transition-colors hover:text-slate-900">
            Terms of Service
          </Link>
          <span className="text-slate-300">/</span>
          <a href="https://dakiybuilds.app/login" className="transition-colors hover:text-slate-900">
            Sign In
          </a>
        </div>
      </div>
    </div>
  </footer>
)

export default HomePageFooter
