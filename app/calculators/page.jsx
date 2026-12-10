import Link from 'next/link'
import { DakiyXLogo } from '@/components/dakiyx/ui/DakiyXLogo'

export const metadata = {
  title: 'DakiyCalculator Retired — Replaced by DakiyX',
  description:
    'DakiyCalculator has been retired and replaced by DakiyX, our global construction services marketplace.',
  robots: { index: false, follow: true },
}

export default function RetiredCalculatorPage() {
  return (
    <div className="min-h-screen bg-white px-4 py-16 text-slate-900 flex flex-col items-center justify-center">
      <div className="max-w-xl text-center">
        <DakiyXLogo href="/" showSubtitle size="lg" />
        <span className="mt-6 inline-block rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-Roboto text-xs font-bold uppercase tracking-wider text-amber-800">
          Product Notice
        </span>
        <h1 className="mt-4 font-Jakarta text-2xl font-extrabold text-slate-900 sm:text-3xl">
          DakiyCalculator has been retired.
        </h1>
        <p className="mt-3 font-Roboto text-sm leading-relaxed text-slate-600 sm:text-base">
          This domain now hosts <strong>DakiyX</strong>—a global construction services marketplace where clients publish real building projects and verified construction professionals submit competitive proposals.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/post-project"
            className="rounded-xl bg-[#C7510C] px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#a84309]"
          >
            Post a Construction Project
          </Link>
          <Link
            href="/projects"
            className="rounded-xl border border-[#0E5A87]/40 bg-white px-5 py-3 font-Roboto text-xs font-bold uppercase tracking-wider text-[#0E5A87] hover:bg-blue-50"
          >
            Explore Open Projects
          </Link>
          <Link
            href="/professionals"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-Roboto text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Find Professionals
          </Link>
        </div>
      </div>
    </div>
  )
}
