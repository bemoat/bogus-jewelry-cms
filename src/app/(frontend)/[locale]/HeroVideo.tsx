'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import { useHomepageMediaReadiness } from './HomepageLoadingExperience'

type HeroVideoProps = {
  desktopVideoUrl?: string | null
  mobileVideoUrl?: string | null
  desktopPosterUrl?: string | null
  mobilePosterUrl?: string | null
  homepage?: boolean
  gallery?: { width?: number | null; height?: number | null }
}

export function HeroVideo({
  desktopVideoUrl,
  mobileVideoUrl,
  desktopPosterUrl,
  mobilePosterUrl,
  homepage = false,
  gallery,
}: HeroVideoProps) {
  const [videoDimensions, setVideoDimensions] = useState<{ url: string; width: number; height: number } | null>(null)
  const [isMobile, setIsMobile] = useState<boolean | null>(null)
  const [playbackGeneration, setPlaybackGeneration] = useState(0)
  const [playingSelection, setPlayingSelection] = useState<{
    url: string
    generation: number
  } | null>(null)
  const [failedSelection, setFailedSelection] = useState<{
    url: string
    generation: number
  } | null>(null)
  const [failedPosterUrl, setFailedPosterUrl] = useState<string | null>(null)
  const fallbackPoster = '/logos/bogus_symbol_logo_transparent.png'
  const activeVideoUrl = isMobile === null ? null : isMobile ? mobileVideoUrl : desktopVideoUrl
  const activePosterUrl =
    isMobile === true ? mobilePosterUrl || desktopPosterUrl : desktopPosterUrl || mobilePosterUrl
  const dimensions = videoDimensions && videoDimensions.url === activeVideoUrl ? videoDimensions : gallery
  const width = dimensions?.width
  const height = dimensions?.height
  const orientation = width && height && width > 0 && height > 0
    ? width < height ? 'portrait' : 'landscape'
    : 'unknown'
  const galleryStyle = gallery && width && height && width > 0 && height > 0
    ? { '--gallery-video-ratio': `${width} / ${height}` } as CSSProperties
    : undefined
  const videoFailed = Boolean(
    activeVideoUrl && failedSelection?.url === activeVideoUrl && failedSelection.generation === playbackGeneration,
  )
  const videoPlaying = Boolean(
    activeVideoUrl &&
      playingSelection?.url === activeVideoUrl &&
      playingSelection.generation === playbackGeneration &&
      !videoFailed,
  )
  const posterFailed = Boolean(activePosterUrl && failedPosterUrl === activePosterUrl)
  const mediaReady = isMobile !== null && (!activeVideoUrl || videoPlaying || videoFailed)
  useHomepageMediaReadiness(mediaReady, homepage)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 47.999rem)')
    const activeUrl = () => (media.matches ? mobileVideoUrl : desktopVideoUrl) || null
    const previousUrl = { current: null as string | null }
    const updateViewport = () => {
      setIsMobile(media.matches)
      const nextUrl = activeUrl()
      if (nextUrl !== previousUrl.current) {
        previousUrl.current = nextUrl
        setPlaybackGeneration((generation) => generation + 1)
      }
    }
    updateViewport()
    media.addEventListener('change', updateViewport)
    return () => media.removeEventListener('change', updateViewport)
  }, [desktopVideoUrl, mobileVideoUrl])

  useEffect(() => {
    if (!activePosterUrl) return

    const probe = new Image()
    probe.onerror = () => setFailedPosterUrl(activePosterUrl)
    probe.src = activePosterUrl
    return () => {
      probe.onerror = null
    }
  }, [activePosterUrl])

  return (
    <section
      className={gallery ? 'storefront-hero-video gallery-video-hero' : 'storefront-hero-video'}
      data-orientation={gallery ? orientation : undefined}
      style={galleryStyle}
      aria-label="Bogus Jewelry"
    >
      {activeVideoUrl && !videoFailed && (
        <video
          key={activeVideoUrl}
          className="storefront-hero-video-media"
          src={activeVideoUrl}
          autoPlay
          loop
          muted
          playsInline
          preload={gallery ? 'metadata' : 'none'}
          onLoadedMetadata={gallery ? (event) => {
            const { videoWidth, videoHeight } = event.currentTarget
            if (videoWidth > 0 && videoHeight > 0) {
              setVideoDimensions({ url: activeVideoUrl, width: videoWidth, height: videoHeight })
            }
          } : undefined}
          onPlaying={() => setPlayingSelection({ url: activeVideoUrl, generation: playbackGeneration })}
          onError={() => setFailedSelection({ url: activeVideoUrl, generation: playbackGeneration })}
          aria-hidden="true"
        />
      )}
      <picture
        className="storefront-hero-video-poster"
        data-playing={videoPlaying ? 'false' : 'true'}
      >
        {!posterFailed && mobilePosterUrl && (
          <source srcSet={mobilePosterUrl} media="(max-width: 47.999rem)" />
        )}
        {!posterFailed && desktopPosterUrl && (
          <source srcSet={desktopPosterUrl} media="(min-width: 48rem)" />
        )}
        <img
          src={posterFailed ? fallbackPoster : activePosterUrl || fallbackPoster}
          fetchPriority="high"
          onError={(event) => {
            const currentUrl = event.currentTarget.currentSrc
            const failedUrl = [mobilePosterUrl, desktopPosterUrl].find(
              (url) => url && new URL(url, window.location.origin).href === currentUrl,
            )
            setFailedPosterUrl(failedUrl || activePosterUrl)
          }}
          alt="BOGUS Jewelry"
        />
      </picture>
    </section>
  )
}
