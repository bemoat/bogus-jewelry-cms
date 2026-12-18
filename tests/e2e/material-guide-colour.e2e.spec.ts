import { expect, test } from '@playwright/test'

for (const locale of ['th', 'en']) {
  for (const width of [320, 390, 1440]) {
    test(`shade selection keeps the ${locale} scale stable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`http://localhost:3000/${locale}/material-guide`)
      const radios = page.getByRole('radio')
      await expect(radios).toHaveCount(4)
      await expect(radios.nth(0)).toBeChecked()
      const grades = ['9K', '14K', '18K']
      async function measure() {
        return Promise.all(
          grades.map(async (grade) => {
            const section = page.getByRole('region', { name: grade })
            const bar = section.locator('[aria-hidden="true"]').first()
            return bar.evaluate((el) => {
              const face = el.firstElementChild!
              const rect = el.getBoundingClientRect()
              const split = face.getBoundingClientRect()
              return { x: rect.x, width: rect.width, gold: split.width / rect.width }
            })
          }),
        )
      }
      const initial = await measure()
      for (const [i, shade] of [
        'Champagne Gold',
        'Vanilla Gold',
        'White Gold',
        'Rose Gold',
      ].entries()) {
        await page.getByRole('radio', { name: shade }).check()
        await expect(radios.nth(i)).toBeChecked()
        const current = await measure()
        for (const [j, ratio] of [0.375, 0.585, 0.75].entries()) {
          expect(current[j].x).toBeCloseTo(initial[j].x, 1)
          expect(current[j].width).toBeCloseTo(initial[j].width, 1)
          expect(current[j].gold).toBeCloseTo(ratio, 2)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        )
      }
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

test('native shade controls work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('http://localhost:3000/en/material-guide')
  await page.getByRole('radio', { name: 'Rose Gold' }).check()
  await expect(
    page
      .getByRole('region', { name: '18K' })
      .getByText(/Gold \(Au\) 75% \/ Copper \(Cu\) 18% \/ Silver \(Ag\) 5% \/ Zinc \(Zn\) 2%/),
  ).toBeVisible()
  await context.close()
})

for (const locale of ['th', 'en']) {
  test(`shows fictional alloy labels in ${locale}`, async ({ page }) => {
    await page.goto(`http://localhost:3000/${locale}/material-guide`)
    const warning =
      locale === 'th'
        ? 'ข้อมูลสมมติเพื่อทดสอบเท่านั้น ไม่ใช่สูตรจริงหรือข้อมูลสินค้า Bogus'
        : 'Fictional test data only. Not real formulas or Bogus product information.'
    await expect(page.getByText(warning).filter({ visible: true })).toHaveCount(4)
    for (const shade of ['Champagne Gold', 'Vanilla Gold', 'White Gold', 'Rose Gold']) {
      await page.getByRole('radio', { name: shade }).check()
      for (const [grade, gold] of [
        ['9K', '37.5%'],
        ['14K', '58.5%'],
        ['18K', '75%'],
      ]) {
        const region = page.getByRole('region', { name: grade })
        await expect(region.getByText(warning).filter({ visible: true })).toBeVisible()
        await expect(
          region
            .getByText(locale === 'th' ? `ทองคำ (Au) ${gold}` : `Gold (Au) ${gold}`)
            .filter({ visible: true }),
        ).toBeVisible()
      }
    }
  })
}
