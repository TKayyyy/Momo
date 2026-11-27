import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Lock,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet as WalletIcon,
} from 'lucide-react'
import { PhoneShowcase } from '../components/PhoneShowcase'
import {
  COMPETITION,
  FAQ_ITEMS,
  MOMO_SERVICE_TILES,
  SECURITY_PILLARS,
  type ScenarioId,
} from '../data/momoContent'
import type { MetaInfo, TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  meta: MetaInfo | null
  busy: boolean
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onOpenLogin: () => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

const TILE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  payment: Receipt,
  summary: Sparkles,
  injection: ShieldAlert,
  origin: FileSearch,
  wallet: WalletIcon,
  events: Activity,
}

export function HomeScreen({
  user,
  meta,
  busy,
  onQuickStartDemo,
  onOpenLogin,
  onNavigate,
}: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div>
      {/* 1. HERO SECTION — Authentic momo.vn/tro-thu-tai-chinh gradient & rhythm */}
      <section className="momo-hero-bg border-b border-[#FECCED]/60">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#FECCED] bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#A50064] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#EB2F96]" />
              <span>{COMPETITION.event}</span>
              <span className="h-1 w-1 rounded-full bg-[#EB2F96]" />
              <span className="text-[#303236]">Đội {COMPETITION.teamName} ({COMPETITION.teamCode})</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#18191B] sm:text-5xl sm:leading-[1.12]">
              {COMPETITION.heroHeadline}
              <span className="mt-1 block bg-gradient-to-r from-[#A50064] via-[#D42A87] to-[#9937E6] bg-clip-text text-transparent">
                {COMPETITION.heroSubheadline}
              </span>
            </h1>

            <p className="mt-4 max-w-[60ch] text-[15.5px] leading-relaxed text-[#494B50]">
              {COMPETITION.summary}
            </p>

            {/* Primary MoMo CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => onNavigate('lab')}
                  className="momo-btn-grad inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#A50064]/25 transition hover:-translate-y-0.5"
                >
                  <span>Vào Phòng kiểm thử AI Lab</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onQuickStartDemo('lab', 'injection')}
                    className="momo-btn-grad inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#A50064]/25 transition hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{busy ? 'Đang mở ví demo…' : 'Trải nghiệm ngay 1 chạm (Ví demo)'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#A50064] bg-white px-5 py-3 text-sm font-extrabold text-[#A50064] transition hover:bg-[#FEF1F9]"
                  >
                    <span>Chọn tài khoản khác</span>
                  </button>
                </>
              )}
            </div>

            {/* Trust Stats Row */}
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/80 bg-white/85 p-3.5 shadow-sm">
                <div className="tnum text-xl font-extrabold text-[#A50064]">10.000+</div>
                <div className="text-[11.5px] font-medium text-[#61646B]">Mẫu train VI/EN kiểm toán</div>
              </div>
              <div className="rounded-2xl border border-white/80 bg-white/85 p-3.5 shadow-sm">
                <div className="tnum text-xl font-extrabold text-[#1B74F5]">2 Lõi</div>
                <div className="text-[11.5px] font-medium text-[#61646B]">AI ML &amp; Policy độc lập</div>
              </div>
              <div className="rounded-2xl border border-white/80 bg-white/85 p-3.5 shadow-sm">
                <div className="tnum text-xl font-extrabold text-[#16A34A]">
                  {meta?.evaluation ? `${(meta.evaluation.overall.f1 * 100).toFixed(1)}%` : 'ACID'}
                </div>
                <div className="text-[11.5px] font-medium text-[#61646B]">
                  {meta?.evaluation ? 'F1 trên tập Test tách biệt' : 'Sổ cái & HITL 1 lần'}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Interactive Live MoMo Smartphone Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <PhoneShowcase
              onTryScenario={(sc) =>
                user ? onNavigate('lab', sc) : onQuickStartDemo('lab', sc)
              }
            />
          </motion.div>
        </div>
      </section>

      {/* 2. MOMO SERVICE TILES — Direct homage to momo.vn/ "Tiện ích và dịch vụ" */}
      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-extrabold tracking-wide text-[#A50064] uppercase">
            Tiện ích &amp; Kịch bản kiểm thử
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold text-[#A50064] sm:text-3xl">
            Chạm để kiểm chứng từng lớp phòng thủ
          </h2>
          <p className="mt-2 text-sm text-[#61646B]">
            Trải nghiệm trực tiếp các tác vụ tài chính quen thuộc trên MoMo cùng những tình huống tấn công Indirect Prompt Injection thực tế.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOMO_SERVICE_TILES.map((tile) => {
            const Icon = TILE_ICONS[tile.id] || ShieldCheck
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() =>
                  user
                    ? onNavigate(tile.targetTab, tile.scenario)
                    : onQuickStartDemo(tile.targetTab, tile.scenario)
                }
                className="group flex items-start gap-4 rounded-3xl border border-[#E4E5E7] bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-1 hover:border-[#FECCED] hover:shadow-lg hover:shadow-[#A50064]/10"
              >
                <div
                  className={
                    'flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border transition-transform group-hover:scale-105 ' +
                    tile.color
                  }
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15.5px] font-extrabold text-[#18191B] group-hover:text-[#A50064]">
                      {tile.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#94979E] transition-transform group-hover:translate-x-1 group-hover:text-[#A50064]" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#61646B]">{tile.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. AN TOÀN BẢO MẬT SHOWCASE — Direct homage to momo.vn/an-toan-bao-mat */}
      <section className="mx-auto max-w-[1240px] px-4 pb-14 sm:px-6">
        <div className="momo-security-bg overflow-hidden rounded-[32px] p-7 text-white shadow-xl sm:p-10 lg:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold text-[#FECCED]">
              <ShieldCheck className="h-4 w-4 text-[#FE68C6]" />
              <span>An toàn bảo mật luôn là ưu tiên hàng đầu</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Kiến trúc Defense-in-Depth 4 lớp cho Trợ thủ Tài chính AI
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/75">
              Kết hợp mô hình học máy tự huấn luyện với tầng kiểm soát tất định và xác nhận chủ ví 1 lần — đảm bảo trợ lý AI không bao giờ có thể tự ý chuyển tiền hay làm rò rỉ sao kê.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2">
            {SECURITY_PILLARS.map((pillar) => (
              <div
                key={pillar.step}
                className="rounded-2xl border border-white/12 bg-white/[0.07] p-5 backdrop-blur-xs transition hover:border-[#FE68C6]/45 hover:bg-white/[0.11]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10.5px] font-extrabold tracking-wider text-[#FECCED]">
                    {pillar.tag}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-white/40">{pillar.step}</span>
                </div>
                <h3 className="mt-3 text-base font-extrabold text-white">{pillar.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">{pillar.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pillar.points.map((pt) => (
                    <span
                      key={pt}
                      className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-white/90"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#4ADE80]" />
                      {pt}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Standards Ribbon */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-white/12 pt-6 text-xs font-semibold text-white/85">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
              <Award className="h-3.5 w-3.5 text-[#FE68C6]" /> OWASP LLM01 &amp; LLM06:2025
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" /> NIST AI 600-1 &amp; AI 100-2
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
              <Lock className="h-3.5 w-3.5 text-[#59B4FF]" /> AWS Well-Architected GENSEC04/05
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#FFCC00]" /> 66/66 Core Regression Tests PASS
            </span>
          </div>
        </div>
      </section>

      {/* 4. FAQ ACCORDION — Direct homage to momo.vn/hoi-dap ("Bạn hỏi, MoMo trả lời") */}
      <section className="mx-auto max-w-[920px] px-4 pb-16 sm:px-6">
        <div className="text-center">
          <span className="inline-block rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-extrabold tracking-wide text-[#A50064] uppercase">
            Hỏi đáp · Trung tâm trợ giúp
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold text-[#A50064] sm:text-3xl">
            Giải đáp câu hỏi thường gặp về FINTRUST AI
          </h2>
        </div>

        <div className="mt-7 divide-y divide-[#E4E5E7] overflow-hidden rounded-3xl border border-[#E4E5E7] bg-white shadow-xs">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-[#FEF1F9]/50"
                >
                  <span className="text-sm font-bold text-[#18191B] sm:text-[15px]">{item.q}</span>
                  <ChevronDown
                    className={
                      'h-5 w-5 shrink-0 text-[#A50064] transition-transform duration-200 ' +
                      (isOpen ? 'rotate-180' : '')
                    }
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-[#494B50]">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
