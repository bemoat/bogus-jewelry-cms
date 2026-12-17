// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

describe('gallery keyboard navigation', () => {
  beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true) })
  afterEach(() => vi.unstubAllGlobals())
  it('fills paired thumbnails and spans an unpaired final image after the cover', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    try {
      const images = ['/cover.jpg', '/portrait.jpg', '/landscape.jpg', '/last.jpg'].map(url => ({ url }))
      await act(() => root.render(React.createElement(GalleryGridClient, { title: 'Ring', hasCover: true, images })))
      const tiles = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-gallery-index]'))
      expect(tiles).toHaveLength(4)
      expect(tiles[0].querySelector('img')?.className).toContain('object-contain')
      for (const tile of tiles.slice(1)) expect(tile.querySelector('img')?.className).toContain('object-cover')
      expect(tiles[1].className).not.toContain('col-span-2')
      expect(tiles[3].className).toContain('col-span-2')
      await act(() => tiles[3].click())
      const fullscreen = container.querySelector('[role="dialog"] img')
      expect(fullscreen?.getAttribute('src')).toBe('/last.jpg')
      expect(fullscreen?.className).toContain('object-contain')
      await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
      await act(() => root.render(React.createElement(GalleryGridClient, { title: 'Ring', hasCover: true, images: images.slice(0, 3) })))
      expect(container.querySelector('[data-gallery-index="2"]')?.className).not.toContain('col-span-2')
      await act(() => root.render(React.createElement(GalleryGridClient, { title: 'Ring', images: images.slice(1) })))
      expect(container.querySelector('[data-gallery-index="2"]')?.className).toContain('col-span-2')
    } finally {
      await act(() => root.unmount())
      container.remove()
    }
  })

  it('opens images with a button and navigates and closes with the keyboard', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    try {
      await act(() => root.render(React.createElement(GalleryGridClient, {
        title: 'Ring', locale: 'th', images: [{ url: '/front.jpg' }, { url: '/side.jpg' }],
      })))
      const open = container.querySelector<HTMLButtonElement>('button[aria-label="เปิดภาพ 1"]')!
      expect(open).toBeTruthy()
      open.focus()
      expect(document.activeElement).toBe(open)
      await act(() => open.click())
      const dialog = container.querySelector('[role="dialog"]')!
      expect(dialog).toBeTruthy()
      expect(document.activeElement?.getAttribute('aria-label')).toBe('ปิดแกลเลอรี')
      expect(dialog.querySelector('[aria-label="ปิดแกลเลอรี"]')).toBeTruthy()
      expect(dialog.querySelector('[aria-label="ภาพก่อนหน้า"]')).toBeTruthy()
      expect(dialog.querySelector('[aria-label="ภาพถัดไป"]')).toBeTruthy()
      const next = dialog.querySelector<HTMLButtonElement>('[aria-label="ภาพถัดไป"]')!
      next.focus()
      await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })))
      expect(document.activeElement?.getAttribute('aria-label')).toBe('ปิดแกลเลอรี')
      await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' })))
      expect(dialog.textContent).toContain('2 / 2')
      await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' })))
      expect(dialog.textContent).toContain('1 / 2')
      await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
      expect(document.activeElement).toBe(open)
      expect(container.querySelector('[role="dialog"]')).toBeNull()
    } finally {
      await act(() => root.unmount())
      container.remove()
    }
  })


})
