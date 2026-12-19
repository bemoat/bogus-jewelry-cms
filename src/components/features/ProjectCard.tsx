'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Locale } from '@/app/(frontend)/locale'

interface ProjectCardProps {
  locale: Locale
  priority?: boolean
  homeFeaturedIndex?: number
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

const featuredFrames = [
  'lg:aspect-[4/5]',
  'lg:aspect-square',
  'lg:aspect-[3/4]',
] as const

const ProjectCard = ({ locale, project, priority = false, homeFeaturedIndex }: ProjectCardProps) => (
  <Link href={`/${locale}/projects/${project.id}`} aria-label={locale === 'th' ? `${project.title} — ดูรายละเอียดผลงาน` : `${project.title} — view project`} className="block w-full mb-6 break-inside-avoid">
    <article
      className="group relative w-full rounded-xl overflow-hidden transition-transform duration-300 hover:-translate-y-1"
    >
      <div className={`relative w-full bg-[#eee5d5] ${homeFeaturedIndex === undefined ? '' : `lg:overflow-hidden ${featuredFrames[homeFeaturedIndex % featuredFrames.length]}`}`}>
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={project.coverAlt || project.title}
            width={project.coverWidth && project.coverHeight ? project.coverWidth : 500}
            height={project.coverWidth && project.coverHeight ? project.coverHeight : 600}
            className={`w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110 ${homeFeaturedIndex === undefined ? '' : 'lg:h-full object-center'}`}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            unoptimized
          />
        ) : (
          <div
            className={`flex aspect-[5/6] w-full items-center justify-center bg-stone-200 ${homeFeaturedIndex === undefined ? '' : 'lg:aspect-auto lg:h-full'}`}
            role="img"
            aria-label={`Image unavailable for ${project.title}`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6">
          <div className="transform translate-y-0 lg:translate-y-4 lg:group-hover:translate-y-0 transition-transform duration-300 delay-75">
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
        </div>
      </div>
    </article>
  </Link>
)

export default ProjectCard
