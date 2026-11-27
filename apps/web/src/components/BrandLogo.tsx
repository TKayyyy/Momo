import React, { useId } from 'react'

type Props = {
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

export function FinTrustEmblem({ className = 'h-8 w-8' }: { className?: string }) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const tileId = `ftTile_${rawId}`
  const shieldId = `ftShield_${rawId}`

  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={tileId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0F6" />
          <stop offset="100%" stopColor="#FDE2EF" />
        </linearGradient>
        <linearGradient id={shieldId} x1="9" y1="6" x2="31" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EB2F96" />
          <stop offset="55%" stopColor="#D82D8B" />
          <stop offset="100%" stopColor="#A50064" />
        </linearGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        fill={`url(#${tileId})`}
        stroke="#F6D5E8"
        strokeWidth="1.2"
      />

      <path
        d="M20 7.2 30.2 11.2v8.2c0 7.2-4.3 12.1-10.2 14.5C14.1 31.5 9.8 26.6 9.8 19.4v-8.2L20 7.2Z"
        fill={`url(#${shieldId})`}
      />

      <path
        d="M20 9.1v22.7c-4.6-2.1-8.2-6.2-8.2-12.4v-6.9l8.2-3.4Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />

      <path
        d="m15.6 20.1 3 3.1 6.3-6.4"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BrandLogo({ size = 'md' }: Props) {
  const momoSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
  const emblemSize = size === 'sm' ? 'h-7 w-7' : 'h-[34px] w-[34px]'

  return (
    <div className="inline-flex shrink-0 items-center select-none whitespace-nowrap">
      <MoMoSquareMark className={`${momoSize} mr-3 shrink-0 shadow-xs`} />

      <div className="flex items-center gap-2.5 border-l border-[#E2E4E9] pl-3">
        <FinTrustEmblem className={`${emblemSize} shrink-0`} />

        <div className="flex flex-col justify-center leading-none">
          <span
            className={
              'font-momo-display tracking-[-0.02em] text-[#A50064] ' +
              (size === 'sm' ? 'text-[15px]' : 'text-[17px]')
            }
          >
            FINTRUST
          </span>
          <span className="mt-0.5 text-[11px] font-semibold tracking-[-0.01em] text-[#6B7280]">
            An toàn Bảo mật AI
          </span>
        </div>
      </div>
    </div>
  )
}
