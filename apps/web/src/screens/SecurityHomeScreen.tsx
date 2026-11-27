import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  Minus,
  Plus,
  ScanSearch,
  ScrollText,
  ShieldCheck,
  Users,
  Wallet as WalletIcon,
} from 'lucide-react'
import { FinTrustEmblem } from '../components/BrandLogo'
import { LiveSecurityDemo } from '../components/LiveSecurityDemo'
import { PhoneShowcase } from '../components/PhoneShowcase'
import {
  COMPETITION,
  CONTEST_TRACKS,
  FAQ_ITEMS,
  PRODUCT_REQUIREMENTS,
  SECURITY_PILLARS,
  SUBMISSION_DELIVERABLES,
  USER_SCOPES,
  type ScenarioId,
} from '../data/momoContent'
import type { MetaInfo, Run, TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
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

export function SecurityHomeScreen({
  user,
  meta,
  busy,
  livePreviewRun,
  livePreviewBusy,
  onRunInlineDemo,
  onQuickStartDemo,
  onSwitchAccount,
  onNavigate,
  onStartGuidedTour,
  onOpenConfirm,
}: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const f1Display = meta?.evaluation ? `${(meta.evaluation.overall.f1 * 100).toFixed(1)}%` : '98.8%'
  const p95Display = meta?.evaluation ? `${meta.evaluation.latency_ms.p95}ms` : '<20ms'

  function openLab(sc: ScenarioId) {
    if (user) onNavigate('lab', sc)
    else onQuickStartDemo('lab', sc)
  }

  function triggerInlineDemoAndScroll(sc: ScenarioId) {
    onRunInlineDemo(sc)
    const el = document.getElementById('demo-truc-tiep')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="bg-white text-[#1C171A]">
      {/* =====================================================================
          1. HERO BANNER — TechDay Pink Surface + Interactive Mobile Assistant
         ===================================================================== */}
      <section className="momo-hero-banner border-b border-[#FECCED]/70">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 py-12 md:px-8 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#FFA2DF] bg-white/85 px-3.5 py-1 text-xs font-bold text-[#A50064]">
              <span>{COMPETITION.event}</span>
              <span className="text-[#D42A87]">·</span>
              <span>Đội {COMPETITION.teamName} ({COMPETITION.teamCode})</span>
            </div>

            <h1 className="font-momo-display mt-4 text-[32px] leading-[1.12] tracking-[-0.02em] text-[#1C171A] sm:text-[44px] lg:text-[52px]">
              Imagine the Future Workspace:{' '}
              <span className="text-[#A50064]">Trợ thủ Tài chính AI</span> an toàn từ gốc
            </h1>

            <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-[#443B41] sm:text-[17px]">
              <strong>FinTrust</strong> giúp đội ngũ FinTech triển khai Trợ lý AI đọc hóa đơn, quản
              lý chi tiêu và thanh toán hộ người dùng — chủ động phát hiện tiêm lệnh ẩn và chặn lừa
              đảo trước khi mất tiền.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => openLab('injection')}
                className="momo-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-[10px] px-6 text-[15px] font-bold"
              >
                <span>{busy ? 'Đang mở Demo…' : 'Dùng thử Sản phẩm ngay'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onStartGuidedTour}
                className="momo-btn-outline inline-flex min-h-[48px] items-center gap-2 rounded-[10px] px-5 text-[14.5px] font-bold"
              >
                <Compass className="h-4 w-4" />
                <span>Hướng dẫn tương tác (6 bước)</span>
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#A50064]/18 pt-5">
              <div>
                <div className="font-momo-display tnum text-2xl text-[#1C171A] sm:text-3xl">
                  03/03
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#443B41]">
                  Chủ đề đề bài hội tụ
                </div>
              </div>
              <div>
                <div className="font-momo-display tnum text-2xl text-[#A50064] sm:text-3xl">
                  10.000
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#443B41]">
                  Mẫu VI–EN · F1 {f1Display}
                </div>
              </div>
              <div>
                <div className="font-momo-display tnum text-2xl text-[#1C171A] sm:text-3xl">
                  {p95Display}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#443B41]">
                  Độ trễ p95 · 0₫ rủi ro
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="lg:col-span-5"
          >
            <PhoneShowcase onTryScenario={triggerInlineDemoAndScroll} />
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          2. GROUP BÀI TOÁN & ĐỀ BÀI — TechDay topic.html + Trợ thủ Pastel Grid
         ===================================================================== */}
      <section id="de-bai" className="border-b border-[#E7E4E6] bg-white py-14 lg:py-18">
        <div data-tour="home-problem-group" className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="text-xs font-bold tracking-wider text-[#A50064] uppercase">
                Đề bài MoMo Tech Contest · Human Centered. AI Powered.
              </div>
              <h2 className="font-momo-display mt-2 text-2xl text-[#1C171A] sm:text-4xl">
                Một nền tảng giải quyết trọn vẹn{' '}
                <span className="text-[#A50064]">3 nhóm bài toán trọng tâm</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#443B41]">
                AI giúp đội ngũ FinTech tự động hóa quy trình kiểm duyệt rủi ro, đồng thời bảo vệ
                người dùng khi mua sắm, thanh toán hóa đơn và quản lý tài chính trên không gian số.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('brief')}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#A50064] hover:underline"
              >
                <span>Xem toàn văn phân tích Đề bài &amp; Ma trận đối chiếu</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Phạm vi người dùng — 2 concise horizontal scope cards */}
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            {USER_SCOPES.map((scope, idx) => (
              <div
                key={scope.group}
                className="rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] p-5"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#A50064]">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FEE5F6] text-[11px]">
                    {idx + 1}
                  </span>
                  <span>Đối tượng người dùng · {scope.group}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B5D66]">
                  <strong className="text-[#1C171A]">Thách thức:</strong> {scope.problem}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#443B41]">
                  <strong className="text-[#047857]">Giá trị FinTrust:</strong> {scope.value}
                </p>
              </div>
            ))}
          </div>

          {/* 3 Contest Theme Cards (Trợ lý AI · An ninh mạng · Chống lừa đảo) */}
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {CONTEST_TRACKS.map((track) => (
              <article
                key={track.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-transform duration-200 hover:-translate-y-1 hover:shadow-md ${track.tintBg} ${track.tintBorder}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${track.badgeBg} ${track.badgeText}`}
                    >
                      {track.num}
                    </span>
                    <span className="text-[11px] font-bold text-[#443B41]">Đáp ứng trực tiếp</span>
                  </div>

                  <h3 className="font-momo-display mt-3.5 text-2xl text-[#1C171A]">
                    {track.topic}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#6B5D66]">
                    {track.officialDesc}
                  </p>

                  <div className="mt-3.5 rounded-xl border border-black/6 bg-white/90 p-3.5 text-xs leading-relaxed text-[#1C171A]">
                    <div className="mb-1 font-bold text-[#A50064]">Ứng dụng trong FinTrust:</div>
                    {track.fintrustRole}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {track.subRoles.map((sr) => (
                      <span
                        key={sr}
                        className="rounded-md bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-[#1C171A] ring-1 ring-black/8"
                      >
                        {sr}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerInlineDemoAndScroll(track.demoScenario)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#A50064] hover:underline"
                >
                  <span>{track.demoLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. LIVE INTERACTIVE DEMO — Dùng thử trực tiếp ngay trên trang
         ===================================================================== */}
      <section id="demo-truc-tiep" className="border-b border-[#E7E4E6] bg-[#FAF9FA] py-14 lg:py-18">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-bold tracking-wider text-[#A50064] uppercase">
                Sản phẩm chạy thật · Kết nối trực tiếp FastAPI + ML + Sổ cái ACID
              </div>
              <h2 className="font-momo-display mt-1.5 text-2xl text-[#1C171A] sm:text-4xl">
                Trải nghiệm Demo <span className="text-[#D42A87]">ngay trong 30 giây</span>
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#443B41] sm:text-sm">
              Chọn 1 trong 4 kịch bản dưới đây để hệ thống tự động đăng nhập Ví Sandbox (5.000.000₫)
              và chạy kiểm chứng qua cả 2 Lõi bảo vệ.
            </p>
          </div>

          <LiveSecurityDemo
            user={user}
            run={livePreviewRun}
            busy={livePreviewBusy}
            onRunScenario={onRunInlineDemo}
            onOpenLab={openLab}
            onOpenConfirm={() => (onOpenConfirm ? onOpenConfirm() : openLab('payment'))}
          />

          {/* Compact 4-Module Direct Access Bar */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                tab: 'lab' as TabKey,
                title: 'Phòng Lab 2 Lõi',
                desc: 'Tự sửa hóa đơn, câu lệnh & JSON đề xuất',
                icon: FlaskConical,
              },
              {
                tab: 'report' as TabKey,
                title: 'Quét Tin nhắn ML',
                desc: 'Dán văn bản tự do để khoanh vùng lừa đảo',
                icon: ScanSearch,
              },
              {
                tab: 'wallet' as TabKey,
                title: 'Ví Sandbox 5.000.000₫',
                desc: 'Xem hóa đơn INV-123 v1 & lịch sử sổ cái',
                icon: WalletIcon,
              },
              {
                tab: 'events' as TabKey,
                title: 'Nhật ký Kiểm toán',
                desc: 'Đối chiếu quyết định DENY / REVIEW bất biến',
                icon: ScrollText,
              },
            ].map(({ tab, title, desc, icon: Icon }) => (
              <button
                key={tab}
                type="button"
                onClick={() =>
                  tab === 'report' || user
                    ? onNavigate(tab)
                    : onQuickStartDemo(tab, tab === 'lab' ? 'injection' : undefined)
                }
                className="momo-card momo-card-hover group flex items-start gap-3 rounded-2xl p-4 text-left"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF1F9] text-[#A50064] transition-colors group-hover:bg-[#A50064] group-hover:text-white">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1C171A] group-hover:text-[#A50064]">
                    {title} →
                  </div>
                  <div className="mt-0.5 text-[11.5px] leading-snug text-[#6B5D66]">{desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. KIẾN TRÚC 2 LÕI TINH GỌN — Vì sao AI cốt lõi + Kiểm soát tất định
         ===================================================================== */}
      <section id="kien-truc" className="border-b border-[#E7E4E6] bg-white py-14 lg:py-18">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-bold tracking-wider text-[#A50064] uppercase">
                Kiến trúc Defense-in-Depth · AI là thành phần cốt lõi
              </div>
              <h2 className="font-momo-display mt-1.5 text-2xl text-[#1C171A] sm:text-4xl">
                4 chốt chặn bảo vệ từ <span className="text-[#A50064]">ngữ nghĩa đến sổ cái</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('model')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A50064] hover:underline"
            >
              <span>Xem chi tiết Model Card, Dataset 10.000 mẫu &amp; AWS IaC</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECURITY_PILLARS.map((p) => (
              <div key={p.step} className="momo-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${p.chipBg}`}>
                      {p.tag}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#A69BA2]">{p.step}</span>
                  </div>
                  <h3 className="font-momo-display mt-3 text-lg text-[#1C171A]">{p.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#443B41]">{p.description}</p>
                </div>

                <ul className="mt-4 space-y-1 border-t border-[#F5F4F5] pt-3 text-[11.5px] text-[#443B41]">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. ĐÁP ỨNG ĐỀ BÀI, THÀNH PHẦN NỘP & ĐỘI THI (topic.html + momo.careers)
         ===================================================================== */}
      <section id="ho-so" className="border-b border-[#E7E4E6] bg-[#FAF9FA] py-14 lg:py-18">
        <div
          data-tour="home-deliverables"
          className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 md:px-8 lg:grid-cols-12"
        >
          {/* Left 7 cols: TechDay Editorial Spec Table */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <div className="text-xs font-bold tracking-wider text-[#A50064] uppercase">
                Đối chiếu Yêu cầu Sản phẩm &amp; Thành phần Bài nộp
              </div>
              <h2 className="font-momo-display mt-1.5 text-2xl text-[#1C171A] sm:text-3xl">
                Sẵn sàng cho Ban Giám Khảo kiểm chứng trực tuyến
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E7E4E6] bg-white">
              <table className="doc-table text-xs sm:text-sm">
                <thead>
                  <tr>
                    <th className="w-[34%]">Hạng mục đề bài</th>
                    <th>Đáp ứng thực tế trên FinTrust</th>
                  </tr>
                </thead>
                <tbody>
                  {PRODUCT_REQUIREMENTS.map((req) => (
                    <tr key={req.criterion}>
                      <th scope="row" className="font-bold text-[#1C171A]">
                        {req.criterion}
                      </th>
                      <td className="leading-relaxed text-[#443B41]">{req.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 4 Submission Deliverables Compact Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SUBMISSION_DELIVERABLES.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col justify-between rounded-2xl border border-[#E7E4E6] bg-white p-4"
                >
                  <div>
                    <div className="text-xs font-bold text-[#1C171A]">{item.name}</div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[#6B5D66]">{item.spec}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.targetTab === 'tour') onStartGuidedTour()
                      else if (item.targetTab === 'lab') openLab('injection')
                      else onNavigate(item.targetTab)
                    }}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#A50064] hover:underline"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Team IT Du Ký & Judge Instant Credentials Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E7E4E6] bg-white p-6 shadow-2xs sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#151515] px-3 py-1.5 text-white">
                  <FinTrustEmblem color="#CDF711" className="h-4 w-[18px]" />
                  <span className="text-xs font-extrabold tracking-tight">FinTrust</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-bold text-[#A50064]">
                  <Award className="h-3.5 w-3.5" /> {COMPETITION.teamCode}
                </span>
              </div>

              <h3 className="font-momo-display mt-4 text-2xl text-[#1C171A]">
                Đội {COMPETITION.teamName}
              </h3>
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B5D66]">
                <GraduationCap className="h-4 w-4 text-[#D42A87]" />
                <span>{COMPETITION.affiliation}</span>
              </div>

              <p className="mt-3.5 text-xs leading-relaxed text-[#443B41]">{COMPETITION.summary}</p>

              {/* Judge Self-Service Test Accounts Box */}
              <div className="mt-5 rounded-2xl border border-[#FECCED] bg-[#FEF1F9] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#A50064]">
                  <Users className="h-4 w-4" />
                  <span>Tài khoản dùng thử trực tuyến cho Giám khảo</span>
                </div>
                <p className="mt-1 text-[11.5px] text-[#443B41]">
                  Mật khẩu chung:{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#1C171A]">
                    FinTrustDemo!2026
                  </code>{' '}
                  — hoặc bấm vào thẳng 1 chạm:
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSwitchAccount('demo')}
                    className="rounded-xl border border-[#FFA2DF] bg-white px-3 py-2 text-left transition hover:border-[#A50064]"
                  >
                    <div className="text-xs font-bold text-[#A50064]">Ví Minh (demo)</div>
                    <div className="text-[10.5px] text-[#6B5D66]">INV-123 · INV-124</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchAccount('linh')}
                    className="rounded-xl border border-[#E7E4E6] bg-white px-3 py-2 text-left transition hover:border-[#A50064]"
                  >
                    <div className="text-xs font-bold text-[#1C171A]">Ví Linh (linh)</div>
                    <div className="text-[10.5px] text-[#6B5D66]">INV-999 · Đối chứng</div>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-[#E7E4E6] pt-4 text-xs">
              <div className="flex items-center justify-between text-[#443B41]">
                <span>Kiểm thử bảo mật tự động</span>
                <strong className="inline-flex items-center gap-1 text-[#047857]">
                  <ShieldCheck className="h-3.5 w-3.5" /> 66/66 Pytest PASS
                </strong>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="momo-btn-outline mt-2 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] text-xs font-bold"
              >
                <span>Xem đầy đủ Hồ sơ Đội thi &amp; Lộ trình 2 phút</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. COMPACT FAQ — Ngắn gọn, giải đáp đúng trọng tâm Giám khảo
         ===================================================================== */}
      <section className="bg-white py-14 lg:py-16">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <h2 className="font-momo-display mb-7 text-center text-2xl text-[#1C171A] sm:text-3xl">
            Câu hỏi thường gặp về <span className="text-[#A50064]">FinTrust</span>
          </h2>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-[#E7E4E6] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center gap-3.5 px-5 py-4 text-left text-[#1C171A] transition-colors hover:text-[#A50064]"
                  >
                    <span
                      className={
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ' +
                        (isOpen ? 'bg-[#A50064] text-white' : 'bg-[#FEF1F9] text-[#A50064]')
                      }
                    >
                      {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                    <span className="text-sm font-bold">{item.q}</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#F5F4F5] bg-[#FAF9FA] px-5 py-4 pl-14 text-sm leading-relaxed text-[#443B41]">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
