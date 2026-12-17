'use client'

import { useEffect, useRef, useState } from 'react'

type Testimonial = { message: string; clientName: string }

export function TestimonialCarousel({ testimonials, locale }: { testimonials: Testimonial[]; locale: string }) {
  const group = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [duration, setDuration] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const resumeOverride = useRef(false)
  const [reduced, setReduced] = useState(false)
  const loop = testimonials.length >= 4

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    const observer = new ResizeObserver(() => setDuration((group.current?.offsetWidth ?? 0) / 18))
    if (group.current) observer.observe(group.current)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', update)
    }
  }, [])

  function navigate(direction: number) {
    const animation = track.current?.getAnimations()[0]
    if (!animation || !group.current) return
    const width = group.current.offsetWidth
    const card = group.current.firstElementChild as HTMLElement | null
    if (!width || !card) return
    const time = Number(animation.currentTime ?? 0)
    const gap = parseFloat(getComputedStyle(group.current).columnGap) || 0
    const delta = (card.offsetWidth + gap) / 18 * 1000
    const cycle = width / 18 * 1000
    animation.currentTime = ((time + direction * delta) % cycle + cycle) % cycle
  }

  const card = (item: Testimonial, index: number) => (
    <article className="testimonial-card" key={index}>
      <blockquote>{item.message}</blockquote>
      <p>{item.clientName}</p>
    </article>
  )
  const thai = locale === 'th'
  return (
    <div
      className={'testimonial-carousel' + (loop && !reduced ? ' testimonial-carousel--loop' : '')}
      onFocus={() => { if (!resumeOverride.current) setFocused(true) }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false)
          resumeOverride.current = false
        }
      }}
    >
      <div className="testimonial-window" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <div
          className="testimonial-track"
          ref={track}
          style={{ animationDuration: duration ? duration + 's' : undefined, animationPlayState: paused || hovered || focused ? 'paused' : 'running' }}
        >
          <div className="testimonial-group" ref={group}>{testimonials.map(card)}</div>
          {loop && !reduced && <div className="testimonial-group testimonial-copy" aria-hidden="true">{testimonials.map(card)}</div>}
        </div>
      </div>
      {loop && !reduced && (
        <div className="testimonial-controls">
          <button type="button" onClick={() => navigate(-1)}>{thai ? 'ก่อนหน้า' : 'Previous'}</button>
          <button type="button" onClick={() => {
            if (paused) {
              setPaused(false)
              setFocused(false)
              resumeOverride.current = true
            } else {
              setPaused(true)
            }
          }}>{paused ? (thai ? 'เล่น' : 'Resume') : (thai ? 'หยุด' : 'Pause')}</button>
          <button type="button" onClick={() => navigate(1)}>{thai ? 'ถัดไป' : 'Next'}</button>
        </div>
      )}
    </div>
  )
}
