import { describe, expect, it } from 'vitest'
import { processMultipartFormdata } from '../../node_modules/payload/dist/uploads/fetchAPI-multipart/index.js'
import { maxMediaUploadBytes, mediaBodyParser } from '../../src/lib/mediaUploadLimits'

describe('Payload media upload limit', () => {
  it.each(['image/jpeg', 'video/mp4'])('accepts the boundary and rejects excess for %s', async (type) => {
    const requestFor = (size: number) => {
      const form = new FormData()
      form.append('file', new Blob([new Uint8Array(size)], { type }), 'sample')
      return new Request('http://localhost/api/media', { method: 'POST', body: form })
    }

    const result = await processMultipartFormdata({ options: mediaBodyParser, request: requestFor(maxMediaUploadBytes) })
    expect(result.error).toBeUndefined()
    expect(result.files?.file.size).toBe(maxMediaUploadBytes)
    await expect(
      processMultipartFormdata({ options: mediaBodyParser, request: requestFor(maxMediaUploadBytes + 1) }),
    ).rejects.toMatchObject({ status: 413 })
  })
})
