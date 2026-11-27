import React from 'react'

type Props = {
  variant?: 'light' | 'dark'
  size?: 'sm' | 'md'
}

export function MoMoSquareMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="MoMo"
      className={className}
    >
      <path
        d="M0 10a10 10 0 0 1 10-10h52a10 10 0 0 1 10 10v52a10 10 0 0 1-10 10H10A10 10 0 0 1 0 62V10Z"
        fill="#A50064"
      />
      <path
        d="M51.859 10c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.034 11.353-11.353C63.212 15.133 58.177 10 51.86 10Zm0 16.19a4.845 4.845 0 0 1-4.837-4.837 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837 4.845 4.845 0 0 1-4.837 4.838ZM28.758 10a8.636 8.636 0 0 0-5.134 1.678C22.242 10.592 20.464 10 18.49 10 13.752 10 10 13.85 10 18.49v14.216h6.516V18.49c0-1.086.888-1.875 1.876-1.875 1.085 0 1.875.888 1.875 1.875v14.216h6.516V18.49c0-1.086.889-1.875 1.876-1.875 1.086 0 1.876.888 1.876 1.875v14.216h6.515V18.59C37.248 13.85 33.496 10 28.758 10ZM51.859 37.643c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.035 11.353-11.353A11.292 11.292 0 0 0 51.86 37.643Zm0 16.092a4.845 4.845 0 0 1-4.837-4.838 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837c0 2.764-2.171 4.838-4.837 4.838ZM28.758 37.643a8.636 8.636 0 0 0-5.134 1.678c-1.382-1.086-3.16-1.678-5.134-1.678-4.738 0-8.49 3.85-8.49 8.49v14.216h6.516V46.034c0-1.086.888-1.876 1.876-1.876 1.085 0 1.875.889 1.875 1.876v14.217h6.516V46.034c0-1.086.889-1.876 1.876-1.876 1.086 0 1.876.889 1.876 1.876v14.217h6.515V46.133c.198-4.739-3.554-8.49-8.292-8.49Z"
        fill="#fff"
      />
    </svg>
  )
}

/**
 * Bespoke FINTRUST AI Duotone Emblem (inspired by MoMo sub-brand icon craft:
 * soft lotus-blush inner shield + vibrant magenta-violet 3D rim + orbital arc + AI 4-point star + checkmark)
 */
export function FinTrustEmblem({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="ftBgTile" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0F7" />
          <stop offset="100%" stopColor="#FCE2F1" />
        </linearGradient>
        <linearGradient id="ftShieldBody" x1="8" y1="5" x2="36" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF2E93" />
          <stop offset="55%" stopColor="#D82D8B" />
          <stop offset="100%" stopColor="#A50064" />
        </linearGradient>
        <linearGradient id="ftOrbit" x1="4" y1="22" x2="40" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF75C3" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#FF2E93" />
        </linearGradient>
      </defs>

      {/* Soft rounded duotone tile */}
      <rect
        x="1"
        y="1"
        width="42"
        height="42"
        rx="11"
        fill="url(#ftBgTile)"
        stroke="#F7B2D7"
        strokeWidth="1.2"
      />

      {/* Main 3D Shield body */}
      <path
        d="M21.5 6.2 33.8 11v9.5c0 8.5-5.3 14.3-12.3 17.1-7-2.8-12.3-8.6-12.3-17.1V11L21.5 6.2Z"
        fill="url(#ftShieldBody)"
      />

      {/* Inner glass highlight on left half of shield */}
      <path
        d="M21.5 8.2v27.1c-5.6-2.4-10.1-7.4-10.1-14.8v-8.3l10.1-4Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />

      {/* Orbital digital security ring wrapping the shield */}
      <ellipse
        cx="21.5"
        cy="24.5"
        rx="16.5"
        ry="5.2"
        transform="rotate(-12 21.5 24.5)"
        stroke="url(#ftOrbit)"
        strokeWidth="2"
        strokeDasharray="3.5 2"
      />

      {/* Crisp verification checkmark inside shield */}
      <path
        d="m16.3 21.8 3.6 3.7 7.6-7.7"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 4-point MoMo AI sparkle star at top-right */}
      <path
        d="M34.5 5.2c.4 2.3 1.4 3.3 3.7 3.7-2.3.4-3.3 1.4-3.7 3.7-.4-2.3-1.4-3.3-3.7-3.7 2.3-.4 3.3-1.4 3.7-3.7Z"
        fill="#FF2E93"
        stroke="#FFFFFF"
        strokeWidth="0.9"
      />
    </svg>
  )
}

export function BrandLogo({ variant = 'light', size = 'md' }: Props) {
  const isDark = variant === 'dark'
  const markSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'

  return (
    <div className="inline-flex shrink-0 items-center select-none whitespace-nowrap">
      {/* Left: Official MoMo rounded-square SVG */}
      <MoMoSquareMark className={`${markSize} mr-2.5 shrink-0 shadow-2xs`} />

      {/* Vertical divider + Bespoke FINTRUST Emblem & 2-line Lockup */}
      <div
        className={
          'relative flex items-center gap-2 pl-2.5 after:absolute after:left-0 after:h-7 after:w-[1px] after:content-[""] ' +
          (isDark ? 'after:bg-white/25' : 'after:bg-[#D6D1D4]')
        }
      >
        <FinTrustEmblem className={`${markSize} shrink-0`} />

        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={
                'font-momo-display tracking-[-0.02em] ' +
                (size === 'sm' ? 'text-[15.5px]' : 'text-[17px]') +
                ' ' +
                (isDark
                  ? 'text-white'
                  : 'bg-gradient-to-r from-[#A50064] via-[#D82D8B] to-[#EB2F96] bg-clip-text text-transparent')
              }
            >
              FINTRUST
            </span>
            <span
              className={
                'rounded px-1 py-0.5 text-[9px] font-extrabold tracking-wider uppercase ' +
                (isDark
                  ? 'bg-[#EB2F96] text-white'
                  : 'bg-gradient-to-r from-[#EB2F96] to-[#7C3AED] text-white')
              }
            >
              AI
            </span>
          </div>
          <span
            className={
              'mt-0.5 text-[10.5px] font-bold tracking-[-0.01em] ' +
              (isDark ? 'text-[#FFA2DF]' : 'text-[#D82D8B]')
            }
          >
            An toàn Bảo mật
          </span>
        </div>
      </div>
    </div>
  )
}
