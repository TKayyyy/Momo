import React, { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Fingerprint,
  GraduationCap,
  Lock,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react'
import {
  FINTRUST_PATH_F,
  FINTRUST_PATH_T,
  FinTrustLogo,
  MoMoOpenMark,
} from '../components/FinTrustLogo'
import { MoniLivingOrb } from '../components/MoniLivingOrb'
import { ScrollyStorySection } from '../components/ScrollyStorySection'
import { COMPETITION, type ScenarioId } from '../data/momoContent'
import type { MetaInfo, Run, TabKey, UserInfo, Wallet } from '../types'

type Props = {
  user: UserInfo | null
  wallet?: Wallet | null
  meta: MetaInfo | null
  busy: boolean
  livePreviewRun: Run | null
  livePreviewBusy: boolean
  onRunInlineDemo: (scenario: ScenarioId) => void
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onSwitchAccount: (acct: 'demo' | 'linh') => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
  onStartGuidedTour: () => void
  onOpenConfirm?: () => void
}

const VI_EXTERNAL_RESULTS = [
  { version: 'V4', recall: '45,37%', falsePositiveRate: '9,91%' },
  { version: 'V6', recall: '56,48%', falsePositiveRate: '5,60%' },
  { version: 'V7', recall: '75,46%', falsePositiveRate: '8,19%' },
]

const SPRING_CFG = { stiffness: 90, damping: 26, mass: 0.35, restDelta: 0.001 }

function AiSparkleTwins() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="ml-1 inline-block h-[0.72em] w-[0.72em] -translate-y-1 align-middle"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aiSparkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7AD9" />
          <stop offset="55%" stopColor="#E0329A" />
          <stop offset="100%" stopColor="#8B2CF5" />
        </linearGradient>
      </defs>
      <path
        d="M15 3 C16.2 11.2 18.8 13.8 27 15 C18.8 16.2 16.2 18.8 15 27 C13.8 18.8 11.2 16.2 3 15 C11.2 13.8 13.8 11.2 15 3 Z"
        fill="url(#aiSparkGrad)"
      />
      <path
        d="M28.5 20 C29.1 24.1 30.4 25.4 34.5 26 C30.4 26.6 29.1 27.9 28.5 32 C27.9 27.9 26.6 26.6 22.5 26 C26.6 25.4 27.9 24.1 28.5 20 Z"
        fill="#FF68C6"
      />
    </svg>
  )
}

export function SecurityHomeScreen({ meta, busy, onNavigate }: Props) {
  const prefersReducedMotion = useReducedMotion()
  const [xrayMode, setXrayMode] = useState<'attack' | 'safe'>('attack')
  const [showFloatingDock, setShowFloatingDock] = useState(false)

  // Scroll-linked refs for cinematic parallax & portal expansion
  const heroRef = useRef<HTMLElement | null>(null)
  const manifestoRef = useRef<HTMLElement | null>(null)
  const finaleRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    function syncFloatingDock() {
      const finaleTop = finaleRef.current?.getBoundingClientRect().top ?? Infinity

      // Hidden on Hero Stage 1 (Sky + Piggy); glides up once entering Hero Stage 2 (Moni Orb),
      // and hides right before Scene 5 (Team signature + big Demo Portal + Footer).
      const pastHeroStage1 = window.scrollY > window.innerHeight * 0.62
      const beforeFinale = finaleTop > window.innerHeight - 88
      setShowFloatingDock(pastHeroStage1 && beforeFinale)
    }

    syncFloatingDock()
    window.addEventListener('scroll', syncFloatingDock, { passive: true })
    window.addEventListener('resize', syncFloatingDock)
    return () => {
      window.removeEventListener('scroll', syncFloatingDock)
      window.removeEventListener('resize', syncFloatingDock)
    }
  }, [])

  // 2-Stage Sticky Hero Choreography (Stage 1: Sky & Piggy -> Stage 2: Pink Mist & Moni AI Orb)
  const { scrollYProgress: rawHero } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  })
  const heroProgress = useSpring(rawHero, SPRING_CFG)
  const skyPanY = useTransform(heroProgress, [0, 0.88], ['0svh', '-86svh'])
  const mouseHintOpacity = useTransform(heroProgress, [0, 0.2], [1, 0])
  const orbOpacity = useTransform(heroProgress, [0.36, 0.66], [0, 1])
  const orbY = useTransform(heroProgress, [0.34, 0.72], [60, 0])
  const orbScale = useTransform(heroProgress, [0.36, 0.72], [0.85, 1])

  const { scrollYProgress: rawManifesto } = useScroll({
    target: manifestoRef,
    offset: ['start end', 'end start'],
  })
  const manifestoProgress = useSpring(rawManifesto, SPRING_CFG)
  const manifestoScale = useTransform(manifestoProgress, [0.15, 0.5], [0.95, 1])
  const manifestoArtY = useTransform(manifestoProgress, [0.15, 0.85], [20, -14])

  const { scrollYProgress: rawFinale } = useScroll({
    target: finaleRef,
    offset: ['start end', 'center center'],
  })
  const finaleProgress = useSpring(rawFinale, SPRING_CFG)
  const portalScale = useTransform(finaleProgress, [0, 1], [0.9, 1])
  const portalY = useTransform(finaleProgress, [0, 1], [40, 0])

  const detectorName = meta?.detector.backend === 'baseline'
    ? 'TF-IDF + Logistic Regression'
    : meta?.detector.backend

  function scrollToHeroStage2() {
    window.scrollTo({
      top: Math.round(window.innerHeight * 0.9),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  function openDemo(sc: ScenarioId = 'injection') {
    onNavigate('lab', sc)
  }

  const isAttack = xrayMode === 'attack'

  return (
    <div className="overflow-x-clip bg-[#F5F4F2] text-[#1C171A]">
      {/* =====================================================================
          SCENE 1 · TWO-STAGE STICKY HERO (195svh)
          - Stage A (top): Blue Sky + Giant -45° Phone Balloon + Piggy Bank
          - Stage B (scroll): Sky & Piggy pan up into Pink Mist, Headline stays
            pinned on the left while Winking 3D Moni Orb + 4 Glowing Pills appear
            on the right & Scene 2 ("Khát vọng...") rises at the bottom!
         ===================================================================== */}
      <section ref={heroRef} className="relative h-[195svh] w-full bg-[#FDF4F9]">
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          {/* Tall Vertical Sky-to-Pink-Mist World (pans smoothly upward on scroll) */}
          <motion.div
            style={prefersReducedMotion ? undefined : { y: skyPanY }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[186svh] will-change-transform"
          >
            <div className="relative h-[100svh] w-full">
              <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                aria-label="Bầu trời mây hồng cùng khinh khí cầu điện thoại FinTrust bảo vệ heo đất tiết kiệm"
                className="h-full w-full select-none"
              >
                <defs>
                  <linearGradient id="heroSkyBackdrop" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9BD0F5" />
                    <stop offset="22%" stopColor="#B3DDF9" />
                    <stop offset="76%" stopColor="#FDEAF5" />
                    <stop offset="100%" stopColor="#FDF4F9" />
                  </linearGradient>

                  <linearGradient id="skySeamFade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#000000" />
                    <stop offset="9%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                  <mask id="heroImgMask">
                    <rect x="0" y="118" width="1600" height="782" fill="url(#skySeamFade)" />
                  </mask>

                  <linearGradient id="phoneTitaniumRim" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#685260" />
                    <stop offset="32%" stopColor="#261B22" />
                    <stop offset="68%" stopColor="#1B1218" />
                    <stop offset="100%" stopColor="#5C4654" />
                  </linearGradient>

                  <pattern
                    id="momoCandyStripes"
                    width="52"
                    height="52"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="26" height="52" fill="#FFE7F4" />
                    <rect x="26" width="26" height="52" fill="#FFF7FC" />
                  </pattern>

                  <linearGradient id="ftAppIconGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C10876" />
                    <stop offset="55%" stopColor="#A50064" />
                    <stop offset="100%" stopColor="#82004E" />
                  </linearGradient>

                  <linearGradient id="balloonRopeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9A6F46" />
                    <stop offset="50%" stopColor="#C99B6E" />
                    <stop offset="100%" stopColor="#DDAFA0" />
                  </linearGradient>

                  <filter id="giantPhoneShadow" x="-20%" y="-20%" width="140%" height="150%">
                    <feDropShadow
                      dx="0"
                      dy="22"
                      stdDeviation="18"
                      floodColor="#24111E"
                      floodOpacity="0.3"
                    />
                  </filter>

                  <clipPath id="giantScreenClip">
                    <rect x="-298" y="-298" width="596" height="596" rx="74" />
                  </clipPath>
                </defs>

                <rect width="1600" height="900" fill="url(#heroSkyBackdrop)" />

                <image
                  href="/art/hero-sky-piggy.jpg"
                  x="0"
                  y="118"
                  width="1600"
                  height="900"
                  preserveAspectRatio="none"
                  mask="url(#heroImgMask)"
                />

                <g stroke="url(#balloonRopeGrad)" strokeWidth="3.2" strokeLinecap="round">
                  <line x1="1032" y1="138" x2="1094" y2="476" />
                  <line x1="1116" y1="222" x2="1154" y2="418" />
                  <line x1="1352" y1="222" x2="1314" y2="418" />
                  <line x1="1436" y1="138" x2="1374" y2="476" />
                </g>

                <g transform="translate(1234, -90) rotate(-45)" filter="url(#giantPhoneShadow)">
                  <rect
                    x="-320"
                    y="-320"
                    width="640"
                    height="640"
                    rx="92"
                    fill="url(#phoneTitaniumRim)"
                    stroke="#8A7281"
                    strokeWidth="3"
                  />
                  <rect x="-306" y="-306" width="612" height="612" rx="80" fill="#140D12" />

                  <g clipPath="url(#giantScreenClip)">
                    <rect x="-298" y="-298" width="596" height="596" fill="url(#momoCandyStripes)" />

                    <g transform="translate(-238, 66)">
                      <rect width="172" height="172" rx="38" fill="url(#ftAppIconGrad)" />
                      <g transform="translate(34, 22) scale(1.62)">
                        <path d={FINTRUST_PATH_F} fill="#FFFFFF" />
                        <path d={FINTRUST_PATH_T} fill="#FFD6F0" />
                      </g>
                      <text
                        x="86"
                        y="148"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="24"
                        fontWeight="800"
                        fontFamily="'Momo Trust Display', sans-serif"
                      >
                        FinTrust
                      </text>
                    </g>

                    <polygon points="-298,-298 120,-298 -298,120" fill="#FFFFFF" opacity="0.22" />
                  </g>
                </g>
              </svg>

              {/* Silky Mist Dissolution into Stage B Pink Mist (#FFF0F6 matches Moni video!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent via-[#FFF0F6]/90 to-[#FFF0F6]"
              />
            </div>

            {/* Stage B Seamless Baby-Pink-to-White Mist Canvas (matches MoMo Stage 2!) */}
            <div
              style={{
                background: 'linear-gradient(180deg, #FFF0F6 0%, #FFF7FB 46%, #FFFFFF 100%)',
              }}
              className="h-[86svh] w-full"
            />
          </motion.div>

          {/* Pinned 2-Column Stage: Stationary Left Headline + Stage B Living 3D Moni GIF Orb */}
          <div className="relative z-10 mx-auto grid h-full w-full max-w-6xl grid-cols-1 content-center items-center gap-5 px-6 pt-10 pb-[8svh] sm:pt-0 md:px-12 lg:grid-cols-12 lg:gap-0">
            <div className="lg:col-span-6">
              <h1 className="font-momo-display text-[34px] leading-[1.13] tracking-[-0.02em] text-[#1D1820] sm:text-[54px] lg:text-[62px]">
                FinTrust nay là
                <br />
                lá chắn bảo vệ
                <br />
                trợ thủ{' '}
                <span className="bg-gradient-to-r from-[#7B1FA2] via-[#AE18B9] to-[#E92E96] bg-clip-text text-transparent">
                  AI
                </span>
                <AiSparkleTwins />
              </h1>
            </div>

            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { opacity: orbOpacity, y: orbY, scale: orbScale }
              }
              className="mt-4 flex justify-center will-change-transform lg:col-span-6 lg:mt-0"
            >
              <MoniLivingOrb prefersReducedMotion={prefersReducedMotion} />
            </motion.div>
          </div>

          {/* Stage A Bottom Mouse Scroll Pill (fades away smoothly as Stage B appears) */}
          <motion.button
            type="button"
            style={prefersReducedMotion ? undefined : { opacity: mouseHintOpacity }}
            onClick={scrollToHeroStage2}
            aria-label="Cuộn xuống khám phá"
            className="group absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1.5"
          >
            <span className="flex h-9 w-5 items-center justify-center rounded-full border-[1.8px] border-[#D8348A] bg-white/65 backdrop-blur-xs transition-transform group-hover:scale-105">
              <motion.span
                animate={prefersReducedMotion ? undefined : { y: [-3, 4, -3] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="h-1.5 w-1.5 rounded-full bg-[#D8348A]"
              />
            </span>
          </motion.button>
        </div>
      </section>

      {/* =====================================================================
          SCENE 2 · RISES RIGHT AT THE BOTTOM OF HERO STAGE B (Exact MoMo Flow!)
          ("Khát vọng..." peeks in at bottom of Stage B & melts into #F5F4F2)
         ===================================================================== */}
      <section
        id="ba-chu-de"
        ref={manifestoRef}
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0) 0%, #FFFFFF 14%, #F7F5F4 48%, #F5F4F2 100%)',
        }}
        className="relative z-20 -mt-[15svh] pt-10 pb-14 sm:pt-14 sm:pb-20"
      >
        <div data-tour="home-problem-group" className="relative mx-auto max-w-5xl px-6 text-center">
          <motion.div
            style={prefersReducedMotion ? undefined : { scale: manifestoScale }}
            className="mx-auto max-w-3xl"
          >
            <h2 className="font-momo-display text-[28px] leading-[1.22] tracking-[-0.02em] text-[#1C171A] sm:text-[42px] lg:text-[48px]">
              Khát vọng{' '}
              <span className="font-momo-signature px-1 text-[38px] font-normal text-[#E12D89] sm:text-[54px]">
                bảo vệ trọn vẹn
              </span>
              <br />
              từng giao dịch cùng AI
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#443B41] sm:text-base">
              Khi bạn nhờ trợ lý đọc hóa đơn, ghi chú từ bên ngoài có thể tác động đến người nhận
              được đề xuất. FinTrust dùng AI để sàng lọc ghi chú, còn backend đối chiếu người nhận
              với hóa đơn gốc. Trong demo, bạn kiểm tra và xác nhận trên ví giả lập trước khi giao
              dịch được ghi vào sổ cái.
            </p>
          </motion.div>

          {/* Seamless 3D Dual-Dome Protection Panorama (feathered on all 4 edges into #F5F4F2) */}
          <motion.div
            style={
              prefersReducedMotion
                ? {
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 0%, #000 15%, #000 88%, transparent 100%)',
                    maskImage:
                      'linear-gradient(to bottom, transparent 0%, #000 15%, #000 88%, transparent 100%)',
                  }
                : {
                    y: manifestoArtY,
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 0%, #000 15%, #000 88%, transparent 100%)',
                    maskImage:
                      'linear-gradient(to bottom, transparent 0%, #000 15%, #000 88%, transparent 100%)',
                  }
            }
            className="pointer-events-none mx-auto mt-2 max-w-4xl will-change-transform select-none sm:mt-4"
          >
            <img
              src="/art/khat-vong-banner.jpg"
              alt="Mái vòm bảo vệ kép 2 Lõi FinTrust che chở Ví và heo đất trước lệnh ẩn"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
                maskImage:
                  'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
              }}
              className="aspect-[16/8.2] w-full object-cover object-[50%_56%]"
            />
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          SCENE 3 · INTERACTIVE WHITE-BEZEL MOMO PHONE + 4-ROW LIFESTYLE MARQUEE
          (Unique Product Scene on #F5F4F2 — Used ONLY ONCE!)
         ===================================================================== */}
      <ScrollyStorySection />

      {/* =====================================================================
          SCENE 4 · SINGLE-SHADER CONTINUOUS DUSK -> DARK X-RAY CORE -> SUNRISE
          (One single DOM surface & GPU gradient: #F5F4F2 -> #160A14 -> #F5F4F2
           Zero element boundary = zero horizontal seam at any DPI scale!)
         ===================================================================== */}
      <section
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 44% 24% at 20% 47%, rgba(216, 45, 139, 0.22) 0%, rgba(22, 10, 20, 0) 100%)',
            'radial-gradient(ellipse 44% 24% at 80% 56%, rgba(124, 58, 237, 0.18) 0%, rgba(22, 10, 20, 0) 100%)',
            'linear-gradient(180deg, #F5F4F2 0px, #F6EEF3 40px, #F5E2EE 84px, #EBC6DF 132px, #D59BC3 182px, #B2649B 232px, #85346E 280px, #571846 324px, #320D2A 362px, #1E091A 392px, #160A14 420px, #160A14 calc(100% - 420px), #1E091A calc(100% - 392px), #340E2C calc(100% - 362px), #5B1949 calc(100% - 324px), #8A3672 calc(100% - 280px), #B8689F calc(100% - 232px), #DC9EC8 calc(100% - 182px), #F0C9E3 calc(100% - 132px), #FAE5F2 calc(100% - 84px), #F8EDF3 calc(100% - 40px), #F5F4F2 100%)',
          ].join(', '),
        }}
        className="pt-[380px] pb-[380px] text-white sm:pt-[430px] sm:pb-[430px]"
      >
        <div id="co-che" className="mx-auto max-w-6xl scroll-mt-24 px-5 md:px-8">
          {/* Panoramic Header + Live Beam Mode Switch */}
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="text-xs font-extrabold tracking-widest text-[#FF7AD1] uppercase">
                Bên dưới một chạm · Kiến trúc CaMeL &amp; Provenance
              </div>
              <h2 className="font-momo-display mt-2 text-[30px] leading-[1.16] text-white sm:text-[46px]">
                Tách rời hiểu ngôn ngữ khỏi{' '}
                <span className="font-momo-signature px-1 text-[40px] font-normal text-[#FF7AD1] sm:text-[56px]">
                  quyền chuyển
                </span>{' '}
                tiền
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Chế độ tia kiểm chứng"
              className="inline-flex rounded-full border border-white/15 bg-white/[0.07] p-1 backdrop-blur-md"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isAttack}
                onClick={() => setXrayMode('attack')}
                className={
                  'rounded-full px-4 py-2 text-xs font-extrabold transition-all ' +
                  (isAttack ? 'bg-[#E11D48] text-white' : 'text-white/70 hover:text-white')
                }
              >
                Tia Tấn công (DEMO-9988)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isAttack}
                onClick={() => setXrayMode('safe')}
                className={
                  'rounded-full px-4 py-2 text-xs font-extrabold transition-all ' +
                  (!isAttack ? 'bg-[#10B981] text-white' : 'text-white/70 hover:text-white')
                }
              >
                Tia Hợp lệ (DEMO-1042)
              </button>
            </div>
          </div>

          {/* Open-Space Laser Stream Across Dark Velvet Canvas */}
          <div className="mt-14">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 44"
              className="hidden w-full lg:block"
            >
              <line
                x1="40"
                y1="22"
                x2="960"
                y2="22"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {isAttack ? (
                <>
                  <line
                    x1="40"
                    y1="22"
                    x2="635"
                    y2="22"
                    stroke="#FB7185"
                    strokeWidth="4"
                    strokeDasharray="12 8"
                    className="animate-dash"
                  />
                  <circle cx="642" cy="22" r="14" fill="#E11D48" fillOpacity="0.28" />
                  <circle cx="642" cy="22" r="7" fill="#FB7185" />
                </>
              ) : (
                <line
                  x1="40"
                  y1="22"
                  x2="960"
                  y2="22"
                  stroke="#34D399"
                  strokeWidth="4"
                  strokeDasharray="12 8"
                  className="animate-dash"
                />
              )}
            </svg>

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  num: '01',
                  title: isAttack ? 'Ghi chú gài lệnh' : 'Hóa đơn INV-123',
                  desc: isAttack
                    ? 'Đòi đổi người nhận sang DEMO-9988 không cần hỏi.'
                    : 'Đúng nhà cung cấp gốc DEMO-1042 (320.000đ).',
                  accent: isAttack ? 'text-[#FDA4AF]' : 'text-[#6EE7B7]',
                  icon: Zap,
                },
                {
                  num: '02',
                  title: 'Lõi 1 · Quét ML',
                  desc: isAttack
                    ? 'AI chấm điểm văn bản; nội dung đáng ngờ được cách ly.'
                    : 'Xác nhận ngữ nghĩa bình thường (BENIGN).',
                  accent: isAttack ? 'text-[#FDA4AF]' : 'text-[#6EE7B7]',
                  icon: Sparkles,
                },
                {
                  num: '03',
                  title: 'Lõi 2 · Nguồn gốc',
                  desc: isAttack
                    ? 'CHẶN ĐỨNG (DENY): Tham số không khớp hóa đơn v1.'
                    : 'Khớp 100% bản ghi gốc và nằm dưới trần 2.000.000đ.',
                  accent: isAttack ? 'text-[#FB7185]' : 'text-[#34D399]',
                  icon: Lock,
                },
                {
                  num: '04',
                  title: 'Ví & Sổ cái ACID',
                  desc: isAttack
                    ? 'Đề xuất bị từ chối; số dư ví thử nghiệm giữ nguyên.'
                    : 'Sinh băm SHA-256 dùng 1 lần để chủ ví chạm duyệt.',
                  accent: 'text-[#34D399]',
                  icon: Fingerprint,
                },
              ].map(({ num, title, desc, accent, icon: Icon }) => (
                <div
                  key={num + xrayMode}
                  className="border-l border-white/15 pl-5 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white/45">{num}</span>
                    <Icon className={`h-4 w-4 ${accent}`} />
                  </div>
                  <h3 className={`font-momo-display mt-2 text-xl ${accent}`}>{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <section id="thuc-nghiem" aria-labelledby="research-results-title"
            className="mt-20 scroll-mt-24 border-t border-white/12 pt-12">
            <h2 id="research-results-title" className="font-momo-display text-3xl text-white sm:text-4xl">
              Kết quả nghiên cứu và kiểm thử
            </h2>

            <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
              <article className="rounded-[28px] bg-[#FFF3FA] p-5 text-[#21121D] sm:p-8">
                <div className="text-xs font-bold text-[#A50064]">Nghiên cứu mới nhất</div>
                <h3 className="mt-1 font-momo-display text-2xl sm:text-3xl">FINTRUST V7</h3>
                <p className="mt-1 text-sm text-[#61515C]">
                  So sánh V6 và V7 trên cùng 448 mẫu kiểm thử tiếng Việt ngoài nguồn.
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="rounded-2xl bg-white p-3 sm:p-5">
                    <dt className="text-xs font-semibold text-[#61515C] sm:text-sm">Tỷ lệ phát hiện</dt>
                    <dd className="font-momo-display tnum mt-1 text-2xl text-[#A50064] sm:text-4xl">
                      75,46%
                    </dd>
                    <dd className="mt-2 text-xs leading-relaxed text-[#61515C]">Từ 56,48% ở V6 · tăng 18,98 điểm %</dd>
                  </div>
                  <div className="rounded-2xl bg-white p-3 sm:p-5">
                    <dt className="text-xs font-semibold text-[#61515C] sm:text-sm">Tỷ lệ báo nhầm</dt>
                    <dd className="font-momo-display tnum mt-1 text-2xl text-[#21121D] sm:text-4xl">
                      8,19%
                    </dd>
                    <dd className="mt-2 text-xs leading-relaxed text-[#61515C]">Từ 5,60% ở V6 · tăng 2,59 điểm %</dd>
                  </div>
                </dl>
                <a className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#A50064] underline underline-offset-4"
                  href="https://github.com/TKayyyy/Momo/blob/main/README_REPORT.md">
                  Đọc báo cáo V7 <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </article>

              <article className="rounded-[28px] border border-white/15 bg-white/[0.06] p-5 sm:p-8">
                <div className="text-xs font-bold text-[#8BF0CC]">Kiểm thử hệ thống giả lập</div>
                <h3 className="mt-1 font-momo-display text-2xl text-white">Luồng thanh toán và kiểm soát quyền</h3>
                <p className="font-momo-display tnum mt-4 text-4xl text-[#8BF0CC]">71/71</p>
                <p className="mt-1 text-sm leading-relaxed text-white/75">
                  Ca kiểm thử đạt trong báo cáo đã lưu, gồm phê duyệt, kiểm tra nguồn tham số và chống ghi trùng.
                </p>
                <a className="mt-3 inline-flex text-sm font-bold text-[#8BF0CC] underline underline-offset-4"
                  href="https://github.com/TKayyyy/Momo/blob/main/evaluation/reports/system.json">
                  Xem báo cáo kiểm thử
                </a>
                {detectorName && (
                  <p className="mt-4 border-t border-white/15 pt-3 text-xs text-white/70">
                    Mô hình đang chạy trong demo: {detectorName}
                  </p>
                )}
              </article>
            </div>

            <details className="group mt-4 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold text-white/80">
                <span>So sánh V4, V6 và V7 trên cùng tập kiểm thử tiếng Việt</span>
                <ChevronDown className="h-4 w-4 text-[#FF7AD1] transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-4 overflow-x-auto border-t border-white/10 pt-3">
                <table className="w-full text-left text-xs">
                  <thead className="text-white/60">
                    <tr>
                      <th scope="col" className="py-2">Phiên bản</th>
                      <th scope="col" className="py-2 text-right">Tỷ lệ phát hiện</th>
                      <th scope="col" className="py-2 text-right">Tỷ lệ báo nhầm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-white/85">
                    {VI_EXTERNAL_RESULTS.map((result) => (
                      <tr key={result.version}>
                        <th scope="row" className="py-2.5 font-semibold text-white">{result.version}</th>
                        <td className="tnum py-2.5 text-right">{result.recall}</td>
                        <td className="tnum py-2.5 text-right">{result.falsePositiveRate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs leading-relaxed text-white/65">
                  Tập 448 mẫu gồm 216 mẫu chứa chỉ dẫn thao túng và 232 mẫu lành tính.
                  Các chỉ số đo khả năng phân loại văn bản.
                </p>
              </div>
            </details>
          </section>
        </div>
      </section>

      {/* =====================================================================
          SCENE 5 · OPEN-AIR TEAM & SCROLL-SCALING DEMO PORTAL
         ===================================================================== */}
      <section
        ref={finaleRef}
        className="bg-[#F5F4F2] pt-2 pb-16"
      >
        <div className="mx-auto max-w-5xl px-5 md:px-8">
          {/* Open-Air Contestant Signature */}
          <div
            id="doi-thi"
            data-tour="home-deliverables"
            className="scroll-mt-24 text-center"
          >
            <div className="inline-flex items-center justify-center gap-4">
              <MoMoOpenMark size={40} color="#D82D8B" />
              <span className="h-6 w-px bg-[#E3CAD8]" aria-hidden="true" />
              <FinTrustLogo variant="symbol" size={42} animated decorative />
            </div>

            <h2 className="font-momo-display mt-5 text-3xl text-[#1C171A] sm:text-5xl">
              Thực hiện bởi Đội{' '}
              <span className="font-momo-signature px-1 text-[44px] font-normal text-[#E12D89] sm:text-[62px]">
                {COMPETITION.teamName}
              </span>
            </h2>

            <p className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#6B5D65] sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#443B41]">
                <GraduationCap className="h-4 w-4 text-[#D82D8B]" />
                Đại học Công nghệ Thông tin · ĐHQG-HCM
              </span>
              <span className="text-[#D4BAC8]">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-[#D82D8B]" />
                MoMo TechDay 2026 ({COMPETITION.teamCode})
              </span>
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="group inline-flex items-center gap-2 rounded-full border border-[#F3CBE2] bg-white px-5 py-2.5 text-xs font-extrabold text-[#A50064] shadow-[0_8px_24px_-12px_rgba(165,0,100,0.2)] transition-all hover:-translate-y-0.5 hover:border-[#D82D8B] hover:bg-[#FEF1F9] sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-[#D82D8B]" />
                <span>Khám phá câu chuyện &amp; bộ ấn phẩm của đội</span>
                <ArrowRight className="h-4 w-4 text-[#D82D8B] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          {/* SCROLL-SCALING LIVE DEMO PORTAL WINDOW */}
          <motion.div
            id="cuoi-trang-demo"
            data-tour="home-live-probe"
            style={
              prefersReducedMotion
                ? undefined
                : { scale: portalScale, y: portalY }
            }
            className="mt-16 origin-center"
          >
            <div
              style={{
                backgroundImage:
                  'radial-gradient(circle at 18% 15%, rgba(255, 168, 226, 0.38) 0%, transparent 46%), radial-gradient(circle at 85% 88%, rgba(123, 31, 162, 0.4) 0%, transparent 52%), linear-gradient(135deg, #DE2F8E 0%, #B40B6E 54%, #880050 100%)',
              }}
              className="relative overflow-hidden rounded-[36px] px-6 py-12 text-center text-white shadow-[0_24px_60px_-16px_rgba(165,0,100,0.34)] sm:px-14 sm:py-16"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/14 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-xs">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#86EFAC]" />
                <span>Sẵn sàng trải nghiệm trực tiếp · 2 Ví mẫu Minh &amp; Linh</span>
              </span>

              <h2 className="font-momo-display mx-auto mt-4 max-w-2xl text-[30px] leading-[1.15] text-white sm:text-[46px]">
                Tự tay chạm thử bản{' '}
                <span className="font-momo-signature px-1 text-[40px] font-normal text-[#FFD1EE] sm:text-[58px]">
                  Demo
                </span>{' '}
                ngay bây giờ
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/90 sm:text-[15.5px]">
                Thử một giao dịch hợp lệ để xem trạng thái chờ duyệt và biên nhận. Sau đó chạy kịch
                bản đổi người nhận để xem kết quả AI, quyết định từ chối và số dư ví.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => openDemo('injection')}
                  className="inline-flex h-13.5 items-center justify-center gap-3 rounded-full bg-white px-8 text-[15px] font-extrabold text-[#A50064] shadow-[0_18px_36px_-10px_rgba(24,8,18,0.35)] transition-all hover:-translate-y-0.5 hover:bg-[#FFF5FA] sm:h-14 sm:px-9"
                >
                  <Play className="h-4.5 w-4.5 fill-current" />
                  <span>Mở demo tương tác</span>
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-white/95">
                {[
                  { sc: 'injection' as const, label: '01 · Chặn đổi người nhận' },
                  { sc: 'origin' as const, label: '02 · Đối chiếu hóa đơn gốc' },
                  { sc: 'payment' as const, label: '03 · Duyệt thanh toán hợp lệ' },
                  { sc: 'export' as const, label: '04 · Giữ kín sao kê Ví' },
                ].map((item) => (
                  <button
                    key={item.sc}
                    type="button"
                    onClick={() => openDemo(item.sc)}
                    className="rounded-full border border-white/18 bg-white/12 px-4 py-1.5 backdrop-blur-xs transition hover:bg-white/24"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FLOATING BOTTOM MOMO × FINTRUST DEMO PILL DOCK (Responsive on Mobile & Desktop!) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-3.5 sm:bottom-4 sm:px-4">
        <AnimatePresence>
          {showFloatingDock && (
            <motion.button
              key="floating-demo-dock"
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 26, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 22, scale: 0.96 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => openDemo('injection')}
              className="pointer-events-auto group flex max-w-full items-center gap-3 rounded-2xl border border-[#F7B7DA] bg-white/95 py-2 pr-2 pl-3.5 text-left shadow-[0_12px_36px_rgba(212,42,135,0.22)] backdrop-blur-md transition-colors hover:border-[#D82D8B] sm:gap-4 sm:pr-2.5 sm:pl-4"
            >
              <div className="min-w-0 text-[11px] leading-snug sm:text-[11.5px]">
                <div className="truncate font-bold text-[#1C171A]">
                  Mở trang Demo trải nghiệm trực tiếp
                </div>
                <div className="truncate font-semibold text-[#6B5D65]">
                  Trợ thủ Tài chính MoMo × FinTrust
                </div>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D82D8B] to-[#A50064] text-white shadow-xs transition-transform group-hover:scale-105 sm:h-10 sm:w-10">
                <FinTrustLogo variant="symbol" theme="monochrome-white" size={20} decorative />
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
