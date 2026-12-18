import type { Locale } from '../../locale'
import { grades } from './guide-data'
import styles from './guide.module.css'

const copy = {
  th: { gold: 'ทองคำ', alloy: 'อัลลอย', mark: 'ตราความบริสุทธิ์' },
  en: { gold: 'Gold', alloy: 'Alloy', mark: 'Fineness mark' },
}

export default function GuideComparison({ locale }: { locale: Locale }) {
  const text = copy[locale]
  return (
    <div className={styles.comparison}>
      {grades.map(({ karat, fineness }) => {
        const gold = fineness / 10
        return (
          <section key={karat} className={styles.grade} aria-labelledby={`grade-${karat}`}>
            <div className={styles.identity}>
              <h2 id={`grade-${karat}`}>{karat}</h2>
              <p className={styles.stamp}>
                {text.mark} <b>{fineness}</b>
              </p>
            </div>
            <div className={styles.samples}>
              <div className={styles.stack} aria-hidden="true">
                <span className={styles.gold} style={{ width: `${gold}%` }} />
                <span className={styles.alloy} style={{ width: `${100 - gold}%` }} />
              </div>
              <div className={styles.legend}>
                <span>
                  {text.gold} <strong>{gold}%</strong>
                </span>
                <span>
                  {text.alloy} <strong>{100 - gold}%</strong>
                </span>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
