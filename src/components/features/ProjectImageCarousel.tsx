'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Image as ImageIcon, LayoutGrid } from 'lucide-react'
import type { Locale } from '@/app/(frontend)/locale'

export type ProjectGalleryItem = { url: string; kind: 'image' | 'video' }

interface ProjectImageCarouselProps {
  images: ProjectGalleryItem[]
  title: string
  projectId?: string | number
  locale?: Locale
}

function CarouselMedia({ media, alt, sizes, priority = false, className }: {
  media: ProjectGalleryItem
  alt: string
  sizes: string
  priority?: boolean
  className: string
}) {
  return media.kind === 'video' ? (
    <video src={media.url} muted autoPlay loop playsInline aria-label={alt} className={`absolute inset-0 w-full h-full ${className}`} />
  ) : (
    <Image src={media.url} alt={alt} fill priority={priority} className={className} sizes={sizes} draggable={false} unoptimized />
  )
}

const ProjectImageCarousel: React.FC<ProjectImageCarouselProps> = ({ images, title, projectId, locale = 'en' }) => {
  if (!images.length) return null
  const coverImage = images[0]
  const smallImages = images.slice(1, 5)
  const len = smallImages.length
  const getDesktopGridClasses = (length: number) => {
    if (length === 0) return { cover: 'col-span-4 row-span-2', small: [] }
    if (length === 1) return { cover: 'col-span-2 row-span-2', small: ['col-span-2 row-span-2'] }
    if (length === 2) return { cover: 'col-span-2 row-span-2', small: ['col-span-2 row-span-1', 'col-span-2 row-span-1'] }
    if (length === 3) return { cover: 'col-span-2 row-span-2', small: ['col-span-1 row-span-2', 'col-span-1 row-span-1', 'col-span-1 row-span-1'] }
    return { cover: 'col-span-2 row-span-2', small: ['col-span-1 row-span-1', 'col-span-1 row-span-1', 'col-span-1 row-span-1', 'col-span-1 row-span-1'] }
  }
  const desktopConfig = getDesktopGridClasses(len)
  const galleryUrl = projectId ? `/${locale}/projects/${projectId}/gallery` : null
  const coverBadgeAndButton = (
    <>
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 select-none">
        <div className="bg-black/60 text-white rounded-full px-3 py-1 flex items-center gap-1.5 text-xs font-semibold backdrop-blur-md border border-white/5"><ImageIcon className="w-3.5 h-3.5" /><span>{images.length} {locale === 'th' ? 'รูป' : 'Images'}</span></div>
      </div>
      {galleryUrl && <div className="absolute bottom-4 left-4 z-10"><Link href={galleryUrl} className="flex items-center gap-2 bg-black/75 hover:bg-black text-white rounded-lg px-4 py-2.5 text-xs lg:text-sm font-semibold backdrop-blur-md transition-all border border-white/10 shadow-lg hover:scale-[1.02] active:scale-[0.98]"><LayoutGrid className="w-4 h-4" /><span>{locale === 'th' ? 'เปิดแกลเลอรี' : 'Open Gallery'}</span></Link></div>}
    </>
  )
  const renderTile = (media: ProjectGalleryItem, alt: string, sizes: string, priority = false, animated = true) => (
    <CarouselMedia media={media} alt={alt} sizes={sizes} priority={priority} className={animated ? 'object-cover transition-transform duration-700 group-hover:scale-105' : 'object-cover'} />
  )

  return (
    <div className="w-full mb-12 lg:mb-20">
      <div className="hidden md:grid grid-cols-4 grid-rows-2 gap-1 aspect-[8/3] w-full relative overflow-hidden rounded-2xl bg-[#eee5d5] border border-slate-100">
        <div className={`${desktopConfig.cover} relative group overflow-hidden bg-[#eee5d5]`}>
          {galleryUrl ? <Link href={galleryUrl} className="block w-full h-full">{renderTile(coverImage, `${title} - Cover`, '(max-width: 768px) 100vw, 50vw', true)}</Link> : renderTile(coverImage, `${title} - Cover`, '(max-width: 768px) 100vw, 50vw', true, false)}
          {coverBadgeAndButton}
        </div>
        {smallImages.map((img, idx) => <div key={idx} className={`${desktopConfig.small[idx] || ''} relative group overflow-hidden bg-[#eee5d5]`}>
          {galleryUrl ? <Link href={galleryUrl} className="block w-full h-full">{renderTile(img, `${title} - Detail ${idx + 1}`, '25vw')}</Link> : renderTile(img, `${title} - Detail ${idx + 1}`, '25vw', false, false)}
        </div>)}
      </div>
      <div className="flex md:hidden flex-col w-full">
        <div className="w-full aspect-[4/3] relative overflow-hidden rounded-2xl bg-[#eee5d5] border border-slate-100 group">
          {galleryUrl ? <Link href={galleryUrl} className="block w-full h-full">{renderTile(coverImage, `${title} - Cover`, '100vw', true)}</Link> : renderTile(coverImage, `${title} - Cover`, '100vw', true, false)}
          {coverBadgeAndButton}
        </div>
        {len > 0 && <div className={`grid gap-1 mt-2 w-full ${len === 1 ? 'grid-cols-1' : len === 2 ? 'grid-cols-2' : len === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
          {smallImages.map((img, idx) => <div key={idx} className="relative aspect-square overflow-hidden rounded-xl bg-[#eee5d5] border border-slate-100 group">
            {galleryUrl ? <Link href={galleryUrl} className="block w-full h-full">{renderTile(img, `${title} - Detail ${idx + 1}`, '25vw')}</Link> : renderTile(img, `${title} - Detail ${idx + 1}`, '25vw', false, false)}
          </div>)}
        </div>}
      </div>
    </div>
  )
}

export default ProjectImageCarousel

export { ProjectImageCarousel }
