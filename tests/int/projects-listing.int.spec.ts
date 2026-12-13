// @vitest-environment jsdom
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { getPayloadMock, usePathnameMock } = vi.hoisted(() => ({
  getPayloadMock: vi.fn(),
  usePathnameMock: vi.fn(),
}))

vi.mock('payload', () => ({ getPayload: getPayloadMock }))
vi.mock('@/payload.config', () => ({ default: {} }))
vi.mock('next/navigation', () => ({ usePathname: usePathnameMock }))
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
    default: ({ alt, src, unoptimized, preload: _preload, ...props }: React.ComponentProps<'img'> & {
      unoptimized?: boolean
      preload?: boolean
    }) => ReactModule.createElement('img', {
      ...props,
      alt,
      src: unoptimized ? src : `/_next/image?url=${encodeURIComponent(String(src))}&w=384&q=75`,
    }),
  }
})

import MasonryGallery from '@/components/features/MasonryGallery'
import ProjectsPage from '@/app/(frontend)/[locale]/projects/page'
import { StorefrontNavbar } from '@/app/(frontend)/navbar'

const projects = [
  {
    id: 1,
    title: 'Bespoke Ring',
    description: 'Sapphire ring',
    category: { id: 1, title: 'Rings' },
    tags: [{ id: 1, title: 'Sapphire' }],
    coverImage: { id: 1, url: '/api/media/file/ring.jpg', mimeType: 'image/jpeg' },
    images: [] as Array<{ id: number; url: string }>,
  },
  {
    id: 2,
    title: 'Tennis Necklace',
    description: 'Diamond necklace',
    category: { id: 2, title: 'Necklaces' },
    tags: [{ id: 2, title: 'Diamond' }],
    coverImage: { id: 2, url: '/api/media/file/necklace.jpg', mimeType: 'image/jpeg' },
    images: [] as Array<{ id: number; url: string }>,
  },
  {
    id: 3,
    title: 'All Collection Piece',
    description: 'A piece in the All category',
    category: { id: 3, title: 'All' },
    tags: [],
    coverImage: { id: 3, url: 'https://media.example.com/clip.mp4', mimeType: 'video/mp4' },
    images: [] as Array<{ id: number; url: string }>,
  },
]

const categories = [
  { id: 1, title: 'Rings' },
  { id: 2, title: 'Necklaces' },
  { id: 3, title: 'All' },
]

function resultFor(collection: string) {
  if (collection === 'projects') return { docs: projects }
  if (collection === 'categories') return { docs: categories }
  if (collection === 'tags') return { docs: [{ id: 1, title: 'Sapphire' }] }
  return { docs: [] }
}

describe('projects listing', () => {
  let originalScrollTo: PropertyDescriptor | undefined

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] {
          return []
        }
      },
    )
    originalScrollTo = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollTo')
    Object.defineProperty(HTMLElement.prototype, 'scrollTo', {
      configurable: true,
      value: vi.fn(),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalScrollTo) {
      Object.defineProperty(HTMLElement.prototype, 'scrollTo', originalScrollTo)
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo')
    }
  })

  it('renders localized project titles with stable category and tag values in both locales', async () => {
    for (const locale of ['en', 'th'] as const) {
      const localeProjects = projects.map((project) => ({
        ...project,
        title: locale === 'th' ? `ไทย ${project.title}` : project.title,
      }))
      getPayloadMock.mockResolvedValue({
        find: vi.fn(async ({ collection }: { collection: string }) => {
          if (collection === 'projects') return { docs: localeProjects }
          return resultFor(collection)
        }),
      })

      const page = await ProjectsPage({ params: Promise.resolve({ locale }) })
      const html = renderToStaticMarkup(page)

      expect(html).toContain(locale === 'th' ? 'ไทย Bespoke Ring' : 'Bespoke Ring')
      expect(html).toContain(locale === 'th' ? 'ไทย Bespoke Ring — ดูรายละเอียดผลงาน' : 'Bespoke Ring — view project')
      expect(html).toContain('Rings')
      expect(html).toContain('Sapphire')
      expect(html).toContain(
        `Image unavailable for ${locale === 'th' ? 'ไทย All Collection Piece' : 'All Collection Piece'}`,
      )
      expect(html).not.toContain('clip.mp4')
    }
  })

  it('keeps Payload sort order visible and opens the localized detail route from each project card', async () => {
    const find = vi.fn(async ({ collection }: { collection: string }) => resultFor(collection))
    getPayloadMock.mockResolvedValue({ find })

    const page = await ProjectsPage({ params: Promise.resolve({ locale: 'en' }) })
    const html = renderToStaticMarkup(page)

    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'projects',
        locale: 'en',
        sort: ['sortOrder', '-createdAt'],
      }),
    )
    expect(html.indexOf('Bespoke Ring')).toBeLessThan(html.indexOf('Tennis Necklace'))
    expect(html.match(/href="\/en\/projects\/[123]"/g)).toHaveLength(6)
  })

  it('filters the masonry cards by category and restores all cards', async () => {
    render(
      React.createElement(MasonryGallery, {
        locale: 'en',
        projects: projects.map((project) => ({
          ...project,
          category: project.category.title,
          categoryId: project.category.id,
          tags: project.tags.map((tag) => tag.title),
          coverImage: project.coverImage.mimeType.startsWith('image/')
            ? project.coverImage.url
            : null,
          images: project.images.map((image) => image.url),
        })),
        categories,
      }),
    )

    expect(screen.getAllByRole('heading', { name: 'Bespoke Ring' })).toHaveLength(2)
    expect(screen.getAllByAltText('Bespoke Ring').map((image) => image.getAttribute('src'))).toEqual([
      '/api/media/file/ring.jpg',
      '/api/media/file/ring.jpg',
    ])
    expect(screen.getByRole('button', { name: 'Rings' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Rings' }))
    await waitFor(() => {
      expect(screen.getAllByRole('heading', { name: 'Bespoke Ring' })).toHaveLength(2)
      expect(screen.queryAllByRole('heading', { name: 'Tennis Necklace' })).toHaveLength(0)
    })

    fireEvent.click(screen.getByRole('button', { name: /^All$/ }))
    await waitFor(() => {
      expect(screen.getAllByRole('heading', { name: 'All Collection Piece' })).toHaveLength(2)
      expect(screen.queryAllByRole('heading', { name: 'Bespoke Ring' })).toHaveLength(0)
    })

    fireEvent.click(screen.getByRole('button', { name: 'All Categories' }))
    await waitFor(() => {
      expect(screen.getAllByRole('heading', { name: 'Tennis Necklace' })).toHaveLength(2)
      expect(screen.getAllByRole('heading', { name: 'All Collection Piece' })).toHaveLength(2)
    })
  })

  it('keeps the gallery hero navigation transparent until the visitor scrolls', () => {
    usePathnameMock.mockReturnValue('/en/projects/41/gallery')

    const html = renderToStaticMarkup(React.createElement(StorefrontNavbar, { locale: 'en' }))

    expect(html).toContain('data-projects-route="true"')
    expect(html).toContain('data-gallery-route="true"')
    expect(html).toContain('data-scrolled="false"')
  })

  it('keeps the project route and opaque header when switching languages', () => {
    usePathnameMock.mockReturnValue('/en/projects')

    const html = renderToStaticMarkup(React.createElement(StorefrontNavbar, { locale: 'en' }))

    expect(html).toContain('href="/th/projects"')
    expect(html).toContain('data-projects-route="true"')
    expect(html).toContain('data-scrolled="true"')
    expect(html).toMatch(/<a[^>]*href="\/en\/projects"[^>]*>Our Works<\/a>/)
    expect(html).toContain('aria-current="page"')
  })
})
