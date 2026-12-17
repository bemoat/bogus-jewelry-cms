// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'
import { justifiedRows } from '@/app/(frontend)/[locale]/projects/[slug]/gallery/justifiedRows'

describe('justified gallery', () => {
  it('fits mixed ratios in source order at desktop widths', () => {
    const ratios = [0.75, 1.5, 0.6, 1.8, 1, 0.75, 1.6, 0.8, 1.3]
    for (const width of [984, 1360, 2480]) {
      const rows = justifiedRows(ratios, width, 16)
      expect(rows.flatMap(row => ratios.slice(row.start, row.end))).toEqual(ratios)
      for (const row of rows) {
        const items = ratios.slice(row.start, row.end)
        expect(row.height * items.reduce((sum, ratio) => sum + ratio, 0) + 16 * (items.length - 1))
          .toBeCloseTo(width)
      }
      expect(rows.at(-1)!.end - rows.at(-1)!.start).toBeGreaterThan(1)
    }
  })

  it('handles empty and single image galleries without enlarging a lone tile indefinitely', () => {
    expect(justifiedRows([], 1200, 16)).toEqual([])
    expect(justifiedRows([0.75], 1200, 16)[0].height).toBeLessThanOrEqual(480)
  })

  it('renders accessible images in source order before measurement', () => {
    const images = Array.from({ length: 12 }, (_, index) => ({ url: `/image-${index}.jpg` }))
    const html = renderToStaticMarkup(React.createElement(GalleryGridClient, { images, title: 'Project' }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(Array.from(doc.querySelectorAll('img'), img => img.getAttribute('src'))).toEqual(images.map(image => image.url))
    for (const button of doc.querySelectorAll('button')) {
      expect(button.classList.contains('md:p-0')).toBe(true)
      expect(button.classList.contains('md:transition-shadow')).toBe(true)
    }
    expect(Array.from(doc.querySelectorAll('button'), button => button.getAttribute('aria-label')))
      .toEqual(images.map((_, index) => `Open image ${index + 1}`))
  })
})
