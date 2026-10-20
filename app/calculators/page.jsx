import CalculatorsHub from '../components/calculators/CalculatorsHub'

export const metadata = {
  title: 'DakiyCalculator — Free Construction & Contractor Calculators',
  description:
    'DakiyCalculator is a free, instant online construction calculator suite for contractors, engineers, and quantity surveyors. Calculate concrete slab volume, rebar steel weight, bricks & CMU blocks, mortar, drywall sheets, excavation earthwork, and project labor budgets with 0 sign-up.',
  applicationName: 'DakiyCalculator',
  keywords: [
    'DakiyCalculator',
    'Dakiy Calculator',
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
    title: 'DakiyCalculator — Free Construction & Contractor Calculators',
    description:
      'Instant, precision estimation suite for concrete, masonry, rebar, drywall, earthwork and contractor budgets. 100% free with dual Metric & Imperial support.',
    url: 'https://dakiybuilds.online',
    siteName: 'DakiyCalculator',
    type: 'website',
    images: [
      {
        url: 'https://dakiybuilds.online/dakiycalculator-512x512.png',
        width: 512,
        height: 512,
        alt: 'DakiyCalculator Logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'DakiyCalculator — Free Construction & Contractor Calculators',
    description:
      'Precision estimation suite for concrete, rebar, masonry, drywall, earthworks & project costs. Instant export with 0 sign-up.',
  },
  icons: {
    icon: [
      { url: '/dakiycalculator-icon.svg', type: 'image/svg+xml' },
      { url: '/dakiycalculator-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/dakiycalculator-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/dakiycalculator-apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export default function CalculatorsPage() {
  return <CalculatorsHub />
}
