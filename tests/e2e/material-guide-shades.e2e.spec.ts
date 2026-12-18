import { expect, test } from '@playwright/test'

for (const locale of ['th', 'en']) {
  for (const width of [320, 390, 1440]) {
    test(`${locale} two-bar comparison at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`http://localhost:3000/${locale}/material-guide`)
      const radios = page.getByRole('radio')
      await expect(radios).toHaveCount(4)
      await expect(radios.nth(0)).toBeChecked()
      for (const shade of ['Champagne Gold', 'Vanilla Gold', 'White Gold', 'Rose Gold']) {
        await page.getByRole('radio', { name: shade }).check()
        for (const [grade, ratio] of [
          ['9K', 0.375],
          ['14K', 0.585],
          ['18K', 0.75],
        ] as const) {
          const region = page.getByRole('region', { name: grade })
          await expect(
            region
              .getByText(locale === 'th' ? 'ส่วนผสม' : 'Composition', { exact: true })
              .filter({ visible: true }),
          ).toBeVisible()
          await expect(
            region
              .getByText(locale === 'th' ? 'ตัวอย่างเฉดหลังผสม' : 'Illustrative finished shade')
              .filter({ visible: true }),
          ).toBeVisible()
          const measured = await region
            .locator('[aria-hidden="true"]:visible')
            .first()
            .evaluate((bar) => {
              const width = bar.getBoundingClientRect().width
              return Array.from(bar.children).map(
                (part) => part.getBoundingClientRect().width / (width - 2),
              )
            })
          expect(measured[0]).toBeCloseTo(ratio, 2)
          expect(measured.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      }
      const rose18 = page.getByRole('region', { name: '18K' })
      await expect(rose18.getByRole('link', { name: 'Chaumet' })).toBeVisible()
      await expect(
        rose18
          .getByText(locale === 'th' ? 'เงิน' : 'Silver', { exact: false })
          .filter({ visible: true }),
      ).toBeVisible()
      await radios.nth(3).focus()
      await page.keyboard.press('ArrowLeft')
      await expect(radios.nth(2)).toBeChecked()
      const toggle = page.getByRole('link', { name: locale === 'th' ? 'EN English' : 'TH ภาษาไทย' })
      await toggle.click()
      await expect(page).toHaveURL(new RegExp(`/${locale === 'th' ? 'en' : 'th'}/material-guide`))
      await expect(page.getByRole('radio').nth(2)).toBeChecked()
    })
  }
}

test('shade selection works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('http://localhost:3000/en/material-guide')
  const bar = page
    .getByRole('region', { name: '18K' })
    .locator('[aria-hidden="true"]:visible')
    .last()
  const before = await bar.evaluate((element) => getComputedStyle(element).backgroundColor)
  await page.getByRole('radio', { name: 'Rose Gold' }).check()
  const after = await bar.evaluate((element) => getComputedStyle(element).backgroundColor)
  expect(after).not.toBe(before)
  await context.close()
})
