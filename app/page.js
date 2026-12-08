import HomeComponent from './components/homepage/HomePage'
import { redirect } from 'next/navigation'
import userSession from './components/utils/userSession'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'DakiyBuilds — Construction Visibility, Control & AI Project Intelligence',
  description:
    'Run every construction project with full visibility and control. Coordinate schedules, budgets, documents, permissions, daily logs, and AI briefings from one workspace.',
  applicationName: 'DakiyBuilds',
  keywords: [
    'DakiyBuilds',
    'Dakiy',
    'Dakiy Builds',
    'construction project management software',
    'contractor software',
    'site daily logs',
    'construction scheduling',
    'AI construction forecasting',
    'change order management',
    'construction budget tracker',
  ],
  openGraph: {
    title: 'DakiyBuilds — Construction Visibility, Control & AI Project Intelligence',
    description:
      'Coordinate budgets, documents, schedules, permissions, and AI briefings in one clean workspace built for contractors and site engineers.',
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
    title: 'DakiyBuilds — Run Every Job From One Screen',
    description:
      'Real-time construction project management for general contractors, site engineers, and specialty trades.',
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

async function HomePage() {
  const isLoggedIn = await userSession()
  if (isLoggedIn) {
    redirect('/dakiyboard')
  }

  return (
    <div className="!scroll-smooth" style={{ scrollBehavior: 'smooth' }}>
      {/* Schema.org WebSite Structured Data for Google Site Name */}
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
              'Real-time construction project management software for general contractors, engineers, and specialty trades.',
          }),
        }}
      />
      <HomeComponent />
    </div>
  )
}
export default HomePage
