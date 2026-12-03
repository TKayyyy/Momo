import React from 'react'
import { motion } from 'framer-motion'
import { FinTrustLogo } from './FinTrustLogo'

type Props = {
  prefersReducedMotion: boolean | null
}

const FEATURES = [
  { label: 'Đọc thông tin hóa đơn', position: 'top-4 left-0 sm:top-5 sm:left-2', delay: 0 },
  { label: 'Kiểm tra hai lớp', position: 'top-[82px] right-0 sm:top-[94px]', delay: 0.2 },
  { label: 'Trợ lý do nhóm phát triển', position: 'bottom-10 left-1 sm:bottom-11 sm:left-5', delay: 0.4 },
  { label: 'Chủ ví xác nhận', position: 'right-1 bottom-2 sm:right-2 sm:bottom-2.5', delay: 0.6 },
]

export function AssistantOrb({ prefersReducedMotion }: Props) {
  return (
    <div className="relative mx-auto flex h-[236px] w-[332px] items-center justify-center select-none sm:h-[268px] sm:w-[456px]">
      {FEATURES.map(({ label, position, delay }) => (
        <motion.div
          key={label}
          animate={prefersReducedMotion ? undefined : { y: [-2.5, 2.5, -2.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}
          className={`absolute z-20 rounded-xl border border-[#FFD0EC] bg-white px-3.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap text-[#1D1820] shadow-[0_6px_22px_rgba(255,102,196,0.22)] sm:px-4 sm:py-2 sm:text-[13px] ${position}`}
        >
          {label}
        </motion.div>
      ))}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex h-[182px] w-[182px] flex-col items-center justify-center gap-2 rounded-full border border-white/90 bg-gradient-to-br from-white via-[#FDE4F2] to-[#F2B4DB] shadow-[inset_0_0_28px_rgba(255,255,255,0.85),0_18px_50px_rgba(165,0,100,0.16)] sm:h-[214px] sm:w-[214px]"
      >
        <FinTrustLogo variant="symbol" size={82} label="Trợ lý thanh toán FinTrust" />
        <span className="text-sm font-extrabold text-[#A50064]">FinTrust</span>
        <span className="text-xs font-semibold text-[#6B5D65]">Đội IT Du Ký</span>
      </motion.div>
    </div>
  )
}
