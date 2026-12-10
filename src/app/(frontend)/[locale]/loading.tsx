import Image from 'next/image'

export default function StorefrontLoading() {
  return (
    <div className="storefront-loader" role="status">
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
