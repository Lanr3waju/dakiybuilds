import Logo from '../utils/Logo'
import { track } from '@vercel/analytics'

function HomePageHeader() {
  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur md:px-10">
      <Logo tone="light" />

      <div className="flex items-center gap-2 md:gap-3">
        <a
          href="https://dakiybuilds.online"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-safety/40 bg-safety/10 px-3 py-2 font-Roboto text-xs font-semibold uppercase tracking-wider text-safety transition-colors hover:bg-safety hover:text-white md:px-4 md:py-2.5"
        >
          <span>Free Calculators</span>
          <span className="rounded bg-safety px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">New</span>
        </a>
        <a
          href="https://dakiybuilds.app/login"
          className="cursor-pointer rounded-lg border border-line px-3 py-2 font-Roboto text-xs uppercase tracking-widest text-steel transition-colors hover:border-chalk hover:text-chalk md:px-6 md:py-2.5"
        >
          Log in
        </a>
        <button
          className="cursor-pointer rounded-lg bg-safety px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-white transition-transform hover:-translate-y-0.5 md:px-6 md:py-2.5"
          onClick={() => {
            track('demo_modal_opened', { location: 'header' })
            document.getElementById('request_demo_modal').showModal()
          }}
        >
          Request a demo
        </button>
      </div>
    </header>
  )
}

export default HomePageHeader
