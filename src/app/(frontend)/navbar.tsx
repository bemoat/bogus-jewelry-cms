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
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const homeLink = useRef<HTMLAnchorElement>(null)
  const copy = storefrontCopy[locale]

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    function syncScroll() {
      setScrolled(window.scrollY > 20)
    }
    function closeOnDesktop() {
      if (desktop.matches) setMenuOpen(false)
    }

    syncScroll()
    window.addEventListener('scroll', syncScroll, { passive: true })
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      window.removeEventListener('scroll', syncScroll)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [])

  useEffect(() => {
    if (menuOpen) homeLink.current?.focus()
  }, [menuOpen])

  return (
    <header
      className="storefront-header"
      data-scrolled={scrolled || (isProjectsRoute && !isGalleryRoute)}
      data-projects-route={isProjectsRoute}
      data-gallery-route={isGalleryRoute}
      data-menu-open={menuOpen}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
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
            onClick={() => {
              if (menuOpen) menuButton.current?.focus()
              setMenuOpen(false)
            }}
          >
            {copy.home}
          </Link>
          <Link
            href={`/${locale}/projects`}
            aria-current={isProjectsRoute ? 'page' : undefined}
            onClick={() => {
              if (menuOpen) menuButton.current?.focus()
              setMenuOpen(false)
            }}
          >
            {copy.projects}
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
