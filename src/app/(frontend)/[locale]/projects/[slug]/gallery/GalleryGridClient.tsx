'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

export type GalleryImage = { url: string; width?: number | null; height?: number | null }

interface GalleryGridClientProps {
  images: GalleryImage[]
  title: string
}

export default function GalleryGridClient({ images, title }: GalleryGridClientProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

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
              <motion.div
                key={`${item.image.url}-${item.originalIndex}`}
                initial={{ y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                onClick={() => setLightboxIndex(item.originalIndex)}
                className="relative overflow-hidden rounded-xl border border-stone-200/50 bg-[#eee5d5] cursor-pointer shadow-sm group hover:shadow-md hover:border-stone-300/80 transition-all duration-300"
              >
                <div className="relative w-full h-auto">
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
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" />
                </div>
              </motion.div>
            ))}
          </div>
        )
      })}

      {/* ==== Fullscreen Lightbox Modal ==== */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center select-none"
          >
            {/* Header Details */}
            <div className="absolute top-4 left-6 z-55 text-stone-400 text-xs tracking-widest uppercase font-medium">
              {title} &mdash; {lightboxIndex + 1} / {images.length}
            </div>

            {/* Close Button */}
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-6 z-55 p-3 rounded-full bg-stone-900/60 border border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800 hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Prev Navigation Button */}
            <button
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
              onClick={handleNext}
              className="absolute right-4 md:right-8 z-55 p-3.5 rounded-full bg-stone-900/65 border border-stone-800 text-stone-300 hover:text-white hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
