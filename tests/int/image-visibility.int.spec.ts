// @vitest-environment jsdom
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ProjectCard from '@/components/features/ProjectCard'
import GalleryGridClient from '@/app/(frontend)/[locale]/projects/[slug]/gallery/GalleryGridClient'

function renderImages(element: React.ReactElement) {
  const container = document.createElement('div')
  container.innerHTML = renderToStaticMarkup(element)
  return [...container.querySelectorAll('img')]
}

function hasHiddenAncestor(image: HTMLImageElement) {
  for (let element: HTMLElement | null = image; element; element = element.parentElement) {
    if (element.style.opacity === '0' || element.hidden) return true
  }
  return false
}

describe('project image visibility before hydration', () => {
  it('renders the listing image without an invisible entrance state', () => {
    const images = renderImages(React.createElement(ProjectCard, { locale: 'en', project: {
      id: 1, title: 'Sapphire Ring', category: 'Rings', coverImage: '/api/media/file/ring.jpg',
    } }))
    expect(images).toHaveLength(1)
    expect(images.every((image) => !hasHiddenAncestor(image))).toBe(true)
  })

  it('renders every gallery image without an invisible entrance state', () => {
    const images = renderImages(React.createElement(GalleryGridClient, { title: 'Sapphire Ring', images: [
      { url: '/api/media/file/front.jpg' }, { url: '/api/media/file/side.jpg' },
    ] }))
    expect(images).toHaveLength(2)
    expect(images.every((image) => !hasHiddenAncestor(image))).toBe(true)
  })

  it('reserves gallery dimensions from media metadata', () => {
    const [image] = renderImages(React.createElement(GalleryGridClient, {
      title: 'Sapphire Ring',
      images: [{ url: '/api/media/file/front.webp', width: 2364, height: 1848 }],
    }))
    expect(image.getAttribute('width')).toBe('2364')
    expect(image.getAttribute('height')).toBe('1848')
    expect(image.getAttribute('loading')).toBe('lazy')
  })

  it('requests the leading listing image eagerly when prioritized', () => {
    const [image] = renderImages(React.createElement(ProjectCard, {
      locale: 'en', priority: true,
      project: { id: 1, title: 'Sapphire Ring', category: 'Rings', coverImage: '/api/media/file/front.webp', coverWidth: 2364, coverHeight: 1848 },
    }))
    expect(image.getAttribute('loading')).toBe('eager')
    expect(image.getAttribute('fetchpriority')).toBe('high')
    expect(image.getAttribute('width')).toBe('2364')
    expect(image.getAttribute('height')).toBe('1848')
  })
})
