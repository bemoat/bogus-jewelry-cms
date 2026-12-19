import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@/payload.config'
import type { Category, Media, Project, Tag } from '@/payload-types'
import { createRouteMetadata, getSeoConfig, storefrontLanguages } from '@/lib/seo'
import { isLocale, storefrontCopy } from '../../locale'
import MasonryGallery from '@/components/features/MasonryGallery'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ locale: string }> }

type ProjectCardData = {
  id: number | string
  title: string
  description: string
  category: string
  categoryId: number | string | null
  tags: string[]
  coverImage: string | null
  coverAlt?: string
  coverWidth?: number | null
  coverHeight?: number | null
  images: string[]
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const copy = storefrontCopy[locale]
  return createRouteMetadata(
    {
      path: `/${locale}/projects`,
      title: copy.projects,
      description: copy.projectsDescription,
      publicReady: true,
      languages: storefrontLanguages('/projects'),
    },
    getSeoConfig(),
  )
}

function relationshipTitle(value: number | Category | Tag | null | undefined): string {
  if (!value) return ''
  if (typeof value === 'number') return String(value)
  return value.title || ''
}

function mediaUrl(value: number | Media | null | undefined): string {
  if (!value || typeof value === 'number') return ''
  return value.url || ''
}

function mediaImageUrl(value: number | Media | null | undefined): string | null {
  if (!value || typeof value === 'number' || !value.mimeType?.startsWith('image/')) return null
  const url = mediaUrl(value)
  return url.startsWith('/api/media/file/') ? url : null
}

function relationshipId(value: number | Category | null | undefined): number | string | null {
  if (!value) return null
  return typeof value === 'number' ? value : value.id
}

export default async function ProjectsPage({ params }: PageProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const payload = await getPayload({ config })
  const [projectsResult, categoriesResult, tagsResult] = await Promise.all([
    payload.find({
      collection: 'projects',
      limit: 100,
      depth: 2,
      sort: ['sortOrder', '-createdAt'],
      locale,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'categories',
      limit: 100,
      depth: 0,
      sort: 'title',
      locale,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'tags',
      limit: 100,
      depth: 0,
      sort: 'title',
      locale,
      overrideAccess: true,
    }),
  ])

  const allProjects: Project[] = [...projectsResult.docs]
  let nextPage = projectsResult.nextPage
  while (nextPage) {
    const result = await payload.find({
      collection: 'projects', limit: 100, page: nextPage, depth: 2,
      sort: ['sortOrder', '-createdAt'], locale, overrideAccess: true,
    })
    allProjects.push(...result.docs)
    nextPage = result.nextPage
  }

  const projects: ProjectCardData[] = allProjects.map((project: Project) => ({
    id: project.id,
    title: project.title,
    description: project.description || '',
    category: relationshipTitle(project.category),
    categoryId: relationshipId(project.category),
    tags: project.tags?.map((tag) => relationshipTitle(tag)).filter(Boolean) || [],
    coverImage: mediaImageUrl(project.coverImage),
    coverAlt: typeof project.coverImage === 'object' ? project.coverImage?.alt?.trim() : undefined,
    coverWidth: typeof project.coverImage === 'object' ? project.coverImage?.width : null,
    coverHeight: typeof project.coverImage === 'object' ? project.coverImage?.height : null,
    images: project.images?.map((image) => mediaUrl(image)).filter(Boolean) || [],
  }))

  const categories = categoriesResult.docs.map((category: Category) => ({
    id: category.id,
    title: category.title,
  }))
  const tags = tagsResult.docs.map((tag: Tag) => ({ id: tag.id, title: tag.title }))

  return (
    <div className="storefront-projects min-h-screen bg-[#FDFBF7] selection:bg-yellow-100 pb-20">
      <h1 className="storefront-visually-hidden">{storefrontCopy[locale].projects}</h1>
      <MasonryGallery staggered locale={locale} projects={projects} categories={categories} tags={tags} prioritizeFirst />
    </div>
  )
}
