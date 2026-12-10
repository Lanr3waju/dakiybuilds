import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/projects', '/projects/', '/professionals', '/professionals/', '/post-project', '/how-it-works'],
        disallow: [
          '/api/',
          '/auth/',
          '/admin/',
          '/client/',
          '/professional/',
          '/forgot-password',
          '/account-settings/',
          '/add-job/',
          '/boardrooms/',
          '/project-*/',
          '/calculators/',
          '/analytics/',
        ],
      },
    ],
    sitemap: ['https://dakiybuilds.online/sitemap.xml', 'https://dakiybuilds.com/sitemap.xml'],
  }
}
