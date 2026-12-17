import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SocialProof } from '../../src/app/(frontend)/[locale]/SocialProof'

describe('homepage social proof', () => {
  it('hides disabled and incomplete testimonials', () => {
    expect(renderToStaticMarkup(createElement(SocialProof, { settings: { enabled: false }, locale: 'en' }))).toBe('')
    expect(renderToStaticMarkup(createElement(SocialProof, {
      settings: { enabled: true, testimonials: [{ message: ' ', clientName: 'A' }] },
      locale: 'en',
    }))).toBe('')
  })

  it('renders localized heading and testimonials in CMS order', () => {
    const html = renderToStaticMarkup(createElement(SocialProof, {
      settings: { enabled: true, testimonials: [
        { message: 'First message', clientName: 'First client' },
        { message: 'Second message', clientName: 'Second client' },
      ] },
      locale: 'en',
    }))
    expect(html).toContain('Kind words from our clients')
    expect(html.indexOf('First message')).toBeLessThan(html.indexOf('Second message'))
    expect(html).toContain('First client')
  })
})
