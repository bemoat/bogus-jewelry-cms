import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { notFound } from 'next/navigation'
import { isProjectRouteId } from '@/lib/projects/projectRouteId'
import { ArrowLeft } from 'lucide-react'
import ProjectImageCarousel, { type ProjectGalleryItem } from '@/components/features/ProjectImageCarousel'
import { translateSpec } from '@/utils/specs-i18n'
import { isLocale, type Locale } from '@/app/(frontend)/locale'
import { formatEnglishColoredStoneDisplay, formatEnglishDiamondStoneDisplay } from '@/lib/projects/formatEnglishDiamondStoneDisplay'
import { renderEnglishStackedStoneLines } from '@/lib/projects/renderEnglishStackedStoneLines'
import { GEMSTONE_CONSTANTS } from '@/constants/gemstones'
import type { Metadata } from 'next'
import { createRouteMetadata, getSeoConfig, publicMediaUrl, projectStructuredData, serializeJsonLd } from '@/lib/seo'
import type { Project } from '@/payload-types'
import { CustomerQuote } from './CustomerQuote'

export const dynamic = 'force-dynamic'

const LINE_CONTACT_URL = 'https://lin.ee/qiRJtnY'
const localePath = (locale: Locale, path: string) => `/${locale}${path}`

type StoneRecord = Record<string, unknown>

const getStoneString = (stone: StoneRecord, key: string): string => {
  const value = stone[key]
  return typeof value === 'string' ? value : ''
}

const getStoneId = (stone: StoneRecord): string | number | null => {
  const value = stone.id
  return typeof value === 'string' || typeof value === 'number' ? value : null
}

interface PageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug, locale } = await props.params
  if (!isLocale(locale) || !isProjectRouteId(slug)) notFound()
  const payload = await getPayload({ config: configPromise })
  const findTranslation = async (language: Locale) => {
    const result = await payload.find({
      collection: 'projects', where: { id: { equals: slug } }, locale: language,
      fallbackLocale: false, depth: 1, limit: 1, overrideAccess: true,
    })
    return result.docs[0]
  }
  const [project, other] = await Promise.all([findTranslation(locale), findTranslation(locale === 'en' ? 'th' : 'en')])
  if (!project) notFound()
  const ready = Boolean(project.title?.trim() && project.description?.trim())
  const config = getSeoConfig()
  return createRouteMetadata({
    path: '/' + locale + '/projects/' + slug,
    title: project.title || 'BOGUS Jewelry',
    description: project.description?.trim().slice(0, 160) || undefined,
    publicReady: ready,
    image: publicMediaUrl(project.coverImage, config),
    ...(ready && other?.title?.trim() && other.description?.trim() ? {
      languages: { en: '/en/projects/' + slug, th: '/th/projects/' + slug },
    } : {}),
  }, config)
}

export default async function ProjectDetailPage(props: PageProps) {
  const params = await props.params
  const { slug, locale: localeParam } = params
  if (!isLocale(localeParam)) {
    notFound()
  }
  if (!isProjectRouteId(slug)) notFound()
  const locale: Locale = localeParam

  const payload = await getPayload({ config: configPromise })

  // First try to find by string slug if we had one, else by ID
  let project: Project | null = null
  try {
    const result = await payload.find({
      collection: 'projects',
      where: {
        id: {
          equals: slug
        }
      },
      locale,
      depth: 2,
    })
    project = result.docs[0]
  } catch (error) {
    console.error('Error fetching project:', error)
  }

  if (!project) {
    notFound()
  }

  // Keep the original project fallback, but never borrow a quote or name from the other locale.
  const customerQuote = project.customerQuote?.message?.trim()
    ? await payload.find({
      collection: 'projects',
      where: { id: { equals: slug } },
      locale,
      fallbackLocale: false,
      depth: 0,
      limit: 1,
      select: { customerQuote: true },
    }).then(({ docs }) => docs[0]?.customerQuote)
    : undefined

  const getCategoryTitle = (cat: unknown) => {
    if (!cat) return 'Uncategorized'
    if (typeof cat === 'number' || typeof cat === 'string') return String(cat)
    if (typeof cat === 'object' && cat !== null && 'title' in cat) {
      return (cat as { title?: unknown }).title as string || 'Uncategorized'
    }
    return 'Uncategorized'
  }

  const getImageUrl = (image: unknown) => {
    if (!image) return '/images/placeholder.jpg'
    if (typeof image === 'number' || typeof image === 'string') return '/images/placeholder.jpg'
    if (typeof image === 'object' && image !== null && 'url' in image) {
      const url = (image as { url?: unknown }).url
      return typeof url === 'string' && url.startsWith('/api/media/file/') ? url : '/images/placeholder.jpg'
    }
    return '/images/placeholder.jpg'
  }

  const videoUrl = getImageUrl(project.heroVideo)
  const coverUrl = getImageUrl(project.coverImage)
  const images: ProjectGalleryItem[] = [
    ...(videoUrl !== '/images/placeholder.jpg' && typeof project.heroVideo === 'object' && project.heroVideo?.mimeType?.startsWith('video/')
      ? [{ url: videoUrl, kind: 'video' as const }]
      : []),
    ...(coverUrl !== '/images/placeholder.jpg' && project.coverImage && typeof project.coverImage === 'object' && project.coverImage.mimeType?.startsWith('image/')
      ? [{ url: coverUrl, kind: 'image' as const }]
      : []),
    ...(Array.isArray(project.images)
      ? project.images.flatMap((image) => {
          const url = getImageUrl(image)
          return url !== '/images/placeholder.jpg' && typeof image === 'object' && image !== null && image.mimeType?.startsWith('image/')
            ? [{ url, kind: 'image' as const }]
            : []
        }).filter((image) => image.url !== coverUrl)
      : []),
  ]

  const formatCaratWeight = (caratWeight?: string | null): string => {
    if (!caratWeight) return ''
    const val = parseFloat(caratWeight)
    if (isNaN(val)) return caratWeight
    return val.toFixed(2)
  }

  const renderStoneText = (
    stone: StoneRecord,
    locale: 'th' | 'en',
    options?: { englishStackedLayout?: boolean },
  ): React.ReactNode => {
    const gemstone = getStoneString(stone, 'gemstone')
    const shape = getStoneString(stone, 'shape')
    const colorHue = getStoneString(stone, 'colorColoredStoneHue')
    const colorTone = getStoneString(stone, 'colorColoredStoneTone')
    const colorSaturation = getStoneString(stone, 'colorColoredStoneSaturation')
    const formattedWeight = formatCaratWeight(getStoneString(stone, 'caratWeight'))
    const isDiamond = gemstone === 'natural-diamond' || gemstone === 'cvd-diamond'
    const shapeEn = shape ? translateSpec(shape, 'en') : ''
    const shapeTh = shape ? translateSpec(shape, 'th') : ''

    if (isDiamond) {
      const typeTh = gemstone === 'natural-diamond' ? 'เพชรธรรมชาติ' : 'เพชร Lab-Grown'

      if (locale === 'th') {
        const line1 = [typeTh, shapeTh].filter(Boolean).join(' ')
        const line2 = formattedWeight ? `น้ำหนัก ${formattedWeight} กะรัต` : ''

        return (
          <span className="block">
            <span className="block">{line1}</span>
            {line2 && <span className="block text-[14px] text-stone-500 font-light mt-0.5">{line2}</span>}
          </span>
        )
      } else {
        const { cutLine, typeLine, weightLine } = formatEnglishDiamondStoneDisplay({
          shape,
          gemstone,
          caratWeight: getStoneString(stone, 'caratWeight'),
        })

        return renderEnglishStackedStoneLines({
          line1: cutLine,
          line2: typeLine,
          line3: weightLine,
        })
      }
    } else {
      const gemName = gemstone ? translateSpec(gemstone, locale) : ''
      const colorParts = [
        colorHue ? translateSpec(colorHue, locale) : '',
        colorTone ? translateSpec(colorTone, locale) : '',
        colorSaturation ? translateSpec(colorSaturation, locale) : '',
      ].filter(Boolean)
      const colorText = colorParts.join(' ')

      if (locale === 'th') {
        const line1 = [gemName, shapeTh].filter(Boolean).join(' ')
        const line2Parts = []
        if (formattedWeight) line2Parts.push(`น้ำหนัก ${formattedWeight} กะรัต`)
        if (colorText) line2Parts.push(`สี ${colorText}`)
        const line2 = line2Parts.join(' ')

        return (
          <span className="block">
            <span className="block">{line1}</span>
            {line2 && <span className="block text-[14px] text-stone-500 font-light mt-0.5">{line2}</span>}
          </span>
        )
      } else if (options?.englishStackedLayout) {
        const { cutLine, gemLine, weightLine } = formatEnglishColoredStoneDisplay({
          shape,
          gemstone,
          caratWeight: getStoneString(stone, 'caratWeight'),
          colorHue,
          colorTone,
          colorSaturation,
        })

        return renderEnglishStackedStoneLines({
          line1: cutLine,
          line2: gemLine,
          line3: weightLine,
        })
      } else {
        const line1 = [shapeEn, gemName].filter(Boolean).join(' ')
        const line2Parts = []
        if (formattedWeight) line2Parts.push(`${formattedWeight} CT`)
        if (colorText) line2Parts.push(colorText)
        const line2 = line2Parts.join(', ')

        return (
          <span className="block">
            <span className="block">{line1}</span>
            {line2 && <span className="block text-[14px] text-stone-500 font-light mt-0.5">{line2}</span>}
          </span>
        )
      }
    }
  }

  const renderGiaTable = (stone: StoneRecord, locale: 'th' | 'en') => {
    const gemstone = getStoneString(stone, 'gemstone')
    const colorDiamond = getStoneString(stone, 'colorDiamond')
    const clarityDiamond = getStoneString(stone, 'clarityDiamond')
    const cutGrading = getStoneString(stone, 'cutGrading')
    const caratWeight = getStoneString(stone, 'caratWeight')
    const isDiamond = gemstone === 'natural-diamond' || gemstone === 'cvd-diamond'
    if (!isDiamond) return null

    const has4Cs = colorDiamond || clarityDiamond || cutGrading
    if (!has4Cs) return null

    const formattedWeight = formatCaratWeight(caratWeight)
    const weight = formattedWeight ? `${formattedWeight} ${locale === 'th' ? 'ct' : 'CT'}` : '-'
    const color = colorDiamond || '-'
    const clarity = clarityDiamond || '-'
    const cut = cutGrading || '-'

    return (
      <div className="mt-2.5 border border-stone-200/80 rounded-xl overflow-hidden font-sans text-xs shadow-sm max-w-md w-full bg-white/60">
        <div className="grid grid-cols-4 bg-stone-50/80 text-stone-500 font-semibold border-b border-stone-200/60 py-2 text-center uppercase tracking-wider text-[10px] md:text-[11px]">
          <div>{locale === 'th' ? 'น้ำหนัก' : 'Carat'}</div>
          <div>{locale === 'th' ? 'เกรดสี' : 'Color'}</div>
          <div>{locale === 'th' ? 'ความสะอาด' : 'Clarity'}</div>
          <div>{locale === 'th' ? 'เจียระไน' : 'Cut'}</div>
        </div>
        <div className="grid grid-cols-4 text-slate-800 py-2.5 text-center font-serif text-[13px] md:text-sm">
          <div className="border-r border-stone-100">{weight}</div>
          <div className="border-r border-stone-100">{color}</div>
          <div className="border-r border-stone-100">{clarity}</div>
          <div>{cut}</div>
        </div>
      </div>
    )
  }

  // New array-based structure logic handled inline below
  const renderStoneDetails = (stone: StoneRecord) => {
    const shape = getStoneString(stone, 'shape')
    const gemstone = getStoneString(stone, 'gemstone')
    const settingStyle = getStoneString(stone, 'settingStyle')
    const caratWeight = getStoneString(stone, 'caratWeight')
    const cutGrading = getStoneString(stone, 'cutGrading')
    const colorDiamond = getStoneString(stone, 'colorDiamond')
    const colorHue = getStoneString(stone, 'colorColoredStoneHue')
    const colorTone = getStoneString(stone, 'colorColoredStoneTone')
    const colorSaturation = getStoneString(stone, 'colorColoredStoneSaturation')
    const clarityDiamond = getStoneString(stone, 'clarityDiamond')
    const clarityColoredStone = getStoneString(stone, 'clarityColoredStone')
    const origin = getStoneString(stone, 'origin')
    const treatmentDiamond = getStoneString(stone, 'treatmentDiamond')
    const treatmentColoredStone = getStoneString(stone, 'treatmentColoredStone')
    const shapeName = shape ? translateSpec(shape, 'en') : ''
    const gemName = gemstone ? translateSpec(gemstone, locale) : ''
    const setting =
      settingStyle && settingStyle !== 'other'
        ? translateSpec(settingStyle, 'en')
        : ''

    const details: { label: string; value: string }[] = []

    const addDetail = (labelTh: string, labelEn: string, value: string | undefined | null) => {
      if (value && value !== '-' && value !== 'none' && value !== 'undefined') {
        details.push({ label: locale === 'th' ? labelTh : labelEn, value })
      }
    }

    addDetail('น้ำหนัก', 'Weight', caratWeight ? `${formatCaratWeight(caratWeight)} ct` : null)

    // 1. Cut
    addDetail('การเจียระไน', 'Cut', cutGrading)

    // 2. Color
    if (colorDiamond) {
      addDetail('สี (น้ำ)', 'Color', colorDiamond)
    } else {
      const colorParts = [colorHue, colorTone, colorSaturation].filter(Boolean)
      if (colorParts.length > 0) addDetail('สี', 'Color', colorParts.join(' '))
    }

    // 3. Clarity
    if (clarityDiamond) {
      addDetail('ความสะอาด', 'Clarity', clarityDiamond)
    } else if (clarityColoredStone) {
      const typeVal = clarityColoredStone.toUpperCase()
      const resolvedType = (GEMSTONE_CONSTANTS.CLARITY.COLORED_STONE as Record<string, string>)[typeVal] || clarityColoredStone
      if (resolvedType) addDetail('ความสะอาด', 'Clarity', resolvedType.split(' (')[0])
    }

    // 4. Origin
    addDetail('แหล่งกำเนิด', 'Origin', origin)

    // 5. Treatment
    if (treatmentDiamond) {
      addDetail('การปรับปรุง', 'Treatment', treatmentDiamond)
    } else if (treatmentColoredStone) {
      const tObj = GEMSTONE_CONSTANTS.TREATMENT.COLORED_STONE.find((t) => t.key === treatmentColoredStone)
      const treatmentVal = tObj ? (locale === 'th' ? tObj.label_th : tObj.value) : treatmentColoredStone
      addDetail('การปรับปรุง', 'Treatment', treatmentVal)
    }

    return (
      <div key={getStoneId(stone) ?? `${shapeName}-${gemName}`} className="flex flex-col space-y-3 bg-stone-50/60 p-4 rounded-xl border border-stone-200/50">
        <span className="text-slate-800 font-serif text-[17px] md:text-lg leading-tight font-medium">
          {shapeName} {shapeName && gemName ? ' ' : ''}{gemName} {setting && `- ${setting} Setting`}
        </span>
        {details.length > 0 && (
          <div className="grid grid-cols-1 gap-y-1.5">
            {details.map((d, i) => (
              <div key={i} className="flex items-baseline gap-2 text-[13px] md:text-sm">
                <span className="text-stone-400 font-medium min-w-[85px]">{d.label}</span>
                <span className="text-slate-600">{d.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const seoConfig = getSeoConfig()
  const structuredData = project.description?.trim() && projectStructuredData(
    '/' + locale + '/projects/' + slug, project.title, project.description,
    publicMediaUrl(project.coverImage, seoConfig), seoConfig,
  )

  const hasDetailValue = (value: unknown): value is string =>
    typeof value === 'string' && value.trim().length > 0
  const visibleStones = (items: StoneRecord[] | null | undefined) =>
    (items ?? []).filter((stone) => stone && [
      'gemstone', 'shape', 'caratWeight', 'colorColoredStoneHue',
      'colorColoredStoneTone', 'colorColoredStoneSaturation',
      'colorDiamond', 'clarityDiamond', 'cutGrading',
    ].some((key) => hasDetailValue(stone[key])))
  const mainStones = visibleStones(project.mainStones)
  const sideStones = visibleStones(project.sideStones)
  const stones = visibleStones(project.stones)
  const detailRows = [
(hasDetailValue(project.material) && (
                <div key="project.material" className="flex justify-between items-baseline py-1.5 border-b border-stone-100/50">
                  <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">{locale === 'th' ? 'วัสดุตัวเรือน' : 'Material'}</span>
                  <span className="text-slate-800 font-serif text-base text-right">
                    {translateSpec(project.material as string, locale)}
                  </span>
                </div>
              )),
(hasDetailValue(project.chainDetails?.chainStyle) && (
                <div key="project.chainDetails?.chainStyle" className="flex justify-between items-baseline py-1.5 border-b border-stone-100/50">
                  <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">{locale === 'th' ? 'รูปแบบสร้อย' : 'Chain Style'}</span>
                  <span className="text-slate-800 font-serif text-base text-right">
                    {translateSpec(project.chainDetails?.chainStyle ?? '', locale)}
                  </span>
                </div>
              )),
(hasDetailValue(project.chainDetails?.chainLength) && (
                <div key="project.chainDetails?.chainLength" className="flex justify-between items-baseline py-1.5 border-b border-stone-100/50">
                  <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">{locale === 'th' ? 'ความยาวสร้อย' : 'Chain Length'}</span>
                  <span className="text-slate-800 font-serif text-base text-right">
                    {project.chainDetails?.chainLength}
                  </span>
                </div>
              )),
(hasDetailValue(project.chainDetails?.chainWidth) && (
                <div key="project.chainDetails?.chainWidth" className="flex justify-between items-baseline py-1.5 border-b border-stone-100/50">
                  <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">{locale === 'th' ? 'ขนาดความกว้าง' : 'Chain Width'}</span>
                  <span className="text-slate-800 font-serif text-base text-right">
                    {project.chainDetails?.chainWidth}
                  </span>
                </div>
              )),
(mainStones.map((stone, i) => {
                const hasSideStones = sideStones.length > 0
                const mainStoneLabel = hasSideStones
                  ? (locale === 'th' ? 'อัญมณีหลัก' : 'Center Stone')
                  : (locale === 'th' ? 'อัญมณี' : 'Gemstone')
                return (
                  <div key={`main-${i}`} className="flex flex-col py-2.5 border-b border-stone-100/50">
                    <div className="flex justify-between items-baseline w-full">
                      <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">
                        {mainStoneLabel}
                      </span>
                      <span className="text-slate-800 font-serif text-base text-right max-w-[70%]">
                        {renderStoneText(stone, locale, { englishStackedLayout: true })}
                      </span>
                    </div>
                    {renderGiaTable(stone, locale)}
                  </div>
                )
              })),
(stones.map((stone, i) => {
                return (
                  <div key={`stone-${i}`} className="flex flex-col py-2.5 border-b border-stone-100/50">
                    <div className="flex justify-between items-baseline w-full">
                      <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">
                        {locale === 'th' ? 'รายละเอียดอัญมณี' : 'Stone Details'}
                      </span>
                      <span className="text-slate-800 font-serif text-base text-right max-w-[70%]">
                        {renderStoneText(stone, locale)}
                      </span>
                    </div>
                    {renderGiaTable(stone, locale)}
                  </div>
                )
              })),
(sideStones.map((stone, i) => {
                const hasMainStones = mainStones.length > 0
                const sideStoneLabel = hasMainStones
                  ? (locale === 'th' ? 'อัญมณีรอง' : 'Accent Stones')
                  : (locale === 'th' ? 'อัญมณี' : 'Gemstone')
                return (
                  <div key={`side-${i}`} className="flex flex-col py-2.5 border-b border-stone-100/50">
                    <div className="flex justify-between items-baseline w-full">
                      <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">
                        {sideStoneLabel}
                      </span>
                      <span className="text-slate-800 font-serif text-base text-right max-w-[70%]">
                        {renderStoneText(stone, locale)}
                      </span>
                    </div>
                    {renderGiaTable(stone, locale)}
                  </div>
                )
              })),
(hasDetailValue(project.totalCaratWeight) &&
               mainStones.length > 0 &&
               sideStones.length > 0 && (
                <div key="project.totalCaratWeight" className="flex justify-between items-baseline py-1.5 border-b border-stone-100/50">
                  <span className="text-[13px] uppercase tracking-widest text-stone-400 font-medium">
                    {locale === 'th' ? 'น้ำหนักกะรัตรวมสุทธิ (tcw)' : 'Total Carat Weight (tcw)'}
                  </span>
                  <span className="text-slate-800 font-serif text-base text-right">
                    {project.totalCaratWeight} {locale === 'th' ? 'กะรัต' : 'ct'}
                  </span>
                </div>
              ))
  ].flat().filter(Boolean)


  return (
    <div className="storefront-project-detail min-h-screen bg-[#FDFBF7] font-sans selection:bg-yellow-100">
      {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />}
      <div className="container mx-auto px-4 pt-24 pb-8 max-w-7xl">
        {/* ==== Header / Back Navigation ==== */}
        <nav aria-label="Back" className="mb-4 pt-2 md:pt-6">
          <Link
            href={localePath(locale, "/projects")}
            className="group inline-flex items-center text-xs md:text-sm font-medium tracking-widest uppercase text-slate-400 hover:text-bronze transition-colors duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300" />
            {locale === 'th' ? 'กลับสู่หน้าผลงานทั้งหมด' : 'Back to Projects'}
          </Link>
        </nav>
        {/* ==== Hero Media Section (Full Width) ==== */}
        <div className="w-full mb-8 lg:mb-12">
          <ProjectImageCarousel images={images} title={project.title} projectId={project.id} locale={locale} />
        </div>

        {/* ==== Main Content Area (60:40 on Desktop) ==== */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 mt-0 lg:mt-8">
          {/* Left Column: Project Info (60%) */}
          <div className="w-full lg:w-[60%] flex flex-col space-y-6">
            <div>
              <span className="text-yellow-600 font-bold tracking-widest uppercase text-xs md:text-sm mb-3 block">
                {getCategoryTitle(project.category)}
              </span>
              <h1
                className="text-2xl sm:text-4xl font-serif text-slate-800 leading-tight mb-4"
                title={project.title}
              >
                {project.title}
              </h1>
            </div>

            {project.description && (
              <p className="text-slate-600 font-light text-base md:text-lg leading-relaxed whitespace-pre-line">
                {project.description as string}
              </p>
            )}

            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-4 border-t border-stone-200/60">
                {project.tags.map((tag: number | { id: number; title: string }) => (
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

          {/* Right Column: Project Details & CTA (40%) */}
          <div className="w-full lg:w-[40%] flex flex-col space-y-6">
            {detailRows.length > 0 && (
            <div className="flex flex-col w-full bg-white/40 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/80 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] ring-1 ring-stone-900/5 text-left transition-all duration-500 hover:bg-white/50 space-y-4">
              <h2 className="text-base uppercase tracking-widest text-[#B19375] font-semibold border-b border-stone-200/60 pb-3 mb-2">
                {locale === 'th' ? 'รายละเอียดงานสั่งทำ' : 'Project Details'}
              </h2>

              {React.Children.toArray(detailRows)}
            </div>
            )}

            <CustomerQuote locale={locale} quote={customerQuote} />

            {/* CTA Button */}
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
        {/* ==================================== */}

      </div>
    </div>
  )
}
