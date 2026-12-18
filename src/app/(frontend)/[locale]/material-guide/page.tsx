import { notFound } from 'next/navigation'

import { createRouteMetadata, getSeoConfig, storefrontLanguages } from '@/lib/seo'
import { isLocale, locales, storefrontCopy } from '../../locale'
import styles from './guide.module.css'
import GuideComparison from './GuideComparison'

type PageProps = { params: Promise<{ locale: string }> }

const copy = {
  th: {
    source: 'ที่มา',
    title: 'ทอง 9K, 14K และ 18K',
    question: 'ต่างกันอย่างไร',
    lead: 'ตัวเลขหน้า K บอกสัดส่วนทองคำในโลหะผสม',
    detail: 'ยิ่งตัวเลขสูง ยิ่งมีทองคำมาก',
    note: 'ตัวเลขแสดงสัดส่วนโดยน้ำหนักตามค่าความบริสุทธิ์อ้างอิง',
    illustration: 'แท่งส่วนผสมแสดงสัดส่วน เฉดหลังผสมเป็นภาพประกอบและไม่ใช่สีจริงของชิ้นงาน',
  },
  en: {
    source: 'Source',
    title: 'How do 9K, 14K and 18K gold',
    question: 'differ?',
    lead: 'The number before K indicates the proportion of gold in the alloy.',
    detail: 'The higher the number, the more gold it contains.',
    note: 'Percentages are by weight, based on the reference fineness marks.',
    illustration:
      'The composition divisions show proportions. The finished shade is illustrative and does not show the actual colour of a piece.',
  },
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const text = copy[locale]
  return createRouteMetadata(
    {
      path: `/${locale}/material-guide`,
      title: `${text.title} ${text.question}`,
      description: `${text.lead} ${text.detail}`,
      publicReady: true,
      languages: storefrontLanguages('/material-guide'),
    },
    getSeoConfig(),
  )
}

export default async function MaterialGuide({ params }: PageProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const text = copy[locale]

  return (
    <article className={styles.guide}>
      <header className={styles.intro}>
        <p className={styles.category} lang="en">
          {storefrontCopy[locale].materialGuide}
        </p>
        <h1>
          {text.title} <span>{text.question}</span>
        </h1>
        <p className={styles.lead}>
          {text.lead} <span>{text.detail}</span>
        </p>
      </header>
      <GuideComparison locale={locale} />
      <div className={styles.notes}>
        <p>
          {text.note} <span>{text.illustration}</span>
        </p>
        <p>
          {text.source}{' '}
          <a
            lang="en"
            href="https://www.theassayoffice.co.uk/our-services/hallmarking/gold-assay-and-hallmarking/"
          >
            Birmingham Assay Office
          </a>
        </p>
      </div>
    </article>
  )
}
