import type { CSSProperties } from 'react'
import type { Locale } from '../../locale'
import { alloyFixture, grades, metalNames, shades, type Metal } from './gold-alloy.fixture'
import ShadePicker from './ShadePicker'
import styles from './guide.module.css'

const copy = {
  th: {
    group: 'เลือกเฉดทอง',
    gold: 'ทองคำ',
    other: 'โลหะอื่น',
    mark: 'ตราความบริสุทธิ์',
    weight: 'เปอร์เซ็นต์โดยน้ำหนักรวมของเนื้อโลหะ',
    warning: 'ข้อมูลสมมติเพื่อทดสอบเท่านั้น ไม่ใช่สูตรจริงหรือข้อมูลสินค้า Bogus',
    visual: 'เฉดภาพใช้เพื่ออธิบายเท่านั้น ไม่ใช่สีจริงของชิ้นงาน',
  },
  en: {
    group: 'Choose a gold shade',
    gold: 'Gold',
    other: 'Other metals',
    mark: 'Fineness mark',
    weight: 'Percentages by total alloy weight',
    warning: 'Fictional test data only. Not real formulas or Bogus product information.',
    visual: 'Illustrative shades only, not actual colours of a piece.',
  },
} as const
export default function GuideComparison({ locale }: { locale: Locale }) {
  const text = copy[locale]
  return (
    <div className={styles.shadeGuide}>
      <ShadePicker label={text.group} />
      <div className={styles.shadeNote}>
        <p>
          <strong>{text.warning}</strong>
        </p>
        <p>{text.visual}</p>
      </div>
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
                <div className={styles.formulas}>
                  {shades.map((shade) => {
                    const alloy = alloyFixture[shade][fineness]
                    return (
                      <div key={shade} className={styles.formula} data-shade={shade}>
                        <p>
                          <strong>{text.warning}</strong>
                        </p>
                        <p>
                          {text.weight} ·{' '}
                          {(Object.entries(alloy) as [Metal, number][])
                            .map(
                              ([metal, amount]) =>
                                `${metalNames[locale][metal]} (${metal}) ${amount}%`,
                            )
                            .join(' / ')}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
