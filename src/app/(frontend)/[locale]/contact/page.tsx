import { createRouteMetadata, getSeoConfig, storefrontLanguages } from '@/lib/seo'
import localFont from 'next/font/local'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'

import { isLocale, locales, storefrontCopy } from '../../locale'

export const dynamic = 'force-dynamic'

const contactItalicFont = localFont({
  src: '../../fonts/CormorantGaramond-Italic-VariableFont_wght.ttf',
  weight: '300 700',
  style: 'italic',
  display: 'swap',
  variable: '--font-storefront-contact-italic',
})

const LINE_CONTACT_URL = 'https://lin.ee/qiRJtnY'
const INSTAGRAM_URL = 'https://www.instagram.com/bogus.diamond/'
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61559385571267'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return createRouteMetadata({
    path: '/' + locale + '/contact',
    title: storefrontCopy[locale].contactLink,
    description: locale === 'th' ? 'ติดต่อ BOGUS Jewelry เพื่อสอบถามงานเครื่องประดับสั่งทำ' : 'Contact BOGUS Jewelry to inquire about bespoke jewelry.',
    publicReady: true,
    languages: storefrontLanguages('/contact'),
  }, getSeoConfig())
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const copy = storefrontCopy[locale]

  return (
    <section className="storefront-contact">
      <div className="storefront-contact-card">
        <Image
          className="storefront-contact-logo"
          src="/logos/nav_logo_black.png"
          alt="Bogus Jewelry"
          width={1166}
          height={422}
          unoptimized
          priority
        />
        <span className="storefront-contact-divider" aria-hidden="true" />
        <h1 className={`${contactItalicFont.variable} storefront-contact-heading`} >
          {copy.contactLink}
        </h1>
        <nav className="storefront-contact-actions" aria-label={copy.contactChannels}>
          <a
            className="storefront-contact-action"
            href={LINE_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
              <path
                d="M12 3.5c-5.25 0-9.5 3.34-9.5 7.45 0 3.68 3.2 6.78 7.55 7.45.44.07.66.41.55.83l-.32 1.19c-.11.4.15.57.51.4 3.68-1.74 6.1-3.37 7.86-5.44 1.31-1.51 2.35-3.12 2.35-5.43 0-4.11-4.25-7.45-9.5-7.45Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <text
                x="12"
                y="12.5"
                fill="currentColor"
                fontSize="5"
                fontWeight="600"
                textAnchor="middle"
              >
                LINE
              </text>
            </svg>
            <span lang="en">LINE</span>
            <ArrowUpRight
              aria-hidden="true"
              className="storefront-contact-arrow"
              size={17}
              strokeWidth={1.5}
            />
          </a>
          <a
            className="storefront-contact-action"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
              <rect
                x="3.5"
                y="3.5"
                width="17"
                height="17"
                rx="5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" />
              <circle cx="17.5" cy="6.8" r="1.05" fill="currentColor" />
            </svg>
            <span lang="en">Instagram</span>
            <ArrowUpRight
              aria-hidden="true"
              className="storefront-contact-arrow"
              size={17}
              strokeWidth={1.5}
            />
          </a>
          <a
            className="storefront-contact-action"
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
              <path
                fill="currentColor"
                d="M13.42 21v-8.19h2.75l.41-3.2h-3.16V7.57c0-.93.26-1.57 1.59-1.57h1.69V3.14C16.41 3.05 15.38 3 14.18 3c-2.5 0-4.21 1.53-4.21 4.34v2.27H7.14v3.2h2.83V21h3.45Z"
              />
            </svg>
            <span lang="en">Facebook</span>
            <ArrowUpRight
              aria-hidden="true"
              className="storefront-contact-arrow"
              size={17}
              strokeWidth={1.5}
            />
          </a>
        </nav>
      </div>

      <nav className="storefront-contact-bottom-nav" aria-label={copy.contactNavigation}>
        <Link href={`/${locale}`}>{copy.contactHome}</Link>
        <Link href={`/${locale}/projects`}>{copy.contactProjects}</Link>
        <Link href={`/${locale}/material-guide`} lang="en">{copy.materialGuide}</Link>
      </nav>
    </section>
  )
}
