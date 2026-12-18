import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { createRouteMetadata, getSeoConfig, storefrontLanguages } from '@/lib/seo'
import { isLocale, locales, storefrontCopy } from '../../locale'
import styles from './guide.module.css'

type PageProps = { params: Promise<{ locale: string }> }

const copy = {
  th: {
    title: 'ทอง 9K, 14K และ 18K',
    question: 'ต่างกันอย่างไร',
    lead: 'ตัวเลขหน้า K บอกสัดส่วนทองคำในโลหะผสม',
    detail: 'ยิ่งตัวเลขสูง ยิ่งมีทองคำมาก',
    mark: 'ตราความบริสุทธิ์',
    gold: 'ทองคำ',
    other: 'โลหะอื่น',
    note: 'ตัวเลขแสดงสัดส่วนโดยน้ำหนักตามค่าความบริสุทธิ์อ้างอิง',
    illustration: 'ภาพนี้ไม่แสดงสีจริงหรือการเรียงชั้นของโลหะในชิ้นงาน',
    source: 'ที่มา',
  },
  en: {
    title: 'How do 9K, 14K and 18K gold',
    question: 'differ?',
    lead: 'The number before K indicates the proportion of gold in the alloy.',
    detail: 'The higher the number, the more gold it contains.',
    mark: 'Fineness mark',
    gold: 'Gold',
    other: 'Other metals',
    note: 'Percentages are by weight, based on the reference fineness marks.',
    illustration:
      'The colours and divisions show proportions, not the actual colour or layers of metal in the piece.',
    source: 'Source',
  },
}

const samples = [
  { karat: '9K', fineness: 375 },
  { karat: '14K', fineness: 585 },
  { karat: '18K', fineness: 750 },
]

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
      <div className={styles.comparison}>
        {samples.map(({ karat, fineness }) => {
          const gold = `${fineness / 10}%`
          const other = `${(1000 - fineness) / 10}%`
          const id = `grade-${karat}`
          return (
            <section key={karat} className={styles.grade} aria-labelledby={id} tabIndex={0}>
              <div className={styles.identity}>
                <h2 id={id}>{karat}</h2>
                <p className={styles.stamp}>
                  {text.mark} <b>{fineness}</b>
                </p>
              </div>
              <div className={styles.composition} style={{ '--split': gold } as CSSProperties}>
                <div className={styles.bar} aria-hidden="true">
                  <div className={styles.gold} />
                  <div className={styles.other} />
                  <div className={styles.die}>
                    <svg viewBox="0 0 72 34" fill="none" strokeWidth="1.2" focusable="false">
                      <path
                        d="M10 2H62L70 10V24L62 32H10L2 24V10Z"
                        stroke="#fff3d1"
                        transform="translate(.8 1)"
                      />
                      <path d="M10 2H62L70 10V24L62 32H10L2 24V10Z" stroke="#79552c" />
                    </svg>
                    <span>{fineness}</span>
                  </div>
                </div>
                <div className={styles.labels}>
                  <p>
                    {text.gold} <strong>{gold}</strong>
                  </p>
                  <p>
                    {text.other} <strong>{other}</strong>
                  </p>
                </div>
              </div>
            </section>
          )
        })}
      </div>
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
