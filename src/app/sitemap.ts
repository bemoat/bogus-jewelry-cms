import type { MetadataRoute } from 'next'
import { getSeoConfig, publicMediaUrl, storefrontLanguages } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = getSeoConfig()
  if (!config.indexingEnabled || !config.siteUrl) return []
  const origin = config.siteUrl
  const entries: MetadataRoute.Sitemap = []
  const add = (path: string, locales: ('en' | 'th')[], image?: string, modified?: string) => {
    const paths = storefrontLanguages(path)
    const languages = Object.fromEntries(locales.map((locale) => [locale, new URL(paths[locale], origin).toString()]))
    for (const locale of locales) {
      entries.push({
        url: languages[locale],
        alternates: { languages },
        ...(image ? { images: [image] } : {}),
        ...(modified ? { lastModified: modified } : {}),
      })
    }
  }
  for (const path of ['', '/projects', '/material-guide', '/contact']) add(path, ['en', 'th'])

  const { getPayload } = await import('payload')
  const { default: payloadConfig } = await import('@/payload.config')
  const payload = await getPayload({ config: payloadConfig })
  const translations = new Map<string, Partial<Record<'en' | 'th', { image?: string; modified: string }>>>()
  for (const locale of ['en', 'th'] as const) {
    let page = 1
    let more = true
    while (more) {
      const result = await payload.find({
        collection: 'projects', locale, fallbackLocale: false, depth: 1,
        overrideAccess: false, limit: 100, page,
      })
      for (const project of result.docs) {
        if (!project.title?.trim() || !project.description?.trim()) continue
        const id = String(project.id)
        const variants = translations.get(id) || {}
        variants[locale] = { image: publicMediaUrl(project.coverImage, config), modified: project.updatedAt }
        translations.set(id, variants)
      }
      more = result.hasNextPage
      page++
    }
  }
  for (const [id, variants] of translations) {
    const languages = Object.fromEntries(Object.keys(variants).map((locale) => [
      locale, new URL('/' + locale + '/projects/' + id, origin).toString(),
    ]))
    for (const locale of ['en', 'th'] as const) {
      const variant = variants[locale]
      if (!variant) continue
      entries.push({
        url: languages[locale],
        lastModified: variant.modified,
        ...(Object.keys(languages).length > 1 ? { alternates: { languages } } : {}),
        ...(variant.image ? { images: [variant.image] } : {}),
      })
    }
  }
  return entries
}
