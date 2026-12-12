import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const isMediaFile = request.nextUrl.pathname.startsWith('/api/media/file/')
  if (process.env.NODE_ENV !== 'development' || !isMediaFile || !request.headers.has('range')) {
    return NextResponse.next()
  }

  // The local Miniflare R2 adapter ignores range options but still returns 206,
  // with the start of the file for every requested range. Serve the full object
  // in development, matching the legacy local R2 handler, so browsers can play it.
  const headers = new Headers(request.headers)
  headers.delete('range')
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: '/api/media/file/:path*',
}
