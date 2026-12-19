import { notFound } from 'next/navigation'

import { createRouteMetadata, getSeoConfig, storefrontLanguages } from '@/lib/seo'
import { isLocale, locales, storefrontCopy } from '../../locale'
import BespokeImage from './BespokeImage'
import { bespokeAssetKeys, bespokeAssets, bespokeCopy } from './bespoke-data'
import styles from './bespoke.module.css'

const LINE_CONTACT_URL = 'https://lin.ee/qiRJtnY'

type PageProps = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = bespokeCopy[locale]
  return createRouteMetadata({
    path: `/${locale}/how-to-custom-order`,
    title: storefrontCopy[locale].bespoke,
    description: `${copy.title} · ${copy.subtitle}`,
    publicReady: true,
    languages: storefrontLanguages('/how-to-custom-order'),
  }, getSeoConfig())
}

export default async function BespokePage({ params }: PageProps) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = bespokeCopy[locale]

  return (
    <article className={styles.page}>
      <header className={styles.intro}>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>
      <ol className={styles.timeline}>
        {copy.steps.map(([title, description, imageLabel], index) => {
          const key = bespokeAssetKeys[index]
          return (
            <li key={key} className={styles.step}>
              <div className={styles.text}>
                <h2>{title}</h2>
                <p>{description}</p>
                {index === 2 && (
                  <div className={styles.sizing}>
                    <div><strong>{copy.sizing[0]}</strong><p>{copy.sizing[1]}</p></div>
                    <div><strong>{copy.sizing[2]}</strong><p>{copy.sizing[3]}</p></div>
                  </div>
                )}
              </div>
              <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <BespokeImage assetKey={key} src={bespokeAssets[key]} label={imageLabel} slot={copy.slot} />
            </li>
          )
        })}
      </ol>
      <section className={styles.cta}>
        <h2>{copy.ctaTitle}</h2>
        <a href={LINE_CONTACT_URL} target="_blank" rel="noopener noreferrer">{copy.cta}</a>
      </section>
    </article>
  )
}
