import type { CSSProperties } from 'react'
import type { Locale } from '../../locale'
import {
  examples,
  grades,
  metalNames,
  shades,
  sources,
  type Fineness,
  type Metal,
  type Shade,
} from './guide-data'
import ShadePicker from './ShadePicker'
import styles from './guide.module.css'

const copy = {
  th: {
    group: 'เลือกเฉดทอง',
    composition: 'ส่วนผสม',
    finished: 'ตัวอย่างเฉดหลังผสม',
    mark: 'ตราความบริสุทธิ์',
    weight: 'สัดส่วนโดยน้ำหนักรวมของเนื้อโลหะ',
    visual: 'เฉดภาพใช้เพื่ออธิบายเท่านั้น ไม่ใช่สีจริงของชิ้นงานหรือสีของ Bogus',
    reference: 'ส่วนผสมย่อยเป็นตัวอย่างจากแหล่งอ้างอิง ไม่ใช่สูตรของ Bogus',
    source: 'ที่มา',
    nickelFree: 'ตัวอย่างชนิดแพลเลเดียม ไม่มีนิกเกิล',
  },
  en: {
    group: 'Choose a gold shade',
    composition: 'Composition',
    finished: 'Illustrative finished shade',
    mark: 'Fineness mark',
    weight: 'Percentages by total alloy weight',
    visual: 'Illustrative shades only, not actual colours of a piece or of Bogus.',
    reference: 'Detailed compositions are source examples, not Bogus formulas.',
    source: 'Source',
    nickelFree: 'Nickel-free palladium example',
  },
} as const

function CompositionSample({
  locale,
  shade,
  fineness,
}: {
  locale: Locale
  shade: Shade
  fineness: Fineness
}) {
  const text = copy[locale]
  const example = examples[shade][fineness]
  const gold = fineness / 10
  const segments: { metal: Metal; percent: number }[] = [
    { metal: 'gold', percent: gold },
    ...(example?.components ?? [{ metal: 'alloy' as const, percent: 100 - gold }]),
  ]
  const source = example ? sources[example.source] : undefined
  return (
    <div className={styles.samples} data-shade={shade}>
      <div className={styles.sampleHeading}>
        <span>{text.composition}</span>
        <small>{text.weight}</small>
      </div>
      <div className={styles.stack} aria-hidden="true">
        {segments.map(({ metal, percent }) => (
          <span
            key={metal}
            className={styles.segment}
            data-metal={metal}
            style={{ width: `${percent}%` }}
          />
        ))}
      </div>
      <ul className={styles.legend} aria-label={text.weight}>
        {segments.map(({ metal, percent }) => (
          <li key={metal}>
            <span className={styles.swatch} data-metal={metal} aria-hidden="true" />
            <span>
              {metalNames[locale][metal]} <strong>{percent}%</strong>
            </span>
          </li>
        ))}
      </ul>
      {source && (
        <p className={styles.citation}>
          {text.source}{' '}
          <a href={source.url} lang="en">
            {source.name}
          </a>
          {example?.nickelFree && <> · {text.nickelFree}</>}
        </p>
      )}
      <div className={styles.finishedLabel}>{text.finished}</div>
      <div className={styles.finishedBar} aria-hidden="true" />
    </div>
  )
}

export default function GuideComparison({ locale }: { locale: Locale }) {
  const text = copy[locale]
  return (
    <div className={styles.shadeGuide}>
      <ShadePicker label={text.group} />
      <div className={styles.shadeNote}>
        <p>{text.visual}</p>
        <p>{text.reference}</p>
      </div>
      <div className={styles.comparison}>
        {grades.map(({ karat, fineness }) => (
          <section key={karat} className={styles.grade} aria-labelledby={`grade-${karat}`}>
            <div className={styles.identity}>
              <h2 id={`grade-${karat}`}>{karat}</h2>
              <p className={styles.stamp}>
                {text.mark} <b>{fineness}</b>
              </p>
            </div>
            <CompositionSample locale={locale} fineness={fineness} shade="champagne" />
            {shades.slice(1).map((shade) => (
              <CompositionSample key={shade} locale={locale} fineness={fineness} shade={shade} />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
