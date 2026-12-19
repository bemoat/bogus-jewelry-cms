'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Locale } from '@/app/(frontend)/locale'

interface ProjectCardProps {
  locale: Locale
  priority?: boolean
  staggeredIndex?: number
  compactIndex?: number
  closer?: boolean
  frameHeight?: number
  photoFirst?: boolean
  fullSpan?: boolean
  project: {
    id: number | string
    title: string
    category: string
    tags?: string[]
    coverImage: string | null
    coverAlt?: string
    coverWidth?: number | null
    coverHeight?: number | null
  }
}

const staggeredFrames = [
  'lg:aspect-[4/5]',
  'lg:aspect-square',
  'lg:aspect-[3/4]',
] as const

const compactFrames = ['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]'] as const

const ProjectCard = ({ locale, project, priority = false, staggeredIndex, compactIndex, closer = false, frameHeight, photoFirst = false, fullSpan = false }: ProjectCardProps) => (
  <Link href={`/${locale}/projects/${project.id}`} aria-label={locale === 'th' ? `${project.title} — ดูรายละเอียดผลงาน` : `${project.title} — view project`} className={`group/link block w-full break-inside-avoid focus-visible:outline-2 focus-visible:outline-offset-2 ${closer || photoFirst ? 'no-underline mb-3' : compactIndex === undefined ? 'mb-6' : 'mb-3 no-underline'}`}>
    <article
      className={`group relative w-full rounded-xl overflow-hidden transition-transform duration-300 hover:-translate-y-1 ${closer ? 'flex items-center gap-3 bg-stone-100 max-lg:block max-lg:bg-transparent' : ''}`}
    >
      <div style={frameHeight ? { aspectRatio: 1 / frameHeight } : undefined} className={`relative bg-[#eee5d5] ${closer ? 'w-2/5 max-w-48 shrink-0 aspect-square overflow-hidden max-lg:w-full max-lg:max-w-none max-lg:aspect-[5/4]' : photoFirst ? (fullSpan ? 'w-full aspect-[5/4] lg:aspect-[2/1] max-h-[32rem] overflow-hidden' : 'w-full aspect-[4/5] overflow-hidden') : 'w-full'} ${closer || photoFirst ? '' : compactIndex !== undefined ? `overflow-hidden ${compactFrames[compactIndex % compactFrames.length]}` : staggeredIndex === undefined ? '' : `lg:overflow-hidden ${staggeredFrames[staggeredIndex % staggeredFrames.length]}`}`}>
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={project.coverAlt || project.title}
            width={project.coverWidth && project.coverHeight ? project.coverWidth : 500}
            height={project.coverWidth && project.coverHeight ? project.coverHeight : 600}
            className={`w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110 ${closer || photoFirst || compactIndex !== undefined ? 'h-full object-center' : staggeredIndex === undefined ? '' : 'lg:h-full object-center'}`}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            unoptimized
          />
        ) : (
          <div
            className={`flex aspect-[5/6] w-full items-center justify-center bg-stone-200 ${closer || photoFirst || compactIndex !== undefined ? 'aspect-auto h-full' : staggeredIndex === undefined ? '' : 'lg:aspect-auto lg:h-full'}`}
            role="img"
            aria-label={`Image unavailable for ${project.title}`}
          />
        )}
        {compactIndex === undefined && !closer && !photoFirst && <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6 ${staggeredIndex !== undefined ? 'lg:group-focus-visible/link:opacity-100' : ''}`}>
          <div className={`transform translate-y-0 lg:translate-y-4 lg:group-hover:translate-y-0 transition-transform duration-300 delay-75 ${staggeredIndex !== undefined ? 'lg:group-focus-visible/link:translate-y-0' : ''}`}>
            <span className="text-yellow-400 text-xs font-bold tracking-widest uppercase mb-2 block">
              {project.category}
            </span>
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {project.tags.map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="text-[10px] uppercase tracking-wider text-white/90 border border-white/20 bg-black/20 backdrop-blur-sm px-2 py-1 rounded-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div className="flex justify-between items-end">
              <h3 className="text-white font-serif text-xl leading-tight max-w-[85%]">{project.title}</h3>
              <span className="bg-white/20 backdrop-blur-md p-2 rounded-full text-white shrink-0" aria-hidden="true">
                <ArrowUpRight size={20} />
              </span>
            </div>
          </div>
        </div>}
      </div>
      {(compactIndex !== undefined || closer || photoFirst) && (
        <div className={`min-w-0 px-2 py-2 text-slate-900 ${closer ? 'flex-1' : ''} ${compactIndex !== undefined || closer || fullSpan ? 'hidden lg:block' : ''}`}>
          <h3 className={`font-serif text-base leading-5 break-words ${closer ? '' : photoFirst ? 'break-words' : 'line-clamp-2 h-10'}`}>{project.title}</h3>
          <p className="mt-1 h-4 truncate text-xs leading-4 text-slate-600">{project.category}</p>
        </div>
      )}
    </article>
  </Link>
)

export default ProjectCard
