import type { MetadataRoute } from 'next'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticMarketplaceRoutes: MetadataRoute.Sitemap = [
    { url: 'https://dakiybuilds.online/', changeFrequency: 'daily', priority: 1.0 },
    { url: 'https://dakiybuilds.online/projects', changeFrequency: 'hourly', priority: 0.9 },
    { url: 'https://dakiybuilds.online/professionals', changeFrequency: 'daily', priority: 0.9 },
    { url: 'https://dakiybuilds.online/post-project', changeFrequency: 'weekly', priority: 0.8 },
    { url: 'https://dakiybuilds.online/how-it-works', changeFrequency: 'monthly', priority: 0.7 },
    { url: 'https://dakiybuilds.online/privacy', changeFrequency: 'monthly', priority: 0.4 },
    { url: 'https://dakiybuilds.online/terms', changeFrequency: 'monthly', priority: 0.4 },
    { url: 'https://dakiybuilds.com/', changeFrequency: 'weekly', priority: 1.0 },
    { url: 'https://dakiybuilds.com/privacy', changeFrequency: 'monthly', priority: 0.4 },
    { url: 'https://dakiybuilds.com/terms', changeFrequency: 'monthly', priority: 0.4 },
  ]

  try {
    const adminSb = createServiceRoleSupabase()
    const [{ data: projects }, { data: pros }] = await Promise.all([
      adminSb
        .from('marketplace_projects')
        .select('slug, updated_at')
        .eq('moderation_status', 'approved')
        .in('project_status', ['published', 'open_for_proposals', 'proposal_under_review', 'awarded'])
        .order('updated_at', { ascending: false })
        .limit(500),
      adminSb
        .from('marketplace_professional_profiles')
        .select('slug, updated_at')
        .eq('profile_visibility', 'public')
        .order('updated_at', { ascending: false })
        .limit(500),
    ])

    const projectUrls: MetadataRoute.Sitemap = (projects || []).map((p) => ({
      url: `https://dakiybuilds.online/projects/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    }))

    const proUrls: MetadataRoute.Sitemap = (pros || []).map((pr) => ({
      url: `https://dakiybuilds.online/professionals/${pr.slug}`,
      lastModified: pr.updated_at ? new Date(pr.updated_at) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    }))

    return [...staticMarketplaceRoutes, ...projectUrls, ...proUrls]
  } catch {
    return staticMarketplaceRoutes
  }
}
