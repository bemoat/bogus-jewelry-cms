import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'

import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import type { Category, Media, Project } from '../../src/payload-types'

const origin = 'http://localhost:3000'

test('shows a localized project quote before consultation on mobile and desktop', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000)
  const { default: config } = await import('../../src/payload.config.js')
  const payload = await getPayload({ config })
  let category: Category | undefined
  let media: Media | undefined
  let project: Project | undefined

  try {
    media = await payload.create({
      collection: 'media',
      data: { alt: 'Project quote test poster' },
      filePath: resolve('public/logos/bogus_symbol_logo_transparent.png'),
    })
    category = await payload.create({
      collection: 'categories',
      data: { title: `Quote test category ${randomUUID()}` },
    })
    project = await payload.create({
      collection: 'projects',
      locale: 'th',
      data: {
        title: 'แหวนสำหรับทดสอบคำรีวิว',
        description: 'ผลงานจำลองสำหรับทดสอบ',
        jewelryType: 'ring-center',
        jewelrySex: 'unisex',
        category: category.id,
        coverImage: media.id,
        images: [media.id],
        customerQuote: { message: 'แหวนใส่พอดีค่ะ', attribution: 'คุณเอ' },
      },
    })
    await payload.update({
      collection: 'projects',
      id: project.id,
      locale: 'en',
      data: { title: 'Quote fixture ring', description: 'Fixture for customer quote checks.' },
    })
    const path = (locale: 'th' | 'en') => `${origin}/${locale}/projects/${project!.id}`
    await page.goto(path('th'))
    await expect(page.getByRole('figure', { name: 'เสียงจากลูกค้า' })).toContainText('แหวนใส่พอดีค่ะ')
    await expect(page.getByRole('figure', { name: 'เสียงจากลูกค้า' })).toContainText('คุณเอ')

    await page.goto(path('en'))
    await expect(page.getByRole('figure', { name: 'Client Note' })).toHaveCount(0)
    await expect(page.getByText('แหวนใส่พอดีค่ะ')).toHaveCount(0)

    await payload.update({
      collection: 'projects',
      id: project.id,
      locale: 'en',
      data: { customerQuote: { message: 'The ring fits beautifully.', attribution: '  ' } },
    })
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path('en'))
      const quote = page.getByRole('figure', { name: 'Client Note' })
      const cta = page.getByRole('link', { name: 'Consultation and Pricing', exact: true })
      await expect(quote).toHaveText(/The ring fits beautifully\./)
      await expect(quote.locator('figcaption')).toHaveCount(0)
      const quoteBox = await quote.boundingBox()
      const ctaBox = await cta.boundingBox()
      expect(quoteBox!.x).toBeGreaterThanOrEqual(0)
      expect(quoteBox!.x + quoteBox!.width).toBeLessThanOrEqual(width)
      expect(quoteBox!.y + quoteBox!.height).toBeLessThan(ctaBox!.y)
      await testInfo.attach(`quote-${width}px`, {
        body: await quote.screenshot(),
        contentType: 'image/png',
      })
    }
  } finally {
    if (project) await payload.delete({ collection: 'projects', id: project.id })
    if (category) await payload.delete({ collection: 'categories', id: category.id })
    if (media) await payload.delete({ collection: 'media', id: media.id })
  }
})
