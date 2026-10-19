import CalculatorsHub from '../components/calculators/CalculatorsHub'

export const metadata = {
  title: 'Free Construction & Contractor Calculators | dakiyBuilds Online',
  description:
    'Free, instant online construction calculators for contractors, engineers, and estimators. Calculate concrete slab volume, rebar steel weight, bricks & CMU blocks, mortar, drywall sheets, excavation earthwork, and project labor budgets with 0 sign-up.',
  keywords: [
    'construction calculator',
    'free concrete calculator',
    'concrete slab volume calculator',
    'rebar weight calculator',
    'brick and block estimator',
    'drywall calculator',
    'excavation calculator',
    'contractor estimating tools',
    'construction cost calculator',
    'dakiybuilds online',
  ],
  openGraph: {
    title: 'Free Construction & Contractor Calculators | dakiyBuilds Online',
    description:
      'Instant, precision estimation suite for concrete, masonry, rebar, drywall, earthwork and contractor budgets. 100% free with dual Metric & Imperial support.',
    url: 'https://dakiybuilds.online',
    siteName: 'dakiyBuilds Online',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Construction & Contractor Calculators | dakiyBuilds Online',
    description:
      'Precision estimation suite for concrete, rebar, masonry, drywall, earthworks & project costs. Instant export with 0 sign-up.',
  },
}

export default function CalculatorsPage() {
  return <CalculatorsHub />
}
