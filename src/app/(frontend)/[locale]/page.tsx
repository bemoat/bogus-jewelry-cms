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
  storefrontLanguages,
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
  coverAlt?: string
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

  let title = locale === 'th' ? 'เครื่องประดับสั่งทำ' : 'Bespoke Jewelry'
  let description = locale === 'th'
    ? 'สำรวจผลงานเครื่องประดับสั่งทำและอัญมณีจาก BOGUS Jewelry'
    : 'Explore bespoke jewelry and gemstone designs by BOGUS Jewelry.'
  let customTitle: string | undefined

  if (locale === 'en') {
    try {
      const payload = await getPayload({ config })
      const settings = await payload.findGlobal({ slug: 'seo-settings', overrideAccess: true })
      customTitle = settings.siteTitle?.trim() || undefined
      title = customTitle || title
      description = settings.metaDescription?.trim() || description
    } catch {
      // Keep the localized defaults when CMS settings are unavailable.
    }
  }

  const metadata = createRouteMetadata({
    path: '/' + locale, title, description, publicReady: true, languages: storefrontLanguages(),
  }, getSeoConfig())
  return customTitle ? { ...metadata, title: { absolute: customTitle } } : metadata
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
    coverAlt: typeof project.coverImage === 'object' ? project.coverImage?.alt?.trim() : undefined,
    coverWidth: typeof project.coverImage === 'object' ? project.coverImage?.width : null,
    coverHeight: typeof project.coverImage === 'object' ? project.coverImage?.height : null,
    images: project.images?.map((image) => mediaUrl(image)).filter(Boolean) || [],
  }))

  const heroMediaUrl = (media: unknown) => {
    if (!media || typeof media !== 'object' || !('url' in media)) return null
    return typeof media.url === 'string' ? media.url : null
  }
  const structuredData = getHomepageStructuredData(true, getSeoConfig())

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
          <h1 className="storefront-visually-hidden">{locale === 'th' ? 'เครื่องประดับสั่งทำ BOGUS Jewelry' : 'BOGUS Jewelry — Bespoke Jewelry'}</h1>
        </div>
      </section>
      <section className="container mx-auto px-4 py-8 text-center">
        <p>{locale === 'th' ? 'สำรวจผลงานเครื่องประดับสั่งทำและอัญมณีของเรา' : 'Explore our bespoke jewelry and gemstone designs.'}</p>
        <nav className="mt-4 flex justify-center gap-6">
          <Link href={'/' + locale + '/projects'}>{storefrontCopy[locale].projects}</Link>
          <Link href={'/' + locale + '/contact'}>{storefrontCopy[locale].contactLink}</Link>
        </nav>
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
