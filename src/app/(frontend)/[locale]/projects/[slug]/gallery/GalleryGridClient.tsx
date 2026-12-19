'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useIsPresent } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './GalleryMasonry.module.css'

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
  hasCover?: boolean
}

type TilePosition = { column: number; width: number; row: number; height: number }

function placeTiles(count: number, columns: 2 | 3): TilePosition[] {
  const positions: TilePosition[] = []
  let row = 1
  while (count >= columns * 2) {
    const heights = columns === 2 ? [10, 14] : [8, 12, 16]
    for (let index = 0; index < columns * 2; index++) {
      const column = index % columns
      const firstHeight = heights[column]
      positions.push({
        column: 1 + column * (6 / columns), width: 6 / columns,
        row: row + (index < columns ? 0 : firstHeight),
        height: index < columns ? firstHeight : 24 - firstHeight,
      })
    }
    count -= columns * 2
    row += 24
  }
  while (count > 0) {
    const inRow = Math.min(count, columns)
    for (let column = 0; column < inRow; column++) {
      positions.push({ column: 1 + column * (6 / inRow), width: 6 / inRow, row, height: 12 })
    }
    count -= inRow
    row += 12
  }
  return positions
}

export default function GalleryGridClient({ images, title, locale = 'en', hasCover = false }: GalleryGridClientProps) {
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

  if (images.length === 0) return null

  const offset = hasCover ? 1 : 0
  const small = placeTiles(images.length - offset, 2)
  const large = placeTiles(images.length - offset, 3)

  const renderTile = (originalIndex: number, tileStyle?: React.CSSProperties) => {
    const image = images[originalIndex]
    const cover = hasCover && originalIndex === 0
    return (
      <motion.button
        type="button"
        data-gallery-index={originalIndex}
        aria-label={`${labels.open} ${originalIndex + 1}`}
        key={`${image.url}-${originalIndex}`}
        onClick={(event) => {
          opener.current = event.currentTarget
          setLightboxIndex(originalIndex)
        }}
        style={tileStyle}
        className={`block w-full min-w-0 overflow-hidden p-0 border-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${cover ? 'mb-2' : styles.tile}`}
      >
        <img
          src={image.url}
          alt={`${title} gallery image ${originalIndex + 1}`}
          width={image.width && image.height ? image.width : undefined}
          height={image.width && image.height ? image.height : undefined}
          className={`block w-full ${cover ? 'h-auto object-contain' : 'h-full object-cover object-center'}`}
          loading={cover ? 'eager' : 'lazy'}
        />
      </motion.button>
    )
  }

  return (
    <div className={`w-full ${styles.container}`} ref={gridRef}>
      {hasCover && renderTile(0)}
      <div className={styles.grid}>
        {small.map((position, index) => {
          const desktop = large[index]
          const tileStyle = {
            '--small-column': position.column, '--small-width': position.width,
            '--small-row': position.row, '--small-height': position.height,
            '--large-column': desktop.column, '--large-width': desktop.width,
            '--large-row': desktop.row, '--large-height': desktop.height,
          } as React.CSSProperties
          return renderTile(index + offset, tileStyle)
        })}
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
