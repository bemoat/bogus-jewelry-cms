'use client'

import { usePathname } from 'next/navigation'

import { StorefrontLoader } from './StorefrontLoader'

export default function StorefrontLoading() {
  const pathname = usePathname()
  if (/^\/(?:en|th)\/?$/.test(pathname || '')) return null
  return <StorefrontLoader homepage={false} coverChrome />
}
