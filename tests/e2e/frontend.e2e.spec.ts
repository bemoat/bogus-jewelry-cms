import { expect, test } from '@playwright/test'

const origin = 'http://localhost:3000'

test('serves the branded homepage and switches between storefront languages', async ({ page, request }) => {
  const redirect = await request.get(`${origin}/?source=test`, { maxRedirects: 0 })
  expect(redirect.status()).toBe(308)
  expect(redirect.headers().location).toBe('/en?source=test')

  await page.goto(origin)
  await expect(page).toHaveURL(`${origin}/en`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Bogus Jewelry' })).toBeVisible()
  const wordmark = page.getByRole('link', { name: 'Bogus Jewelry' })
  await expect(wordmark).toBeVisible()
  await expect(wordmark.locator('img')).toHaveJSProperty('complete', true)
  await expect(wordmark.locator('img')).toHaveJSProperty('naturalWidth', 1166)

  const header = page.getByRole('banner')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(header).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.8)')

  const thai = page.getByRole('link', { name: 'TH ภาษาไทย' })
  await thai.click()
  await expect(thai).toHaveAttribute('aria-current', 'page')
  await expect(thai).toHaveCSS('text-decoration-line', 'underline')
  await expect(page).toHaveURL(`${origin}/th`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'th')
  await page.getByRole('button', { name: 'เมนู' }).click()
  await expect(page.getByRole('link', { name: 'หน้าแรก' })).toBeVisible()
  await page.getByRole('button', { name: 'เมนู' }).click()
  await expect(page.getByRole('status')).toHaveCount(0)

  await page.getByRole('link', { name: 'EN English' }).click()
  await expect(page).toHaveURL(`${origin}/en`)
  expect((await request.get(`${origin}/fr`)).status()).toBe(404)
})

test('opens and dismisses mobile navigation by keyboard and follows its home link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${origin}/en`)

  const menu = page.getByRole('button', { name: 'Menu' })
  const home = page.getByRole('link', { name: 'Home', exact: true })
  await expect(home).toBeHidden()
  await menu.focus()
  await menu.press('Enter')
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await expect(home).toBeFocused()

  await home.press('Escape')
  await expect(menu).toBeFocused()
  await expect(home).toBeHidden()

  await menu.click()
  await home.click()
  await expect(page).toHaveURL(`${origin}/en`)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})

test('keeps mobile navigation open when a tapped link blurs with no related target', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${origin}/en`)

  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')

  await page.evaluate(() => {
    document.activeElement?.dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: null,
    }))
  })

  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('link', { name: 'Our Works', exact: true }).click()
  await expect(page).toHaveURL(`${origin}/en/projects`)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})

test('dismisses mobile navigation when focus moves outside the header', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${origin}/en`)

  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')

  await page.evaluate(() => {
    document.activeElement?.dispatchEvent(new FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: document.body,
    }))
  })

  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})


test('uses the hamburger menu on desktop and keeps it open when the viewport changes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(`${origin}/en`)
  const menu = page.getByRole('button', { name: 'Menu' })
  const home = page.getByRole('link', { name: 'Home', exact: true })
  await expect(menu).toBeVisible()
  await expect(home).toBeHidden()
  await menu.click()
  await expect(home).toBeVisible()
  const works = page.getByRole('link', { name: 'Our Works', exact: true })
  const guide = page.getByRole('link', { name: 'Material Guide', exact: true })
  await expect(guide).toHaveAttribute('href', '/en/material-guide')
  const contactBox = await page.getByRole('link', { name: 'Contact Us' }).boundingBox()
  const homeBox = await home.boundingBox()
  const worksBox = await works.boundingBox()
  expect(homeBox).not.toBeNull()
  expect(worksBox).not.toBeNull()
  expect(worksBox!.y - (homeBox!.y + homeBox!.height)).toBeLessThan(40)
  expect(contactBox).not.toBeNull()
  expect(Math.abs((homeBox!.y + contactBox!.y + contactBox!.height) / 2 - 450)).toBeLessThan(20)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(home).toBeVisible()
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(home).toBeVisible()
  await home.press('Escape')
  await expect(home).toBeHidden()
  await expect(menu).toBeFocused()
})
