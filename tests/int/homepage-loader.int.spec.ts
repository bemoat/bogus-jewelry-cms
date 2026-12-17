// @vitest-environment jsdom

import { act, fireEvent, render, screen, cleanup } from '@testing-library/react'
import { createElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { HeroVideo } from '../../src/app/(frontend)/[locale]/HeroVideo'
import { HomepageLoadingExperience } from '../../src/app/(frontend)/[locale]/HomepageLoadingExperience'
import StorefrontLoading from '../../src/app/(frontend)/[locale]/StorefrontLoading'

vi.mock('next/image', () => ({
  default: ({ unoptimized: _unoptimized, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) =>
    createElement('img', props),
}))

let currentPathname = '/en'
vi.mock('next/navigation', () => ({ usePathname: () => currentPathname }))

const hero = createElement(HeroVideo, {
  homepage: true,
  desktopVideoUrl: '/hero.mp4',
  mobileVideoUrl: '/hero-mobile.mp4',
  desktopPosterUrl: '/poster.jpg',
  mobilePosterUrl: '/poster-mobile.jpg',
})
const homepage = createElement(HomepageLoadingExperience, null, hero)
let mobileViewport = true
let changeViewport: (() => void) | undefined

describe('homepage loader', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    currentPathname = '/en'
    window.history.replaceState(null, '', '/en')
    mobileViewport = true
    changeViewport = undefined
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return query === '(max-width: 47.999rem)' && mobileViewport
      },
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
        changeViewport = () => listener({ matches: mobileViewport } as MediaQueryListEvent)
      },
      removeEventListener: vi.fn(),
    }))
  })

  afterEach(() => {
    cleanup()
    window.history.replaceState(null, '', '/')
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps the loader through the 1.5 second minimum after immediate media readiness', async () => {
    render(homepage)
    const video = document.querySelector('video')!
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')

    fireEvent.playing(video)
    await act(() => vi.advanceTimersByTimeAsync(1499))
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(document.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('false')
    expect(vi.getTimerCount()).toBe(1)
    await act(() => vi.advanceTimersByTimeAsync(450))
    expect(document.querySelector('.storefront-loader')).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not reopen the loader when responsive media changes after reveal', async () => {
    render(homepage)
    fireEvent.playing(document.querySelector('video')!)
    await act(() => vi.advanceTimersByTimeAsync(1500))
    await act(() => vi.advanceTimersByTimeAsync(450))
    expect(document.querySelector('.storefront-loader')).toBeNull()

    mobileViewport = false
    await act(() => changeViewport?.())
    expect(document.querySelector('video')?.getAttribute('src')).toBe('/hero.mp4')
    expect(document.querySelector('.storefront-loader')).toBeNull()
  })

  it('reveals the poster after the three second maximum when media stays slow', async () => {
    render(homepage)
    await act(() => vi.advanceTimersByTimeAsync(2999))
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(document.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('false')
    expect(document.querySelector('.storefront-hero-video-poster img')?.getAttribute('src')).toBe('/poster-mobile.jpg')
    expect(document.querySelector('.storefront-hero-video-poster img')?.getAttribute('alt')).toBe('BOGUS Jewelry')
    await act(() => vi.advanceTimersByTimeAsync(450))
    expect(document.querySelector('.storefront-loader')).toBeNull()
  })

  it('uses the poster after a video failure and still respects the minimum', async () => {
    render(homepage)
    fireEvent.error(document.querySelector('video')!)
    await act(() => vi.advanceTimersByTimeAsync(1499))
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(document.querySelector('video')).toBeNull()
    expect(document.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('false')
    expect(document.querySelector('.storefront-hero-video-poster img')).not.toBeNull()
  })

  it('renders the loading state into server HTML and hydrates without dismissing it', async () => {
    const container = document.createElement('div')
    container.innerHTML = renderToString(homepage)
    document.body.appendChild(container)
    expect(container.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('true')

    let root: ReturnType<typeof hydrateRoot>
    await act(async () => {
      root = hydrateRoot(container, homepage)
    })
    expect(container.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('true')
    await act(() => root!.unmount())
    container.remove()
  })

  it('releases on the maximum duration when hydration starts after the timeout', async () => {
    const container = document.createElement('div')
    container.innerHTML = renderToString(homepage)
    document.body.appendChild(container)
    expect(container.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('true')
    vi.spyOn(performance, 'getEntriesByType').mockImplementation((type) =>
      type === 'navigation'
        ? ([{ name: window.location.href, responseStart: 0 } as unknown as PerformanceNavigationTiming] as PerformanceEntryList)
        : type === 'paint'
          ? ([{ name: 'first-contentful-paint', startTime: 0 } as PerformanceEntry] as PerformanceEntryList)
          : [],
    )

    await act(() => vi.advanceTimersByTimeAsync(3000))

    let root: ReturnType<typeof hydrateRoot> | undefined
    try {
      await act(async () => {
        root = hydrateRoot(container, homepage)
      })
      await act(() => vi.advanceTimersByTimeAsync(0))

      expect(container.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('false')
      expect(container.querySelector('.storefront-hero-video-poster img')?.getAttribute('src')).toBe('/poster-mobile.jpg')
      await act(() => vi.advanceTimersByTimeAsync(450))
      expect(container.querySelector('.storefront-loader')).toBeNull()
    } finally {
      if (root) await act(() => root!.unmount())
      container.remove()
    }

  })

  it('starts a fresh minimum duration when returning to the homepage in-app', async () => {
    vi.spyOn(performance, 'getEntriesByType').mockImplementation((type) =>
      type === 'navigation'
        ? ([{ name: window.location.href, responseStart: 0 } as unknown as PerformanceNavigationTiming] as PerformanceEntryList)
        : type === 'paint'
          ? ([{ name: 'first-contentful-paint', startTime: 0 } as PerformanceEntry] as PerformanceEntryList)
          : [],
    )
    const { rerender } = render(homepage)
    await act(() => vi.advanceTimersByTimeAsync(3000))
    await act(() => vi.advanceTimersByTimeAsync(450))
    expect(document.querySelector('.storefront-loader')).toBeNull()

    currentPathname = '/en/projects'
    rerender(createElement(HomepageLoadingExperience, null, hero))
    currentPathname = '/en'
    rerender(homepage)
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')

    await act(() => vi.advanceTimersByTimeAsync(1499))
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')
    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(screen.getByRole('status').getAttribute('data-active')).toBe('true')

    fireEvent.error(document.querySelector('video')!)
    expect(document.querySelector('.storefront-loader')?.getAttribute('data-active')).toBe('false')
  })

  it('does not add a homepage loader to other HeroVideo uses', () => {
    render(createElement(HeroVideo, { desktopVideoUrl: '/gallery.mp4' }))
    expect(document.querySelector('.storefront-loader')).toBeNull()
  })

  it('covers the navbar and footer for every localized route fallback', () => {
    for (const pathname of ['/en/projects', '/en/projects/ring', '/th/contact']) {
      currentPathname = pathname
      const { unmount } = render(createElement(StorefrontLoading))
      expect(document.querySelector('.storefront-loader')?.getAttribute('data-cover-chrome')).toBe('true')
      unmount()
    }

    currentPathname = '/en'
    render(createElement(StorefrontLoading))
    expect(document.querySelector('.storefront-loader')).toBeNull()
  })
})
