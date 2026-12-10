import Link from 'next/link'
import { DakiyXLogo } from '../ui/DakiyXLogo'

export function DakiyXFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 px-4 py-12 text-slate-600 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <DakiyXLogo href="/" showSubtitle />
            <p className="mt-4 font-Roboto text-sm leading-relaxed text-slate-600">
              Global construction services marketplace connecting clients and
              organizations with verified architects, engineers, builders,
              artisans, and contracting firms.
            </p>
          </div>

          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-slate-900">
              Marketplace
            </p>
            <ul className="mt-3 space-y-2 font-Roboto text-sm">
              <li>
                <Link href="/projects" className="hover:text-[#0E5A87]">
                  Explore Construction Projects
                </Link>
              </li>
              <li>
                <Link href="/professionals" className="hover:text-[#0E5A87]">
                  Find Professionals
                </Link>
              </li>
              <li>
                <Link href="/post-project" className="hover:text-[#0E5A87]">
                  Post a Construction Project
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#0E5A87]">
                  How DakiyX Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-slate-900">
              Portals &amp; Account
            </p>
            <ul className="mt-3 space-y-2 font-Roboto text-sm">
              <li>
                <Link href="/client" className="hover:text-[#0E5A87]">
                  Client Project Dashboard
                </Link>
              </li>
              <li>
                <Link href="/professional" className="hover:text-[#0E5A87]">
                  Professional Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#0E5A87]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/forgot-password" className="hover:text-[#0E5A87]">
                  Reset Forgotten Password
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-Roboto text-xs font-bold uppercase tracking-wider text-slate-900">
              Dakiy Ecosystem &amp; Legal
            </p>
            <ul className="mt-3 space-y-2 font-Roboto text-sm">
              <li>
                <a
                  href="https://dakiybuilds.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#C7510C] hover:underline"
                >
                  DakiyBuilds PM Software →
                </a>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#0E5A87]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#0E5A87]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 font-Roboto text-xs text-slate-500">
          <p>© {new Date().getFullYear()} DakiyX by DakiyBuilds Technologies. Worldwide Construction Exchange.</p>
          <p>Contact exchange occurs only after formal project award.</p>
        </div>
      </div>
    </footer>
  )
}
