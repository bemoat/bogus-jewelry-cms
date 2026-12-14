'use client'

import { usePathname } from 'next/navigation'

import { StorefrontLoader } from './StorefrontLoader'

export default function StorefrontLoading() {
  const pathname = usePathname()
  if (/^\/(?:en|th)\/?$/.test(pathname || '')) return null
  const isProjectsPage = /^\/(?:en|th)\/projects\/?$/.test(pathname || '')
  return <StorefrontLoader homepage={false} coverChrome={isProjectsPage} />
}
