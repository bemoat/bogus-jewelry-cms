'use client'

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
  const isOpen = lightboxIndex !== null

  useEffect(() => {
    if (!isOpen) return
    closeButton.current?.focus()
    const trigger = opener.current
    return () => trigger?.focus()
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

  if (images.length === 0) return null

  // Structure the images into alternating rows of 1 and 2 images for desktop
  interface GalleryItem {
    image: GalleryImage
    originalIndex: number
  }

  const rows: GalleryItem[][] = []
  let i = 0
  let isFullWidthRow = true
  while (i < images.length) {
    if (isFullWidthRow) {
      rows.push([{ image: images[i], originalIndex: i }])
      i += 1
    } else {
      if (i + 1 < images.length) {
        rows.push([
          { image: images[i], originalIndex: i },
          { image: images[i + 1], originalIndex: i + 1 },
        ])
        i += 2
      } else {
        rows.push([{ image: images[i], originalIndex: i }])
        i += 1
      }
    }
    isFullWidthRow = !isFullWidthRow
  }

  return (
    <div className="w-full flex flex-col gap-4">
      {rows.map((row, rowIndex) => {
        const isSingle = row.length === 1
        return (
          <div
            key={rowIndex}
            className={
              isSingle
                ? 'w-full'
                : 'grid grid-cols-1 md:grid-cols-2 gap-4 w-full'
            }
          >
            {row.map((item) => (
              <motion.button
                type="button"
                aria-label={`${labels.open} ${item.originalIndex + 1}`}
                key={`${item.image.url}-${item.originalIndex}`}
                initial={{ y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                onClick={(event) => {
                  opener.current = event.currentTarget
                  setLightboxIndex(item.originalIndex)
                }}
                className="relative w-full overflow-hidden rounded-xl border border-stone-200/50 bg-[#eee5d5] cursor-pointer shadow-sm group hover:shadow-md hover:border-stone-300/80 transition-all duration-300"
              >
                <span className="relative block w-full h-auto">
                  <img
                    src={item.image.url}
                    alt={`${title} gallery image ${item.originalIndex + 1}`}
                    width={item.image.width && item.image.height ? item.image.width : undefined}
                    height={item.image.width && item.image.height ? item.image.height : undefined}
                    style={{ aspectRatio: item.image.width && item.image.height ? undefined : 'auto 4 / 3' }}
                    className="block w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Hover overlay indicator */}
                  <span className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" />
                </span>
              </motion.button>
            ))}
          </div>
        )
      })}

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
