// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

describe('cover gallery', () => {
  it('renders one uncropped cover followed by every image in source order', () => {
    const images = Array.from({ length: 4 }, (_, index) => ({ url: `/image-${index}.jpg` }))
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, { images, title: 'Project', hasCover: true }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const tiles = [...doc.querySelectorAll('button')]
    expect(tiles).toHaveLength(4)
    expect(tiles[0].querySelector('img')?.classList.contains('object-contain')).toBe(true)
    expect(tiles.slice(1).every(tile => tile.querySelector('img')?.classList.contains('object-cover'))).toBe(true)
    expect([...doc.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual(images.map(image => image.url))
    expect(tiles.map(tile => tile.getAttribute('aria-label'))).toEqual(images.map((_, i) => `Open image ${i + 1}`))
  })

  it('keeps a single photo openable when there is no cover', () => {
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, {
      images: [{ url: '/one.jpg' }], title: 'Project',
    }))
    expect(html).toContain('aria-label="Open image 1"')
    expect(html).toContain('object-cover')
  })
})
