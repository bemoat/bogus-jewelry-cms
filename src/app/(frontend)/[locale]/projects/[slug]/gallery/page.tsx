import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import { isProjectRouteId } from '@/lib/projects/projectRouteId'
import { isLocale, type Locale } from '@/app/(frontend)/locale'
import { createRouteMetadata, getSeoConfig } from '@/lib/seo'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { HeroVideo } from '@/app/(frontend)/[locale]/HeroVideo'

import { ArrowLeft } from 'lucide-react'
import GalleryGridClient from './GalleryGridClient'

export const dynamic = 'force-dynamic'

const LINE_CONTACT_URL = 'https://lin.ee/qiRJtnY'
const localePath = (locale: Locale, path: string) => `/${locale}${path}`

type ProjectTag = string | number | { id?: string | number; title?: string | null }

interface PageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params
  if (!isLocale(localeParam) || !isProjectRouteId(slug)) notFound()
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'projects', where: { id: { equals: slug } }, depth: 2, locale: localeParam, limit: 1, overrideAccess: true })
  const project = docs[0]
  if (!project) return { title: localeParam === 'th' ? 'ไม่พบผลงาน | BOGUS Jewelry' : 'Not Found | BOGUS Jewelry', robots: { index: false, follow: false } }
  return createRouteMetadata(
    { path: `/${localeParam}/projects/${slug}/gallery`, title: `${project.title} ${localeParam === 'th' ? 'แกลเลอรี' : 'Gallery'}`, description: project.description?.slice(0, 160) || (localeParam === 'th' ? `ชมภาพผลงาน ${project.title} จาก BOGUS Jewelry` : `View ${project.title} by BOGUS Jewelry.`), publicReady: false },
    getSeoConfig(),
  )
}

export default async function ProjectGalleryPage({ params }: PageProps) {
  const { slug, locale: localeParam } = await params
  if (!isLocale(localeParam) || !isProjectRouteId(slug)) {
    notFound()
  }
  const locale: Locale = localeParam

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'projects',
    where: {
      id: {
        equals: slug,
      },
    },
    depth: 2,
    locale,
    limit: 1,
    overrideAccess: true,
  })

  const project = docs[0]
  if (!project) {
    notFound()
  }

  const getCategoryTitle = (cat: unknown) => {
    if (!cat) return 'Uncategorized'
    if (typeof cat === 'number' || typeof cat === 'string') return String(cat)
    if (typeof cat === 'object' && cat !== null && 'title' in cat) {
      return (cat as { title?: unknown }).title as string || 'Uncategorized'
    }
    return 'Uncategorized'
  }

  const getImageUrl = (image: unknown) => {
    if (!image) return null
    if (typeof image === 'object' && image !== null && 'url' in image) {
      const url = (image as { url?: unknown }).url
      return typeof url === 'string' && url.startsWith('/api/media/file/') ? url : null
    }
    return null
  }

  const heroVideoUrl = typeof project.heroVideo === 'object' && project.heroVideo?.mimeType?.startsWith('video/') ? getImageUrl(project.heroVideo) || '' : ''
  const coverImageUrl = project.coverImage && typeof project.coverImage === 'object' && project.coverImage.mimeType?.startsWith('image/') ? getImageUrl(project.coverImage) : null
  const hasVideo = !!heroVideoUrl
  const heroMediaUrl = hasVideo ? heroVideoUrl : coverImageUrl

  const images = Array.isArray(project.images)
    ? project.images.flatMap((image) => {
        const url = getImageUrl(image)
      const isCover = url === coverImageUrl || (
        typeof project.coverImage === 'object' && project.coverImage !== null &&
        typeof image === 'object' && image !== null && image.id === project.coverImage.id
      )
      return !isCover && url && typeof image === 'object' && image !== null && 'mimeType' in image && typeof image.mimeType === 'string' && image.mimeType.startsWith('image/')
        ? [{ url, width: image.width, height: image.height }]
        : []
      })
    : []

  const galleryImages = [
    ...(coverImageUrl && typeof project.coverImage === 'object' && project.coverImage !== null
      ? [{ url: coverImageUrl, width: project.coverImage.width, height: project.coverImage.height }]
      : []),
    ...images,
  ]

  return (
    <div className="storefront-project-gallery min-h-screen bg-[#FDFBF7] font-sans selection:bg-yellow-100 text-slate-800">
      {/* ==== Fullscreen Hero Media Section ==== */}
      <section className={hasVideo ? 'gallery-video-section' : 'relative h-[100dvh] min-h-[100dvh] w-full overflow-hidden bg-black'}>
        {/* Hero Video or Image */}
        <div className="absolute inset-0 z-0">
          {hasVideo ? (
            <HeroVideo desktopVideoUrl={heroVideoUrl} mobileVideoUrl={heroVideoUrl} desktopPosterUrl={coverImageUrl} mobilePosterUrl={coverImageUrl}
              gallery={typeof project.heroVideo === 'object' && project.heroVideo ? { width: project.heroVideo.width, height: project.heroVideo.height } : {}} />
          ) : heroMediaUrl ? (
            <div className="relative w-full h-full bg-[#24201b]">
              <Image
                src={heroMediaUrl}
                alt={project.title}
                fill
                priority
                className="object-cover object-center"
                sizes="100vw"
                unoptimized
              />
            </div>
          ) : (
            <div className="w-full h-full bg-stone-900 flex items-center justify-center text-stone-500">
              No Media
            </div>
          )}
          {/* Subtle overlay for text readability - mobile only */}
          <div className={hasVideo ? 'gallery-landscape-overlay absolute inset-0 bg-black/10 z-10 md:hidden' : 'absolute inset-0 bg-black/10 z-10 md:hidden'} />
        </div>

        {/* Scroll Indicator */}
        <div className={`${hasVideo ? 'gallery-landscape-indicator' : ''} absolute bottom-10 left-1/2 -translate-x-1/2 z-20 animate-pulse`}>
          <div className="w-[1px] h-16 bg-gradient-to-b from-white to-transparent" />
        </div>
      </section>

      <div className="container mx-auto px-4 pt-12 max-w-7xl">
        {/* ==== Header / Back Navigation ==== */}
        <nav aria-label="Back" className="mb-6 pt-2 md:pt-4">
          <Link
            href={localePath(locale, `/projects/${project.id}`)}
            className="group inline-flex items-center text-xs md:text-sm font-medium tracking-widest uppercase text-slate-400 hover:text-bronze transition-colors duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300" />
            {locale === 'th' ? 'กลับไปหน้ารายละเอียด' : 'Back to Details'}
          </Link>
        </nav>

        {/* ==== Project Header (Category & Title) ==== */}
        <div className="mb-8">
          <span className="text-yellow-600 font-bold tracking-widest uppercase text-xs md:text-sm mb-3 block">
            {getCategoryTitle(project.category)}
          </span>
          <h1 className="text-2xl sm:text-4xl font-serif text-slate-800 leading-tight">
            {project.title}
          </h1>
        </div>

      </div>

      {galleryImages.length > 0 && (
        <div className="w-full mb-12">
          <h2 className="container mx-auto px-4 max-w-7xl text-xs uppercase tracking-[0.2em] text-[#B19375] font-semibold mb-6">
            {locale === 'th' ? 'แกลเลอรีรูปภาพ' : 'Image Gallery'}
          </h2>
          <div className="px-3 md:px-6 lg:px-12 2xl:px-20">
            <GalleryGridClient locale={locale} images={galleryImages} title={project.title} hasCover={!!coverImageUrl} />
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 pb-12 max-w-7xl">
        {/* ==== Content Area (60:40) below Grid ==== */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 border-t border-stone-200/60 pt-8 mt-8">
          {/* Left Column: Description & Tags */}
          <div className="w-full lg:w-[60%] flex flex-col space-y-6">
            {project.description && (
              <p className="text-slate-600 font-light text-base md:text-lg leading-relaxed whitespace-pre-line">
                {project.description as string}
              </p>
            )}
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-4 border-t border-stone-200/60">
                {(project.tags as ProjectTag[]).map((tag) => (
                  <span
                    key={typeof tag === 'object' ? tag.id : tag}
                    className="text-[13px] uppercase tracking-widest text-[#B19375] font-medium"
                  >
                    #{typeof tag === 'object' ? tag.title : tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: CTA Button Only */}
          <div className="w-full lg:w-[40%] flex flex-col justify-start items-start">
            <div className="w-full max-w-sm sm:max-w-md">
              <a
                href={LINE_CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center w-full min-w-0 max-w-full [overflow-wrap:anywhere] bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white px-8 py-4 text-xs md:text-sm font-medium tracking-[0.2em] hover:-translate-y-1 transition-all duration-500 rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.2)] hover:border-bronze border border-slate-700/50 uppercase"
              >
                {locale === 'th' ? 'ปรึกษาและประเมินราคา' : 'Consultation and Pricing'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
