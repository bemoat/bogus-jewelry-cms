'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ProjectCard from './ProjectCard'
import type { Locale } from '@/app/(frontend)/locale'

interface Project {
  id: number | string
  title: string
  description: string
  category: string
  categoryId: number | string | null
  tags?: string[]
  coverImage: string | null
  coverAlt?: string
  coverWidth?: number | null
  coverHeight?: number | null
  images: string[]
}

interface MasonryGalleryProps {
  locale: Locale
  prioritizeFirst?: boolean
  homeFeatured?: boolean
  staggered?: boolean
  projects: Project[]
  title?: string
  description?: string | null
  categories?: { id: number | string; title: string }[]
  tags?: { id: number | string; title: string }[]
}

const listingCopy = {
  en: {
    title: 'OUR WORKS',
    description: 'Explore our collection of bespoke creations',
    allCategories: 'All Categories',
    noProjects: 'No projects found matching filters.',
  },
  th: {
    title: 'OUR WORKS',
    description: 'Explore our collection of bespoke creations',
    allCategories: 'All Categories',
    noProjects: 'No projects found matching filters.',
  },
} satisfies Record<Locale, Record<string, string>>

const MasonryGallery = ({ locale, projects, title, description, categories = [], prioritizeFirst = false, homeFeatured = false, staggered = false }: MasonryGalleryProps) => {
  const [activePage, setActivePage] = useState(0)
  const [filterCategory, setFilterCategory] = useState<number | string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const copy = listingCopy[locale]
  const galleryDescription = description === undefined ? copy.description : description

  const visibleProjects = homeFeatured ? projects.slice(0, 9).filter((project) => Boolean(project.coverImage)) : projects
  const filteredProjects = visibleProjects.filter(
    (project) => filterCategory === null || project.categoryId === filterCategory,
  )
  const pageSize = 15
  const pages = Array.from({ length: Math.ceil(filteredProjects.length / pageSize) }, (_, index) =>
    filteredProjects.slice(index * pageSize, (index + 1) * pageSize),
  )

  useEffect(() => {
    setActivePage(0)
    scrollContainerRef.current?.scrollTo({ left: 0 })
  }, [filterCategory])

  useEffect(() => {
    if (!staggered || homeFeatured) return
    const mobile = window.matchMedia('(max-width: 767px)')
    const resetMobileFilter = () => {
      if (mobile.matches) setFilterCategory(null)
    }
    resetMobileFilter()
    mobile.addEventListener('change', resetMobileFilter)
    return () => mobile.removeEventListener('change', resetMobileFilter)
  }, [staggered, homeFeatured])

  const renderStaggered = (items: Project[], pageIndex: number) => {
    const completeCount = items.length - (items.length % 3)
    const tail = items.slice(completeCount)
    const rows = completeCount / 3
    const heights = [1.25, 1, 4 / 3]
    const beforeLast = [0, 1, 2].map((column) =>
      Array.from({ length: Math.max(0, rows - 1) }, (_, row) => heights[(column + row) % 3])
        .reduce((sum, height) => sum + height, 0),
    )
    const balanceLast = rows > 1 && rows % 3 !== 0
    const target = Math.max(...beforeLast) + 1.1
    return (
      <div className="space-y-6">
        {completeCount > 0 && (
          <div className="grid grid-cols-3 items-start gap-6">
            {[0, 1, 2].map((column) => (
              <div key={column} className="min-w-0">
                {items.slice(0, completeCount).map((project, index) =>
                  index % 3 === column ? (
                    <ProjectCard key={project.id} locale={locale} project={project}
                      staggeredIndex={(column + Math.floor(index / 3)) % 3}
                      frameHeight={rows === 1 ? 1.25 : balanceLast && Math.floor(index / 3) === rows - 1 ? target - beforeLast[column] : undefined}
                      priority={prioritizeFirst && pageIndex === 0 && index === 0} />
                  ) : null,
                )}
              </div>
            ))}
          </div>
        )}
        {tail.length > 0 && (
          <div className="grid grid-cols-2 gap-6">
            {tail.map((project) => (
              <div key={project.id} className={tail.length === 1 ? 'col-span-2' : ''}>
                <ProjectCard locale={locale} project={project}
                  staggeredIndex={homeFeatured ? 0 : undefined}
                  frameHeight={homeFeatured ? (tail.length === 1 ? 0.4 : 0.8) : undefined}
                  photoFirst={!homeFeatured} fullSpan={tail.length === 1} />
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const renderCompact = (items: Project[]) => {
    const pairedCount = items.length - (items.length % 2)
    const balancedCount = pairedCount - (pairedCount % 4)
    return (
      <div className="space-y-3 lg:hidden">
        <div className="grid grid-cols-2 items-start gap-3">
          {[0, 1].map((column) => (
            <div key={column} className="min-w-0">
              {items.slice(0, pairedCount).map((project, index) =>
                index % 2 === column ? (
                  <ProjectCard key={project.id} locale={locale} project={project}
                    compactIndex={index >= balancedCount ? 0 : column === Math.floor(index / 2) % 2 ? 1 : 2}
                    priority={prioritizeFirst && index === 0} />
                ) : null,
              )}
            </div>
          ))}
        </div>
        {items.length % 2 === 1 && (
          <ProjectCard locale={locale} project={items[items.length - 1]}
            photoFirst fullSpan />
        )}
      </div>
    )
  }

  const handleScroll = () => {
    const container = scrollContainerRef.current
    if (!container) return
    setActivePage(Math.round(container.scrollLeft / container.offsetWidth))
  }

  const scrollToPage = (index: number) => {
    const container = scrollContainerRef.current
    if (!container) return
    container.scrollTo({ left: container.offsetWidth * index, behavior: 'smooth' })
  }

  return (
    <section className={homeFeatured ? 'pt-10 pb-0 overflow-hidden' : staggered ? 'overflow-hidden pt-[120px] pb-20 lg:pt-[140px]' : 'py-20 overflow-hidden'}>
      <div className={homeFeatured || staggered
        ? 'w-full px-4 md:px-6 lg:px-8 2xl:px-10 min-[2400px]:px-12'
        : 'container mx-auto px-4'}>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className={staggered && !homeFeatured ? 'text-center mb-7 lg:mb-[52px] flex flex-col items-center gap-6 lg:gap-10' : 'text-center mb-10'}
        >
          <h2 className={`text-3xl md:text-4xl font-serif text-slate-800 ${staggered && !homeFeatured ? 'mb-0' : 'mb-4'} ${homeFeatured || staggered ? 'italic' : ''}`}>{title ?? copy.title}</h2>
          {galleryDescription && <p className={`text-slate-500 font-light ${staggered && !homeFeatured ? 'm-0' : 'mb-8'}`}>{galleryDescription}</p>}
          {categories.length > 0 && (
            <div className={`${staggered && !homeFeatured ? 'hidden md:flex' : 'flex mt-8'} flex-wrap justify-center gap-4`} aria-label={copy.allCategories}>
              <button
                type="button"
                aria-pressed={filterCategory === null}
                onClick={() => setFilterCategory(null)}
                className={`px-6 py-2.5 rounded-full text-xs font-semibold tracking-[0.15em] uppercase transition-all duration-300 border ${
                  filterCategory === null
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/10'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-800 hover:shadow-md'
                }`}
              >
                {copy.allCategories}
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={filterCategory === category.id}
                  onClick={() => setFilterCategory(category.id)}
                  className={`px-6 py-2.5 rounded-full text-xs font-semibold tracking-[0.15em] uppercase transition-all duration-300 border ${
                    filterCategory === category.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/10'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-800 hover:shadow-md'
                  }`}
                >
                  {category.title}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {homeFeatured || staggered ? renderCompact(filteredProjects) : (
          <div className="lg:hidden columns-1 md:columns-2 gap-6 space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <ProjectCard key={project.id} locale={locale} project={project} priority={prioritizeFirst && index === 0} />
              ))}
            </AnimatePresence>
          </div>
        )}
        {filteredProjects.length === 0 && (
          <p className="text-center text-slate-400 col-span-full py-10 lg:hidden">{copy.noProjects}</p>
        )}

        <div className="hidden lg:block relative">
          {homeFeatured ? renderStaggered(filteredProjects, 0) : filteredProjects.length > 0 ? (
            <>
              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className={`flex overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-12 ${staggered ? '' : '-mx-4 px-4'}`}
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {pages.map((pageProjects, pageIndex) => (
                  <div key={pageIndex} className={`min-w-full snap-center ${staggered ? '' : 'px-4'}`}>
                    {staggered ? renderStaggered(pageProjects, pageIndex) : (
                      <div className="columns-3 gap-6 space-y-6">
                        {pageProjects.map((project, index) => (
                          <ProjectCard key={project.id} locale={locale} project={project} priority={prioritizeFirst && pageIndex === 0 && index === 0} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {pages.length > 1 && (
                <div className="flex justify-center gap-3 mt-4">
                  {pages.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => scrollToPage(index)}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        activePage === index ? 'bg-yellow-600 w-8' : 'bg-slate-200 hover:bg-slate-300'
                      }`}
                      aria-label={`Go to page ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-slate-400">{copy.noProjects}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default MasonryGallery
