import React from 'react'

export function renderEnglishStackedStoneLines({
  line1,
  line2,
  line3,
}: {
  line1?: string
  line2: string
  line3?: string | null
}): React.ReactNode {
  return (
    <span className="block">
      {line1 && <span className="block lg:inline">{line1}</span>}
      <span className="block lg:inline">
        {line1 && <span className="hidden lg:inline"> </span>}
        {line2}
      </span>
      {line3 && (
        <span className="block text-[14px] text-stone-500 font-light mt-0.5">
          <span className="lg:hidden">({line3})</span>
          <span className="hidden lg:inline">{line3}</span>
        </span>
      )}
    </span>
  )
}
