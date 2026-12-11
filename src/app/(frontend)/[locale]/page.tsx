import { headers as getHeaders } from 'next/headers.js'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@/payload.config'
import {
  createRouteMetadata,
  getHomepageStructuredData,
  getSeoConfig,
  serializeJsonLd,
} from '@/lib/seo'
import { isLocale, storefrontCopy } from '../locale'
import { HeroVideo } from './HeroVideo'

type HomeProps = { params: Promise<{ locale: string }> }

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

  const headers = await getHeaders()
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers })
  const siteSettings = await payload
    .findGlobal({
      slug: 'site-settings',
      depth: 1,
      overrideAccess: true,
    })
    .catch((): null => null)
  const hero = siteSettings?.mainPage?.heroSection

  const mediaUrl = (media: unknown) => {
    if (!media || typeof media !== 'object' || !('url' in media)) return null
    return typeof media.url === 'string' ? media.url : null
  }
  const structuredData = getHomepageStructuredData(false, getSeoConfig())

  return (
    <section className="storefront-hero">
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
      )}
      <HeroVideo
        desktopVideoUrl={mediaUrl(hero?.desktopVideo)}
        mobileVideoUrl={mediaUrl(hero?.mobileVideo)}
        desktopPosterUrl={mediaUrl(hero?.desktopPoster)}
        mobilePosterUrl={mediaUrl(hero?.mobilePoster)}
      />
      <div className="storefront-hero-copy">
        <h1 className="storefront-visually-hidden">Bogus Jewelry</h1>
        {user && (
          <p>
            {storefrontCopy[locale].welcome} {user.email}
          </p>
        )}
      </div>
    </section>
  )
}
