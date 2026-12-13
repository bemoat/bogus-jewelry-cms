import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { isLocale, storefrontCopy } from '../../locale'
import { ContactCopyButton } from './ContactCopyButton'

const LINE_CONTACT_URL = 'https://lin.ee/7h3PA2g'
const INSTAGRAM_URL = 'https://www.instagram.com/bogus.diamond/'
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61559385571267'

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const copy = storefrontCopy[locale]

  return (
    <section className="storefront-contact" aria-labelledby="contact-heading">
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
        <h1 id="contact-heading" lang="en">
          {copy.contactHeading}
        </h1>
        <p className="storefront-contact-subtitle" lang="en">
          {copy.contactSubtitle}
        </p>

        <div className="storefront-contact-actions">
          <a
            className="storefront-contact-primary"
            href={LINE_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {copy.lineAction}
          </a>
          <ContactCopyButton locale={locale} url={LINE_CONTACT_URL} />
        </div>

        <nav className="storefront-contact-social" aria-label={copy.contactChannels}>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            <span>{copy.instagram}</span>
            <span>@bogus.diamond</span>
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
            <span>{copy.facebook}</span>
            <span>Bogus Diamond</span>
          </a>
        </nav>
      </div>

      <nav className="storefront-contact-bottom-nav" aria-label={copy.contactNavigation}>
        <Link href={`/${locale}`}>{copy.contactHome}</Link>
        <Link href={`/${locale}/projects`}>{copy.contactProjects}</Link>
      </nav>
    </section>
  )
}
