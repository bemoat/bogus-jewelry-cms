type PayloadGetHandler<Context> = (request: Request, context: Context) => Promise<Response>

export function withPublicImageCache<Context>(
  handler: PayloadGetHandler<Context>,
): PayloadGetHandler<Context> {
  return async (request, context) => {
    const response = await handler(request, context)
    if (
      response.status !== 200 ||
      !response.headers.get('content-type')?.toLowerCase().startsWith('image/') ||
      response.headers.has('set-cookie') ||
      response.headers.has('cache-control')
    ) return response

    const headers = new Headers(response.headers)
    headers.set('Cache-Control', 'public, max-age=60')
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }
}

export function withLocalMediaFileRangeFallback<Context>(
  handler: PayloadGetHandler<Context>,
  isDevelopment = process.env.NODE_ENV === 'development',
): PayloadGetHandler<Context> {
  return (request, context) => {
    if (!isDevelopment || !request.headers.has('range')) return handler(request, context)

    const headers = new Headers(request.headers)
    headers.delete('range')
    return handler(new Request(request.url, { method: request.method, headers }), context)
  }
}
