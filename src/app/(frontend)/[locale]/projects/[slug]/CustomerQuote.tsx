import type { Locale } from '@/app/(frontend)/locale'
import type { Project } from '@/payload-types'

import styles from './customerQuote.module.css'

type CustomerQuoteProps = {
  locale: Locale
  quote?: Project['customerQuote']
}

export function CustomerQuote({ locale, quote }: CustomerQuoteProps) {
  const message = quote?.message?.trim()
  if (!message) return null

  const attribution = quote?.attribution?.trim()

  return (
    <figure className={styles.card} lang={locale} aria-labelledby="customer-quote-label">
      <span className={styles.mark} aria-hidden="true">“</span>
      <div className={styles.copy}>
        <p id="customer-quote-label" className={styles.label}>
          {locale === 'th' ? 'เสียงจากลูกค้า' : 'Client Note'}
        </p>
        <blockquote className={styles.quote}>{message}</blockquote>
      </div>
      {attribution && <figcaption className={styles.attribution}>{attribution}</figcaption>}
    </figure>
  )
}
