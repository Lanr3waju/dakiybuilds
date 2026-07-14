import Image from 'next/image'
import Link from 'next/link'
import {
  LinkedIn,
  MailSharp,
  PhoneAndroidSharp,
} from '@mui/icons-material'

// Footer styled as an architectural drawing's title block: a bordered
// grid of labeled fields rather than a loose stack of links.
const HomePageFooter = () => (
  <footer className="border-t border-line bg-ink px-4 py-10 md:px-12">
    <div className="grid grid-cols-1 divide-y divide-line border border-line md:grid-cols-4 md:divide-x md:divide-y-0">
      <div className="p-5">
        <Image
          className="h-10 w-auto object-contain"
          src="https://res.cloudinary.com/dbzorthz8/image/upload/v1710414091/logo_qbxief.png"
          width={220}
          quality={100}
          height={60}
          loading="lazy"
          alt="dakiyBuilds logo"
        />
        <p className="mt-3 font-Mono text-[10px] uppercase tracking-widest text-steel">
          Product
        </p>
        <p className="mt-1 font-Plex text-sm leading-relaxed text-steel">
          A construction management platform built with project managers,
          builders, and site teams, for the problems they actually run into.
        </p>
      </div>

      <div className="p-5">
        <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
          Phone
        </p>
        <Link
          href="tel:+23407041444880"
          target="_blank"
          className="mt-1 flex items-center gap-2 font-Plex text-sm text-concrete hover:text-chalk"
        >
          <PhoneAndroidSharp fontSize="small" /> +234 070 - DakiyBuilds
        </Link>
      </div>

      <div className="p-5">
        <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
          Email
        </p>
        <Link
          href="mailto:dakiybuilds@gmail.com"
          target="_blank"
          className="mt-1 flex items-center gap-2 font-Plex text-sm text-concrete hover:text-chalk"
        >
          <MailSharp fontSize="small" /> dakiybuilds@gmail.com
        </Link>
      </div>

      <div className="p-5">
        <p className="font-Mono text-[10px] uppercase tracking-widest text-steel">
          Founder
        </p>
        <Link
          href="https://www.linkedin.com/in/lanr3waju/"
          target="_blank"
          className="mt-1 flex items-center gap-2 font-Plex text-sm text-concrete hover:text-chalk"
        >
          <LinkedIn fontSize="small" /> Abass Olanrewaju Wasiu
        </Link>
      </div>
    </div>

    <p className="mt-4 font-Mono text-[10px] uppercase tracking-widest text-steel">
      dakiyBuilds — Rev. {new Date().getFullYear()}
    </p>
  </footer>
)

export default HomePageFooter
