import config from '@payload-config'
import '@payloadcms/next/css'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes'
import { withLocalMediaFileRangeFallback, withPublicImageCache } from '@/lib/payload/mediaFileGetHandler'

type PayloadRouteContext = { params: Promise<{ slug?: string[] }> }
type PayloadRouteHandler = (request: Request, context: PayloadRouteContext) => Promise<Response>

const mapMediaFileSlug = (handler: PayloadRouteHandler): PayloadRouteHandler =>
  (request, { params }) =>
    handler(request, {
      params: params.then(({ slug }) => ({ slug: ['media', 'file', ...(slug ?? [])] })),
    })

export const GET = withPublicImageCache(withLocalMediaFileRangeFallback(mapMediaFileSlug(REST_GET(config))))
export const POST = mapMediaFileSlug(REST_POST(config))
export const DELETE = mapMediaFileSlug(REST_DELETE(config))
export const PATCH = mapMediaFileSlug(REST_PATCH(config))
export const PUT = mapMediaFileSlug(REST_PUT(config))
export const OPTIONS = mapMediaFileSlug(REST_OPTIONS(config))
