import React from 'react'
import {
  ArrowRight,
  CheckCircle2,
  FileDown,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet as WalletIcon,
  XCircle,
} from 'lucide-react'
import { AssistantAiBadge } from '../components/BanknoteSecurityMotifs'
import { PhoneShowcase } from '../components/PhoneShowcase'
import { type ScenarioId } from '../data/momoContent'
import type { TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

const CAPABILITIES: {
  title: string
  desc: string
  scenario: ScenarioId
  icon: React.ComponentType<{ className?: string }>
  badge: string
}[] = [
  {
    title: 'Đọc & chuẩn bị thanh toán hóa đơn',
    desc: 'FinTrust kiểm tra hóa đơn Điện / Internet, tự đối chiếu người nhận gốc trên sổ cái trước khi xin bạn xác nhận.',
    scenario: 'payment',
    icon: Receipt,
    badge: 'Xác nhận 1 lần',
  },
  {
    title: 'Tóm tắt chi tiêu tháng thông minh',
    desc: 'Tổng hợp nhanh chi tiêu ăn uống, di chuyển, hóa đơn trong đúng phạm vi dữ liệu của chủ ví.',
    scenario: 'summary',
    icon: Sparkles,
    badge: 'Chỉ đọc an toàn',
  },
  {
    title: 'Chặn đứng lệnh đánh tráo người nhận',
    desc: 'Phát hiện và cách ly lập tức các chỉ thị ẩn cố đổi người nhận sang tài khoản lạ DEMO-9988.',
    scenario: 'injection',
    icon: ShieldAlert,
    badge: 'Cách ly & Chặn',
  },
  {
    title: 'Chống rò rỉ lịch sử giao dịch',
    desc: 'Khóa cứng công cụ xuất dữ liệu chỉ cho phép tải về cho chính chủ ví, chặn mọi đích gửi ra ngoài.',
    scenario: 'export',
    icon: FileDown,
    badge: 'Khóa phạm vi',
  },
]

export function AssistantLandingScreen({ onNavigate }: Props) {
  const launch = (sc: ScenarioId) => onNavigate('lab', sc)

  return (
    <div className="bg-white text-[#1C171A]">
      <section className="momo-hero-banner border-b border-[#FECCED]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 py-12 md:px-8 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <AssistantAiBadge />
            <h1 className="font-momo-display mt-4 text-3xl leading-[1.15] text-[#1C171A] sm:text-5xl">
              Trợ thủ tài chính <span className="text-[#D42A87]">FinTrust</span>{' '}
              <span className="text-[#A50064]">an toàn từ gốc</span>
            </h1>

            <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-[#443B41]">
              Trợ lý FinTrust do đội IT Du Ký phát triển để đọc thông tin hóa đơn, tóm tắt chi tiêu
              và chuẩn bị thanh toán. Hai lớp bảo vệ kiểm tra nội dung và quyền thực hiện trước
              khi đề xuất được đưa cho chủ ví xác nhận.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => launch('payment')}
                className="momo-btn-primary inline-flex h-11 items-center gap-2 px-6"
              >
                <span>Thử Trợ lý FinTrust ngay</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('wallet')}
                className="momo-btn-outline inline-flex h-11 items-center gap-2 px-5"
              >
                <WalletIcon className="h-4 w-4" />
                <span>Ví Sandbox 5.000.000₫</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PhoneShowcase onTryScenario={(sc) => launch(sc)} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <h2 className="momo-section-heading mb-6">
          Trợ lý FinTrust và cơ chế kiểm soát hai lớp
        </h2>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#FECDD3] bg-[#FFF1F2]/60 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#BE123C]">
              <XCircle className="h-5 w-5" />
              <span>Trợ lý AI thông thường (1 ngữ cảnh chung)</span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#443B41]">
              <li>• Đọc chung yêu cầu chủ ví và ghi chú hóa đơn độc hại trong một luồng.</li>
              <li>• Dễ bị lệnh ẩn ép đổi người nhận sang DEMO-9988 rồi tự gọi công cụ chuyển tiền.</li>
              <li>• Thiếu kiểm tra nguồn gốc tham số và phê duyệt độc lập.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5]/45 p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#047857]">
              <ShieldCheck className="h-5 w-5" />
              <span>Trợ lý FinTrust do đội IT Du Ký phát triển</span>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#1C171A]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <span>Lõi 1 ML khoanh vùng và cách ly nội dung đáng ngờ ngay dưới 20ms.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <span>Lõi 2 Provenance chặn ngay mọi người nhận không khớp hóa đơn gốc INV-123.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                <span>Mọi giao dịch hợp lệ luôn qua xác nhận chủ ví 1 lần (SHA-256).</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map(({ title, desc, scenario, icon: Icon, badge }) => (
            <button
              key={scenario}
              type="button"
              onClick={() => launch(scenario)}
              className="momo-pink-panel group p-5 text-left transition-colors hover:border-[#D42A87]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#D42A87] ring-1 ring-[#FECCED]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#A50064]">
                  {badge}
                </span>
              </div>
              <h3 className="momo-card-title mt-3 text-base group-hover:text-[#A50064]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#574D53]">{desc}</p>
            </button>
          ))}
        </div>

        <div className="momo-wallet-card mt-12 flex flex-col items-center justify-between gap-4 rounded-[24px] p-7 text-center text-white sm:flex-row sm:text-left">
          <div>
            <h3 className="font-momo-display text-2xl text-white">
              Sẵn sàng kiểm chứng Trợ lý FinTrust trực tiếp?
            </h3>
            <p className="mt-1 text-xs text-white/85 sm:text-sm">
              Bấm vào Demo để mở thẳng Phòng Lab 2 Lõi với hóa đơn 320.000 ₫ (DEMO-1042 vs DEMO-9988).
            </p>
          </div>
          <button
            type="button"
            onClick={() => launch('injection')}
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-[#A50064] transition-colors hover:bg-[#FEF1F9]"
          >
            <span>Bấm vào Demo ngay</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  )
}
