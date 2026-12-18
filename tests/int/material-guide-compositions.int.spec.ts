import { describe, expect, it } from 'vitest'
import {
  examples,
  grades,
  shades,
  sources,
} from '@/app/(frontend)/[locale]/material-guide/guide-data'

describe('reference composition examples', () => {
  it('totals 100% by weight and preserves each fineness for every shade', () => {
    for (const shade of shades)
      for (const grade of grades) {
        const example = examples[shade][grade.fineness]
        const gold = grade.fineness / 10
        const other =
          example?.components.reduce((sum, component) => sum + component.percent, 0) ?? 100 - gold
        expect(gold + other).toBe(100)
        if (example) expect(sources[example.source].url).toMatch(/^https:\/\//)
      }
  })
  it('uses the specified examples and leaves unsourced rows aggregated', () => {
    expect(examples.rose[750]).toEqual({
      source: 'chaumet',
      components: [
        { metal: 'silver', percent: 6 },
        { metal: 'copper', percent: 19 },
      ],
    })
    expect(examples.white[750]).toEqual({
      source: 'chaumet',
      components: [
        { metal: 'copper', percent: 10 },
        { metal: 'palladium', percent: 15 },
      ],
    })
    expect(examples.champagne[375]).toBeUndefined()
    expect(examples.champagne[750]).toBeUndefined()
    expect(examples.vanilla).toEqual({})
  })
})
