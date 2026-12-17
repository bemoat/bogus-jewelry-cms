import { describe, expect, it } from 'vitest'
import { processMultipartFormdata } from '../../node_modules/payload/dist/uploads/fetchAPI-multipart/index.js'
import { maxMediaUploadBytes, mediaBodyParser } from '../../src/lib/mediaUploadLimits'

describe('Payload media upload limit', () => {
  it.each(['image/jpeg', 'video/mp4'])('accepts the boundary and rejects excess for %s', async (type) => {
    const requestFor = (size: number) => {
      const boundary = 'media-test-boundary'
      const header = new TextEncoder().encode(
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="sample"\r\nContent-Type: ${type}\r\n\r\n`,
      )
      const footer = new TextEncoder().encode(`\r\n--${boundary}--\r\n`)
      let remaining = size
      let started = false
      const body = new ReadableStream<Uint8Array>({
        pull(controller) {
          if (!started) {
            started = true
            controller.enqueue(header)
          } else if (remaining > 0) {
            const length = Math.min(remaining, 64 * 1024)
            remaining -= length
            controller.enqueue(new Uint8Array(length))
          } else {
            controller.enqueue(footer)
            controller.close()
          }
        },
      })
      return new Request('http://localhost/api/media', {
        method: 'POST',
        headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
        body,
        duplex: 'half',
      } as RequestInit)
    }

    const result = await processMultipartFormdata({ options: mediaBodyParser, request: requestFor(maxMediaUploadBytes) })
    expect(result.error).toBeUndefined()
    expect(result.files?.file.size).toBe(maxMediaUploadBytes)
    await expect(
      processMultipartFormdata({ options: mediaBodyParser, request: requestFor(maxMediaUploadBytes + 1) }),
    ).rejects.toMatchObject({ status: 413 })
  })
})
