import Image from 'next/image'
import { Link } from 'react-scroll'

function HomePageHeader() {
  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-line bg-ink/95 px-4 py-3 backdrop-blur md:px-10">
      <Image
        className="h-10 w-auto object-contain md:h-12"
        src="https://res.cloudinary.com/dbzorthz8/image/upload/v1710414091/logo_qbxief.png"
        width={220}
        quality={100}
        height={60}
        priority
        alt="dakiyBuilds logo"
      />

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
