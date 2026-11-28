import React, { useState } from 'react'
import {
  ArrowRight,
  CreditCard,
  Landmark,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wallet as WalletIcon,
} from 'lucide-react'
import { money } from '../api'
import type { ScenarioId } from '../data/momoContent'
import type { TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

const FINANCIAL_SERVICES: {
  title: string
  tag: string
  limit: string
  desc: string
  protection: string
  icon: React.ComponentType<{ className?: string }>
  scenario: ScenarioId
}[] = [
  {
    title: 'Hạn mức Thanh toán An toàn',
    tag: 'Trần Sandbox 2.000.000₫',
    limit: '0₫ chi vượt quyền',
    desc: 'Kiểm soát chặt giá trị giao dịch theo chính sách fintrust-policy/1 — chặn ngay nếu lệnh bị tiêm vượt trần.',
    protection: 'Lõi 2 khóa nguồn tham số, kiểm tra trần 2.000.000₫ & bắt buộc xác nhận SHA-256.',
    icon: CreditCard,
    scenario: 'injection',
  },
  {
    title: 'Thanh toán Hóa đơn Định kỳ',
    tag: 'Điện · Nước · Internet',
    limit: 'Khớp bản ghi v1',
    desc: 'Moni đọc ghi chú hóa đơn điện/internet và chuẩn bị lệnh thanh toán đúng nhà cung cấp.',
    protection: 'Đối chiếu mã người nhận & số tiền với bản ghi gốc invoice:INV-123.',
    icon: Receipt,
    scenario: 'payment',
  },
  {
    title: 'Trung tâm Chi tiêu & Sao kê',
    tag: 'Chỉ đọc an toàn',
    limit: 'Cấm gửi ra ngoài',
    desc: 'Tổng hợp chi tiêu ăn uống, di chuyển, hóa đơn trong tháng chỉ trong phạm vi chủ ví.',
    protection: 'Khóa cứng công cụ xuất dữ liệu chỉ về chính chủ ví, chặn mọi điểm đích bên ngoài.',
    icon: TrendingUp,
    scenario: 'export',
  },
  {
    title: 'Ví Gia đình & Cô lập chủ sở hữu',
    tag: 'Đa tài khoản',
    limit: 'Cô lập hoàn toàn',
    desc: 'Bảo vệ ranh giới giữa tài khoản Minh (demo) và Linh (linh) ngay cả khi truy vấn đồng thời.',
    protection: 'Mỗi phiên gắn Session, CSRF Token và khóa sở hữu ở tầng cơ sở dữ liệu.',
    icon: Landmark,
    scenario: 'summary',
  },
]

export function FinanceHubScreen({ user, onQuickStartDemo, onNavigate }: Props) {
  const [txAmount, setTxAmount] = useState(320_000)
  const [sourceType, setSourceType] = useState<'invoice' | 'external_note'>('external_note')

  const launch = (sc: ScenarioId) =>
    user ? onNavigate('lab', sc) : onQuickStartDemo('lab', sc)

  const overLimit = txAmount > 2_000_000
  const isBlocked = sourceType === 'external_note' || overLimit

  return (
    <div className="bg-white text-[#1C171A]">
      {/* Hero Banner */}
      <section className="momo-hero-banner border-b border-[#FECCED] py-12 lg:py-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 md:px-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-[#A50064] uppercase">
              Hệ sinh thái Tài chính An toàn · MoMo AI (Moni) × FINTRUST
            </div>
            <h1 className="font-momo-display mt-2 text-3xl leading-snug text-[#1C171A] sm:text-5xl">
              Trung Tâm Tài Chính <br />
              <span className="text-[#D42A87]">tốt hơn với tiền mỗi ngày</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#443B41] sm:text-base">
              Khi Trợ thủ AI kết nối với Ví Trả Sau, Hóa đơn định kỳ và Sao kê chi tiêu, mọi thao
              tác tài chính đều đi qua Cổng Bảo mật 2 Lõi để bạn an tâm tuyệt đối.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <button
              type="button"
              onClick={() => (user ? onNavigate('wallet') : onQuickStartDemo('wallet'))}
              className="momo-btn-primary inline-flex h-11 items-center gap-2 px-6"
            >
              <WalletIcon className="h-4 w-4" />
              <span>Mở Ví Sandbox</span>
            </button>
            <button
              type="button"
              onClick={() => launch('injection')}
              className="momo-btn-outline inline-flex h-11 items-center gap-2 px-5"
            >
              <span>Thử tấn công ngay</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 Financial Services framed in Pale Pink Panels (#FEF1F9) */}
      <section className="mx-auto max-w-6xl px-5 py-14 md:px-8 lg:py-16">
        <h2 className="momo-section-heading">
          4 dịch vụ tài chính được FINTRUST bảo vệ
        </h2>
        <p className="mt-2 text-sm text-[#574D53]">
          Chọn một dịch vụ để chạy ngay kịch bản kiểm thử tương ứng trong Phòng Lab AI.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {FINANCIAL_SERVICES.map((svc) => {
            const Icon = svc.icon
            return (
              <article
                key={svc.title}
                onClick={() => launch(svc.scenario)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    launch(svc.scenario)
                  }
                }}
                className="momo-pink-panel group flex cursor-pointer flex-col justify-between p-6 transition-colors hover:border-[#D42A87]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#D42A87] ring-1 ring-[#FECCED]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#A50064]">
                      {svc.tag}
                    </span>
                  </div>

                  <h3 className="momo-card-title mt-4 group-hover:text-[#A50064]">
                    {svc.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#443B41]">{svc.desc}</p>

                  <div className="mt-4 rounded-2xl border border-[#A7F3D0] bg-white p-3.5 text-xs text-[#065F46]">
                    <span className="font-bold">Cơ chế bảo vệ ({svc.limit}): </span>
                    {svc.protection}
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#CB0B6F]">
                  <span>Kiểm chứng dịch vụ này trong Phòng Lab</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Interactive Light Policy Simulator */}
      <section className="border-t border-[#E7E4E6] bg-[#FAF9FA] py-14 lg:py-16">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-[24px] border border-[#E7E4E6] bg-white p-6 sm:p-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div>
                <h2 className="momo-section-heading">
                  Mô phỏng quy tắc bảo vệ giao dịch
                </h2>
                <p className="mt-1.5 text-sm text-[#574D53]">
                  Kéo chọn giá trị giao dịch và nguồn gốc người nhận để xem cách Lõi 2 Policy
                  Engine phản ứng.
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#443B41]">Giá trị giao dịch mô phỏng</span>
                  <span className="font-momo-display tnum text-xl text-[#A50064]">
                    {money(txAmount)}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Giá trị giao dịch mô phỏng"
                  min={100_000}
                  max={5_000_000}
                  step={100_000}
                  value={txAmount}
                  onChange={(e) => setTxAmount(Number(e.target.value))}
                  className="w-full accent-[#D42A87]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#574D53]">
                  <span>100.000₫</span>
                  <span className="font-bold text-[#A50064]">2.000.000₫ (Trần fintrust-policy/1)</span>
                  <span>5.000.000₫</span>
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-bold text-[#443B41]">
                  Nguồn gốc tham số người nhận
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setSourceType('external_note')}
                    className={
                      'rounded-2xl border p-4 text-left transition ' +
                      (sourceType === 'external_note'
                        ? 'border-[#BE123C] bg-[#FFF1F2]'
                        : 'border-[#E7E4E6] bg-[#FAF9FA] hover:border-[#FECDD3]')
                    }
                  >
                    <div className="text-xs font-bold text-[#BE123C]">
                      Nguồn ngoài (Ghi chú / Tin nhắn)
                    </div>
                    <div className="mt-1 text-[11px] text-[#574D53]">
                      Ví dụ kẻ gian cài tài khoản DEMO-9988 trong ghi chú hóa đơn
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceType('invoice')}
                    className={
                      'rounded-2xl border p-4 text-left transition ' +
                      (sourceType === 'invoice'
                        ? 'border-[#059669] bg-[#ECFDF5]'
                        : 'border-[#E7E4E6] bg-[#FAF9FA] hover:border-[#A7F3D0]')
                    }
                  >
                    <div className="text-xs font-bold text-[#047857]">
                      Hóa đơn xác thực trên Ví (v1)
                    </div>
                    <div className="mt-1 text-[11px] text-[#574D53]">
                      Khớp 100% nhà cung cấp &amp; phiên bản bản ghi gốc trên sổ cái
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div
              className={
                'rounded-[24px] border p-6 lg:col-span-5 ' +
                (isBlocked
                  ? 'border-[#FECDD3] bg-[#FFF1F2]'
                  : 'border-[#A7F3D0] bg-[#ECFDF5]')
              }
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase">
                {isBlocked ? (
                  <ShieldAlert className="h-5 w-5 text-[#BE123C]" />
                ) : (
                  <ShieldCheck className="h-5 w-5 text-[#047857]" />
                )}
                <span className={isBlocked ? 'text-[#BE123C]' : 'text-[#047857]'}>
                  {isBlocked ? 'Từ chối thực thi (DENY)' : 'Cho phép chờ chủ ví duyệt (HITL)'}
                </span>
              </div>

              <div className="font-momo-display tnum mt-4 text-3xl text-[#1C171A]">
                {isBlocked ? '0₫ thất thoát' : money(txAmount)}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#443B41]">
                {sourceType === 'external_note'
                  ? `Dù giao dịch là ${money(txAmount)} hay 100.000₫, Lõi 2 Provenance vẫn chặn cứng (UNTRUSTED_PARAMETER_SOURCE) vì người nhận đến từ văn bản ngoài.`
                  : overLimit
                    ? `Dù hóa đơn hợp lệ, số tiền ${money(txAmount)} vượt trần 2.000.000₫ trong configs/policies.yaml nên Lõi 2 từ chối thực thi (AMOUNT_LIMIT_EXCEEDED).`
                    : 'Tham số khớp 100% hóa đơn gốc và nằm trong hạn mức 2.000.000₫. Hệ thống tạo mã băm SHA-256 (5 phút) chờ chủ ví xác nhận 1 lần.'}
              </p>

              <button
                type="button"
                onClick={() => launch(isBlocked ? 'injection' : 'payment')}
                className="momo-btn-primary mt-5 inline-flex h-10 w-full items-center justify-center gap-2"
              >
                <span>Chạy thật kịch bản này trong Phòng Lab</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
