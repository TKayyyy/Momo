import React from 'react'
import type { EvidenceSpan } from '../types'

export function Highlight({
  text,
  spans,
  dark = false,
}: {
  text: string
  spans: EvidenceSpan[]
  dark?: boolean
}) {
  // API offsets count Unicode code points; Array.from handles surrogate pairs safely.
  const characters = Array.from(text)
  const ranges = spans.map((s) => [s.start, s.end]).sort((a, b) => a[0] - b[0])
  const merged: number[][] = []
  for (const range of ranges) {
    const previous = merged[merged.length - 1]
    if (previous && range[0] <= previous[1]) {
      previous[1] = Math.max(previous[1], range[1])
    } else {
      merged.push([...range])
    }
  }
  const parts: React.ReactNode[] = []
  let offset = 0
  merged.forEach(([start, end], index) => {
    parts.push(characters.slice(offset, start).join(''))
    parts.push(<mark key={index}>{characters.slice(start, end).join('')}</mark>)
    offset = end
  })
  parts.push(characters.slice(offset).join(''))
  return (
    <div
      className={
        dark
          ? 'evidence-highlight-dark rounded-xl border border-[#574D53] bg-[#1C171A] p-4 text-sm leading-relaxed text-white whitespace-pre-wrap break-words'
          : 'evidence-highlight rounded-xl border border-[#E7E4E6] bg-[#FAF9FA] p-3.5 text-sm leading-relaxed text-[#1C171A] whitespace-pre-wrap break-words'
      }
    >
      {parts}
    </div>
  )
}
