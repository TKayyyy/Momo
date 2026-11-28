import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export type FinTrustLogoVariant = 'symbol' | 'horizontal' | 'vertical'
export type FinTrustLogoTheme = 'light' | 'dark' | 'monochrome' | 'monochrome-white'
export type FinTrustLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number

export interface FinTrustLogoProps {
  variant?: FinTrustLogoVariant
  theme?: FinTrustLogoTheme
  size?: FinTrustLogoSize
  className?: string
  label?: string
  decorative?: boolean
  animated?: boolean
  tagline?: string
  showMoMoLockup?: boolean
}

/**
 * Approved FinTrust Symbol Geometry (64x64 Precision Grid):
 * - FINTRUST_PATH_F: Left architectural stem + top canopy + middle crossbar with parallel 56.31° chamfers
 * - FINTRUST_PATH_T: Interlocking right canopy + trust pillar separated by an exact 8u (2px @ 16px) negative-space channel
 * - Pure geometric vector wordmark paths spelling "FinTrust" (zero external font dependencies)
 */
export const FINTRUST_PATH_F =
  'M6 12C6 9.79 7.79 8 10 8H38L30 20H18V28H34L26 40H18V56H10C7.79 56 6 54.21 6 52V12Z'

export const FINTRUST_PATH_T =
  'M46 8H54C56.21 8 58 9.79 58 12V20H52V52C52 54.21 50.21 56 48 56H40V20H38L46 8Z'

export const FINTRUST_WORDMARK_D =
  'M78 14H99V19.6H84V27.4H96.5V33H84V46H78V14ZM104 13.5C104 11.57 105.57 10 107.5 10C109.43 10 111 11.57 111 13.5C111 15.43 109.43 17 107.5 17C105.57 17 104 15.43 104 13.5ZM104.6 22.5H110.4V46H104.6V22.5ZM116.5 22.5H122V25.6C123.6 23.3 126.3 22 129.6 22C135.1 22 138.5 25.6 138.5 31.5V46H132.7V32.4C132.7 28.9 130.8 27 127.7 27C124.4 27 122.3 29.2 122.3 32.8V46H116.5V22.5ZM145.5 14H167.5V19.6H159.4V46H153.4V19.6H142L145.5 14ZM171 22.5H176.5V26.2C177.8 23.5 180.3 22 183.4 22C184.2 22 184.9 22.1 185.5 22.3V27.8C184.7 27.5 183.8 27.4 182.8 27.4C179.1 27.4 176.8 29.8 176.8 33.8V46H171V22.5ZM211 46H205.5V42.9C203.9 45.2 201.2 46.5 197.9 46.5C192.4 46.5 189 42.9 189 37V22.5H194.8V36.1C194.8 39.6 196.7 41.5 199.8 41.5C203.1 41.5 205.2 39.3 205.2 35.7V22.5H211V46ZM226.2 46.5C220.4 46.5 216.3 43.8 215.8 39.2H221.3C221.7 41.2 223.6 42.3 226.3 42.3C229.1 42.3 230.8 41.2 230.8 39.5C230.8 37.9 229.5 37.1 226.1 36.4L223 35.7C218.5 34.7 216.4 32.5 216.4 29C216.4 24.8 220.2 22 225.9 22C231.4 22 235.2 24.6 235.7 28.9H230.3C229.9 27.1 228.3 26.1 225.8 26.1C223.3 26.1 221.8 27.2 221.8 28.7C221.8 30.2 223 31 226.1 31.7L229.3 32.4C234.2 33.4 236.4 35.6 236.4 39.2C236.4 43.7 232.3 46.5 226.2 46.5ZM243.5 16H249.3V22.5H254.5V27.1H249.3V38.8C249.3 40.7 250.3 41.5 252.3 41.5C253.1 41.5 253.9 41.4 254.5 41.2V45.9C253.5 46.2 252.2 46.4 250.9 46.4C246 46.4 243.5 43.9 243.5 39.1V27.1H239.8V22.5H243.5V16Z'

const SIZE_MAP: Record<Exclude<FinTrustLogoSize, number>, number> = {
  xs: 20,
  sm: 28,
  md: 34,
  lg: 44,
  xl: 64,
}

function resolveColors(theme: FinTrustLogoTheme): {
  fColor: string
  tColor: string
  wordmarkColor: string
  taglineColor: string
  dividerColor: string
  momoColor: string
} {
  switch (theme) {
    case 'dark':
      return {
        fColor: '#E83E98',
        tColor: '#FFFFFF',
        wordmarkColor: '#FFFFFF',
        taglineColor: 'rgba(255, 255, 255, 0.68)',
        dividerColor: 'rgba(255, 255, 255, 0.2)',
        momoColor: '#FE68C6',
      }
    case 'monochrome':
      return {
        fColor: '#18121B',
        tColor: '#18121B',
        wordmarkColor: '#18121B',
        taglineColor: '#574D53',
        dividerColor: '#E7E4E6',
        momoColor: '#18121B',
      }
    case 'monochrome-white':
      return {
        fColor: '#FFFFFF',
        tColor: '#FFFFFF',
        wordmarkColor: '#FFFFFF',
        taglineColor: 'rgba(255, 255, 255, 0.72)',
        dividerColor: 'rgba(255, 255, 255, 0.22)',
        momoColor: '#FFFFFF',
      }
    case 'light':
    default:
      return {
        fColor: '#A50064',
        tColor: '#D42A87',
        wordmarkColor: '#18121B',
        taglineColor: '#A50064',
        dividerColor: '#E7E4E6',
        momoColor: '#A50064',
      }
  }
}

export function MoMoOpenMark({
  size = 30,
  color = '#A50064',
  className = '',
}: {
  size?: number
  color?: string
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="8 8 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M51.859 10c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.034 11.353-11.353C63.212 15.133 58.177 10 51.86 10Zm0 16.19a4.845 4.845 0 0 1-4.837-4.837 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837 4.845 4.845 0 0 1-4.837 4.838ZM28.758 10a8.636 8.636 0 0 0-5.134 1.678C22.242 10.592 20.464 10 18.49 10 13.752 10 10 13.85 10 18.49v14.216h6.516V18.49c0-1.086.888-1.875 1.876-1.875 1.085 0 1.875.888 1.875 1.875v14.216h6.516V18.49c0-1.086.889-1.875 1.876-1.875 1.086 0 1.876.888 1.876 1.875v14.216h6.515V18.59C37.248 13.85 33.496 10 28.758 10ZM51.859 37.643c-6.22 0-11.353 5.035-11.353 11.353 0 6.22 5.035 11.353 11.353 11.353 6.22 0 11.353-5.035 11.353-11.353A11.292 11.292 0 0 0 51.86 37.643Zm0 16.092a4.845 4.845 0 0 1-4.837-4.838 4.845 4.845 0 0 1 4.837-4.837 4.845 4.845 0 0 1 4.837 4.837c0 2.764-2.171 4.838-4.837 4.838ZM28.758 37.643a8.636 8.636 0 0 0-5.134 1.678c-1.382-1.086-3.16-1.678-5.134-1.678-4.738 0-8.49 3.85-8.49 8.49v14.216h6.516V46.034c0-1.086.888-1.876 1.876-1.876 1.085 0 1.875.889 1.875 1.876v14.217h6.516V46.034c0-1.086.889-1.876 1.876-1.876 1.086 0 1.876.889 1.876 1.876v14.217h6.515V46.133c.198-4.739-3.554-8.49-8.292-8.49Z"
        fill={color}
      />
    </svg>
  )
}

export function FinTrustLogo({
  variant = 'horizontal',
  theme = 'light',
  size = 'md',
  className = '',
  label = 'FinTrust',
  decorative = false,
  animated = false,
  tagline,
  showMoMoLockup = false,
}: FinTrustLogoProps) {
  const prefersReducedMotion = useReducedMotion()
  const shouldAnimate = animated && !prefersReducedMotion
  const px = typeof size === 'number' ? size : SIZE_MAP[size]
  const colors = resolveColors(theme)

  const a11yProps = decorative
    ? { 'aria-hidden': true as const }
    : { role: 'img' as const, 'aria-label': label }

  const symbolSvg = (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={variant === 'symbol' ? className : 'shrink-0'}
      {...(variant === 'symbol' ? a11yProps : { 'aria-hidden': true })}
    >
      {shouldAnimate ? (
        <>
          <motion.path
            d={FINTRUST_PATH_F}
            fill={colors.fColor}
            initial={{ opacity: 0, x: -5, y: 5 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.path
            d={FINTRUST_PATH_T}
            fill={colors.tColor}
            initial={{ opacity: 0, x: 5, y: -7.5 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          />
        </>
      ) : (
        <>
          <path d={FINTRUST_PATH_F} fill={colors.fColor} />
          <path d={FINTRUST_PATH_T} fill={colors.tColor} />
        </>
      )}
    </svg>
  )

  if (variant === 'symbol') {
    return symbolSvg
  }

  if (variant === 'vertical') {
    const wordmarkW = Math.round(px * 2.35)
    const wordmarkH = Math.round(wordmarkW * (40 / 184))
    return (
      <div
        className={`inline-flex flex-col items-center select-none ${className}`}
        {...a11yProps}
      >
        {symbolSvg}
        <svg
          width={wordmarkW}
          height={wordmarkH}
          viewBox="74 8 184 42"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mt-2"
        >
          <path d={FINTRUST_WORDMARK_D} fill={colors.wordmarkColor} />
        </svg>
        {tagline && (
          <span
            style={{ color: colors.taglineColor }}
            className="mt-1 text-[10.5px] font-bold tracking-tight"
          >
            {tagline}
          </span>
        )}
      </div>
    )
  }

  // Horizontal Lockup (Pure SVG Vector Symbol + Wordmark)
  const wordmarkW = Math.round(px * 2.78)
  const wordmarkH = Math.round(wordmarkW * (42 / 184))
  const momoPx = Math.max(22, Math.round(px * 0.88))

  return (
    <div
      className={`inline-flex shrink-0 items-center select-none whitespace-nowrap ${className}`}
      {...a11yProps}
    >
      {showMoMoLockup && (
        <>
          <MoMoOpenMark size={momoPx} color={colors.momoColor} className="shrink-0" />
          <span
            style={{ backgroundColor: colors.dividerColor }}
            className="mx-2.5 h-6 w-px shrink-0"
            aria-hidden="true"
          />
        </>
      )}

      <div className="inline-flex items-center gap-2">
        {symbolSvg}
        <div className="flex flex-col justify-center leading-none">
          {shouldAnimate ? (
            <motion.svg
              width={wordmarkW}
              height={wordmarkH}
              viewBox="76 9 182 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              initial={{ opacity: 0, x: 4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <path d={FINTRUST_WORDMARK_D} fill={colors.wordmarkColor} />
            </motion.svg>
          ) : (
            <svg
              width={wordmarkW}
              height={wordmarkH}
              viewBox="76 9 182 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d={FINTRUST_WORDMARK_D} fill={colors.wordmarkColor} />
            </svg>
          )}
          {tagline && (
            <span
              style={{ color: colors.taglineColor }}
              className="mt-0.5 text-[10.5px] font-bold tracking-[-0.01em]"
            >
              {tagline}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
