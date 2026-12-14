'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

import { StorefrontLoader } from './StorefrontLoader'

const HomepageMediaReadiness = createContext<((ready: boolean) => void) | null>(null)
const MINIMUM_LOADER_DURATION = 1000
const MAXIMUM_LOADER_DURATION = 3000

function getHomepageNavigationElapsed(pathname: string) {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!navigation) return 0

  const navigationPathname = new URL(navigation.name, window.location.href).pathname.replace(/\/$/, '')
  if (navigationPathname !== pathname.replace(/\/$/, '')) return 0

  const firstPaint = performance.getEntriesByType('paint').find((entry) => entry.name === 'first-contentful-paint')
  const startTime = firstPaint?.startTime ?? navigation.responseStart
  return Math.max(0, performance.now() - startTime)
}

export function HomepageLoadingExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isHomepage = /^\/(?:en|th)\/?$/.test(pathname || '')
  const previousPathname = useRef(pathname)
  const isInitialRoute = useRef(true)

  if (previousPathname.current !== pathname) {
    previousPathname.current = pathname
    isInitialRoute.current = false
  }

  return (
    <HomepageLoadingRoute
      key={isHomepage ? pathname : 'other'}
      isHomepage={isHomepage}
      useDocumentTiming={isInitialRoute.current && isHomepage}
    >
      {children}
    </HomepageLoadingRoute>
  )
}

function HomepageLoadingRoute({
  children,
  isHomepage,
  useDocumentTiming,
}: {
  children: ReactNode
  isHomepage: boolean
  useDocumentTiming: boolean
}) {
  const [mediaReady, setMediaReady] = useState(false)
  const [minimumElapsed, setMinimumElapsed] = useState(false)
  const [maximumElapsed, setMaximumElapsed] = useState(false)
  const [hasRevealed, setHasRevealed] = useState(false)
  const [showLoader, setShowLoader] = useState(isHomepage)
  const isLoading = isHomepage && !hasRevealed

  useEffect(() => {
    if (!isHomepage) return

    const elapsed = useDocumentTiming ? getHomepageNavigationElapsed(window.location.pathname) : 0
    const remaining = Math.max(0, MINIMUM_LOADER_DURATION - elapsed)
    const minimumTimer = window.setTimeout(() => setMinimumElapsed(true), remaining)
    return () => window.clearTimeout(minimumTimer)
  }, [isHomepage, useDocumentTiming])

  useEffect(() => {
    if (!isHomepage || !isLoading) return

    const elapsed = useDocumentTiming ? getHomepageNavigationElapsed(window.location.pathname) : 0
    const remaining = Math.max(0, MAXIMUM_LOADER_DURATION - elapsed)
    const maximumTimer = window.setTimeout(() => setMaximumElapsed(true), remaining)
    return () => window.clearTimeout(maximumTimer)
  }, [isHomepage, isLoading, useDocumentTiming])

  useEffect(() => {
    if (isHomepage && ((minimumElapsed && mediaReady) || maximumElapsed)) setHasRevealed(true)
  }, [isHomepage, maximumElapsed, mediaReady, minimumElapsed])

  useEffect(() => {
    if (isLoading) {
      setShowLoader(true)
      return
    }

    if (!showLoader) return
    const exitTimer = window.setTimeout(() => setShowLoader(false), 450)
    return () => window.clearTimeout(exitTimer)
  }, [isLoading, showLoader])

  return (
    <HomepageMediaReadiness.Provider value={setMediaReady}>
      {showLoader && <StorefrontLoader active={isLoading} homepage />}
      {children}
    </HomepageMediaReadiness.Provider>
  )
}

export function useHomepageMediaReadiness(ready: boolean, enabled: boolean) {
  const reportReadiness = useContext(HomepageMediaReadiness)

  useEffect(() => {
    if (enabled) reportReadiness?.(ready)
  }, [enabled, ready, reportReadiness])
}
