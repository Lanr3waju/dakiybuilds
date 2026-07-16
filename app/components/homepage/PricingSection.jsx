import ScrollRevealComponent from './ScrollRevealComponent'
import { CheckSharp } from '@mui/icons-material'
import { Link } from 'react-scroll'

const tiers = [
  {
    name: 'Business',
    price: '29.99',
    tagline: 'For solo contractors and small crews running one trade at a time.',
    features: [
      'Up to 3 active projects',
      'Budget and expenditure tracking',
      'Site logs and daily records',
      'Up to 5 team members',
      '10GB document storage',
      'Email support',
    ],
    highlight: false,
  },
  {
    name: 'Professional',
    price: '99.99',
    tagline: 'For contractors running multiple crews and projects at once.',
    features: [
      'Unlimited active projects',
      'Everything in Business',
      'Up to 25 team members',
      '100GB document storage',
      'AI daily site summaries',
      'Custom project fields',
      'Priority support',
    ],
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '499.99',
    tagline: 'For firms running multiple sites, subcontractors, and offices.',
    features: [
      'Everything in Professional',
      'Unlimited team members',
      'Unlimited storage',
      'Custom integrations and API access',
      'Dedicated account manager',
      'Custom onboarding and training',
      'SLA-backed support',
      'Custom features built for your workflow',
    ],
    highlight: false,
  },
]

function PricingSection() {
  return (
    <section id="pricing" className="bg-concrete px-4 py-16 md:px-12 md:py-24">
      <p className="font-Mono text-xs uppercase tracking-[0.2em] text-steel">
        Sheet 03 — Pricing
      </p>
      <h2 className="mt-2 max-w-2xl font-Shoulders text-3xl font-black uppercase leading-tight text-ink md:text-4xl">
        A plan for every size of operation
      </h2>

      <ScrollRevealComponent>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col border p-8 text-left ${
                tier.highlight
                  ? 'border-safety bg-white shadow-[0_0_0_1px_rgba(255,106,19,0.4)]'
                  : 'border-ink/15 bg-white/70'
              }`}
            >
              {tier.highlight && (
                <span className="mb-3 w-fit rounded-sm bg-safety px-2 py-1 font-Mono text-[10px] uppercase tracking-widest text-ink">
                  Most popular
                </span>
              )}
              <h3 className="font-Mono text-xs uppercase tracking-widest text-steel">
                {tier.name}
              </h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-Mono text-4xl font-semibold tabular-nums text-ink">
                  ${tier.price}
                </span>
                <span className="font-Mono text-sm text-steel">/ month</span>
              </div>
              <p className="mt-2 font-Plex text-sm text-steel">{tier.tagline}</p>

              <ul className="mt-6 flex flex-1 flex-col gap-3">
                {tier.features.map((item) => (
                  <li key={item} className="flex items-start gap-2 font-Plex text-sm text-ink">
                    <CheckSharp fontSize="small" className="mt-0.5 shrink-0 text-safety" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                to="get-started"
                spy={true}
                smooth={true}
                offset={0}
                duration={1000}
                className={`mt-7 block cursor-pointer rounded-sm px-6 py-3 text-center font-Mono text-sm uppercase tracking-widest transition-transform hover:-translate-y-0.5 ${
                  tier.highlight
                    ? 'bg-safety text-ink'
                    : 'border border-ink text-ink'
                }`}
              >
                {tier.name === 'Enterprise' ? 'Talk to sales' : 'Start free trial'}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-6 font-Mono text-[11px] uppercase tracking-widest text-steel">
          Card required to start your 14-day trial. Cancel anytime before it ends and you won&apos;t be charged.
        </p>
      </ScrollRevealComponent>
    </section>
  )
}

export default PricingSection
