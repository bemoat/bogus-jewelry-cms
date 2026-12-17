'use client'

import { useEffect, useRef, useState } from 'react'

type Testimonial = { message: string; clientName: string }

export function TestimonialCarousel({ testimonials, locale }: { testimonials: Testimonial[]; locale: string }) {
  const viewport = useRef<HTMLDivElement>(null)
  const group = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [ready, setReady] = useState(false)
  const loop = testimonials.length >= 4

  function move(direction: number) {
    const window = viewport.current
    const first = group.current?.firstElementChild as HTMLElement | null
    if (!window || !first) return
    const gap = parseFloat(getComputedStyle(group.current!).columnGap) || 0
    if (direction < 0 && window.scrollLeft < 2 && loop && !reduced) {
      window.scrollTo({ left: group.current!.offsetWidth, behavior: 'instant' })
    }
    window.scrollBy({ left: direction * (first.offsetWidth + gap), behavior: reduced ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    setReady(true)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!ready || !loop || reduced || hovered || focused || touching) return
    const timer = window.setInterval(() => move(1), 10000)
    return () => window.clearInterval(timer)
  })

  function normalize() {
    const window = viewport.current
    const width = group.current?.offsetWidth
    if (!window || !width || reduced || !loop) return
    if (window.scrollLeft >= width - 1) window.scrollTo({ left: window.scrollLeft - width, behavior: 'instant' })
  }

  const card = (item: Testimonial, index: number) => (
    <article className="testimonial-card" key={index}>
      <blockquote>{item.message}</blockquote>
      <p lang={/[\u0E00-\u0E7F]/.test(item.clientName) ? 'th' : locale}>{item.clientName}</p>
    </article>
  )
  return (
    <div
      className={'testimonial-carousel testimonial-carousel--snap' + (loop && !reduced ? ' testimonial-carousel--loop' : '')}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false)
        }
      }}
    >
      <div
        className="testimonial-window"
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label={locale === 'th' ? 'คำชมจากลูกค้า' : 'Client testimonials'}
        onScroll={normalize}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
      >
        <div className="testimonial-track">
          <div className="testimonial-group" ref={group}>{testimonials.map(card)}</div>
          {loop && !reduced && <div className="testimonial-group testimonial-copy" aria-hidden="true">{testimonials.map(card)}</div>}
        </div>
      </div>

    </div>
  )
}
