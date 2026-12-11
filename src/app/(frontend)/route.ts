import { defaultLocale } from './locale'

export function GET(request: Request) {
  const { search } = new URL(request.url)

  return new Response(null, {
    status: 307,
    headers: { Location: `/${defaultLocale}${search}` },
  })
}
