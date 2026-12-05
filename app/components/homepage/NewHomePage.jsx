'use client'
import { useState } from 'react'
import LinkedInIcon from '@mui/icons-material/LinkedIn'
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { FOUNDER } from '@/app/config/founder'
import MessageFounderDrawer from '../client-companion/MessageFounderDrawer'

const FEATURES = [
  {
    Icon: EngineeringOutlinedIcon,
    title: 'Build Stage & Budget Clarity',
    description:
      'Walk through every construction phase — Foundation to Finishing — with plain-language explanations of what happens on site, what approvals you need, and where contractors hide cost overruns.',
    color: 'text-safety',
    bg: 'bg-safety/10 border-safety/20',
  },
  {
    Icon: AccountBalanceWalletOutlinedIcon,
    title: 'Milestone Payment Guard',
    description:
      "Never pay ahead of work. Log your contractor's quotes, split payments strictly against verified site milestones, and flag front-loading before you lose money.",
    color: 'text-blue-400',
    bg: 'bg-blue-400/10 border-blue-400/20',
  },
  {
    Icon: FactCheckOutlinedIcon,
    title: 'Site Visit Inspection Checklist',
    description:
      'Go to site with the right eyes. Tap through 20+ red-flag inspection points, add your own site notes, and share results instantly via WhatsApp or PDF.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10 border-emerald-400/20',
  },
]

const PAIN_POINTS = [
  'Contractor collected 60% upfront — work stopped after foundation',
  'Nobody explained what should happen at each stage',
  'Paid for materials that never arrived on site',
  'Signed a contract with no milestone breakdowns',
  'No idea what to check on a site visit',
]

export default function NewHomePage() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="min-h-screen bg-canvas text-concrete font-Roboto">

      {/* ── HEADER ── */}
      <header className="border-b border-line bg-panel/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold font-Jakarta text-concrete text-lg">DakiyBuilds</span>
            <span className="text-xs text-safety font-medium border border-safety/30 rounded-full px-2 py-0.5">Free</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://dakiybuilds.online"
              className="hidden sm:block text-sm text-steel hover:text-concrete transition-colors"
            >
              Calculator →
            </a>
            <a
              href="https://dakiybuilds.app"
              className="rounded-xl bg-safety px-4 py-2 text-sm font-semibold text-canvas hover:bg-safety/90 transition-colors"
            >
              Open Free App
            </a>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-safety/30 bg-safety/10 px-3 py-1 text-xs font-medium text-safety mb-6">
          100% Free · No Sign-Up Required
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold font-Jakarta leading-tight text-concrete max-w-3xl mx-auto">
          Protect your money on site.
          <span className="block text-safety mt-1">Build with confidence.</span>
        </h1>
        <p className="mt-5 text-lg text-steel max-w-2xl mx-auto leading-relaxed">
          A free, practical companion for <strong className="text-concrete">prospective landlords, homeowners, and building clients</strong> —
          so you understand every construction stage, control your payments, and spot red flags before they cost you.
        </p>
        <div className="flex flex-wrap gap-4 justify-center mt-8">
          <a
            href="https://dakiybuilds.app"
            className="inline-flex items-center gap-2 rounded-2xl bg-safety px-6 py-3.5 font-semibold font-Jakarta text-canvas text-base hover:bg-safety/90 transition-all shadow-lg shadow-safety/20"
          >
            Start My Build Plan — Free
            <ArrowForwardIcon fontSize="small" />
          </a>
          <a
            href="https://dakiybuilds.online"
            className="inline-flex items-center gap-2 rounded-2xl border border-line bg-panel px-6 py-3.5 font-semibold text-concrete text-base hover:bg-canvas transition-colors"
          >
            <CalculateOutlinedIcon fontSize="small" />
            Structural Calculator
          </a>
        </div>
        <p className="mt-4 text-xs text-steel/60">No credit card. No account needed. Works immediately.</p>
      </section>

      {/* ── PAIN POINTS ── */}
      <section className="border-y border-line bg-panel py-10">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-center text-sm font-medium text-steel mb-6 uppercase tracking-wide">Sound familiar?</p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
            {PAIN_POINTS.map((point, i) => (
              <div key={i} className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-concrete max-w-sm">
                <span className="text-red-400 flex-shrink-0 font-bold">✗</span>
                {point}
              </div>
            ))}
          </div>
          <p className="text-center mt-6 font-semibold font-Jakarta text-concrete">
            DakiyBuilds gives you the tools to prevent all of this — before you sign a contract.
          </p>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold font-Jakarta text-concrete">Three tools, one free app</h2>
          <p className="text-steel mt-2 max-w-xl mx-auto">Open dakiybuilds.app and start immediately — no login, no demo, no gimmicks.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-6">
          {FEATURES.map(({ Icon, title, description, color, bg }) => (
            <div key={title} className={`rounded-2xl border p-6 ${bg} flex flex-col gap-4`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>
                <Icon className={color} />
              </div>
              <div>
                <h3 className="font-bold font-Jakarta text-concrete mb-2">{title}</h3>
                <p className="text-sm text-steel leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <a
            href="https://dakiybuilds.app"
            className="inline-flex items-center gap-2 rounded-2xl bg-safety px-6 py-3 font-semibold font-Jakarta text-canvas hover:bg-safety/90 transition-all"
          >
            Open Free Companion App <ArrowForwardIcon fontSize="small" />
          </a>
        </div>
      </section>

      {/* ── FOUNDER SECTION ── */}
      <section className="border-t border-line bg-panel py-14">
        <div className="max-w-3xl mx-auto px-4 flex flex-col sm:flex-row gap-8 items-start">
          {/* Avatar */}
          <div className="flex-shrink-0 flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-2xl bg-safety/20 border border-safety/30 flex items-center justify-center font-bold font-Jakarta text-safety text-3xl">
              {FOUNDER.shortName.charAt(0)}
            </div>
            <a
              href={FOUNDER.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl bg-[#0A66C2]/10 border border-[#0A66C2]/20 px-3 py-1.5 text-xs font-semibold text-[#0A66C2] hover:bg-[#0A66C2]/20 transition-colors"
            >
              <LinkedInIcon fontSize="small" /> Connect
            </a>
          </div>

          {/* Copy */}
          <div>
            <p className="text-xs text-safety font-medium uppercase tracking-wide mb-2">Built from real site experience</p>
            <h2 className="text-xl font-bold font-Jakarta text-concrete mb-3">{FOUNDER.name}</h2>
            <p className="text-sm text-steel leading-relaxed mb-4">{FOUNDER.bio}</p>
            <ul className="space-y-2 mb-5">
              {FOUNDER.experienceHighlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-concrete">
                  <span className="text-safety flex-shrink-0 mt-0.5">✓</span>
                  {h}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-canvas px-4 py-2 text-sm font-medium text-concrete hover:bg-panel transition-colors"
            >
              Message the Founder
            </button>
          </div>
        </div>
      </section>

      {/* ── CALCULATOR CTA ── */}
      <section className="max-w-5xl mx-auto px-4 py-14 text-center">
        <div className="rounded-2xl border border-line bg-panel p-8">
          <CalculateOutlinedIcon className="text-safety" style={{ fontSize: 36 }} />
          <h3 className="text-xl font-bold font-Jakarta text-concrete mt-3 mb-2">Need structural calculations?</h3>
          <p className="text-steel text-sm mb-5 max-w-md mx-auto">
            Our free companion tool at <strong className="text-concrete">dakiybuilds.online</strong> lets you calculate concrete slab volumes, rebar weights, and mix ratios instantly — no sign-up.
          </p>
          <a
            href="https://dakiybuilds.online"
            className="inline-flex items-center gap-2 rounded-xl border border-safety/40 bg-safety/10 px-5 py-2.5 font-semibold text-safety hover:bg-safety/20 transition-colors"
          >
            Open Calculator <ArrowForwardIcon fontSize="small" />
          </a>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-line bg-panel py-8 text-center text-xs text-steel/60 px-4">
        <div className="flex flex-wrap gap-4 justify-center mb-3">
          <a href="https://dakiybuilds.app" className="hover:text-concrete transition-colors">Build Companion App</a>
          <a href="https://dakiybuilds.online" className="hover:text-concrete transition-colors">Structural Calculator</a>
          <a href={FOUNDER.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-concrete transition-colors">LinkedIn</a>
          <button onClick={() => setDrawerOpen(true)} className="hover:text-concrete transition-colors">Contact</button>
          <a href="/privacy" className="hover:text-concrete transition-colors">Privacy</a>
          <a href="/terms" className="hover:text-concrete transition-colors">Terms</a>
        </div>
        <p>© {new Date().getFullYear()} DakiyBuilds · Built from real construction site experience · Free forever</p>
      </footer>

      <MessageFounderDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  )
}
