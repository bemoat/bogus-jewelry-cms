type PayloadGetHandler<Context> = (request: Request, context: Context) => Promise<Response>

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
