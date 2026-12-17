import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

describe('gallery rows', () => {
  it('preserves order and incomplete rows with alternating desktop columns', () => {
    const images = Array.from({ length: 12 }, (_, index) => ({ url: `/image-${index}.jpg` }))
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, { images, title: 'Project' }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const rows = Array.from(doc.querySelectorAll('div.grid'))
    expect(rows.map(row => row.querySelectorAll('img').length)).toEqual([3, 2, 3, 2, 2])
    expect(rows.map(row => row.className.includes('md:grid-cols-3'))).toEqual([true, false, true, false, true])
    expect(rows.every(row => row.className.includes('grid-cols-1'))).toBe(true)
    expect(Array.from(doc.querySelectorAll('img'), img => img.getAttribute('src'))).toEqual(images.map(image => image.url))
  })
})
