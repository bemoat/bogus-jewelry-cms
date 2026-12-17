'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'

export function StorefrontLoader({
  active = true,
  homepage,
  coverChrome = false,
}: {
  active?: boolean
  homepage?: boolean
  coverChrome?: boolean
}) {
  const pathname = usePathname()
  const isHomepage = homepage ?? /^\/(?:en|th)\/?$/.test(pathname || '')

  return (
    <div
      className="storefront-loader"
      data-active={active}
      data-homepage={isHomepage}
      data-cover-chrome={coverChrome}
      role={active ? 'status' : undefined}
      aria-hidden={active ? undefined : true}
    >
      <span className="storefront-loading-label storefront-loading-en" lang="en">Loading</span>
      <span className="storefront-loading-label storefront-loading-th" lang="th">กำลังโหลด</span>
      <Image src="/logos/bogus_logo.png" alt="" width={500} height={500} unoptimized />
      <span className="storefront-loader-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </div>
  )
}
