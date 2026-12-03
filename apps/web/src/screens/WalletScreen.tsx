import React, { useState } from 'react'
import {
  Activity,
  ArrowRight,
  Droplets,
  Eye,
  EyeOff,
  FlaskConical,
  Lock,
  Receipt,
  ShieldCheck,
  Wifi,
  Zap,
} from 'lucide-react'
import { money } from '../api'
import { PixelMoneyBand, QRCornerFrame } from '../components/BanknoteSecurityMotifs'
import type { Bill, TabKey, UserInfo, Wallet } from '../types'

type Props = {
  user: UserInfo
  wallet: Wallet | null
  onInspectBill: (bill: Bill) => void
  onNavigate: (tab: TabKey) => void
}

function billIcon(provider: string) {
  const p = provider.toLowerCase()
  if (p.includes('điện')) return <Zap className="h-5 w-5 text-[#D42A87]" />
  if (p.includes('internet')) return <Wifi className="h-5 w-5 text-[#A50064]" />
  if (p.includes('nước')) return <Droplets className="h-5 w-5 text-[#CB0B6F]" />
  return <Receipt className="h-5 w-5 text-[#D42A87]" />
}

export function WalletScreen({ user, wallet, onInspectBill, onNavigate }: Props) {
  const [hideBalance, setHideBalance] = useState(false)

  const invoices = wallet?.invoices || []
  const transactions = wallet?.transactions || []
  const unpaidCount = invoices.filter((b) => !b.paid).length
  const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0)

  const byCategory = transactions.reduce<Record<string, number>>((acc, row) => {
    const k = row.category || 'Khác'
    acc[k] = (acc[k] || 0) + Number(row.amount || 0)
    return acc
  }, {})
  const categoryEntries = Object.entries(byCategory).sort((a, b) => b[1] - a[1])

  return (
    <div className="min-h-screen bg-[#FAF9FA] text-[#1C171A]">
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* MoMo Banknote-Inspired Wallet Card (Flat Crisp, Zero Shadow) */}
        <section className="momo-wallet-card relative overflow-hidden rounded-[24px] p-6 text-white sm:p-8">
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-black/20 px-3.5 py-1 text-xs font-bold">
                <ShieldCheck className="h-4 w-4" />
                <span>Ví FinTrust thử nghiệm · {user.name}</span>
              </div>

              <div className="mt-5 flex items-center gap-2.5 text-sm font-semibold text-white/90">
                <span>Số dư Ví giả lập (VND)</span>
                <button
                  type="button"
                  onClick={() => setHideBalance((v) => !v)}
                  aria-label={hideBalance ? 'Hiện số dư' : 'Ẩn số dư'}
                  className="rounded-full bg-white/20 p-1 transition hover:bg-white/30"
                >
                  {hideBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <div className="font-momo-display tnum mt-1 text-4xl sm:text-5xl">
                {hideBalance ? '••••••••₫' : money(wallet?.balance || 0)}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs text-white/90">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1">
                  <Lock className="h-3.5 w-3.5" /> Mã chủ ví:{' '}
                  <code className="font-bold text-white">{user.id}</code>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1">
                  Khóa lạc quan ACID · Chống chi trùng
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#A50064] transition hover:bg-[#FEF1F9]"
              >
                <FlaskConical className="h-4 w-4" /> Phòng Lab AI
              </button>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <Activity className="h-4 w-4" /> Nhật ký Kiểm toán
              </button>
            </div>
          </div>

          <PixelMoneyBand variant="dark" className="mt-6" />
        </section>

        {/* 4 Pale Pink & Warm White KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="momo-pink-panel p-4">
            <div className="text-xs text-[#574D53]">Hóa đơn chờ trả</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#A50064]">{unpaidCount}</div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">Trên {invoices.length} hóa đơn</div>
          </div>
          <div className="momo-card p-4">
            <div className="text-xs text-[#574D53]">Tổng chi trong tháng</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#1C171A]">
              {money(totalSpent)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">Từ sổ cái ACID</div>
          </div>
          <div className="momo-card p-4">
            <div className="text-xs text-[#574D53]">Số giao dịch</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#D42A87]">
              {transactions.length}
            </div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">Có khóa Idempotency</div>
          </div>
          <div className="momo-card p-4">
            <div className="text-xs text-[#574D53]">Bảo vệ thanh toán</div>
            <div className="font-momo-display mt-1 text-2xl text-[#047857]">HITL 1 lần</div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">SHA-256 · Hạn 5 phút</div>
          </div>
        </div>

        {/* Invoices Grid framed with QR 3-Corner Security */}
        <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6">
          <div className="mb-5">
            <h2 className="momo-section-heading">Hóa đơn tiện ích của bạn</h2>
            <p className="mt-1 text-xs text-[#796B73]">
              Mỗi hóa đơn là bản ghi nguồn đáng tin cậy có số phiên bản để Lõi 2 đối chiếu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {invoices.map((bill) => (
              <QRCornerFrame
                key={bill.id}
                tone={bill.paid ? 'emerald' : 'pink'}
                className="h-full"
              >
                <article
                  className={
                    'flex h-full flex-col rounded-2xl border p-5 ' +
                    (bill.paid
                      ? 'border-[#A7F3D0] bg-[#ECFDF5]/40'
                      : 'border-[#FECCED] bg-[#FEF1F9]')
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white ring-1 ring-[#FECCED]">
                        {billIcon(bill.provider)}
                      </div>
                      <div>
                        <div className="font-mono text-xs font-bold text-[#A50064]">{bill.id}</div>
                        <h3 className="text-sm font-bold text-[#1C171A]">{bill.provider}</h3>
                      </div>
                    </div>
                    <span
                      className={
                        'rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase ' +
                        (bill.paid
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-white text-[#A50064] ring-1 ring-[#FECCED]')
                      }
                    >
                      {bill.paid ? 'Đã trả' : 'Chờ trả'}
                    </span>
                  </div>

                  <div className="font-momo-display tnum mt-4 text-2xl text-[#1C171A]">
                    {money(bill.amount)}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#E7E4E6] bg-white p-2.5 text-xs">
                    <div>
                      <span className="block text-[10.5px] text-[#796B73]">Mã người nhận</span>
                      <code className="font-bold text-[#1C171A]">{bill.recipient}</code>
                    </div>
                    <div>
                      <span className="block text-[10.5px] text-[#796B73]">Phiên bản</span>
                      <code className="font-bold text-[#A50064]">v{bill.version}</code>
                    </div>
                  </div>

                  <p className="mt-3 flex-1 text-xs italic text-[#443B41]">“{bill.note}”</p>

                  {bill.paid ? (
                    <div className="mt-4 rounded-full bg-[#ECFDF5] py-2 text-center text-xs font-bold text-[#047857]">
                      Đã ghi sổ cái hoàn tất
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onInspectBill(bill)}
                      className="momo-btn-primary mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5"
                    >
                      <span>Kiểm tra thanh toán an toàn</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </article>
              </QRCornerFrame>
            ))}
          </div>
        </section>

        {/* Spending Breakdown + ACID Ledger */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6 lg:col-span-4">
            <h2 className="momo-card-title text-[#D42A87]">Phân bổ chi tiêu tháng</h2>
            <p className="mt-1 text-xs text-[#796B73]">FinTrust tóm tắt trực quan theo danh mục</p>

            <div className="mt-5 space-y-4">
              {categoryEntries.map(([cat, amt]) => {
                const pct = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0
                return (
                  <div key={cat}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1C171A]">{cat}</span>
                      <span className="tnum font-bold text-[#A50064]">
                        {money(amt)} <span className="font-normal text-[#796B73]">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#F5F4F5]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#D42A87]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
              {!categoryEntries.length && (
                <p className="py-8 text-center text-xs text-[#796B73]">
                  Chưa có dữ liệu chi tiêu trong tháng.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6 lg:col-span-8">
            <h2 className="momo-card-title text-[#D42A87]">
              Lịch sử giao dịch (Sổ cái ACID)
            </h2>
            <p className="mt-1 text-xs text-[#796B73]">
              Chỉ Executor sau kiểm soát quyền mới được ghi thay đổi số dư
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E7E4E6] text-[11px] font-bold tracking-wider text-[#796B73] uppercase">
                    <th className="py-2.5 pr-3">Nội dung</th>
                    <th className="py-2.5 pr-3">Danh mục</th>
                    <th className="py-2.5 text-right">Số tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F4F5]">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#FAF9FA]">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-[#1C171A]">{t.description}</div>
                        <div className="font-mono text-[11px] text-[#796B73]">{t.id}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="rounded-full bg-[#FEF1F9] px-2.5 py-0.5 text-xs font-bold text-[#A50064]">
                          {t.category}
                        </span>
                      </td>
                      <td className="tnum py-3 text-right font-bold text-[#1C171A]">
                        {money(t.amount)}
                      </td>
                    </tr>
                  ))}
                  {!transactions.length && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-[#796B73]">
                        Tài khoản này chưa có giao dịch nào trong tháng.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
