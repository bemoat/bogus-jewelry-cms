import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { getSeoConfig } from '@/lib/seo'
import { isLocale, storefrontCopy } from '../locale'
import { StorefrontNavbar } from '../navbar'
import { HomepageLoadingExperience } from './HomepageLoadingExperience'
import '../styles.css'

export const dynamic = 'force-dynamic'

const headingFont = localFont({
  src: '../fonts/CormorantGaramond-VariableFont_wght.ttf',
  weight: '300 700',
  display: 'swap',
  variable: '--font-storefront',
  adjustFontFallback: 'Times New Roman',
})

const seo = getSeoConfig()
const description = seo.description || 'Bespoke jewelry and gemstone designs by BOGUS Jewelry.'
const siteName = seo.siteName || 'BOGUS Jewelry'

export const metadata: Metadata = {
  description,
  ...(seo.siteUrl ? { metadataBase: seo.siteUrl } : {}),
  robots: { index: false, follow: false },
  title: { default: siteName, template: `%s | ${siteName}` },
}

export default async function StorefrontLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return (
    <html lang={locale}>
      <body className={`storefront ${headingFont.variable}`}>
        <HomepageLoadingExperience>
          <StorefrontNavbar locale={locale} />
          <main>{children}</main>
          <footer className="storefront-footer">
            © {new Date().getFullYear()} Bogus. {storefrontCopy[locale].rights}
          </footer>
        </HomepageLoadingExperience>
      </body>
    </html>
  )
}
