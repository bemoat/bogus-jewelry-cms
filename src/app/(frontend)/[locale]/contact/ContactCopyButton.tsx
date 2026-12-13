'use client'

import { useState } from 'react'

import { storefrontCopy, type Locale } from '../../locale'

export function ContactCopyButton({ locale, url }: { locale: Locale; url: string }) {
  const [feedback, setFeedback] = useState('')
  const copy = storefrontCopy[locale]

  async function copyLineLink() {
    setFeedback('')
    try {
      await navigator.clipboard.writeText(url)
      setFeedback(copy.copyLineSuccess)
    } catch {
      setFeedback(copy.copyLineFailure)
    }
  }

  return (
    <>
      <button className="storefront-contact-copy" type="button" onClick={copyLineLink}>
        {copy.copyLine}
      </button>
      <p className="storefront-contact-feedback" role="status" aria-live="polite">
        {feedback}
      </p>
    </>
  )
}
