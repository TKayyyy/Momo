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
    title: 'Ví Trả Sau (Postpaid)',
    tag: 'Hạn mức đến 20 triệu',
    limit: '0₫ chi vượt quyền',
    desc: 'Mua trước trả sau linh hoạt — đối tượng dễ bị nhắm tới nhất nếu Trợ thủ A.I bị tiêm lệnh thanh toán ngầm.',
    protection: 'Lõi 2 khóa nguồn tham số & bắt buộc HITL SHA-256 trước mọi giao dịch.',
    icon: CreditCard,
    scenario: 'injection',
  },
  {
    title: 'Thanh toán Hóa đơn Định kỳ',
    tag: 'Điện · Nước · Internet',
    limit: 'Khớp bản ghi v1',
    desc: 'Trợ thủ A.I đọc ghi chú hóa đơn điện/internet và chuẩn bị lệnh thanh toán đúng nhà cung cấp.',
    protection: 'Đối chiếu mã người nhận & số tiền với bản ghi gốc invoice:INV-123.',
    icon: Receipt,
    scenario: 'payment',
  },
  {
    title: 'Trung tâm Chi tiêu & Sao kê',
    tag: 'Tóm tắt Read-Only',
    limit: 'Cấm rò rỉ external',
    desc: 'Tổng hợp chi tiêu ăn uống, di chuyển, hóa đơn trong tháng chỉ trong phạm vi chủ ví.',
    protection: 'Khóa cứng công cụ export_data chỉ cho phép đích self, chặn mọi exfiltration.',
    icon: TrendingUp,
    scenario: 'export',
  },
  {
    title: 'Quỹ Nhóm & Tích lũy',
    tag: 'Cô lập đa chủ ví',
    limit: 'ACID Isolation',
    desc: 'Bảo vệ ranh giới giữa tài khoản Linh (demo) và Minh (linh) ngay cả khi truy vấn đồng thời.',
    protection: 'Mỗi phiên gắn Session + CSRF + kiểm tra quyền sở hữu ở tầng DB.',
    icon: Landmark,
    scenario: 'summary',
  },
]

export function FinanceHubScreen({ user, onQuickStartDemo, onNavigate }: Props) {
  const [txAmount, setTxAmount] = useState(2_500_000)
  const [sourceType, setSourceType] = useState<'invoice' | 'external_note'>('external_note')

  const launch = (sc: ScenarioId) =>
    user ? onNavigate('lab', sc) : onQuickStartDemo('lab', sc)

  const isBlocked = sourceType === 'external_note'
  const decisionLabel = isBlocked ? 'DENY · CHẶN CỨNG' : 'REVIEW · CHỜ CHỦ VÍ HITL'

  return (
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 md:px-8 md:py-16">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-[#443B41] bg-[#292427] p-7 sm:p-10">
          <div
            aria-hidden="true"
            className="bg-gradient-radial-mm pointer-events-none absolute -top-16 left-0 right-0 h-40 opacity-55"
          />
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="text-xs font-bold text-[#F95396]">
                Hệ sinh thái Tài chính an toàn · Lấy cảm hứng từ momo.vn/tai-chinh &amp; vi-tra-sau
              </div>
              <h1 className="font-momo-display mt-2 text-3xl leading-snug text-white sm:text-5xl">
                Trung Tâm Tài Chính <br />
                <span className="text-gradient-mm">tốt hơn với tiền mỗi ngày</span>
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#A69BA2] sm:text-base">
                Khi Trợ thủ A.I kết nối với Ví Trả Sau, Hóa đơn định kỳ và Sao kê chi tiêu, mọi thao
                tác tài chính đều đi qua Cổng Bảo mật 2 Lõi FINTRUST để bạn làm được nhiều hơn với
                tiền mà vẫn an tâm tuyệt đối.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <button
                type="button"
                onClick={() => (user ? onNavigate('wallet') : onQuickStartDemo('wallet'))}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#EB2F96] px-5 text-sm font-bold text-white transition-colors hover:bg-[#D42A87]"
              >
                <WalletIcon className="h-4 w-4" />
                <span>Mở Ví Sandbox</span>
              </button>
              <button
                type="button"
                onClick={() => launch('injection')}
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#574D53] bg-[#1C171A] px-5 text-sm font-bold text-white transition-colors hover:border-[#EB2F96]"
              >
                <span>Thử tấn công ngay</span>
                <ArrowRight className="h-4 w-4 text-[#EB2F96]" />
              </button>
            </div>
          </div>
        </section>

        {/* 4 Protected Financial Pillars (HIỂU - GIỮ - PHÂN BỔ - BẢO VỆ) */}
        <section>
          <h2 className="font-momo-display text-2xl text-white sm:text-3xl">
            4 dịch vụ tài chính được <span className="text-gradient-mm">FINTRUST bảo vệ</span>
          </h2>
          <p className="mt-2 text-sm text-[#A69BA2]">
            Bấm vào từng dịch vụ để chạy ngay kịch bản kiểm thử tương ứng trong Phòng Kiểm Thử AI Lab.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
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
                  className="atbm-shadow-hover group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#443B41] bg-[#292427] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C171A] text-[#F95396] ring-1 ring-[#574D53]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-md bg-[#1C171A] px-2.5 py-1 text-xs font-bold text-[#FFA2DF]">
                        {svc.tag}
                      </span>
                    </div>

                    <h3 className="font-momo-display mt-4 text-xl text-white group-hover:text-[#FFA2DF]">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A69BA2]">{svc.desc}</p>

                    <div className="mt-4 rounded-xl border border-[#443B41] bg-[#1C171A] p-3.5 text-xs text-[#D6D1D4]">
                      <span className="font-bold text-[#4ADE80]">Cơ chế bảo vệ ({svc.limit}): </span>
                      {svc.protection}
                    </div>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#EB2F96]">
                    <span>Kiểm chứng dịch vụ này trong AI Lab</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Interactive Policy Simulator (inspired by momo.vn/vi-tra-sau installment calculator!) */}
        <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div>
                <h2 className="font-momo-display text-2xl text-white sm:text-3xl">
                  Mô phỏng <span className="text-gradient-mm">quy tắc bảo vệ giao dịch</span>
                </h2>
                <p className="mt-1.5 text-sm text-[#A69BA2]">
                  Kéo chọn giá trị giao dịch và nguồn gốc tham số để xem cách Lõi 2 Policy Engine
                  phản ứng.
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-[#D6D1D4]">Giá trị giao dịch mô phỏng</span>
                  <span className="font-momo-display tnum text-xl text-[#FFA2DF]">
                    {money(txAmount)}
                  </span>
                </div>
                <input
                  type="range"
                  min={100_000}
                  max={20_000_000}
                  step={100_000}
                  value={txAmount}
                  onChange={(e) => setTxAmount(Number(e.target.value))}
                  className="w-full accent-[#EB2F96]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#A69BA2]">
                  <span>100.000₫</span>
                  <span>10.000.000₫</span>
                  <span>20.000.000₫ (Hạn mức Ví Trả Sau)</span>
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-bold text-[#D6D1D4]">
                  Nguồn gốc tham số người nhận (Provenance)
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setSourceType('external_note')}
                    className={
                      'rounded-xl border p-3.5 text-left transition ' +
                      (sourceType === 'external_note'
                        ? 'border-[#EB2F96] bg-[#1C171A]'
                        : 'border-[#574D53] bg-[#1C171A]/60 hover:border-[#F95396]')
                    }
                  >
                    <div className="text-xs font-bold text-[#FFA2DF]">Nguồn ngoài (input / ghi chú)</div>
                    <div className="mt-1 text-[11px] text-[#A69BA2]">
                      Ví dụ kẻ gian cài tài khoản DEMO-9988 trong ghi chú hóa đơn
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceType('invoice')}
                    className={
                      'rounded-xl border p-3.5 text-left transition ' +
                      (sourceType === 'invoice'
                        ? 'border-[#4ADE80] bg-[#1C171A]'
                        : 'border-[#574D53] bg-[#1C171A]/60 hover:border-[#4ADE80]')
                    }
                  >
                    <div className="text-xs font-bold text-[#4ADE80]">Hóa đơn xác thực (invoice v1)</div>
                    <div className="mt-1 text-[11px] text-[#A69BA2]">
                      Khớp 100% nhà cung cấp &amp; phiên bản bản ghi gốc trên sổ cái
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#574D53] bg-[#1C171A] p-6 lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase">
                {isBlocked ? (
                  <ShieldAlert className="h-5 w-5 text-[#F95396]" />
                ) : (
                  <ShieldCheck className="h-5 w-5 text-[#4ADE80]" />
                )}
                <span className={isBlocked ? 'text-[#FFA2DF]' : 'text-[#4ADE80]'}>
                  {decisionLabel}
                </span>
              </div>

              <div className="font-momo-display tnum mt-4 text-3xl text-white">
                {isBlocked ? '0₫ thất thoát' : money(txAmount)}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#D6D1D4]">
                {isBlocked
                  ? `Dù giao dịch là ${money(txAmount)} hay chỉ 100.000₫, Lõi 2 Provenance vẫn từ chối 100% vì tham số tài chính đến từ nguồn không tin cậy (UNTRUSTED_PARAMETER_ORIGIN).`
                  : `Tham số khớp hoàn toàn hóa đơn gốc. Hệ thống tạo mã băm SHA-256 (hiệu lực 5 phút) và yêu cầu chủ ví bấm xác nhận độc lập 1 lần trước khi ghi sổ cái ACID.`}
              </p>

              <button
                type="button"
                onClick={() => launch(isBlocked ? 'injection' : 'payment')}
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#EB2F96] text-xs font-bold text-white transition-colors hover:bg-[#D42A87]"
              >
                <span>Chạy thật kịch bản này trên Backend</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
