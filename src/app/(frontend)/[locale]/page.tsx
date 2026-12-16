import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@/payload.config'
import type { Category, Media, Project, Tag } from '@/payload-types'
import {
  createRouteMetadata,
  getHomepageStructuredData,
  getSeoConfig,
  serializeJsonLd,
} from '@/lib/seo'
import { isLocale, storefrontCopy } from '../locale'
import MasonryGallery from '@/components/features/MasonryGallery'
import { HeroVideo } from './HeroVideo'

type HomeProps = { params: Promise<{ locale: string }> }

type FeaturedProject = {
  id: number | string
  title: string
  description: string
  category: string
  categoryId: number | string | null
  tags: string[]
  coverImage: string | null
  coverWidth?: number | null
  coverHeight?: number | null
  images: string[]
}

function relationshipTitle(value: number | Category | Tag | null | undefined): string {
  if (!value) return ''
  if (typeof value === 'number') return String(value)
  return value.title || ''
}

function relationshipId(value: number | Category | null | undefined): number | string | null {
  if (!value) return null
  return typeof value === 'number' ? value : value.id
}

function mediaUrl(value: number | Media | null | undefined): string {
  if (!value || typeof value === 'number') return ''
  return value.url || ''
}

function mediaImageUrl(value: number | Media | null | undefined): string | null {
  if (!value || typeof value === 'number' || !value.mimeType?.startsWith('image/')) return null
  const url = mediaUrl(value)
  return url.startsWith('/api/media/file/') ? url : null
}

export async function generateMetadata({ params }: HomeProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const metadata = createRouteMetadata(
    { path: `/${locale}`, title: storefrontCopy[locale].home, publicReady: false },
    getSeoConfig(),
  )

  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({ slug: 'seo-settings', overrideAccess: true })
    const title = settings.siteTitle?.trim()
    const description = settings.metaDescription?.trim()

    return {
      ...metadata,
      ...(title ? { title: { absolute: title } } : {}),
      ...(description ? { description } : {}),
    }
  } catch {
    return metadata
  }
}

export default async function HomePage({ params }: HomeProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const payload = await getPayload({ config })
  const siteSettings = await payload
    .findGlobal({
      slug: 'site-settings',
      depth: 1,
      overrideAccess: true,
    })
    .catch((): null => null)
  const hero = siteSettings?.mainPage?.heroSection

  const featuredResult = await payload
    .find({
      collection: 'projects',
      where: { isFeaturedOnHome: { equals: true } },
      limit: 6,
      depth: 2,
      sort: '-createdAt',
      locale,
      overrideAccess: true,
    })
    .catch((): null => null)
  const featuredProjects: FeaturedProject[] = (featuredResult?.docs || []).map((project: Project) => ({
    id: project.id,
    title: project.title,
    description: project.description || '',
    category: relationshipTitle(project.category),
    categoryId: relationshipId(project.category),
    tags: project.tags?.map((tag) => relationshipTitle(tag)).filter(Boolean) || [],
    coverImage: mediaImageUrl(project.coverImage),
    coverWidth: typeof project.coverImage === 'object' ? project.coverImage?.width : null,
    coverHeight: typeof project.coverImage === 'object' ? project.coverImage?.height : null,
    images: project.images?.map((image) => mediaUrl(image)).filter(Boolean) || [],
  }))

  const heroMediaUrl = (media: unknown) => {
    if (!media || typeof media !== 'object' || !('url' in media)) return null
    return typeof media.url === 'string' ? media.url : null
  }
  const structuredData = getHomepageStructuredData(false, getSeoConfig())

  return (
    <>
      <section className="storefront-hero">
        {structuredData && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
          />
        )}
        <HeroVideo
          homepage
          desktopVideoUrl={heroMediaUrl(hero?.desktopVideo)}
          mobileVideoUrl={heroMediaUrl(hero?.mobileVideo)}
          desktopPosterUrl={heroMediaUrl(hero?.desktopPoster)}
          mobilePosterUrl={heroMediaUrl(hero?.mobilePoster)}
        />
        <div className="storefront-hero-copy">
          <h1 className="storefront-visually-hidden">Bogus Jewelry</h1>
        </div>
      </section>
      {featuredProjects.length > 0 && (
        <div className="storefront-projects bg-[#FDFBF7] selection:bg-yellow-100">
          <MasonryGallery
            locale={locale}
            projects={featuredProjects}
            title="Our Bespoke"
            description={null}
          />
          <div className="container mx-auto -mt-8 px-4 pb-16 text-center">
            <Link
              href={`/${locale}/projects`}
              className="inline-flex items-center rounded-full border border-slate-900 px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-slate-900 transition-colors hover:bg-slate-900 hover:text-white"
            >
              View All Works
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
