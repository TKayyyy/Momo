import React from 'react'
import {
  FINTRUST_PATH_F,
  FINTRUST_PATH_T,
  FinTrustLogo,
  MoMoOpenMark,
} from './FinTrustLogo'

type Props = {
  size?: 'sm' | 'md' | 'lg'
  theme?: 'light' | 'dark'
  showMoMo?: boolean
  animated?: boolean
}

export function MoMoSquareMark({
  className = 'h-8 w-8',
  color = '#A50064',
}: {
  className?: string
  color?: string
}) {
  return <MoMoOpenMark size={32} color={color} className={className} />
}

export function FinTrustEmblem({
  className = 'h-7 w-7',
  color,
  boxed = false,
}: {
  className?: string
  color?: string
  boxed?: boolean
}) {
  const fCol = color || '#A50064'
  const tCol = color || '#D42A87'

  if (boxed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[#A50064] p-1.5 ${className}`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <path d={FINTRUST_PATH_F} fill="#FFFFFF" />
          <path d={FINTRUST_PATH_T} fill="#FFF0F7" />
        </svg>
      </span>
    )
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path d={FINTRUST_PATH_F} fill={fCol} />
      <path d={FINTRUST_PATH_T} fill={tCol} />
    </svg>
  )
}

export function BrandLogo({
  size = 'md',
  theme = 'light',
  showMoMo = true,
  animated = false,
}: Props) {
  return (
    <FinTrustLogo
      variant="horizontal"
      theme={theme}
      size={size}
      animated={animated}
      showMoMoLockup={showMoMo}
      tagline={theme === 'dark' ? 'Intelligence meets trust.' : 'Intelligence meets trust'}
      label="MoMo × FinTrust — Intelligence meets trust"
    />
  )
}
