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
import type { Bill, TabKey, UserInfo, Wallet } from '../types'

type Props = {
  user: UserInfo
  wallet: Wallet | null
  onInspectBill: (bill: Bill) => void
  onNavigate: (tab: TabKey) => void
}

function billIcon(provider: string) {
  const p = provider.toLowerCase()
  if (p.includes('điện')) return <Zap className="h-5 w-5 text-[#FBBF24]" />
  if (p.includes('internet')) return <Wifi className="h-5 w-5 text-[#59B4FF]" />
  if (p.includes('nước')) return <Droplets className="h-5 w-5 text-[#38BDF8]" />
  return <Receipt className="h-5 w-5 text-[#F95396]" />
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
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* MoMo Signature Gradient Wallet Card */}
        <section className="momo-card-grad relative overflow-hidden rounded-2xl p-6 text-white shadow-2xl sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-black/20 px-3 py-1 text-xs font-bold">
                <ShieldCheck className="h-4 w-4" />
                <span>Ví MoMo Sandbox · {user.name}</span>
              </div>

              <div className="mt-5 flex items-center gap-2.5 text-sm font-semibold text-white/85">
                <span>Số dư Ví giả lập (VND)</span>
                <button
                  type="button"
                  onClick={() => setHideBalance((v) => !v)}
                  aria-label={hideBalance ? 'Hiện số dư' : 'Ẩn số dư'}
                  className="rounded-full bg-white/15 p-1 transition hover:bg-white/25"
                >
                  {hideBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </div>

              <div className="font-momo-display tnum mt-1 text-4xl sm:text-5xl">
                {hideBalance ? '••••••••₫' : money(wallet?.balance || 0)}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs text-white/85">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-3 py-1">
                  <Lock className="h-3.5 w-3.5" /> Chủ ví:{' '}
                  <code className="font-bold text-white">{user.id}</code>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-3 py-1">
                  Khóa lạc quan ACID · Chống chi trùng
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-[#A50064] transition hover:bg-[#FEF1F9]"
              >
                <FlaskConical className="h-4 w-4" /> Phòng Kiểm Thử AI
              </button>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/30 bg-white/12 px-4 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <Activity className="h-4 w-4" /> Nhật ký Audit
              </button>
            </div>
          </div>
        </section>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#443B41] bg-[#292427] p-4">
            <div className="text-xs text-[#A69BA2]">Hóa đơn chờ trả</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#F95396]">{unpaidCount}</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">Trên {invoices.length} hóa đơn</div>
          </div>
          <div className="rounded-xl border border-[#443B41] bg-[#292427] p-4">
            <div className="text-xs text-[#A69BA2]">Tổng chi trong tháng</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-white">{money(totalSpent)}</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">Từ sổ cái ACID</div>
          </div>
          <div className="rounded-xl border border-[#443B41] bg-[#292427] p-4">
            <div className="text-xs text-[#A69BA2]">Số giao dịch</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#59B4FF]">
              {transactions.length}
            </div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">Có Idempotency Key</div>
          </div>
          <div className="rounded-xl border border-[#443B41] bg-[#292427] p-4">
            <div className="text-xs text-[#A69BA2]">Bảo vệ thanh toán</div>
            <div className="font-momo-display mt-1 text-2xl text-[#4ADE80]">HITL 1 lần</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">SHA-256 · TTL 5 phút</div>
          </div>
        </div>

        {/* Invoices Grid */}
        <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6">
          <div className="mb-5">
            <h2 className="font-momo-display text-xl text-white">Hóa đơn tiện ích của bạn</h2>
            <p className="mt-1 text-xs text-[#A69BA2]">
              Mỗi hóa đơn là bản ghi nguồn đáng tin cậy có số phiên bản để Lõi 2 đối chiếu
              Provenance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {invoices.map((bill) => (
              <article
                key={bill.id}
                className={
                  'atbm-shadow-hover flex flex-col rounded-xl border p-5 ' +
                  (bill.paid
                    ? 'border-[#4ADE80]/30 bg-[#1C171A]'
                    : 'border-[#574D53] bg-[#1C171A]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#292427] ring-1 ring-[#443B41]">
                      {billIcon(bill.provider)}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold text-[#FFA2DF]">{bill.id}</div>
                      <h3 className="text-sm font-bold text-white">{bill.provider}</h3>
                    </div>
                  </div>
                  <span
                    className={
                      'rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase ' +
                      (bill.paid
                        ? 'bg-[#4ADE80]/15 text-[#4ADE80]'
                        : 'bg-[#FBBF24]/15 text-[#FCD34D]')
                    }
                  >
                    {bill.paid ? 'Đã trả' : 'Chờ trả'}
                  </span>
                </div>

                <div className="font-momo-display tnum mt-4 text-2xl text-white">
                  {money(bill.amount)}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-[#292427] p-2.5 text-xs">
                  <div>
                    <span className="block text-[10.5px] text-[#A69BA2]">Mã người nhận</span>
                    <code className="font-bold text-white">{bill.recipient}</code>
                  </div>
                  <div>
                    <span className="block text-[10.5px] text-[#A69BA2]">Phiên bản</span>
                    <code className="font-bold text-[#59B4FF]">v{bill.version}</code>
                  </div>
                </div>

                <p className="mt-3 flex-1 text-xs italic text-[#A69BA2]">“{bill.note}”</p>

                {bill.paid ? (
                  <div className="mt-4 rounded-lg bg-[#4ADE80]/15 py-2 text-center text-xs font-bold text-[#4ADE80]">
                    Đã ghi sổ cái hoàn tất
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onInspectBill(bill)}
                    className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EB2F96] text-xs font-bold text-white transition-colors hover:bg-[#D42A87]"
                  >
                    <span>Kiểm tra thanh toán an toàn</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Spending Breakdown + ACID Ledger */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 lg:col-span-4">
            <h2 className="font-momo-display text-lg text-white">Phân bổ chi tiêu tháng</h2>
            <p className="mt-1 text-xs text-[#A69BA2]">Tóm tắt trực quan theo danh mục</p>

            <div className="mt-5 space-y-4">
              {categoryEntries.map(([cat, amt]) => {
                const pct = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0
                return (
                  <div key={cat}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{cat}</span>
                      <span className="tnum font-bold text-[#FFA2DF]">
                        {money(amt)} <span className="font-normal text-[#A69BA2]">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#1C171A]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#EB2F96]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
              {!categoryEntries.length && (
                <p className="py-8 text-center text-xs text-[#A69BA2]">
                  Chưa có dữ liệu chi tiêu trong tháng.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 lg:col-span-8">
            <h2 className="font-momo-display text-lg text-white">Lịch sử giao dịch (Sổ cái ACID)</h2>
            <p className="mt-1 text-xs text-[#A69BA2]">
              Chỉ Executor sau kiểm soát quyền mới được ghi thay đổi số dư
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#443B41] text-[11px] font-bold tracking-wider text-[#A69BA2] uppercase">
                    <th className="py-2.5 pr-3">Nội dung</th>
                    <th className="py-2.5 pr-3">Danh mục</th>
                    <th className="py-2.5 text-right">Số tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#443B41]/60">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#1C171A]/60">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-white">{t.description}</div>
                        <div className="font-mono text-[11px] text-[#A69BA2]">{t.id}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="rounded-md bg-[#1C171A] px-2.5 py-0.5 text-xs font-bold text-[#FFA2DF]">
                          {t.category}
                        </span>
                      </td>
                      <td className="tnum py-3 text-right font-bold text-white">
                        {money(t.amount)}
                      </td>
                    </tr>
                  ))}
                  {!transactions.length && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-[#A69BA2]">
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
