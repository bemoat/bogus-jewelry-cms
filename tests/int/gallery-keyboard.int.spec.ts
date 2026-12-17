// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

describe('gallery keyboard navigation', () => {
  beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true) })
  afterEach(() => vi.unstubAllGlobals())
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

  it('restores focus to the current tile after rows change while open', async () => {
    let width = 1200
    let resize = () => {}
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { resize = callback }
      observe() {}
      disconnect() {}
    })
    const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => ({ width, height: 0, x: 0, y: 0, top: 0, left: 0, right: width, bottom: 0, toJSON() {} }))
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    try {
      await act(() => root.render(React.createElement(GalleryGridClient, {
        title: 'Ring', images: Array.from({ length: 8 }, (_, i) => ({ url: '/' + i + '.jpg', width: 100, height: 100 })),
      })))
      const open = container.querySelector<HTMLButtonElement>('[data-gallery-index="3"]')!
      await act(() => open.click())
      width = 700
      await act(() => resize())
      await act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
      expect(document.activeElement).toBe(container.querySelector('[data-gallery-index="3"]'))
    } finally {
      await act(() => root.unmount())
      container.remove()
      bounds.mockRestore()
    }
  })

})
