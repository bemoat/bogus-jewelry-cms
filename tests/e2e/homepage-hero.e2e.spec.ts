import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import type { Media, SiteSetting } from '../../src/payload-types'
import { cleanupTestUser, seedTestUser } from '../helpers/seedUser'
import { login } from '../helpers/login'

const heroAdmin = { email: 'hero-verification@payloadcms.com', password: 'hero-test' }
let desktopVideo: Media | undefined
let mobileVideo: Media | undefined
let poster: Media | undefined
let storedSettings: SiteSetting | undefined
let fixtureDirectory: string

const heroMediaAlts = ['Desktop hero test video', 'Mobile hero test video', 'Hero test poster']

const deleteHeroTestMedia = async () => {
  const { default: config } = await import('../../src/payload.config.js')
  const payload = await getPayload({ config })
  for (const alt of heroMediaAlts) {
    const media = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 100 })
    for (const doc of media.docs) await payload.delete({ collection: 'media', id: doc.id })
  }
}

test.beforeAll(async () => {
  fixtureDirectory = mkdtempSync(join(tmpdir(), 'bogus-hero-e2e-'))
  copyFileSync(resolve('tests/fixtures/hero-playback.mp4'), join(fixtureDirectory, 'hero-desktop.mp4'))
  copyFileSync(resolve('tests/fixtures/hero-playback.mp4'), join(fixtureDirectory, 'hero-mobile.mp4'))
  await deleteHeroTestMedia()
  await seedTestUser(heroAdmin)
})

test.afterAll(async () => {
  await cleanupTestUser(heroAdmin)
  await deleteHeroTestMedia()
  if (fixtureDirectory) rmSync(fixtureDirectory, { recursive: true, force: true })
})

test('persists hero media, serves only the active responsive video, plays it, and keeps a poster on playback failure', async ({
  page,
}) => {
  await login({ page, user: heroAdmin })
  for (const upload of [
    { filename: 'hero-desktop.mp4', alt: 'Desktop hero test video' },
    { filename: 'hero-mobile.mp4', alt: 'Mobile hero test video' },
    { filename: 'bogus_symbol_logo_transparent.png', alt: 'Hero test poster' },
  ]) {
    await page.goto('http://localhost:3000/admin/collections/media/create')
    await page.locator('input[type="file"]').setInputFiles(
      upload.filename.endsWith('.png')
        ? resolve('public/logos/bogus_symbol_logo_transparent.png')
        : join(fixtureDirectory, upload.filename),
    )
    await page.locator('#field-alt').fill(upload.alt)
    await page.locator('#action-save').click()
    await expect(page).toHaveURL(/\/admin\/collections\/media\/(?!create(?:\/|$))/)
  }

  const { default: config } = await import('../../src/payload.config.js')
  const payload = await getPayload({ config })
  const media = await payload.find({ collection: 'media', limit: 20, sort: '-createdAt' })
  desktopVideo = media.docs.find((doc) => doc.filename === 'hero-desktop.mp4')
  mobileVideo = media.docs.find((doc) => doc.filename === 'hero-mobile.mp4')
  poster = media.docs.find((doc) => doc.alt === 'Hero test poster')
  expect(poster).toBeDefined()
  expect(desktopVideo?.mimeType).toBe('video/mp4')
  expect(mobileVideo?.mimeType).toBe('video/mp4')
  expect(poster?.mimeType).toBe('image/png')

  await expect(
    payload.updateGlobal({
      slug: 'site-settings',
      data: { mainPage: { heroSection: { desktopVideo: poster!.id } } },
    }),
  ).rejects.toThrow()

  await page.goto('http://localhost:3000/admin/globals/site-settings')
  await expect(page.getByText('Desktop Video (MP4)')).toBeVisible()
  await expect(page.getByText('Mobile Video (MP4)')).toBeVisible()
  await expect(page.getByText('Desktop Poster Image')).toBeVisible()
  await expect(page.getByText('Mobile Poster Image')).toBeVisible()
  for (const filename of [
    'hero-desktop.mp4',
    'hero-mobile.mp4',
    'bogus_symbol_logo_transparent.png',
    'bogus_symbol_logo_transparent.png',
  ]) {
    await page.getByRole('button', { name: 'Choose from existing' }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText(filename, { exact: true })).toBeVisible()
    await dialog.getByText(filename, { exact: true }).click()
  }
  await page.locator('#action-save').click()
  await expect.poll(async () => {
    storedSettings = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    return storedSettings.mainPage?.heroSection
  }).toMatchObject({
    desktopVideo: expect.objectContaining({ id: desktopVideo.id }),
    mobileVideo: expect.objectContaining({ id: mobileVideo.id }),
    desktopPoster: expect.objectContaining({ id: poster.id }),
    mobilePoster: expect.objectContaining({ id: poster.id }),
  })

  const requested = new Set<string>()
  page.on('request', (request) => requested.add(new URL(request.url()).pathname))

  const desktopPath = new URL(desktopVideo.url!, 'http://localhost:3000').pathname
  const mobilePath = new URL(mobileVideo.url!, 'http://localhost:3000').pathname
  const rangedMediaResponse = await page.request.get(`http://localhost:3000${mobilePath}`, {
    headers: { Range: 'bytes=4096-8191' },
  })
  expect(rangedMediaResponse.status()).toBe(200)
  expect(rangedMediaResponse.headers()['content-type']).toContain('video/mp4')
  expect(Buffer.from(await rangedMediaResponse.body())).toEqual(
    readFileSync(join(fixtureDirectory, 'hero-mobile.mp4')),
  )
  const optionsResponse = await page.request.fetch(`http://localhost:3000${mobilePath}`, {
    method: 'OPTIONS',
    headers: { Origin: 'http://localhost:3000' },
  })
  expect(optionsResponse.status()).toBe(200)
  expect(optionsResponse.headers()['access-control-allow-methods']).toContain('OPTIONS')

  await page.route(`**${desktopPath}`, (route) => route.continue())
  await page.route(`**${mobilePath}`, (route) => route.continue())

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('http://localhost:3000/en')
  await expect(page.getByText(heroAdmin.email)).toHaveCount(0)
  const video = page.locator('video')
  await expect(video).toBeVisible()
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.1)
  await expect(page.locator('.storefront-hero-video-poster')).toHaveAttribute('data-playing', 'false')
  expect(requested.has(desktopPath)).toBe(true)
  expect(requested.has(mobilePath)).toBe(false)

  requested.clear()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentSrc)).toBe(
    new URL(mobileVideo.url!, 'http://localhost:3000').href,
  )
  await expect.poll(() => page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.1)
  expect(requested.has(mobilePath)).toBe(true)
  expect(requested.has(desktopPath)).toBe(false)

  requested.clear()
  await page.goto('http://localhost:3000/th')
  await expect.poll(() => page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.1)

  requested.clear()
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentSrc)).toBe(
    new URL(desktopVideo.url!, 'http://localhost:3000').href,
  )
  await expect.poll(() => page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.1)
  expect(requested.has(desktopPath)).toBe(true)
  expect(requested.has(mobilePath)).toBe(false)

  requested.clear()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentSrc)).toBe(
    new URL(mobileVideo.url!, 'http://localhost:3000').href,
  )
  await expect.poll(() => page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.1)
  expect(requested.has(mobilePath)).toBe(true)
  expect(requested.has(desktopPath)).toBe(false)

  await page.route(`**${mobilePath}`, (route) => route.fulfill({ status: 404, body: 'missing test video' }))
  const videoFailureResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === mobilePath && response.status() === 404,
  )
  await page.reload()
  await videoFailureResponse
  await expect(page.locator('.storefront-hero-video video')).toHaveCount(0)
  const posterImage = page.locator('.storefront-hero-video-poster img')
  await expect(posterImage).toBeVisible()
  await expect(page.locator('.storefront-hero-video-poster')).toHaveCSS('opacity', '1')
  await expect.poll(() => posterImage.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)

  const posterPath = new URL(poster.url!, 'http://localhost:3000').pathname
  await page.route(`**${posterPath}`, (route) => route.fulfill({ status: 404, body: 'missing test poster' }))
  const posterFailureResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === posterPath && response.status() === 404,
  )
  await page.reload()
  await posterFailureResponse
  await expect(posterImage).toHaveAttribute(
    'src',
    '/logos/bogus_symbol_logo_transparent.png',
  )
  await expect(posterImage).toBeVisible()
  await expect(page.locator('.storefront-hero-video-poster')).toHaveCSS('opacity', '1')
  await expect.poll(() => posterImage.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)

  await page.unrouteAll()
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      mainPage: {
        heroSection: {
          desktopVideo: desktopVideo.id,
          mobileVideo: desktopVideo.id,
          desktopPoster: poster.id,
          mobilePoster: poster.id,
        },
      },
    },
  })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('http://localhost:3000/en')
  await expect.poll(() => page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.1)
  const sharedVideoTime = await page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)
  await expect(page.locator('.storefront-hero-video-poster')).toHaveAttribute('data-playing', 'false')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.locator('video').evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(
    sharedVideoTime + 0.1,
  )
  await expect(page.locator('.storefront-hero-video-poster')).toHaveAttribute('data-playing', 'false')

  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      mainPage: {
        heroSection: {
          desktopVideo: null,
          mobileVideo: null,
          desktopPoster: null,
          mobilePoster: null,
        },
      },
    },
  })
  await page.goto('http://localhost:3000/en')
  await expect(page.locator('video')).toHaveCount(0)
  await expect(page.locator('.storefront-hero-video-poster img')).toHaveAttribute(
    'src',
    '/logos/bogus_symbol_logo_transparent.png',
  )
})
