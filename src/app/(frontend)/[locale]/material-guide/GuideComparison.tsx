import type { CSSProperties } from 'react'
import type { Locale } from '../../locale'
import { grades } from './guide-data'
import ShadePicker from './ShadePicker'
import styles from './guide.module.css'

const copy = {
  th: {
    group: 'เลือกเฉดทอง',
    gold: 'ทองคำ',
    other: 'อัลลอย',
    mark: 'ตราความบริสุทธิ์',
    visual: 'เฉดภาพใช้เพื่ออธิบายเท่านั้น ไม่ใช่สีจริงของชิ้นงาน',
  },
  en: {
    group: 'Choose a gold shade',
    gold: 'Gold',
    other: 'Alloy',
    mark: 'Fineness mark',
    visual: 'Illustrative shades only, not actual colours of a piece.',
  },
} as const
export default function GuideComparison({ locale }: { locale: Locale }) {
  const text = copy[locale]
  return (
    <div className={styles.shadeGuide}>
      <ShadePicker label={text.group} />
      <p className={styles.shadeNote}>{text.visual}</p>
      <div className={styles.comparison}>
        {grades.map(({ karat, fineness }) => {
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
    </div>
  )
}
