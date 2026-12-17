import { describe, expect, it, vi } from 'vitest'

import { withLocalMediaFileRangeFallback, withPublicImageCache } from '../../src/lib/payload/mediaFileGetHandler'

describe('public media image caching', () => {
  const request = new Request('http://localhost/api/media/file/ring.webp')

  it('caches successful image responses briefly without changing their body', async () => {
    const handler = withPublicImageCache(async () => new Response('image bytes', {
      headers: { 'Content-Type': 'image/webp' },
    }))
    const response = await handler(request, {})
    expect(response.headers.get('cache-control')).toBe('public, max-age=60')
    expect(await response.text()).toBe('image bytes')
  })

  it('preserves existing cache policy and leaves errors, video and cookies uncached', async () => {
    for (const [status, headers, expected] of [
      [200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store' }, 'private, no-store'],
      [404, { 'Content-Type': 'image/jpeg' }, null],
      [200, { 'Content-Type': 'video/mp4' }, null],
      [200, { 'Content-Type': 'image/jpeg', 'Set-Cookie': 'session=test' }, null],
    ] as const) {
      const response = await withPublicImageCache(async () => new Response('body', { status, headers }))(request, {})
      expect(response.headers.get('cache-control')).toBe(expected)
      expect(response.status).toBe(status)
    }
  })
})

describe('withLocalMediaFileRangeFallback', () => {
  it('removes range requests only in local development', async () => {
    const context = { params: Promise.resolve({ slug: ['media', 'file', 'hero.mp4'] }) }
    const handler = vi.fn(
      async (request: Request, _context: typeof context) => new Response(request.headers.get('range')),
    )
    const request = new Request('http://localhost/api/media/file/hero.mp4', {
      headers: { range: 'bytes=4096-8191' },
    })

    const developmentResponse = await withLocalMediaFileRangeFallback(handler, true)(request, context)
    expect(await developmentResponse.text()).toBe('')
    expect(handler.mock.calls.at(-1)?.[1]).toBe(context)

    const productionResponse = await withLocalMediaFileRangeFallback(handler, false)(request, context)
    expect(await productionResponse.text()).toBe('bytes=4096-8191')
    expect(handler.mock.calls.at(-1)?.[0]).toBe(request)
  })

  it('leaves requests without a range unchanged in development', async () => {
    const context = { params: Promise.resolve({ slug: ['media', 'file', 'hero.mp4'] }) }
    const handler = vi.fn(async (_request: Request, _context: typeof context) => new Response('ok'))
    const request = new Request('http://localhost/api/media/file/hero.mp4')

    await withLocalMediaFileRangeFallback(handler, true)(request, context)

    expect(handler.mock.calls[0]?.[0]).toBe(request)
  })
})
