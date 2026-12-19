// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

const { getPayloadMock, RouteNotFound } = vi.hoisted(() => {
  class RouteNotFound extends Error {}
  return { getPayloadMock: vi.fn(), RouteNotFound }
})

vi.mock('payload', () => ({ getPayload: getPayloadMock }))
vi.mock('@/payload.config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({ notFound: () => { throw new RouteNotFound() } }))
vi.mock('next/link', async () => {
  const ReactModule = await import('react')
  return {
    default: ({ href, children, ...props }: React.ComponentProps<'a'>) =>
      ReactModule.createElement('a', { ...props, href }, children),
  }
})
vi.mock('next/image', async () => {
  const ReactModule = await import('react')
  return {
    default: ({ alt, src, fill: _fill, priority: _priority, sizes: _sizes, unoptimized, ...props }: React.ComponentProps<'img'> & {
      fill?: boolean
      priority?: boolean
      sizes?: string
      unoptimized?: boolean
    }) => ReactModule.createElement('img', {
      ...props,
      alt,
      src: unoptimized ? src : `/_next/image?url=${encodeURIComponent(String(src))}&w=384&q=75`,
    }),
  }
})
vi.mock('lucide-react', async () => {
  const ReactModule = await import('react')
  const Icon = (props: React.SVGProps<SVGSVGElement>) => ReactModule.createElement('svg', props)
  return { ArrowLeft: Icon, Image: Icon, LayoutGrid: Icon, X: Icon, ChevronLeft: Icon, ChevronRight: Icon }
})
vi.mock('framer-motion', async () => {
  const ReactModule = await import('react')
  const motion = new Proxy({}, {
    get: (_target, tag: string) => ({ children, initial: _initial, animate: _animate, exit: _exit, transition: _transition, ...props }: React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode; initial?: unknown; animate?: unknown; exit?: unknown; transition?: unknown }) => ReactModule.createElement(tag, props, children),
  })
  return { motion, AnimatePresence: ({ children }: { children: React.ReactNode }) => children }
})
vi.mock('@/app/(frontend)/[locale]/HeroVideo', async () => {
  const ReactModule = await import('react')
  return {
    HeroVideo: ({ desktopVideoUrl, desktopPosterUrl }: { desktopVideoUrl?: string | null; desktopPosterUrl?: string | null }) =>
      ReactModule.createElement('video', { src: desktopVideoUrl, poster: desktopPosterUrl }),
  }
})

import ProjectDetailPage, { generateMetadata as detailMetadata } from '@/app/(frontend)/[locale]/projects/[slug]/page'
import ProjectGalleryPage, { generateMetadata as galleryMetadata } from '@/app/(frontend)/[locale]/projects/[slug]/gallery/page'

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllEnvs()
})

const project = {
  id: 41,
  jewelryType: 'ring-center',
  jewelrySex: 'unisex',
  title: 'Sapphire Ring',
  description: 'A custom sapphire ring.',
  material: '18k-yellow-gold',
  category: { id: 2, title: 'Rings' },
  tags: [{ id: 3, title: 'Sapphire' }],
  coverImage: { id: 10, url: '/api/media/file/cover.jpg', mimeType: 'image/jpeg' },
  images: [
    { id: 11, url: '/api/media/file/detail.jpg', mimeType: 'image/jpeg' },
    { id: 12, url: '/api/media/file/diagram.png', mimeType: 'image/png' },
    { id: 13, url: '/api/media/file/clip.mp4', mimeType: 'video/mp4' },
  ],
  heroVideo: { id: 14, url: '/api/media/file/hero.mp4', mimeType: 'video/mp4' },
  mainStones: [{
    id: 'center', gemstone: 'natural-diamond', shape: 'oval', caratWeight: '1.25',
    colorDiamond: 'G', clarityDiamond: 'VS1', cutGrading: 'Excellent',
  }],
  sideStones: [{ id: 'accent', gemstone: 'sapphire', shape: 'round', caratWeight: '0.30', colorColoredStoneHue: 'Blue' }],
  totalCaratWeight: '1.55',
}

function usePayloadProject({ missing = false, title, source = project }: { missing?: boolean; title?: string; source?: typeof project } = {}) {
  getPayloadMock.mockResolvedValue({
    find: async ({ locale }: { locale: 'en' | 'th' }) => ({
      docs: missing ? [] : [{ ...source, title: title ?? (locale === 'th' ? 'แหวนไพลิน' : source.title) }],
    }),
  })
}

describe('localized project detail and gallery routes', () => {
  it('renders localized project specifications and a working consultation link', async () => {
    usePayloadProject()
    for (const locale of ['en', 'th'] as const) {
      const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale, slug: '41' }) }))
      expect(html).toContain(locale === 'th' ? 'แหวนไพลิน' : 'Sapphire Ring')
      expect(html).toContain(locale === 'th' ? 'ทองเหลือง 18K (Yellow Gold)' : '18K Yellow Gold')
      expect(html).toContain(locale === 'th' ? 'เพชรธรรมชาติ' : 'Natural Diamond')
      expect(html).toContain('VS1')
      expect(html).toContain('Sapphire')
      expect(html).toContain('href="https://lin.ee/qiRJtnY"')
      expect(html).toContain('target="_blank"')
      expect(html).toContain('absolute inset-0 w-full h-full')
      expect(html).toContain('src="/api/media/file/cover.jpg"')
      expect(html).toContain('src="/api/media/file/detail.jpg"')
      expect(html).not.toContain('application/ld+json')
      expect(html).not.toContain('http://localhost:3000/projects')
    }
  })

  it('places the translated customer quote before consultation, with optional attribution', async () => {
    const translations = {
      en: { message: '  The ring fits beautifully.  ', attribution: '  Pat  ' },
      th: { message: 'ขนาดแหวนพอดีมากค่ะ', attribution: '  ' },
    }
    getPayloadMock.mockResolvedValue({
      find: async ({ locale }: { locale: 'en' | 'th' }) => ({
        docs: [{ ...project, customerQuote: translations[locale] }],
      }),
    })

    for (const locale of ['en', 'th'] as const) {
      const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale, slug: '41' }) }))
      const document = new DOMParser().parseFromString(html, 'text/html')
      const quote = document.querySelector('blockquote')
      const consultation = document.querySelector('a[href="https://lin.ee/qiRJtnY"]')
      expect(quote?.textContent).toBe(translations[locale].message.trim())
      expect(quote?.closest('figure')?.querySelector('figcaption')?.textContent).toBe(locale === 'en' ? 'Pat' : undefined)
      expect(document.getElementById('customer-quote-label')?.textContent).toBe(locale === 'th' ? 'เสียงจากลูกค้า' : 'Client Note')
      expect(quote?.compareDocumentPosition(consultation!) ?? 0).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    }
  })

  it('omits an absent or blank quote without falling back to a different language', async () => {
    for (const message of [null, '   \n  ']) {
      getPayloadMock.mockResolvedValue({
        find: async ({ fallbackLocale }: { fallbackLocale?: false }) => ({
          docs: [{
            ...project,
            customerQuote: {
              message: fallbackLocale === false ? message : 'รีวิวจากอีกภาษา',
              attribution: 'Do not show attribution alone',
            },
          }],
        }),
      })
      const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale: 'en', slug: '41' }) }))
      expect(html).not.toContain('<blockquote')
      expect(html).not.toContain('Do not show attribution alone')
      expect(html).not.toContain('รีวิวจากอีกภาษา')
      expect(html).toContain('href="https://lin.ee/qiRJtnY"')
    }
  })

  it('renders a separate video hero and the cover grid in both locales', async () => {
    usePayloadProject()
    for (const locale of ['en', 'th'] as const) {
      const html = renderToStaticMarkup(await ProjectGalleryPage({ params: Promise.resolve({ locale, slug: '41' }) }))
      const document = new DOMParser().parseFromString(html, 'text/html')
      const hero = document.querySelector('section')
      expect(hero?.querySelector('video')?.getAttribute('src')).toBe('/api/media/file/hero.mp4')
      expect(hero?.querySelector('video')?.getAttribute('poster')).toBe('/api/media/file/cover.jpg')
      expect(hero?.querySelector('.animate-pulse')).toBeTruthy()
      expect(document.querySelectorAll('[data-gallery-index]')).toHaveLength(3)
      expect(document.querySelector('[data-gallery-index="0"] img')?.getAttribute('src')).toBe('/api/media/file/cover.jpg')
      expect(html).toContain('href="/' + locale + '/projects/41"')
      expect(document.querySelector('h2')?.textContent).toContain(locale === 'th' ? 'แกลเลอรีรูปภาพ' : 'Image Gallery')
      expect(html).not.toContain('/api/media/file/clip.mp4')
    }
  })

  it('shows a standalone image hero and the grid when no video is available', async () => {
    usePayloadProject({ source: { ...project, heroVideo: null } })
    const html = renderToStaticMarkup(await ProjectGalleryPage({ params: Promise.resolve({ locale: 'en', slug: '41' }) }))
    const document = new DOMParser().parseFromString(html, 'text/html')
    const hero = document.querySelector('section')
    expect(hero?.querySelector('img')?.getAttribute('src')).toBe('/api/media/file/cover.jpg')
    expect(hero?.querySelector('.animate-pulse')).toBeTruthy()
    expect(document.querySelectorAll('[data-gallery-index]')).toHaveLength(3)
  })

  it('deduplicates the cover within the grid by media identity in both locales', async () => {
    usePayloadProject({ source: { ...project, images: [
      { ...project.coverImage, url: '/api/media/file/alternate.jpg' }, ...project.images,
    ] } })
    for (const locale of ['en', 'th'] as const) {
      const html = renderToStaticMarkup(await ProjectGalleryPage({ params: Promise.resolve({ locale, slug: '41' }) }))
      const document = new DOMParser().parseFromString(html, 'text/html')
      expect(document.querySelectorAll('[data-gallery-index]')).toHaveLength(3)
      expect(html).not.toContain('/api/media/file/alternate.jpg')
    }
  })

  it('renders malformed CMS text as escaped page text without creating executable script markup', async () => {
    const unsafeTitle = '</script><script>window.pwned=true</script>'
    usePayloadProject({ title: unsafeTitle })
    const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale: 'en', slug: '41' }) }))

    expect(html).toContain('&lt;/script&gt;&lt;script&gt;window.pwned=true&lt;/script&gt;')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('application/ld+json')
  })

  it('handles missing cover and hero relationships without throwing', async () => {
    usePayloadProject({
      source: {
        ...project,
        coverImage: null as unknown as typeof project.coverImage,
        heroVideo: null as unknown as typeof project.heroVideo,
        images: [],
      },
    })
    const detail = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale: 'en', slug: '41' }) }))
    const gallery = renderToStaticMarkup(await ProjectGalleryPage({ params: Promise.resolve({ locale: 'en', slug: '41' }) }))

    expect(detail).toContain('Sapphire Ring')
    expect(detail).not.toContain('/images/placeholder.jpg')
    expect(gallery).not.toContain('data-gallery-index')
  })

  it('rejects video covers and image hero videos instead of rendering them with the wrong media element', async () => {
    usePayloadProject({
      source: {
        ...project,
        coverImage: { id: 10, url: '/api/media/file/not-a-cover.mp4', mimeType: 'video/mp4' },
        heroVideo: { id: 14, url: '/api/media/file/not-a-video.jpg', mimeType: 'image/jpeg' },
        images: [],
      },
    })
    const html = renderToStaticMarkup(await ProjectGalleryPage({ params: Promise.resolve({ locale: 'en', slug: '41' }) }))

    expect(html).not.toContain('data-gallery-index')
    expect(html).not.toContain('/api/media/file/not-a-cover.mp4')
    expect(html).not.toContain('/api/media/file/not-a-video.jpg')
  })

  it('rejects noncanonical project IDs before querying the CMS', async () => {
    usePayloadProject()
    for (const slug of ['041', '0', '1e2', '9007199254740992']) {
      await expect(detailMetadata({ params: Promise.resolve({ locale: 'en', slug }) })).rejects.toBeInstanceOf(RouteNotFound)
      await expect(galleryMetadata({ params: Promise.resolve({ locale: 'en', slug }) })).rejects.toBeInstanceOf(RouteNotFound)
    }
    expect(getPayloadMock).not.toHaveBeenCalled()
  })

  it('returns not-found behavior for missing projects on both routes', async () => {
    usePayloadProject({ missing: true })
    await expect(ProjectDetailPage({ params: Promise.resolve({ locale: 'en', slug: '999' }) })).rejects.toBeInstanceOf(RouteNotFound)
    await expect(ProjectGalleryPage({ params: Promise.resolve({ locale: 'th', slug: '999' }) })).rejects.toBeInstanceOf(RouteNotFound)
  })

  it('indexes complete project details while keeping galleries out of search', async () => {
    usePayloadProject()
    vi.stubEnv('SEO_INDEXING_ENABLED', 'true')
    vi.stubEnv('SITE_URL', 'https://shop.bemoat.com')
    vi.stubEnv('SITE_NAME', 'BOGUS Jewelry')
    const detail = await detailMetadata({ params: Promise.resolve({ locale: 'th', slug: '41' }) })
    expect(detail.title).toEqual({ absolute: 'แหวนไพลิน | BOGUS Jewelry' })
    expect(detail.robots).toEqual({ index: true, follow: true })
    expect(detail.alternates).toEqual({
      canonical: 'https://shop.bemoat.com/th/projects/41',
      languages: { en: 'https://shop.bemoat.com/en/projects/41', th: 'https://shop.bemoat.com/th/projects/41' },
    })
    const gallery = await galleryMetadata({ params: Promise.resolve({ locale: 'th', slug: '41' }) })
    expect(gallery.robots).toEqual({ index: false, follow: false })
    expect(gallery.alternates).toBeUndefined()
  })
})

describe('empty and partial project details', () => {
  it('hides the entire card and retains consultation in both locales', async () => {
    usePayloadProject({ source: { ...project, material: '  ', mainStones: [], sideStones: [], totalCaratWeight: '' } })
    for (const locale of ['en', 'th'] as const) {
      const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale, slug: '41' }) }))
      expect(html).not.toContain(locale === 'en' ? 'Project Details' : 'รายละเอียดงานสั่งทำ')
      expect(html).toContain('https://lin.ee/')
    }
  })

  it('shows only populated rows for a partial project in both locales', async () => {
    usePayloadProject({ source: { ...project, mainStones: [], sideStones: [], totalCaratWeight: '' } })
    for (const locale of ['en', 'th'] as const) {
      const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale, slug: '41' }) }))
      expect(html).toContain(locale === 'en' ? 'Project Details' : 'รายละเอียดงานสั่งทำ')
      expect(html).toContain(locale === 'en' ? 'Material' : 'วัสดุตัวเรือน')
      expect(html).not.toContain('Center Stone')
    }
  })
})

it('retains stones with only a populated shape', async () => {
  const stone = { ...project.mainStones[0], gemstone: '', shape: 'oval', caratWeight: '',
    colorDiamond: '', clarityDiamond: '', cutGrading: '', origin: 'Thailand' }
  usePayloadProject({ source: { ...project, material: '', mainStones: [stone], sideStones: [], totalCaratWeight: '' } })
  for (const locale of ['en', 'th'] as const) {
    const html = renderToStaticMarkup(await ProjectDetailPage({ params: Promise.resolve({ locale, slug: '41' }) }))
    expect(html).toContain(locale === 'en' ? 'Oval' : 'ทรงไข่')
    expect(html).toContain(locale === 'en' ? 'Project Details' : 'รายละเอียดงานสั่งทำ')
  }
})
