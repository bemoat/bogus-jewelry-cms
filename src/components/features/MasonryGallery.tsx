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

const MasonryGallery = ({ locale, projects, title, description, categories = [], prioritizeFirst = false, homeFeatured = false }: MasonryGalleryProps) => {
  const [activePage, setActivePage] = useState(0)
  const [filterCategory, setFilterCategory] = useState<number | string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const copy = listingCopy[locale]
  const galleryDescription = description === undefined ? copy.description : description

  const filteredProjects = projects.filter(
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
    <section className="py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-serif text-slate-800 mb-4">{title ?? copy.title}</h2>
          {galleryDescription && <p className="text-slate-500 font-light mb-8">{galleryDescription}</p>}
          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap justify-center gap-4" aria-label={copy.allCategories}>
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

        <div className="lg:hidden columns-1 md:columns-2 gap-6 space-y-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.id} locale={locale} project={project} priority={prioritizeFirst && index === 0} />
            ))}
          </AnimatePresence>
          {filteredProjects.length === 0 && (
            <p className="text-center text-slate-400 col-span-full py-10">{copy.noProjects}</p>
          )}
        </div>

        <div className="hidden lg:block relative">
          {filteredProjects.length > 0 ? (
            <>
              <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-12"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {pages.map((pageProjects, pageIndex) => (
                  <div key={pageIndex} className="min-w-full snap-center px-4">
                    {homeFeatured ? (
                      <div className="grid grid-cols-3 items-start gap-6">
                        {[0, 1, 2].map((column) => (
                          <div key={column} className="min-w-0">
                            {pageProjects.map((project, index) =>
                              index % 3 === column ? (
                                <ProjectCard key={project.id} locale={locale} project={project} homeFeaturedIndex={index} priority={prioritizeFirst && pageIndex === 0 && index === 0} />
                              ) : null,
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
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
