import React from 'react'

type Props = {
  size?: 'sm' | 'md' | 'lg'
  theme?: 'light' | 'dark'
  showMoMo?: boolean
}

/**
 * Geometric 180°-symmetric interlocking hexagon mark of FinTrust,
 * reconstructed directly from the FinTrust brand construction grid.
 * Note: in SVG, sweep-flag=1 curves counterclockwise in screen Y-down coords:
 * Let's verify sweep direction on the outer left bends!
 */
const FINTRUST_LEFT_HALF =
  'M 27.5 0 L 48.5 0 L 19.64 50 L 38.0 81.8 L 57.7 81.8 L 47.2 100 L 34.5 100 A 12.12 12.12 0 0 1 24.0 93.94 L 2.6 56.93 A 13.86 13.86 0 0 1 2.6 43.07 Z'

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
        d="M0 12a12 12 0 0 1 12-12h48a12 12 0 0 1 12 12v48a12 12 0 0 1-12 12H12A12 12 0 0 1 0 60V12Z"
        fill="#A50064"
      />
      <path
        d="M51.859 10c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.034 11.353-11.353C63.212 15.133 58.177 10 51.86 10Zm0 16.19a4.845 4.845 0 0 1-4.837-4.837 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837 4.845 4.845 0 0 1-4.837 4.838ZM28.758 10a8.636 8.636 0 0 0-5.134 1.678C22.242 10.592 20.464 10 18.49 10 13.752 10 10 13.85 10 18.49v14.216h6.516V18.49c0-1.086.888-1.875 1.876-1.875 1.085 0 1.875.888 1.875 1.875v14.216h6.516V18.49c0-1.086.889-1.875 1.876-1.875 1.086 0 1.876.888 1.876 1.875v14.216h6.515V18.59C37.248 13.85 33.496 10 28.758 10ZM51.859 37.643c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.035 11.353-11.353A11.292 11.292 0 0 0 51.86 37.643Zm0 16.092a4.845 4.845 0 0 1-4.837-4.838 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837c0 2.764-2.171 4.838-4.837 4.838ZM28.758 37.643a8.636 8.636 0 0 0-5.134 1.678c-1.382-1.086-3.16-1.678-5.134-1.678-4.738 0-8.49 3.85-8.49 8.49v14.216h6.516V46.034c0-1.086.888-1.876 1.876-1.876 1.085 0 1.875.889 1.875 1.876v14.217h6.516V46.034c0-1.086.889-1.876 1.876-1.876 1.086 0 1.876.889 1.876 1.876v14.217h6.515V46.133c.198-4.739-3.554-8.49-8.292-8.49Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function FinTrustEmblem({
  className = 'h-7 w-8',
  color = '#CDF711',
  boxed = false,
}: {
  className?: string
  color?: string
  boxed?: boolean
}) {
  if (boxed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[#151515] p-1.5 shadow-2xs ${className}`}
      >
        <svg
          viewBox="0 0 112 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <path d={FINTRUST_LEFT_HALF} fill={color} />
          <path d={FINTRUST_LEFT_HALF} transform="rotate(180 56 50)" fill={color} />
        </svg>
      </span>
    )
  }

  return (
    <svg
      viewBox="0 0 112 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path d={FINTRUST_LEFT_HALF} fill={color} />
      <path d={FINTRUST_LEFT_HALF} transform="rotate(180 56 50)" fill={color} />
    </svg>
  )
}

export function BrandLogo({ size = 'md', theme = 'light', showMoMo = true }: Props) {
  const momoSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-10 w-10' : 'h-9 w-9'
  const textClass =
    size === 'sm' ? 'text-[17px]' : size === 'lg' ? 'text-[22px]' : 'text-[19px]'

  // Dark lockup matches uploaded FinTrust Horizontal Logo (#CDF711 mark + crisp white wordmark)
  if (theme === 'dark') {
    return (
      <div className="inline-flex shrink-0 items-center select-none whitespace-nowrap">
        {showMoMo && (
          <>
            <MoMoSquareMark className={`${momoSize} shrink-0`} />
            <span className="mx-3 h-7 w-px bg-white/18" aria-hidden="true" />
          </>
        )}
        <div className="inline-flex items-center gap-2.5">
          <FinTrustEmblem
            color="#CDF711"
            className={size === 'sm' ? 'h-6 w-[27px]' : 'h-7 w-[31px]'}
          />
          <span
            className={`font-momo-sans font-extrabold tracking-[-0.025em] text-white ${textClass}`}
          >
            FinTrust
          </span>
        </div>
      </div>
    )
  }

  // Light lockup (momo.careers style divider + crisp dark tile preserving exact #CDF711 FinTrust mark)
  return (
    <div className="inline-flex shrink-0 items-center select-none whitespace-nowrap">
      {showMoMo && (
        <>
          <MoMoSquareMark className={`${momoSize} shrink-0`} />
          <span className="mx-2.5 h-7 w-px bg-[#E7E4E6]" aria-hidden="true" />
        </>
      )}
      <div className="inline-flex items-center gap-2">
        <FinTrustEmblem
          boxed
          color="#CDF711"
          className={size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'}
        />
        <div className="flex flex-col justify-center leading-none">
          <span
            className={`font-momo-sans font-extrabold tracking-[-0.025em] text-[#1C171A] ${textClass}`}
          >
            FinTrust
          </span>
          <span className="mt-0.5 text-[10.5px] font-semibold tracking-[-0.01em] text-[#A50064]">
            AI Security · TechDay 26
          </span>
        </div>
      </div>
    </div>
  )
}
