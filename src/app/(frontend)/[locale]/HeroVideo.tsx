'use client'

import { useState } from 'react'

type HeroVideoProps = {
  desktopVideoUrl?: string | null
  mobileVideoUrl?: string | null
  desktopPosterUrl?: string | null
  mobilePosterUrl?: string | null
}

export function HeroVideo({
  desktopVideoUrl,
  mobileVideoUrl,
  desktopPosterUrl,
  mobilePosterUrl,
}: HeroVideoProps) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const hasVideo = Boolean(desktopVideoUrl || mobileVideoUrl)
  const fallbackPoster = '/logos/bogus_symbol_logo_transparent.png'

  return (
    <section className="storefront-hero-video" aria-label="Bogus Jewelry">
      {hasVideo && (
        <video
          className="storefront-hero-video-media"
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onError={() => setFailed(true)}
          aria-hidden="true"
        >
          {desktopVideoUrl && (
            <source src={desktopVideoUrl} type="video/mp4" media="(min-width: 48rem)" />
          )}
          {mobileVideoUrl && (
            <source src={mobileVideoUrl} type="video/mp4" media="(max-width: 47.999rem)" />
          )}
        </video>
      )}
      <picture
        className="storefront-hero-video-poster"
        data-playing={playing && !failed ? 'false' : 'true'}
      >
        {mobilePosterUrl && <source srcSet={mobilePosterUrl} media="(max-width: 47.999rem)" />}
        {desktopPosterUrl && <source srcSet={desktopPosterUrl} media="(min-width: 48rem)" />}
        <img src={desktopPosterUrl || mobilePosterUrl || fallbackPoster} alt="BOGUS Jewelry" />
      </picture>
    </section>
  )
}
