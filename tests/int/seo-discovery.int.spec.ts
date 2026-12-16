import { afterEach, describe, expect, it, vi } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { generateMetadata as homeMetadata } from '@/app/(frontend)/[locale]/page'
import { createRouteMetadata, getSeoConfig } from '@/lib/seo'

describe('public bilingual discovery', () => {
  it('links equivalent indexable pages and keeps private pages out of search', () => {
    const config = getSeoConfig({ SEO_INDEXING_ENABLED: 'true', SITE_URL: 'https://shop.bemoat.com', SITE_NAME: 'BOGUS Jewelry' })
    const metadata = createRouteMetadata({
      path: '/en/projects',
      title: 'Bespoke Jewelry Portfolio',
      description: 'Explore bespoke jewelry projects.',
      publicReady: true,
      languages: { en: '/en/projects', th: '/th/projects' },
    }, config)
    expect(metadata.alternates).toEqual({
      canonical: 'https://shop.bemoat.com/en/projects',
      languages: { en: 'https://shop.bemoat.com/en/projects', th: 'https://shop.bemoat.com/th/projects' },
    })
    expect(createRouteMetadata({ path: '/en/projects/1/gallery', publicReady: false }, config).robots).toEqual({ index: false, follow: false })
  })
})

const { find, findGlobal } = vi.hoisted(() => ({ find: vi.fn(), findGlobal: vi.fn() }))
vi.mock('payload', () => ({ getPayload: async () => ({ find, findGlobal }) }))
vi.mock('@/payload.config', () => ({ default: {} }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('search discovery endpoints', () => {
  it('keeps staging closed even with indexing enabled', async () => {
    vi.stubEnv('CLOUDFLARE_ENV', 'dev')
    vi.stubEnv('SEO_INDEXING_ENABLED', 'true')
    vi.stubEnv('SITE_URL', 'https://shop.bemoat.com')
    expect(robots().rules).toEqual({ userAgent: '*', disallow: '/' })
    expect(await sitemap()).toEqual([])
    expect(find).not.toHaveBeenCalled()
  })

  it('lists only complete translations and includes public media and reciprocal alternates', async () => {
    vi.stubEnv('CLOUDFLARE_ENV', '')
    vi.stubEnv('SEO_INDEXING_ENABLED', 'true')
    vi.stubEnv('SITE_URL', 'https://shop.bemoat.com')
    find.mockImplementation(async ({ locale }: { locale: string }) => ({
      hasNextPage: false,
      docs: [
        { id: 1, title: locale === 'en' ? 'Ring' : 'แหวน', description: 'Complete', updatedAt: '2026-01-01', coverImage: { url: '/api/media/file/ring.jpg' } },
        ...(locale === 'en' ? [{ id: 2, title: 'Pendant', description: '', updatedAt: '2026-01-01' }] : []),
      ],
    }))
    const entries = await sitemap()
    expect(entries.map((entry) => entry.url)).toEqual(expect.arrayContaining([
      'https://shop.bemoat.com/en/projects/1', 'https://shop.bemoat.com/th/projects/1',
    ]))
    expect(entries.some((entry) => entry.url.endsWith('/projects/2'))).toBe(false)
    expect(entries.find((entry) => entry.url.endsWith('/en/projects/1'))).toMatchObject({
      images: ['https://shop.bemoat.com/api/media/file/ring.jpg'],
      alternates: { languages: { en: 'https://shop.bemoat.com/en/projects/1', th: 'https://shop.bemoat.com/th/projects/1' } },
    })
    expect(robots().sitemap).toBe('https://shop.bemoat.com/sitemap.xml')
    expect(robots().rules).toEqual([
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/my-route'] },
      {
        userAgent: ['Googlebot', 'Googlebot-Image', 'Bingbot', 'OAI-SearchBot'],
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/api', '/my-route'],
      },
    ])
  })
})

it('uses the English CMS homepage overrides in social metadata as well', async () => {
  vi.stubEnv('SEO_INDEXING_ENABLED', 'true')
  vi.stubEnv('SITE_URL', 'https://shop.bemoat.com')
  findGlobal.mockResolvedValue({ siteTitle: 'Bespoke by BOGUS', metaDescription: 'Custom jewelry designs.' })
  const metadata = await homeMetadata({ params: Promise.resolve({ locale: 'en' }) })
  expect(metadata.title).toEqual({ absolute: 'Bespoke by BOGUS' })
  expect(metadata.openGraph).toMatchObject({ title: 'Bespoke by BOGUS', description: 'Custom jewelry designs.' })
  expect(metadata.twitter).toMatchObject({ title: 'Bespoke by BOGUS', description: 'Custom jewelry designs.' })
  const thai = await homeMetadata({ params: Promise.resolve({ locale: 'th' }) })
  expect(thai.description).not.toBe('Custom jewelry designs.')
})
