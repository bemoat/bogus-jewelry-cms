import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { getPayload } from 'payload'
import { expect, test } from '@playwright/test'

import { cleanupTestUser, seedTestUser } from '../helpers/seedUser'
import { login } from '../helpers/login'

const admin = { email: 'media-alt-test@payloadcms.com', password: 'local-test' }
const names = [`optional-alt-${randomUUID()}.png`, `optional-alt-${randomUUID()}.png`]

test.beforeAll(async () => {
  await seedTestUser(admin)
})

test.afterAll(async () => {
  const { default: config } = await import('../../src/payload.config.js')
  const payload = await getPayload({ config })
  for (const name of names) {
    const media = await payload.find({ collection: 'media', where: { filename: { equals: name } } })
    for (const doc of media.docs) await payload.delete({ collection: 'media', id: doc.id })
  }
  await cleanupTestUser(admin)
})

test('uploads multiple files without alt text and allows adding it later', async ({ page, baseURL }) => {
  const origin = baseURL ?? 'http://localhost:3000'
  if (!['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname)) {
    throw new Error('Media upload tests require a local test server')
  }
  await login({ page, user: admin, serverURL: origin })
  await page.goto(`${origin}/admin/collections/projects/create`)
  await page.getByRole('button', { name: 'Create New', exact: true }).nth(1).click()
  const image = await readFile(resolve('public/logos/bogus_symbol_logo_transparent.png'))
  await page.locator('input[type="file"]').setInputFiles(
    names.map((name) => ({ name, mimeType: 'image/png', buffer: image })),
  )
  const uploadCount = page.getByText('2 Files to Upload').first()
  await expect(uploadCount).toBeVisible()
  await expect(page.locator('#field-alt').first()).not.toHaveAttribute('required', '')
  await page.getByRole('button', { name: 'Save', exact: true }).last().click()
  await expect(uploadCount).toBeHidden()

  const { default: config } = await import('../../src/payload.config.js')
  const payload = await getPayload({ config })
  for (const name of names) {
    const result = await payload.find({ collection: 'media', where: { filename: { equals: name } } })
    expect(result.docs).toHaveLength(1)
    expect(result.docs[0].alt).toBe('')
  }
  const media = await payload.find({ collection: 'media', where: { filename: { equals: names[0] } } })
  await page.goto(`${origin}/admin/collections/media/${media.docs[0].id}`)
  await page.locator('#field-alt').fill('Jewelry detail')
  await page.locator('#action-save').click()
  await expect.poll(async () => (await payload.findByID({ collection: 'media', id: media.docs[0].id })).alt).toBe('Jewelry detail')
  await payload.update({ collection: 'media', id: media.docs[0].id, data: {} })
  expect((await payload.findByID({ collection: 'media', id: media.docs[0].id })).alt).toBe('Jewelry detail')
})
