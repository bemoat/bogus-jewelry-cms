// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import MaterialGuide from '@/app/(frontend)/[locale]/material-guide/page'
import {
  alloyFixture,
  grades,
  metalNames,
  shades,
} from '@/app/(frontend)/[locale]/material-guide/gold-alloy.fixture'

afterEach(cleanup)

describe('fictional gold shades', () => {
  it('offers four shades in order with Champagne selected by default', async () => {
    render(await MaterialGuide({ params: Promise.resolve({ locale: 'en' }) }))
    const group = screen.getByRole('group', { name: 'Choose a gold shade' })
    const radios = within(group).getAllByRole('radio')
    expect(radios.map((radio) => radio.parentElement?.textContent)).toEqual([
      'Champagne Gold',
      'Vanilla Gold',
      'White Gold',
      'Rose Gold',
    ])
    expect((radios[0] as HTMLInputElement).checked).toBe(true)
  })

  it('provides twelve fictional alloys with matching gold and complete localized names', () => {
    let count = 0
    for (const shade of shades) {
      for (const grade of grades) {
        const alloy = alloyFixture[shade][grade.fineness]
        expect(alloy.Au).toBe(grade.fineness / 10)
        expect(Object.values(alloy).reduce((a, b) => a + b, 0)).toBe(100)
        for (const metal of Object.keys(alloy)) {
          expect(metalNames.th[metal as keyof typeof metalNames.th]).toBeTruthy()
          expect(metalNames.en[metal as keyof typeof metalNames.en]).toBeTruthy()
        }
        count++
      }
    }
    expect(count).toBe(12)
  })
})
