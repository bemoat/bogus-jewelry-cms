import type { MetadataRoute } from 'next'
import { getSeoConfig } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  const config = getSeoConfig()
  if (!config.indexingEnabled || !config.siteUrl) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api', '/my-route'],
      },
      {
        userAgent: ['Googlebot', 'Googlebot-Image', 'Bingbot', 'OAI-SearchBot'],
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/api', '/my-route'],
      },
    ],
    sitemap: new URL('/sitemap.xml', config.siteUrl).toString(),
  }
}
