'use client'

import { justifiedRows } from './justifiedRows'
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useIsPresent } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

export type GalleryImage = { url: string; width?: number | null; height?: number | null }

function LightboxFrame({ children, title, ref }: {
  children: React.ReactNode
  title: string
  ref: React.Ref<HTMLDivElement>
}) {
  const present = useIsPresent()
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role={present ? 'dialog' : undefined}
      aria-modal={present || undefined}
      aria-label={present ? title : undefined}
      inert={!present}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center select-none"
    >
      {children}
    </motion.div>
  )
}

interface GalleryGridClientProps {
  images: GalleryImage[]
  title: string
  locale?: 'en' | 'th'
}

export default function GalleryGridClient({ images, title, locale = 'en' }: GalleryGridClientProps) {
  const labels = locale === 'th'
    ? { close: 'ปิดแกลเลอรี', prev: 'ภาพก่อนหน้า', next: 'ภาพถัดไป', open: 'เปิดภาพ' }
    : { close: 'Close gallery', prev: 'Previous image', next: 'Next image', open: 'Open image' }
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const isOpen = lightboxIndex !== null

  useEffect(() => {
    if (!isOpen) return
    closeButton.current?.focus()
    const trigger = opener.current
    const grid = gridRef.current
    const index = trigger?.dataset.galleryIndex
    return () => {
      if (trigger?.isConnected) trigger.focus()
      else if (index !== undefined) grid?.querySelector<HTMLButtonElement>(`[data-gallery-index="${index}"]`)?.focus()
    }
  }, [isOpen])

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) => (prev === null || prev === 0 ? images.length - 1 : prev - 1))
  }, [images.length])

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null || prev === images.length - 1 ? 0 : prev + 1))
  }, [images.length])

  // Handle ESC and Arrow keys for Lightbox navigation
  useEffect(() => {
    if (lightboxIndex === null) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null)
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === 'Tab') {
        const buttons = dialogRef.current?.querySelectorAll('button')
        if (!buttons?.length) return
        const first = buttons[0]
        const last = buttons[buttons.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxIndex, handlePrev, handleNext])

  const [size, setSize] = useState({ width: 0, gap: 16 })
  const [naturalRatios, setNaturalRatios] = useState<Record<string, number>>({})

  useEffect(() => {
    const grid = gridRef.current
    if (!grid || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const width = grid.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 16
      setSize(previous => previous.width === width && previous.gap === gap ? previous : { width, gap })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    return () => observer.disconnect()
  }, [images.length])

  if (images.length === 0) return null

  const ratios = images.map(image => image.width && image.height && image.width > 0 && image.height > 0
    ? image.width / image.height : naturalRatios[image.url] || 4 / 3)
  const rows = size.width > 0
    ? justifiedRows(ratios, size.width, size.gap)
    : images.map((_, index) => ({ start: index, end: index + 1, height: 0 }))

  return (
    <div className="w-full">
      <div ref={gridRef} className="flex flex-col gap-4 w-full">
        {rows.map(({ start, end, height }) => (
          <div key={start} className="contents md:flex md:justify-center md:gap-4">
            {images.slice(start, end).map((image, offset) => {
              const originalIndex = start + offset
              const dimensions = {
                '--tile-width': height ? `${height * ratios[originalIndex]}px` : '100%',
                '--row-height': height ? `${height}px` : 'auto',
              } as React.CSSProperties
              return (
                <motion.button
                  type="button"
                  data-gallery-index={originalIndex}
                  aria-label={`${labels.open} ${originalIndex + 1}`}
                  key={`${image.url}-${originalIndex}`}
                  initial={{ y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  onClick={(event) => {
                    opener.current = event.currentTarget
                    setLightboxIndex(originalIndex)
                  }}
                  style={dimensions}
                  className="relative block w-full md:w-[var(--tile-width)] md:h-[var(--row-height)] md:flex-none overflow-hidden rounded-xl border border-stone-200/50 md:border-0 bg-[#eee5d5] ring-1 ring-inset ring-stone-200/50 cursor-pointer shadow-sm group hover:shadow-md transition-all md:transition-shadow md:p-0 duration-300"
                >
                  <span className="relative block w-full h-auto md:h-full">
                    <img
                      src={image.url}
                      alt={`${title} gallery image ${originalIndex + 1}`}
                      width={image.width && image.height ? image.width : undefined}
                      height={image.width && image.height ? image.height : undefined}
                      style={{ aspectRatio: image.width && image.height ? undefined : 'auto 4 / 3' }}
                      onLoad={(event) => {
                        const { naturalWidth, naturalHeight } = event.currentTarget
                        if (!(image.width && image.height && image.width > 0 && image.height > 0) && naturalWidth && naturalHeight) {
                          const ratio = naturalWidth / naturalHeight
                          setNaturalRatios(previous => previous[image.url] === ratio ? previous : { ...previous, [image.url]: ratio })
                        }
                      }}
                      className="block w-full h-auto md:h-full object-contain"
                      loading="lazy"
                    />
                    <span className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" />
                  </span>
                </motion.button>
              )
            })}
          </div>
        ))}
      </div>

      {/* ==== Fullscreen Lightbox Modal ==== */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <LightboxFrame
            ref={dialogRef}
            title={title}
          >
            {/* Header Details */}
            <div className="absolute top-4 left-6 z-55 text-stone-400 text-xs tracking-widest uppercase font-medium">
              {title} &mdash; {lightboxIndex + 1} / {images.length}
            </div>

            {/* Close Button */}
            <button
              ref={closeButton}
              type="button"
              aria-label={labels.close}
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-6 z-55 p-3 rounded-full bg-stone-900/60 border border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800 hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Prev Navigation Button */}
            <button
              type="button"
              aria-label={labels.prev}
              onClick={handlePrev}
              className="absolute left-4 md:left-8 z-55 p-3.5 rounded-full bg-stone-900/65 border border-stone-800 text-stone-300 hover:text-white hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Active Image Containment */}
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-5xl max-h-[80vh] aspect-auto w-[90%] flex items-center justify-center"
            >
              <img
                src={images[lightboxIndex].url}
                alt={`${title} fullscreen image`}
                className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
              />
            </motion.div>

            {/* Next Navigation Button */}
            <button
              type="button"
              aria-label={labels.next}
              onClick={handleNext}
              className="absolute right-4 md:right-8 z-55 p-3.5 rounded-full bg-stone-900/65 border border-stone-800 text-stone-300 hover:text-white hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </LightboxFrame>
        )}
      </AnimatePresence>
    </div>
  )
}
