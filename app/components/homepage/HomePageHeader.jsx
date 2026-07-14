import { Link } from 'react-scroll'
import Logo from '../utils/Logo'

function HomePageHeader() {
  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-ink/95 px-4 py-3 backdrop-blur md:px-10">
      <Logo tone="light" />

      <Link
        to="login-signup"
        spy={true}
        smooth={true}
        offset={-30}
        duration={1000}
        className="cursor-pointer rounded-sm border border-safety px-4 py-2 font-Mono text-xs uppercase tracking-widest text-safety transition-colors hover:bg-safety hover:text-ink md:px-6 md:py-2.5"
      >
        Log in / Start trial
      </Link>
    </header>
  )
}

export default HomePageHeader
