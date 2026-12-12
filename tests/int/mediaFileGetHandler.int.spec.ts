import { describe, expect, it, vi } from 'vitest'

import { withLocalMediaFileRangeFallback } from '../../src/lib/payload/mediaFileGetHandler'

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
