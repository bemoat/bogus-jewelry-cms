'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { locales, storefrontCopy, type Locale } from './locale'

export function StorefrontNavbar({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const routePath = pathname?.replace(/^\/(?:th|en)(?=\/|$)/, '') || ''
  const isProjectsRoute = routePath === '/projects' || routePath.startsWith('/projects/')
  const isGalleryRoute = routePath.startsWith('/projects/') && routePath.endsWith('/gallery')
  const isGuide = routePath === '/material-guide'
  const isBespoke = routePath === '/how-to-custom-order'
  const solidHeader = isGuide || isBespoke || (isProjectsRoute && !isGalleryRoute)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const homeLink = useRef<HTMLAnchorElement>(null)
  const copy = storefrontCopy[locale]

  useEffect(() => {
    function syncScroll() {
      setScrolled(window.scrollY > 20)
    }
    syncScroll()
    window.addEventListener('scroll', syncScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', syncScroll)
    }
  }, [])

  useEffect(() => {
    if (menuOpen) homeLink.current?.focus()
  }, [menuOpen])

  function closeMenu() {
    if (menuOpen) menuButton.current?.focus()
    setMenuOpen(false)
  }

  if (routePath === '/contact') return null

  return (
    <header
      className="storefront-header"
      data-scrolled={scrolled || solidHeader}
      data-solid-header={solidHeader}
      data-projects-route={isProjectsRoute}
      data-gallery-route={isGalleryRoute}
      data-menu-open={menuOpen}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false)
          menuButton.current?.focus()
        }
      }}
    >
      <div className="storefront-header-inner">
        <Link
          className="storefront-wordmark"
          href={`/${locale}`}
          onClick={() => setMenuOpen(false)}
        >
          <Image
            src="/logos/nav_logo_black.png"
            alt="Bogus Jewelry"
            width={1166}
            height={422}
            unoptimized
            preload
          />
        </Link>
        <nav id="storefront-nav" className="storefront-nav" aria-label={copy.navigation}>
          <Link
            ref={homeLink}
            href={`/${locale}`}
            aria-current={routePath === '' ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.home}
          </Link>
          <Link
            href={`/${locale}/projects`}
            aria-current={isProjectsRoute ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.projects}
          </Link>
          <Link
            href={`/${locale}/how-to-custom-order`}
            aria-current={isBespoke ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.bespoke}
          </Link>
          <Link
            href={`/${locale}/material-guide`}
            lang="en"
            aria-current={isGuide ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.materialGuide}
          </Link>
          <Link
            href={`/${locale}/contact`}
            aria-current={routePath === '/contact' ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.contactLink}
          </Link>
        </nav>
        <nav className="storefront-languages" aria-label={copy.languages}>
          {locales.map((language) => (
            <Link
              key={language}
              href={`/${language}${routePath}`}
              hrefLang={language}
              lang={language}
              aria-label={language === 'th' ? 'TH ภาษาไทย' : 'EN English'}
              aria-current={locale === language ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {language.toUpperCase()}
            </Link>
          ))}
        </nav>
        <button
          ref={menuButton}
          type="button"
          className="storefront-menu-button"
          aria-controls="storefront-nav"
          aria-expanded={menuOpen}
          aria-label={copy.menu}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
