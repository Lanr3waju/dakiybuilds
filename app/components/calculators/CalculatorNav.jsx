'use client'

import CalculatorLogo from '../utils/CalculatorLogo'
import Link from 'next/link'
import {
  SquareFootRounded,
  BarChartRounded,
  LaunchRounded,
  SwapHorizRounded,
} from '@mui/icons-material'

export default function CalculatorNav({ unitSystem, setUnitSystem, onTrackCta }) {
  return (
    <header className="sticky top-0 z-50 flex w-full flex-wrap items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md md:px-10">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2" title="DakiyCalculator Home">
          <CalculatorLogo />
        </Link>
        <span className="hidden items-center gap-1.5 rounded-full border border-safety/30 bg-safety/10 px-2.5 py-0.5 font-Roboto text-[11px] font-semibold uppercase tracking-wider text-safety lg:flex">
          <SquareFootRounded style={{ fontSize: 13 }} />
          Free Estimating Suite
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Unit Toggle Button */}
        <button
          onClick={() => {
            const next = unitSystem === 'metric' ? 'imperial' : 'metric'
            setUnitSystem(next)
          }}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 font-Roboto text-xs font-medium text-concrete transition-colors hover:border-chalk hover:text-chalk"
          title="Toggle Unit System"
        >
          <SwapHorizRounded fontSize="small" className="text-safety" />
          <span className="capitalize">{unitSystem}</span>
          <span className="text-[10px] text-steel">
            ({unitSystem === 'metric' ? 'm / kg' : 'ft / lbs'})
          </span>
        </button>

        {/* Analytics Link */}
        <Link
          href="/analytics"
          className="hidden items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-Roboto text-xs text-steel transition-colors hover:border-chalk hover:text-chalk md:flex"
        >
          <BarChartRounded fontSize="small" />
          <span>Live Stats</span>
        </Link>

        {/* dakiyBuilds Platform CTA */}
        <a
          href="https://dakiybuilds.app/login?mode=signup&from=calc_nav"
          onClick={() => onTrackCta?.('nav_get_started')}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-chalk/15 border border-chalk/40 px-3.5 py-1.5 font-Roboto text-xs font-bold uppercase tracking-wider text-chalk transition-all hover:bg-chalk hover:text-ink md:px-5 md:py-2"
        >
          <span>Get Started</span>
          <LaunchRounded style={{ fontSize: 14 }} />
        </a>
      </div>
    </header>
  )
}
