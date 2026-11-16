import Logo from '../utils/Logo'
import { track } from '@vercel/analytics'

function HomePageHeader() {
  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line/40 bg-canvas/95 px-4 py-3 backdrop-blur md:px-10">
      <Logo tone="light" />

      {/* Navigation Links */}
      <nav className="hidden lg:flex items-center gap-8 font-Roboto text-xs font-medium text-steel">
        <a href="#product-showcase" className="hover:text-chalk transition-colors">
          Product Tour
        </a>
        <a href="#how-it-works" className="hover:text-chalk transition-colors">
          How It Works
        </a>
        <a href="#comparison" className="hover:text-chalk transition-colors">
          Why DakiyBuilds
        </a>
      </nav>

      <div className="flex items-center gap-2 md:gap-3">
        <a
          href="https://dakiybuilds.app/demo?from=nav_header"
          onClick={() => track('header_demo_clicked')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-chalk/40 bg-chalk/10 px-3 py-2 font-Roboto text-xs font-semibold text-chalk transition-all hover:bg-chalk hover:text-ink md:px-3.5 md:py-2"
        >
          <span>Live Demo</span>
          <span className="hidden sm:inline rounded bg-chalk/20 text-chalk px-1 py-0.5 text-[9px] font-bold uppercase">Sandbox</span>
        </a>

        <a
          href="https://dakiybuilds.online"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-line/60 bg-panel/80 px-3 py-2 font-Roboto text-xs font-medium text-concrete transition-colors hover:border-chalk hover:text-chalk md:px-3.5 md:py-2"
        >
          <span>DakiyCalculator</span>
          <span className="rounded bg-safety/20 text-safety px-1.5 py-0.5 text-[9px] font-bold uppercase">Free</span>
        </a>

        <a
          href="https://dakiybuilds.app/login"
          className="rounded-lg border border-line/60 px-3.5 py-2 font-Roboto text-xs text-steel transition-colors hover:border-chalk hover:text-concrete md:px-4 md:py-2"
        >
          Log in
        </a>

        <a
          href="https://dakiybuilds.app/login?mode=signup"
          onClick={() => track('header_start_free_clicked')}
          className="rounded-lg bg-safety px-4 py-2 font-Roboto text-xs font-bold text-white shadow-sm shadow-safety/20 transition-all hover:bg-safety/90 md:px-5 md:py-2"
        >
          Start Free
        </a>
      </div>
    </header>
  )
}

export default HomePageHeader
