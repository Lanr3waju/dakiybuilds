import Link from 'next/link'
import { Link as ScrollLink } from 'react-scroll'
import Logo from '../utils/Logo'
import { MailSharp, PhoneAndroidSharp } from '@mui/icons-material'

// Footer styled as an architectural drawing's title block: a bordered
// grid of labeled fields rather than a loose stack of links.
const HomePageFooter = () => (
  <footer className="border-t border-line bg-canvas px-4 py-10 md:px-12">
    <div className="grid grid-cols-1 divide-y divide-line border border-line md:grid-cols-3 md:divide-x md:divide-y-0">
      <div className="p-5">
        <Logo tone="light" />
        <p className="mt-4 font-Roboto text-xs uppercase tracking-widest text-steel">
          Product
        </p>
        <p className="mt-1 font-Roboto text-sm leading-relaxed text-steel">
          Built for every trade running a job site: track budgets, crews,
          schedules, and daily logs in one place, with AI keeping you
          briefed each evening.
        </p>
      </div>

      <div className="p-5">
        <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
          Contact
        </p>
        <Link
          href="tel:+23407041444880"
          target="_blank"
          className="mt-3 flex items-center gap-2 font-Roboto text-sm text-concrete hover:text-chalk"
        >
          <PhoneAndroidSharp fontSize="small" className="text-steel" />
          +234 070 - DakiyBuilds
        </Link>
        <Link
          href="mailto:dakiybuilds@gmail.com"
          target="_blank"
          className="mt-2 flex items-center gap-2 font-Roboto text-sm text-concrete hover:text-chalk"
        >
          <MailSharp fontSize="small" className="text-steel" />
          dakiybuilds@gmail.com
        </Link>
        <p className="mt-3 font-Roboto text-xs uppercase tracking-widest text-steel">
          Mon – Fri, 9am – 5pm WAT
        </p>
      </div>

      <div className="p-5">
        <p className="font-Roboto text-xs uppercase tracking-widest text-steel">
          Navigate
        </p>
        <nav className="mt-3 flex flex-col gap-2 font-Roboto text-sm text-concrete">
          <ScrollLink
            to="how-it-works"
            spy={true}
            smooth={true}
            offset={0}
            duration={800}
            className="w-fit cursor-pointer hover:text-chalk"
          >
            How it works
          </ScrollLink>
          <ScrollLink
            to="faq"
            spy={true}
            smooth={true}
            offset={0}
            duration={800}
            className="w-fit cursor-pointer hover:text-chalk"
          >
            FAQ
          </ScrollLink>
          <ScrollLink
            to="login-signup"
            spy={true}
            smooth={true}
            offset={-30}
            duration={800}
            className="w-fit cursor-pointer hover:text-chalk"
          >
            Log in
          </ScrollLink>
          <button
            className="w-fit cursor-pointer text-left hover:text-chalk"
            onClick={() =>
              document.getElementById('request_demo_modal').showModal()
            }
          >
            Request a demo
          </button>
        </nav>
      </div>
    </div>

    <p className="mt-4 font-Roboto text-xs uppercase tracking-widest text-steel">
      dakiyBuilds — Rev. {new Date().getFullYear()}
    </p>
  </footer>
)

export default HomePageFooter
