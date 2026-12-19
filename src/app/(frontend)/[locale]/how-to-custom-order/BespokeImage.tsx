'use client'

import Image from 'next/image'
import { motion, useAnimationControls } from 'framer-motion'
import { useEffect, useRef } from 'react'

import styles from './bespoke.module.css'

export default function BespokeImage({
  assetKey,
  src,
  label,
  slot,
}: {
  assetKey: string
  src?: string
  label: string
  slot: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const controls = useAnimationControls()

  useEffect(() => {
    const element = ref.current
    if (!element || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      element.getBoundingClientRect().top < window.innerHeight) return

    controls.set({ opacity: 0, y: 8 })
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        void controls.start({ opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } })
        observer.disconnect()
      }
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      controls.set({ opacity: 1, y: 0 })
    }
  }, [controls])

  return (
    <motion.div ref={ref} className={styles.image} data-asset-key={assetKey} initial={false} animate={controls}>
      {src ? (
        <Image src={src} alt={label} fill sizes="(max-width: 767px) 80vw, 448px" className={styles.photo} />
      ) : (
        <div className={styles.placeholder}>
          <span>{label}</span>
          <small>{slot} · {assetKey}</small>
        </div>
      )}
    </motion.div>
  )
}
