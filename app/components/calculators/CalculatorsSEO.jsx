'use client'

import { useState } from 'react'
import {
  HelpOutlineRounded,
  ExpandMoreRounded,
  MenuBookRounded,
  VerifiedUserRounded,
  SpeedRounded,
  CloudDoneRounded,
} from '@mui/icons-material'

const FAQS = [
  {
    q: 'How do I calculate concrete volume for a rectangular slab or footing?',
    a: 'Multiply Length × Width × Thickness (all in the same unit). In metric, convert thickness from cm to meters (e.g., 10m × 6m × 0.15m = 9.0 m³). In imperial, convert thickness from inches to feet by dividing by 12, then divide cubic feet by 27 to get cubic yards. Always add 10% for subgrade unevenness and spillage.',
  },
  {
    q: 'What is the standard concrete mix ratio for foundations and slabs?',
    a: 'The most common structural concrete mix is 1:2:4 (C20 / C25 strength): 1 part Portland cement, 2 parts clean building sand, and 4 parts crushed stone aggregate. One cubic meter typically requires approximately 350 kg (7 x 50kg bags) of cement, 800 kg of sand, and 1,200 kg of gravel with 175 liters of water.',
  },
  {
    q: 'How many concrete blocks (CMU) do I need per square meter or square foot?',
    a: 'Standard CMU hollow concrete blocks (400mm x 200mm x 200mm or 8" x 8" x 16") with a 10mm (3/8") mortar joint require 12.5 blocks per square meter of wall (or 1.125 blocks per square foot). For facing bricks (215mm x 102.5mm x 65mm), expect 60 bricks per square meter for single skin and 120 for double skin / cavity walls.',
  },
  {
    q: 'How is rebar weight calculated from length and bar diameter?',
    a: 'In metric, rebar weight per meter equals (Diameter in mm)² ÷ 162. For example, 12mm rebar weighs (12 × 12) ÷ 162 = 0.888 kg/m. In imperial, #4 rebar (1/2") weighs 0.668 lbs/ft, and #5 rebar (5/8") weighs 1.043 lbs/ft. Commercial stock bars are typically supplied in 12-meter lengths (metric) or 20/40-foot lengths (imperial).',
  },
  {
    q: 'What is the soil swell factor when digging trenches and basements?',
    a: 'When natural compact soil is excavated, disturbed earth expands by 15% to 50% due to air pockets. Common topsoil expands by ~20%, dense clay swells by ~30%, and blasted rock swells up to 50%. Always estimate haulage trucks based on loose swell volume rather than the in-ground hole dimensions.',
  },
  {
    q: 'What is the difference between contractor markup and gross profit margin?',
    a: 'Markup is the percentage added on top of your direct job costs: Markup = (Profit ÷ Direct Cost) × 100. Gross Margin is the percentage of the final invoice that is profit: Margin = (Profit ÷ Total Price) × 100. A 20% markup produces a 16.7% gross profit margin. If you want a true 20% margin, you must mark up direct costs by 25%.',
  },
]

export default function CalculatorsSEO({ onTrackCta }) {
  const [openIndex, setOpenIndex] = useState(0)

  const schemaJson = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'DakiyCalculator',
        alternateName: [
          'Dakiy Calculator',
          'DakiyCalculators',
          'Dakiy Construction Calculator',
          'dakiybuilds.online',
        ],
        url: 'https://dakiybuilds.online',
        description:
          'Free online construction calculators and material estimation suite for contractors, engineers, and quantity surveyors by DakiyBuilds.',
      },
      {
        '@type': 'WebApplication',
        name: 'DakiyCalculator',
        alternateName: ['Dakiy Calculator', 'DakiyCalculators'],
        url: 'https://dakiybuilds.online',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          'Concrete Slab & Footing Volume Calculator',
          'Rebar Steel Weight & Tonnage Estimator',
          'Brick & CMU Block Wall Estimator',
          'Mortar Cement & Sand Mix Calculator',
          'Drywall Sheets & Paint Estimator',
          'Excavation Earthwork & Haul Calculator',
          'Contractor Labor & Material Budget Estimator',
        ],
        description:
          'Free online construction estimation suite for contractors, engineers, and estimators. Calculate concrete slabs, rebar weight, masonry bricks/blocks, drywall, excavation earthwork, and project labor budgets with instant export.',
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  }

  return (
    <section className="mt-16 space-y-16 border-t border-line/60 pt-16">
      {/* Inject Structured Data for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }}
      />

      {/* Feature Grid: Why Use dakiyBuilds Calculators */}
      <div>
        <div className="text-center">
          <span className="font-Roboto text-xs font-semibold uppercase tracking-[0.2em] text-safety">
            [ INDUSTRIAL ESTIMATION SUITE ]
          </span>
          <h3 className="mt-2 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
            Built for Site Managers &amp; Estimators
          </h3>
          <p className="mt-2 font-Roboto text-sm text-steel">
            Engineering accuracy with zero sign-up friction. Switch units, export spec sheets, or connect to live project plans.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-panel p-5">
            <SpeedRounded className="text-safety" />
            <h4 className="mt-3 font-Roboto text-sm font-bold text-concrete">
              Instant Live Reactive Math
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              Inputs recalculate in real-time with zero page reload. Sliders and step counters allow rapid on-site tweaking from mobile devices.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-panel p-5">
            <MenuBookRounded className="text-safety" />
            <h4 className="mt-3 font-Roboto text-sm font-bold text-concrete">
              Dual Metric &amp; Imperial
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              Switch smoothly between millimeters, meters, kg, and m³ or inches, feet, lbs, and cubic yards with automatic industry constants.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-panel p-5">
            <CloudDoneRounded className="text-safety" />
            <h4 className="mt-3 font-Roboto text-sm font-bold text-concrete">
              1-Click Spec Sheet Export
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              Generate clean clipboard summaries for WhatsApp &amp; subcontractor emails, or download branded PDF specification sheets.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-panel p-5">
            <VerifiedUserRounded className="text-safety" />
            <h4 className="mt-3 font-Roboto text-sm font-bold text-concrete">
              100% Free Forever
            </h4>
            <p className="mt-1 font-Roboto text-xs leading-relaxed text-steel">
              No credit card, no sign-up wall, and no trial expiration. Built as an open resource for the global building community.
            </p>
          </div>
        </div>
      </div>

      {/* SEO FAQ Accordion */}
      <div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <HelpOutlineRounded className="text-safety" fontSize="small" />
            <span className="font-Roboto text-xs font-semibold uppercase tracking-[0.2em] text-safety">
              FAQ &amp; Construction Reference Guide
            </span>
          </div>
          <h3 className="mt-2 font-Jakarta text-2xl font-bold uppercase text-concrete md:text-3xl">
            Frequently Asked Estimation Questions
          </h3>
        </div>

        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={idx}
                className="rounded-xl border border-line bg-panel overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between p-4 text-left font-Roboto text-sm font-bold text-concrete transition-colors hover:text-chalk"
                >
                  <span>{faq.q}</span>
                  <ExpandMoreRounded
                    className={`shrink-0 text-steel transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-safety' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-line/60 bg-canvas/40 px-4 py-3.5 font-Roboto text-xs leading-relaxed text-steel">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* High-Converting Upsell Banner to dakiyBuilds App */}
      <div className="relative overflow-hidden rounded-2xl border border-safety/40 bg-gradient-to-r from-canvas via-panel to-canvas p-8 text-center shadow-xl">
        <div className="relative z-10 mx-auto max-w-2xl">
          <span className="rounded-full bg-safety/10 px-3 py-1 font-Roboto text-xs font-bold uppercase tracking-wider text-safety">
            Upgrade Your Entire Build Workflow
          </span>
          <h3 className="mt-4 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
            Calculations are step 1. Track the entire project on dakiyBuilds.
          </h3>
          <p className="mt-2 font-Roboto text-sm text-steel">
            Connect your material quantities to live Gantt schedules, team boardroom chat, budget expense approvals, and automated AI daily site logs.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://dakiybuilds.app/login?mode=signup&from=calc_seo_banner"
              onClick={() => onTrackCta?.('bottom_banner_signup')}
              className="cursor-pointer rounded-lg bg-safety px-6 py-3 font-Roboto text-xs font-bold uppercase tracking-widest text-white transition-all hover:brightness-110 shadow-lg"
            >
              Start Free Project →
            </a>
            <a
              href="https://dakiybuilds.com/#get-started"
              onClick={() => onTrackCta?.('bottom_banner_request_demo')}
              className="cursor-pointer rounded-lg border border-line bg-panel px-6 py-3 font-Roboto text-xs uppercase tracking-widest text-concrete transition-colors hover:border-chalk hover:text-chalk"
            >
              Request a Demo
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
