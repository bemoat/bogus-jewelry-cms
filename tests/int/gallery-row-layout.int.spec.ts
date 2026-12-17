// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

describe('gallery masonry', () => {
  it('keeps images in source order across responsive columns', () => {
    const images = Array.from({ length: 12 }, (_, index) => ({ url: `/image-${index}.jpg` }))
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, { images, title: 'Project' }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const columns = doc.querySelector('div.columns-1')
    expect(columns?.classList.contains('md:columns-2')).toBe(true)
    expect(columns?.classList.contains('lg:columns-3')).toBe(true)
    expect(Array.from(doc.querySelectorAll('img'), img => img.getAttribute('src'))).toEqual(images.map(image => image.url))
    expect(Array.from(doc.querySelectorAll('button'), button => button.getAttribute('aria-label')))
      .toEqual(images.map((_, index) => `Open image ${index + 1}`))
  })
})
