import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

test('opens Material Guide from the Thai homepage and keeps the guide on locale changes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('http://localhost:3000/th')
  const header = page.getByRole('banner')
  await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await header.getByRole('button', { name: 'เมนู' }).tap()
  const guide = header.getByRole('link', { name: 'Material Guide' })
  await guide.tap()
  await expect(page).toHaveURL('http://localhost:3000/th/material-guide')
  await expect(page.getByRole('region', { name: '9K' })).toBeInViewport({ ratio: 1 })
  await expect(header.getByRole('button', { name: 'เมนู' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  await header.getByRole('link', { name: 'EN English' }).tap()
  await expect(page).toHaveURL('http://localhost:3000/en/material-guide')
  await expect(
    page.getByRole('heading', { name: 'How do 9K, 14K and 18K gold differ?' }),
  ).toBeVisible()
  await header.getByRole('button', { name: 'Menu' }).tap()
  await expect(guide).toHaveAttribute('aria-current', 'page')
  await header.getByRole('link', { name: 'Contact Us' }).tap()
  await expect(page).toHaveURL('http://localhost:3000/en/contact')
  await page.getByRole('link', { name: 'Material Guide' }).tap()
  await expect(page).toHaveURL('http://localhost:3000/en/material-guide')
})
