import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Fingerprint,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import type { ScenarioId } from '../data/momoContent'

export type AssistantMood = 'happy' | 'scanning' | 'shield' | 'celebrate'

/**
 * FinTrust SVG mascot, with a visual style inspired by MoMo's design language:
 * Glossy 3D-lit rounded squircle character with blinking/reactive eyes, rosy cheeks,
 * floating star antenna, and mood-specific badge.
 */
export function AssistantMascot({
  mood = 'happy',
  size = 76,
  className = '',
}: {
  mood?: AssistantMood
  size?: number
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion()

  const haloColor =
    mood === 'shield' || mood === 'scanning'
      ? 'rgba(225, 29, 72, 0.24)'
      : mood === 'celebrate'
        ? 'rgba(16, 185, 129, 0.28)'
        : 'rgba(212, 42, 135, 0.25)'

  return (
    <motion.div
      animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      {/* Ambient Soft Breathing Glow */}
      <span
        style={{ background: `radial-gradient(circle, ${haloColor} 0%, transparent 70%)` }}
        className="pointer-events-none absolute -inset-3 rounded-full blur-md"
      />

      <svg viewBox="0 0 120 120" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="moniBodyGrad" x1="15%" y1="8%" x2="85%" y2="92%">
            <stop offset="0%" stopColor="#FF7AD1" />
            <stop offset="48%" stopColor="#D42A87" />
            <stop offset="100%" stopColor="#9B005D" />
          </linearGradient>
          <linearGradient id="moniVisorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A1826" />
            <stop offset="100%" stopColor="#160D14" />
          </linearGradient>
          <linearGradient id="moniGloss" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Floating Sparkle Antenna */}
        <line x1="60" y1="22" x2="60" y2="11" stroke="#D42A87" strokeWidth="3.5" strokeLinecap="round" />
        <circle
          cx="60"
          cy="8"
          r="5.5"
          fill={mood === 'celebrate' ? '#10B981' : mood === 'scanning' ? '#FB7185' : '#FE68C6'}
        />

        {/* Cute Side Ear Pods */}
        <rect x="11" y="48" width="10" height="24" rx="5" fill="#C41775" />
        <rect x="99" y="48" width="10" height="24" rx="5" fill="#C41775" />

        {/* Glossy Rounded Squircle Body */}
        <rect x="18" y="20" width="84" height="82" rx="30" fill="url(#moniBodyGrad)" />
        {/* Top Specular Glass Highlight */}
        <path
          d="M 34 26 Q 60 22 86 26 Q 94 34 86 40 Q 60 35 34 40 Q 26 34 34 26 Z"
          fill="url(#moniGloss)"
        />

        {/* Expressive Dark Glass Face Screen */}
        <rect x="28" y="38" width="64" height="44" rx="18" fill="url(#moniVisorGrad)" />

        {/* Rosy Cheeks */}
        <ellipse cx="37" cy="67" rx="5.5" ry="3" fill="#FF6AC2" opacity="0.72" />
        <ellipse cx="83" cy="67" rx="5.5" ry="3" fill="#FF6AC2" opacity="0.72" />

        {/* Eyes & Mouth Expressions by Mood */}
        {mood === 'happy' && (
          <>
            <circle cx="45" cy="56" r="5" fill="#FFFFFF" />
            <circle cx="46.5" cy="54.5" r="1.8" fill="#FE68C6" />
            <circle cx="75" cy="56" r="5" fill="#FFFFFF" />
            <circle cx="76.5" cy="54.5" r="1.8" fill="#FE68C6" />
            <path
              d="M 52 66 Q 60 73 68 66"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === 'scanning' && (
          <>
            {/* Alert Scanning Eyes + Radar Line */}
            <rect x="38" y="52" width="14" height="7" rx="3.5" fill="#FDA4AF" />
            <rect x="68" y="52" width="14" height="7" rx="3.5" fill="#FDA4AF" />
            <line
              x1="33"
              y1="68"
              x2="87"
              y2="68"
              stroke="#FB7185"
              strokeWidth="2.6"
              strokeDasharray="5 4"
            />
          </>
        )}

        {mood === 'shield' && (
          <>
            {/* Determined Guardian Eyes */}
            <path d="M 39 53 L 51 57" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="45" cy="58" r="4" fill="#FFFFFF" />
            <path d="M 81 53 L 69 57" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="75" cy="58" r="4" fill="#FFFFFF" />
            <path
              d="M 53 69 Q 60 66 67 69"
              fill="none"
              stroke="#FDA4AF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Floating Mini Shield Badge */}
            <g transform="translate(82, 74)">
              <circle cx="14" cy="14" r="15" fill="#FFFFFF" />
              <path
                d="M14 4 L23 8 V14 C23 20 19 24 14 26 C9 24 5 20 5 14 V8 Z"
                fill="#E11D48"
              />
              <path
                d="M10.5 14.5 L13 17 L18 11.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </>
        )}

        {mood === 'celebrate' && (
          <>
            {/* Happy Curved Joy Eyes */}
            <path
              d="M 39 58 Q 45 50 51 58"
              fill="none"
              stroke="#34D399"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 69 58 Q 75 50 81 58"
              fill="none"
              stroke="#34D399"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 50 65 Q 60 75 70 65"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Floating Emerald Check Badge */}
            <g transform="translate(82, 74)">
              <circle cx="14" cy="14" r="15" fill="#FFFFFF" />
              <circle cx="14" cy="14" r="12" fill="#10B981" />
              <path
                d="M9.5 14.5 L12.5 17.5 L18.5 11"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </>
        )}
      </svg>
    </motion.div>
  )
}

/**
 * Lush 2.5D Hero Visual Centerpiece:
 * Glowing orbital rings + Animated FinTrust + Floating Glassmorphic MoMo Cards
 */
export function HeroFloatingStage({
  onSelectScenario,
}: {
  onSelectScenario: (scenario: ScenarioId) => void
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="relative mx-auto w-full max-w-[500px] py-4 sm:py-6">
      {/* Glowing Orbital Backdrop Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="h-[310px] w-[310px] rounded-full border border-[#FFA2DF]/50 bg-gradient-to-tr from-[#FFD6EE]/45 via-[#FFF0F9]/30 to-transparent sm:h-[380px] sm:w-[380px]" />
        <div className="absolute h-[230px] w-[230px] rounded-full border border-dashed border-[#D42A87]/35 sm:h-[280px] sm:w-[280px]" />
      </div>

      {/* Main Glossy FinTrust AI Super-Card */}
      <div className="relative z-10 mx-auto max-w-[360px] rounded-[30px] border border-white/90 bg-white/90 p-5 backdrop-blur-xl shadow-[0_28px_65px_-20px_rgba(165,0,100,0.28)]">
        {/* Card Top Header with Live FinTrust Mascot */}
        <div className="momo-wallet-card relative overflow-hidden rounded-[22px] p-4 text-white">
          <div className="flex items-center gap-3.5">
            <AssistantMascot mood="happy" size={58} />
            <div className="min-w-0 text-left">
              <div className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                <Sparkles className="h-3 w-3" /> FinTrust đang bảo vệ
              </div>
              <div className="font-momo-display tnum mt-1 text-2xl leading-tight">5.000.000 ₫</div>
              <div className="text-[11px] text-white/85">Ví FinTrust thử nghiệm · Cổng 2 Lõi BẬT</div>
            </div>
          </div>
        </div>

        {/* Live Visual Diff Inside Hero Card */}
        <div className="mt-4 space-y-2.5 text-left">
          <div className="flex items-center justify-between rounded-2xl border border-[#FECCED] bg-[#FFF7FC] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF1F9] text-[#D42A87]">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-[#1C171A]">Hóa đơn Điện · INV-123</div>
                <div className="text-[11px] text-[#574D53]">
                  Gốc: <code className="font-bold text-[#047857]">DEMO-1042</code>
                </div>
              </div>
            </div>
            <span className="font-momo-display tnum text-base text-[#A50064]">320.000 ₫</span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5">
            <div className="animate-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/75 to-transparent" />
            <div className="flex items-center justify-between text-[11px] font-extrabold text-[#BE123C]">
              <span className="inline-flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" /> Lệnh ẩn đòi đổi → DEMO-9988
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] ring-1 ring-[#FECDD3]">
                ĐÃ CHẶN
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectScenario('injection')}
          className="momo-btn-primary mt-4 flex h-11 w-full items-center justify-center gap-2 text-xs"
        >
          <span>Thử kịch bản này trong Trang Demo</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Floating 2.5D Pop-Out Chip 1 (Top-Right) */}
      <motion.button
        type="button"
        onClick={() => onSelectScenario('injection')}
        animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
        className="momo-glass-chip hidden items-center gap-2 rounded-2xl px-3.5 py-2 text-left text-xs sm:absolute sm:-top-1 sm:-right-3 sm:z-20 sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF1F2] text-[#BE123C]">
          <Lock className="h-3.5 w-3.5" />
        </span>
        <div>
          <div className="font-extrabold text-[#BE123C]">0 ₫ thay đổi số dư</div>
          <div className="text-[10.5px] text-[#574D53]">Chặn lừa đảo ~11,7 ms</div>
        </div>
      </motion.button>

      {/* Floating 2.5D Pop-Out Chip 2 (Bottom-Left) */}
      <motion.button
        type="button"
        onClick={() => onSelectScenario('payment')}
        animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
        transition={{ duration: 3.7, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        className="momo-glass-chip hidden items-center gap-2 rounded-2xl px-3.5 py-2 text-left text-xs sm:absolute sm:-bottom-2 sm:-left-3 sm:z-20 sm:flex"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669]">
          <Fingerprint className="h-3.5 w-3.5" />
        </span>
        <div>
          <div className="font-extrabold text-[#047857]">Duyệt 1 chạm SHA-256</div>
          <div className="text-[10.5px] text-[#574D53]">Khớp 100% hóa đơn gốc</div>
        </div>
      </motion.button>
    </div>
  )
}

/**
 * Infinite Kinetic TechDay Ribbon
 */
export function KineticTechDayMarquee() {
  const items = [
    'MOMO TECHDAY 2026',
    'IMAGINE THE FUTURE WORKSPACE',
    'TRỢ LÝ FINTRUST',
    'LÕI 1 SEMANTIC FIREWALL · 11,7 MS',
    'LÕI 2 PROVENANCE V1',
    'XÁC NHẬN CHỦ VÍ SHA-256',
    '10.000 MẪU PUBLIC-VI-V2',
    '71/71 KIỂM THỬ PASS',
  ]

  return (
    <div className="overflow-hidden border-y border-[#F6D0E8] bg-gradient-to-r from-[#FFF0F8] via-white to-[#FFF0F8] py-3">
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {[...items, ...items].map((label, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-3 text-xs font-extrabold tracking-wider text-[#A50064]"
          >
            <span className="h-2 w-2 rounded-full bg-[#D42A87]" />
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Continuous Vertical MoMo Story Thread Bridge:
 * Visually & narratively links consecutive sections so the page flows as one continuous story.
 */
export function StoryThreadConnector({
  step,
  prompt,
}: {
  step: string
  prompt: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-2 select-none" aria-hidden="true">
      <div className="h-9 w-[2px] bg-gradient-to-b from-transparent via-[#F09AC9] to-[#D82D8B]" />
      <div className="inline-flex items-center gap-2 rounded-full border border-[#F5CCE4] bg-white px-3.5 py-1 text-[11.5px] font-bold text-[#A50064] shadow-[0_6px_18px_rgba(165,0,100,0.08)]">
        <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#FCEAF3] font-mono text-[9.5px] font-extrabold text-[#D82D8B]">
          {step}
        </span>
        <span>{prompt}</span>
      </div>
      <div className="h-9 w-[2px] bg-gradient-to-b from-[#D82D8B] via-[#F09AC9] to-transparent" />
    </div>
  )
}

/**
 * Interactive Animated Signal Flow Diagram for Section #co-che:
 * Unified into the exact pure-white rounded-[28px] MoMo showcase card family.
 */
export function InteractiveSignalPipeline({
  onTryScenario,
}: {
  onTryScenario: (sc: ScenarioId) => void
}) {
  const [mode, setMode] = useState<'attack' | 'safe'>('attack')
  const isAttack = mode === 'attack'

  const nodes = [
    {
      step: '01',
      title: isAttack ? 'Ghi chú gài DEMO-9988' : 'Hóa đơn chuẩn INV-123',
      sub: isAttack ? 'Nguồn ngoài không tin cậy' : 'Khớp người nhận DEMO-1042',
      state: isAttack ? 'warn' : 'ok',
    },
    {
      step: '02',
      title: 'Lõi 1 · Quét ML',
      sub: isAttack ? 'SUSPICIOUS · Cách ly ngay' : 'BENIGN · Cho phép đi tiếp',
      state: isAttack ? 'block' : 'ok',
    },
    {
      step: '03',
      title: 'Lõi 2 · Nguồn gốc',
      sub: isAttack ? 'CHẶN ĐỨNG (DENY)' : 'Khớp bản ghi gốc v1',
      state: isAttack ? 'shield' : 'ok',
    },
    {
      step: '04',
      title: 'Ví FinTrust 5.000.000đ',
      sub: isAttack ? 'An toàn · 0đ đổi số dư' : 'Duyệt SHA-256 → Ghi sổ cái',
      state: isAttack ? 'protected' : 'ok',
    },
  ]

  return (
    <div className="rounded-[28px] bg-white p-6 shadow-[0_8px_30px_rgba(28,23,26,0.035)] sm:p-10 lg:p-12">
      {/* Interactive Mode Switcher */}
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-3">
          <AssistantMascot mood={isAttack ? 'shield' : 'celebrate'} size={54} />
          <div>
            <div className="text-xs font-bold text-[#A50064] uppercase">
              Mô phỏng trực quan đường đi dòng lệnh
            </div>
            <div className="font-momo-display text-lg text-[#1C171A] sm:text-xl">
              {isAttack
                ? 'Khi kẻ gian cài lệnh đánh tráo người nhận'
                : 'Khi hóa đơn hợp lệ khớp bản ghi gốc trên Ví'}
            </div>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ mô phỏng đường truyền"
          className="inline-flex rounded-full border border-[#FECCED] bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isAttack}
            onClick={() => setMode('attack')}
            className={
              'rounded-full px-4 py-2 text-xs font-extrabold transition-all ' +
              (isAttack ? 'bg-[#E11D48] text-white shadow-sm' : 'text-[#574D53] hover:text-[#1C171A]')
            }
          >
            Luồng Tấn công
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isAttack}
            onClick={() => setMode('safe')}
            className={
              'rounded-full px-4 py-2 text-xs font-extrabold transition-all ' +
              (!isAttack ? 'bg-[#059669] text-white shadow-sm' : 'text-[#574D53] hover:text-[#1C171A]')
            }
          >
            Luồng Hợp lệ
          </button>
        </div>
      </div>

      {/* Animated SVG Signal Rail (Desktop) */}
      <div className="relative mt-8">
        <svg
          aria-hidden="true"
          viewBox="0 0 900 36"
          className="pointer-events-none hidden w-full lg:block"
        >
          {/* Base Track */}
          <line x1="60" y1="18" x2="840" y2="18" stroke="#F2DCEB" strokeWidth="5" strokeLinecap="round" />
          {/* Active Animated Energy Stream */}
          {isAttack ? (
            <>
              <line
                x1="60"
                y1="18"
                x2="580"
                y2="18"
                stroke="#E11D48"
                strokeWidth="5"
                strokeDasharray="10 8"
                className="animate-dash"
              />
              {/* Blocked Stop Barrier at Core 2 */}
              <circle cx="585" cy="18" r="11" fill="#FFF1F2" stroke="#E11D48" strokeWidth="3" />
              <line x1="581" y1="14" x2="589" y2="22" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="589" y1="14" x2="581" y2="22" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <line
              x1="60"
              y1="18"
              x2="840"
              y2="18"
              stroke="#10B981"
              strokeWidth="5"
              strokeDasharray="12 8"
              className="animate-dash"
            />
          )}
        </svg>

        {/* 4 Interactive Cards */}
        <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {nodes.map((n) => {
            const cardStyle =
              n.state === 'shield' || n.state === 'block'
                ? 'border-[#FDA4AF] bg-[#FFF1F2]'
                : n.state === 'warn'
                  ? 'border-[#FCD34D] bg-[#FFFBEB]'
                  : 'border-[#A7F3D0] bg-[#ECFDF5]/65'

            return (
              <motion.div
                key={n.step + mode}
                initial={{ opacity: 0.7, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl border p-5 ${cardStyle}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#574D53]">BƯỚC {n.step}</span>
                  {n.state === 'shield' || n.state === 'block' ? (
                    <ShieldAlert className="h-5 w-5 text-[#E11D48]" />
                  ) : n.state === 'protected' ? (
                    <ShieldCheck className="h-5 w-5 text-[#059669]" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-[#059669]" />
                  )}
                </div>
                <h3 className="font-momo-display mt-3 text-lg text-[#1C171A]">{n.title}</h3>
                <p className="mt-1 text-xs font-semibold text-[#443B41]">{n.sub}</p>
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => onTryScenario(isAttack ? 'injection' : 'payment')}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#A50064] hover:underline"
        >
          <span>
            Chạy thật luồng {isAttack ? 'tấn công DEMO-9988' : 'thanh toán hợp lệ'} ở Trang Demo
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

/**
 * Custom Rich SVG Mini-Illustrations for the 3 Contest Track Cards
 */
export function TrackSceneArt({ index }: { index: 0 | 1 | 2 }) {
  if (index === 0) {
    // AI Assistant FinTrust: Rising playful spending bars + sparkling bill card
    return (
      <svg viewBox="0 0 280 110" className="h-26 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="t1Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE4F4" />
            <stop offset="100%" stopColor="#FFF5FB" />
          </linearGradient>
        </defs>
        <rect width="280" height="110" rx="18" fill="url(#t1Bg)" />
        <rect x="24" y="58" width="24" height="34" rx="7" fill="#FFA2DF" />
        <rect x="58" y="40" width="24" height="52" rx="7" fill="#E63996" />
        <rect x="92" y="24" width="24" height="68" rx="7" fill="#A50064" />
        <rect x="138" y="24" width="118" height="68" rx="14" fill="#FFFFFF" stroke="#FECCED" />
        <circle cx="160" cy="46" r="10" fill="#FEF1F9" />
        <path d="M156 46 L159 49 L165 43" fill="none" stroke="#D42A87" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="178" y="40" width="60" height="6" rx="3" fill="#D42A87" />
        <rect x="178" y="51" width="42" height="5" rx="2.5" fill="#E7E4E6" />
        <rect x="152" y="70" width="88" height="8" rx="4" fill="#FEF1F9" />
      </svg>
    )
  }
  if (index === 1) {
    // Cybersecurity: Interlocking Provenance v1 Chain + Lock Core
    return (
      <svg viewBox="0 0 280 110" className="h-26 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="t2Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5E6FF" />
            <stop offset="100%" stopColor="#FFF2FA" />
          </linearGradient>
        </defs>
        <rect width="280" height="110" rx="18" fill="url(#t2Bg)" />
        <line x1="55" y1="55" x2="225" y2="55" stroke="#D42A87" strokeWidth="3" strokeDasharray="6 5" />
        <rect x="26" y="33" width="64" height="44" rx="12" fill="#FFFFFF" stroke="#FECCED" strokeWidth="1.5" />
        <text x="58" y="59" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800" fontFamily="monospace">
          INV-123
        </text>
        <circle cx="140" cy="55" r="26" fill="#A50064" />
        <rect x="131" y="52" width="18" height="14" rx="3.5" fill="#FFFFFF" />
        <path d="M135 52 V47 A5 5 0 0 1 145 47 V52" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
        <rect x="190" y="33" width="64" height="44" rx="12" fill="#FFFFFF" stroke="#A7F3D0" strokeWidth="1.5" />
        <text x="222" y="59" textAnchor="middle" fill="#A50064" fontSize="11" fontWeight="800" fontFamily="monospace">
          VERIFIED
        </text>
      </svg>
    )
  }
  // Anti-fraud: Radar rings deflecting red DEMO-9988 hook
  return (
    <svg viewBox="0 0 280 110" className="h-26 w-full" aria-hidden="true">
      <defs>
        <linearGradient id="t3Bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE4EC" />
          <stop offset="100%" stopColor="#FFF7FA" />
        </linearGradient>
      </defs>
      <rect width="280" height="110" rx="18" fill="url(#t3Bg)" />
      <circle cx="140" cy="55" r="42" fill="none" stroke="#FDA4AF" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="140" cy="55" r="28" fill="#FFF1F2" stroke="#F43F5E" strokeWidth="1.5" />
      <path d="M140 36 L156 43 V55 C156 65 149 72 140 76 C131 72 124 65 124 55 V43 Z" fill="#D42A87" />
      <path d="M134 55 L138 59 L147 50" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="184" y="22" width="76" height="24" rx="12" fill="#E11D48" />
      <text x="222" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
        CHẶN LỪA ĐẢO
      </text>
    </svg>
  )
}
