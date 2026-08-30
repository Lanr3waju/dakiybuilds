import { Link } from 'react-scroll'
import Logo from '../utils/Logo'
import { track } from '@vercel/analytics'

function HomePageHeader() {
  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur md:px-10">
      <Logo tone="light" />

      <div className="flex items-center gap-2 md:gap-3">
        <Link
          to="login-signup"
          spy={true}
          smooth={true}
          offset={-30}
          duration={1000}
          className="cursor-pointer rounded-lg border border-line px-3 py-2 font-Roboto text-xs uppercase tracking-widest text-steel transition-colors hover:border-chalk hover:text-chalk md:px-6 md:py-2.5"
        >
          Log in
        </Link>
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
