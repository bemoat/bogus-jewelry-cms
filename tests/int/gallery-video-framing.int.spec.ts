// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HeroVideo } from '@/app/(frontend)/[locale]/HeroVideo'

describe('gallery video framing', () => {
  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal('matchMedia', () => ({
      matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('uses native dimensions to correct the initial framing and keeps the poster until playback', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    try {
      await act(() => root.render(React.createElement(HeroVideo, {
        desktopVideoUrl: '/clip.mp4', mobileVideoUrl: '/clip.mp4',
        desktopPosterUrl: '/cover.jpg', gallery: {},
      })))
      const hero = container.querySelector('section')!
      const video = container.querySelector('video')!
      expect(hero.dataset.orientation).toBe('unknown')
      expect(video.getAttribute('playsinline')).not.toBeNull()
      expect(container.querySelector('picture')?.dataset.playing).toBe('true')
      Object.defineProperties(video, { videoWidth: { value: 1080 }, videoHeight: { value: 1920 } })
      await act(() => video.dispatchEvent(new Event('loadedmetadata')))
      expect(hero.dataset.orientation).toBe('portrait')
      expect(hero.style.getPropertyValue('--gallery-video-ratio')).toBe('1080 / 1920')
      await act(() => video.dispatchEvent(new Event('playing')))
      expect(container.querySelector('picture')?.dataset.playing).toBe('false')
      await act(() => video.dispatchEvent(new Event('error')))
      expect(container.querySelector('video')).toBeNull()
      expect(container.querySelector('picture')?.dataset.playing).toBe('true')
    } finally {
      await act(() => root.unmount())
      container.remove()
    }
  })

  it('uses supplied dimensions before playback and leaves homepage framing unchanged', async () => {
    const container = document.createElement('div')
    const root = createRoot(container)
    try {
      await act(() => root.render(React.createElement(HeroVideo, { gallery: { width: 1920, height: 1080 } })))
      expect(container.querySelector('section')?.dataset.orientation).toBe('landscape')
      await act(() => root.render(React.createElement(HeroVideo, { homepage: true })))
      expect(container.querySelector('section')?.classList.contains('gallery-video-hero')).toBe(false)
    } finally {
      await act(() => root.unmount())
    }
  })
})
