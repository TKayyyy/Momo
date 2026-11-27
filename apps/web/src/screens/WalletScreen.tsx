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
  if (p.includes('điện')) return <Zap className="h-5 w-5 text-[#D97706]" />
  if (p.includes('internet')) return <Wifi className="h-5 w-5 text-[#1D4ED8]" />
  if (p.includes('nước')) return <Droplets className="h-5 w-5 text-[#0284C7]" />
  return <Receipt className="h-5 w-5 text-[#D82D8B]" />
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
    <div className="min-h-screen bg-[#F8F9FB] text-[#18191B]">
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* MoMo Signature Gradient Wallet Card */}
        <section className="momo-wallet-card relative overflow-hidden rounded-3xl p-6 text-white shadow-[0_20px_50px_rgba(165,0,100,0.22)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-black/20 px-3.5 py-1 text-xs font-bold">
                <ShieldCheck className="h-4 w-4" />
                <span>Ví MoMo Sandbox · {user.name}</span>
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
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-[#A50064] shadow-xs transition hover:bg-[#FFF0F6]"
              >
                <FlaskConical className="h-4 w-4" /> Phòng Lab AI
              </button>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/35 bg-white/15 px-4 text-xs font-bold text-white transition hover:bg-white/25"
              >
                <Activity className="h-4 w-4" /> Nhật ký Kiểm toán
              </button>
            </div>
          </div>
        </section>

        {/* 4 Clean White KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#6B7280]">Hóa đơn chờ trả</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#A50064]">{unpaidCount}</div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">Trên {invoices.length} hóa đơn</div>
          </div>
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#6B7280]">Tổng chi trong tháng</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#18191B]">
              {money(totalSpent)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">Từ sổ cái ACID</div>
          </div>
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#6B7280]">Số giao dịch</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#1D4ED8]">
              {transactions.length}
            </div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">Có khóa Idempotency</div>
          </div>
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#6B7280]">Bảo vệ thanh toán</div>
            <div className="font-momo-display mt-1 text-2xl text-[#047857]">HITL 1 lần</div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">SHA-256 · Hạn 5 phút</div>
          </div>
        </div>

        {/* Invoices Grid */}
        <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs">
          <div className="mb-5">
            <h2 className="font-momo-display text-xl text-[#18191B]">Hóa đơn tiện ích của bạn</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Mỗi hóa đơn là bản ghi nguồn đáng tin cậy có số phiên bản để Lõi 2 đối chiếu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {invoices.map((bill) => (
              <article
                key={bill.id}
                className={
                  'flex flex-col rounded-2xl border p-5 transition-shadow hover:shadow-md ' +
                  (bill.paid
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]/40'
                    : 'border-[#EAECEF] bg-[#FAFBFD]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white ring-1 ring-[#EAECEF]">
                      {billIcon(bill.provider)}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-bold text-[#A50064]">{bill.id}</div>
                      <h3 className="text-sm font-bold text-[#18191B]">{bill.provider}</h3>
                    </div>
                  </div>
                  <span
                    className={
                      'rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase ' +
                      (bill.paid
                        ? 'bg-[#ECFDF5] text-[#047857]'
                        : 'bg-[#FFFBEB] text-[#B45309]')
                    }
                  >
                    {bill.paid ? 'Đã trả' : 'Chờ trả'}
                  </span>
                </div>

                <div className="font-momo-display tnum mt-4 text-2xl text-[#18191B]">
                  {money(bill.amount)}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#EAECEF] bg-white p-2.5 text-xs">
                  <div>
                    <span className="block text-[10.5px] text-[#71717A]">Mã người nhận</span>
                    <code className="font-bold text-[#18191B]">{bill.recipient}</code>
                  </div>
                  <div>
                    <span className="block text-[10.5px] text-[#71717A]">Phiên bản</span>
                    <code className="font-bold text-[#1D4ED8]">v{bill.version}</code>
                  </div>
                </div>

                <p className="mt-3 flex-1 text-xs italic text-[#4B5563]">“{bill.note}”</p>

                {bill.paid ? (
                  <div className="mt-4 rounded-xl bg-[#ECFDF5] py-2 text-center text-xs font-bold text-[#047857]">
                    Đã ghi sổ cái hoàn tất
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onInspectBill(bill)}
                    className="momo-btn-primary mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold"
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
          <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs lg:col-span-4">
            <h2 className="font-momo-display text-lg text-[#18191B]">Phân bổ chi tiêu tháng</h2>
            <p className="mt-1 text-xs text-[#6B7280]">Tóm tắt trực quan theo danh mục</p>

            <div className="mt-5 space-y-4">
              {categoryEntries.map(([cat, amt]) => {
                const pct = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0
                return (
                  <div key={cat}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-bold text-[#18191B]">{cat}</span>
                      <span className="tnum font-bold text-[#A50064]">
                        {money(amt)} <span className="font-normal text-[#71717A]">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#F3F4F6]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#D82D8B]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
              {!categoryEntries.length && (
                <p className="py-8 text-center text-xs text-[#71717A]">
                  Chưa có dữ liệu chi tiêu trong tháng.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs lg:col-span-8">
            <h2 className="font-momo-display text-lg text-[#18191B]">
              Lịch sử giao dịch (Sổ cái ACID)
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Chỉ Executor sau kiểm soát quyền mới được ghi thay đổi số dư
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAECEF] text-[11px] font-bold tracking-wider text-[#71717A] uppercase">
                    <th className="py-2.5 pr-3">Nội dung</th>
                    <th className="py-2.5 pr-3">Danh mục</th>
                    <th className="py-2.5 text-right">Số tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-[#18191B]">{t.description}</div>
                        <div className="font-mono text-[11px] text-[#71717A]">{t.id}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="rounded-full bg-[#FFF0F6] px-2.5 py-0.5 text-xs font-bold text-[#A50064]">
                          {t.category}
                        </span>
                      </td>
                      <td className="tnum py-3 text-right font-bold text-[#18191B]">
                        {money(t.amount)}
                      </td>
                    </tr>
                  ))}
                  {!transactions.length && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-[#71717A]">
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
