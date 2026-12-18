import { expect, test } from '@playwright/test'

for (const locale of ['th', 'en']) {
  for (const width of [320, 390, 1440]) {
    test(`${locale} composition at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(`http://localhost:3000/${locale}/material-guide`)
      await expect(page.getByRole('radio')).toHaveCount(0)
      await expect(page.getByRole('article').getByRole('link')).toHaveCount(0)
      for (const [grade, gold, alloy] of [
        ['9K', '37.5%', '62.5%'],
        ['14K', '58.5%', '41.5%'],
        ['18K', '75%', '25%'],
      ]) {
        const region = page.getByRole('region', { name: grade })
        await expect(region.getByText(gold)).toBeVisible()
        await expect(region.getByText(alloy)).toBeVisible()
        const bar = region.locator('[aria-hidden="true"]')
        await expect(bar).toHaveCount(1)
        const ratio = await bar.evaluate(
          (el) =>
            el.firstElementChild!.getBoundingClientRect().width /
            (el.getBoundingClientRect().width - 2),
        )
        expect(ratio).toBeCloseTo(parseFloat(gold) / 100, 2)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    })
  }
}
