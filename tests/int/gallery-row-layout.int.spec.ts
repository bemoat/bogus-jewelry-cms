// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

describe('cover gallery', () => {
  it('renders one cover then equal tiles in source order, including an odd final tile', () => {
    const images = Array.from({ length: 4 }, (_, index) => ({ url: `/image-${index}.jpg` }))
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, { images, title: 'Project', hasCover: true }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const tiles = [...doc.querySelectorAll('button')]
    expect(tiles).toHaveLength(4)
    expect(tiles[0].classList.contains('col-span-2')).toBe(true)
    expect(tiles.slice(1, 3).every(tile => tile.classList.contains('aspect-square'))).toBe(true)
    expect(tiles[3].classList.contains('col-span-2')).toBe(true)
    expect(tiles.slice(1).every(tile => tile.querySelector('img')?.classList.contains('object-cover'))).toBe(true)
    expect([...doc.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual(images.map(image => image.url))
    expect(tiles.map(tile => tile.getAttribute('aria-label'))).toEqual(images.map((_, i) => `Open image ${i + 1}`))
  })

  it('spans a single photo when there is no cover', () => {
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, {
      images: [{ url: '/one.jpg' }], title: 'Project',
    }))
    expect(html).toContain('col-span-2')
    expect(html).toContain('object-cover')
  })
})
