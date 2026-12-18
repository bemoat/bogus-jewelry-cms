// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import MaterialGuide, { generateMetadata } from '@/app/(frontend)/[locale]/material-guide/page'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('Material Guide', () => {
  it.each([
    ['th', 'ทอง 9K, 14K และ 18K ต่างกันอย่างไร', 'ทองคำ', 'อัลลอย', 'โดยน้ำหนัก'],
    ['en', 'How do 9K, 14K and 18K gold differ?', 'Gold', 'Alloy', 'by weight'],
  ])(
    'shows both components and the reference marks in %s',
    async (locale, title, gold, other, unit) => {
      render(await MaterialGuide({ params: Promise.resolve({ locale }) }))
      expect(screen.getByRole('heading', { name: title })).toBeTruthy()
      for (const [grade, mark, left, right] of [
        ['9K', '375', '37.5%', '62.5%'],
        ['14K', '585', '58.5%', '41.5%'],
        ['18K', '750', '75%', '25%'],
      ]) {
        const sample = within(screen.getByRole('region', { name: grade }))
        expect(sample.getByText(/ตราความบริสุทธิ์|Fineness mark/).textContent).toContain(mark)
        for (const label of sample.getAllByText(gold))
          expect(label.textContent).toContain(`${gold} ${left}`)
        for (const label of sample.getAllByText(other))
          expect(label.textContent).toContain(`${other} ${right}`)
      }
      expect(screen.getAllByText(new RegExp(unit)).length).toBeGreaterThan(0)
      expect(
        screen.getByRole('link', { name: 'Birmingham Assay Office' }).getAttribute('href'),
      ).toBe(
        'https://www.theassayoffice.co.uk/our-services/hallmarking/gold-assay-and-hallmarking/',
      )
    },
  )

  it.each(['th', 'en'])(
    'links equivalent %s pages only when public indexing is enabled',
    async (locale) => {
      const params = Promise.resolve({ locale })
      vi.stubEnv('SITE_URL', 'https://shop.bemoat.com')
      vi.stubEnv('SEO_INDEXING_ENABLED', 'true')
      vi.stubEnv('CLOUDFLARE_ENV', 'dev')
      const staging = await generateMetadata({ params })
      expect(staging.robots).toEqual({ index: false, follow: false })
      expect(staging.alternates).toBeUndefined()
      vi.stubEnv('CLOUDFLARE_ENV', '')
      expect((await generateMetadata({ params })).alternates).toEqual({
        canonical: `https://shop.bemoat.com/${locale}/material-guide`,
        languages: {
          th: 'https://shop.bemoat.com/th/material-guide',
          en: 'https://shop.bemoat.com/en/material-guide',
        },
      })
    },
  )
})
