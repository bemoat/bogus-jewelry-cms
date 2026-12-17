import { TestimonialCarousel } from './TestimonialCarousel'

type Settings = {
  enabled?: boolean | null
  heading?: string | null
  testimonials?: { message?: string | null; clientName?: string | null; id?: string | null }[] | null
}

export function SocialProof({ settings, locale }: { settings?: Settings | null; locale: string }) {
  if (!settings?.enabled) return null
  const testimonials = (settings.testimonials ?? []).flatMap(({ message, clientName }) =>
    message?.trim() && clientName?.trim()
      ? [{ message: message.trim(), clientName: clientName.trim() }]
      : [],
  )
  if (!testimonials.length) return null
  const heading = settings.heading?.trim() || (locale === 'th' ? 'ถ้อยคำจากลูกค้าของเรา' : 'Kind words from our clients')
  return (
    <section className="social-proof" lang={locale} aria-labelledby="social-proof-heading">
      <h2 id="social-proof-heading">{heading}</h2>
      <TestimonialCarousel testimonials={testimonials} locale={locale} />
    </section>
  )
}
