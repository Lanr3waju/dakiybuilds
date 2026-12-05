import NewHomePage from './components/homepage/NewHomePage'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'DakiyBuilds — Protect Your Money On Site | Free Landlord & Client Build Companion',
  description:
    'A 100% free, practical build companion for prospective landlords, homeowners, and building clients. Plan every construction stage, guard milestone payments, and inspect site work with confidence.',
  applicationName: 'DakiyBuilds',
  keywords: [
    'DakiyBuilds',
    'Dakiy Builds',
    'landlord build companion',
    'homeowner building checklist',
    'construction milestone payment tracker',
    'site inspection checklist',
    'building construction stages',
    'avoid contractor mistakes',
    'dakiybuilds app',
    'dakiybuilds online',
  ],
  openGraph: {
    title: 'DakiyBuilds — Protect Your Money On Site. Build With Confidence.',
    description:
      'Free stage-by-stage construction planner, milestone payment guard, and site inspection checklist for prospective landlords and building clients.',
    url: 'https://dakiybuilds.com',
    siteName: 'DakiyBuilds',
    type: 'website',
    images: [
      {
        url: 'https://dakiybuilds.com/android-chrome-512x512.png',
        width: 512,
        height: 512,
        alt: 'DakiyBuilds Brand Logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'DakiyBuilds — Free Build Companion for Landlords & Homeowners',
    description:
      'Plan every construction phase, lock contractor payments to verified milestones, and inspect site work with confidence — 100% free.',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
}

export default function HomePage() {
  return (
    <div className="!scroll-smooth" style={{ scrollBehavior: 'smooth' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'DakiyBuilds',
            alternateName: ['Dakiy Builds', 'dakiybuilds.com', 'DakiyBuilds App'],
            url: 'https://dakiybuilds.com/',
            description:
              'Free construction build companion for prospective landlords, homeowners, and building clients.',
          }),
        }}
      />
      <NewHomePage />
    </div>
  )
}
