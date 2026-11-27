import React from 'react'

type Props = {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md'
}

export function MoMoSquareMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-label="MoMo"
      className={className}
    >
      <rect width="64" height="64" rx="14" fill="#A50064" />
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 27V19a5 5 0 0 1 10 0v8m0-8a5 5 0 0 1 10 0v8" />
        <circle cx="46.2" cy="21" r="6" />
        <path d="M12 50.5v-8a5 5 0 0 1 10 0v8m0-8a5 5 0 0 1 10 0v8" />
        <circle cx="46.2" cy="44.5" r="6" />
      </g>
    </svg>
  )
}

export function FinTrustShieldMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="ftShieldFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF4DA6" />
          <stop offset="100%" stopColor="#A50064" />
        </linearGradient>
      </defs>
      <path
        d="M18 3.5 30 8.5v8.8c0 7.4-5 12.8-12 15.2C11 30.1 6 24.7 6 17.3V8.5L18 3.5Z"
        fill="url(#ftShieldFill)"
      />
      <path
        d="m13 18.2 3.3 3.3 6.8-7"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BrandLogo({ variant = 'light', size = 'md' }: Props) {
  const isDark = variant === 'dark'
  const markSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
  const shieldSize = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7'

  return (
    <div className="inline-flex shrink-0 items-center gap-3 select-none whitespace-nowrap">
      <MoMoSquareMark className={`${markSize} shrink-0 shadow-xs`} />

      <span
        aria-hidden="true"
        className={isDark ? 'h-7 w-px bg-white/25' : 'h-7 w-px bg-[#D4D4D8]'}
      />

      <div className="inline-flex items-center gap-2">
        <FinTrustShieldMark className={`${shieldSize} shrink-0`} />
        <div className="flex flex-col leading-none">
          <span
            className={
              'text-[16px] font-black tracking-[-0.02em] ' +
              (isDark ? 'text-white' : 'text-[#D82D8B]')
            }
          >
            FINTRUST
          </span>
          <span
            className={
              'mt-0.5 text-[10.5px] font-bold tracking-[0.01em] ' +
              (isDark ? 'text-[#FFA2DF]' : 'text-[#A50064]')
            }
          >
            An toàn A.I
          </span>
        </div>
      </div>
    </div>
  )
}
