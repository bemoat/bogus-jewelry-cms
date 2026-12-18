import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

const { getPayloadMock } = vi.hoisted(() => ({ getPayloadMock: vi.fn() }))
vi.mock('payload', () => ({ getPayload: getPayloadMock }))
vi.mock('@/payload.config', () => ({ default: {} }))
vi.mock('@/components/features/MasonryGallery', () => ({
  default: ({ projects, title }: { projects: { title: string }[]; title: string }) =>
    createElement('section', null, createElement('h2', null, title), projects[0]?.title),
}))
vi.mock('@/app/(frontend)/[locale]/HeroVideo', () => ({
  HeroVideo: ({ desktopVideoUrl }: { desktopVideoUrl: string }) =>
    createElement('video', { src: desktopVideoUrl }),
}))

import HomePage from '@/app/(frontend)/[locale]/page'

describe('the homepage with saved legacy testimonials', () => {
  it.each(['th', 'en'])('keeps the hero and featured work while omitting testimonials on /%s', async (locale) => {
    getPayloadMock.mockResolvedValue({
      findGlobal: async () => ({
        mainPage: {
          heroSection: { desktopVideo: { url: '/api/media/file/home-hero.mp4' } },
          socialProof: {
            enabled: true,
            heading: 'Legacy review heading',
            testimonials: [{ message: 'Legacy review message', clientName: 'Legacy client' }],
          },
        },
      }),
      find: async () => ({
        docs: [{ id: 41, title: 'Featured ring fixture' }],
      }),
    })
    const html = renderToStaticMarkup(await HomePage({ params: Promise.resolve({ locale }) }))
    expect(html).toContain('src="/api/media/file/home-hero.mp4"')
    expect(html).toContain('<h2>Our Bespoke</h2>')
    expect(html).toContain('Featured ring fixture')
    expect(html).toContain(`href="/${locale}/projects"`)
    expect(html).not.toContain('Legacy review heading')
    expect(html).not.toContain('Legacy review message')
  })
})
