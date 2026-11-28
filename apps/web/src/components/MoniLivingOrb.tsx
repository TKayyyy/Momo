import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

type Props = {
  prefersReducedMotion: boolean | null
}

/**
 * Official MoMo Moni AI 3D Iridescent Orb Video (`/art/moni-orb.mp4`) framed by
 * 4 softly floating, pink-glowing feature pills — matching `momo.vn/tro-thu-tai-chinh`.
 */
export function MoniLivingOrb({ prefersReducedMotion }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (prefersReducedMotion) {
      v.pause()
      return
    }
    v.muted = true
    v.play().catch(() => {
      // Autoplay fallback handled silently by browser policy
    })
  }, [prefersReducedMotion])

  return (
    <div className="relative mx-auto flex h-[236px] w-[332px] items-center justify-center select-none sm:h-[268px] sm:w-[456px]">
      {/* Top-Left Pill */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [-2.5, 2.5, -2.5] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-4 left-0 z-20 rounded-[12px] border border-[#FFD0EC] bg-white px-3.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap text-[#1D1820] shadow-[0_6px_22px_rgba(255,102,196,0.34)] sm:top-5 sm:left-2 sm:px-4 sm:py-2 sm:text-[13px]"
      >
        Đọc hóa đơn thông minh
      </motion.div>

      {/* Mid-Right Pill (positioned cleanly right below the video's built-in 4-point star) */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [2.5, -3, 2.5] }}
        transition={{ duration: 4.0, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[82px] right-0 z-20 rounded-[12px] border border-[#FFD0EC] bg-white px-3.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap text-[#1D1820] shadow-[0_6px_22px_rgba(255,102,196,0.34)] sm:top-[94px] sm:right-0 sm:px-4 sm:py-2 sm:text-[13px]"
      >
        Bảo mật 2 Lõi hàng đầu
      </motion.div>

      {/* Bottom-Left Pill */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [2, -2.5, 2] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
        className="absolute bottom-10 left-1 z-20 rounded-[12px] border border-[#FFD0EC] bg-white px-3.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap text-[#1D1820] shadow-[0_6px_22px_rgba(255,102,196,0.34)] sm:bottom-11 sm:left-5 sm:px-4 sm:py-2 sm:text-[13px]"
      >
        Công nghệ AI &amp; CaMeL
      </motion.div>

      {/* Bottom-Right Pill */}
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [-2.5, 3, -2.5] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
        className="absolute right-1 bottom-2 z-20 rounded-[12px] border border-[#FFD0EC] bg-white px-3.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap text-[#1D1820] shadow-[0_6px_22px_rgba(255,102,196,0.34)] sm:right-2 sm:bottom-2.5 sm:px-4 sm:py-2 sm:text-[13px]"
      >
        Chủ ví giữ quyền duyệt
      </motion.div>

      {/* Center Official Moni AI 3D Orb Video (already includes the 3D twinkling 4-point star!) */}
      <div
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 76% at 54% 46%, #000 74%, transparent 100%)',
          maskImage: 'radial-gradient(ellipse 76% 76% at 54% 46%, #000 74%, transparent 100%)',
        }}
        className="relative z-10 h-[182px] w-[182px] overflow-hidden rounded-[28px] sm:h-[214px] sm:w-[214px]"
      >
        <video
          ref={videoRef}
          autoPlay={!prefersReducedMotion}
          loop
          muted
          playsInline
          preload="auto"
          aria-label="Hoạt ảnh 3D Trợ thủ AI Moni"
          className="h-full w-full object-cover"
        >
          <source src="/art/moni-orb.mp4" type="video/mp4" />
          <source
            src="https://homepage.momocdn.net/fileuploads/momo-amazone-s3-api-241024161233-638653831538913979.mp4"
            type="video/mp4"
          />
        </video>
      </div>
    </div>
  )
}
