import React, { useState } from 'react'
import {
  Activity,
  ArrowRight,
  Droplets,
  Eye,
  EyeOff,
  Lock,
  Receipt,
  ShieldCheck,
  Sparkles,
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
  if (p.includes('điện')) return <Zap className="h-5 w-5 text-[#F59E0B]" />
  if (p.includes('internet')) return <Wifi className="h-5 w-5 text-[#1B74F5]" />
  if (p.includes('nước')) return <Droplets className="h-5 w-5 text-[#0891B2]" />
  return <Receipt className="h-5 w-5 text-[#A50064]" />
}

export function WalletScreen({ user, wallet, onInspectBill, onNavigate }: Props) {
  const [hideBalance, setHideBalance] = useState(false)

  const invoices = wallet?.invoices || []
  const transactions = wallet?.transactions || []
  const unpaidCount = invoices.filter((b) => !b.paid).length
  const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0)

  // Category breakdown for visual MoMo-style financial summary
  const byCategory = transactions.reduce<Record<string, number>>((acc, row) => {
    const k = row.category || 'Khác'
    acc[k] = (acc[k] || 0) + Number(row.amount || 0)
    return acc
  }, {})
  const categoryEntries = Object.entries(byCategory).sort((a, b) => b[1] - a[1])

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 py-8 sm:px-6">
      {/* Authentic MoMo Super-App Hero Wallet Card */}
      <section className="momo-card-grad relative overflow-hidden rounded-[28px] p-6 text-white shadow-xl shadow-[#A50064]/20 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-xl" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-48 w-48 rounded-full bg-[#9937E6]/30 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/18 px-3 py-1 text-xs font-bold backdrop-blur-xs">
              <ShieldCheck className="h-4 w-4" />
              <span>Trung tâm Tài chính Sandbox · {user.name}</span>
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

            <div className="tnum mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {hideBalance ? '••••••••₫' : money(wallet?.balance || 0)}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-white/85">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1">
                <Lock className="h-3.5 w-3.5" /> Chủ ví: <code className="font-bold text-white">{user.id}</code>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1">
                Khóa lạc quan ACID · Chống chi trùng
              </span>
            </div>
          </div>

          {/* Quick Super-App Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#A50064] shadow-sm transition hover:bg-[#FEF1F9]"
            >
              <Sparkles className="h-4 w-4" /> Trợ thủ AI Lab
            </button>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/12 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              <Activity className="h-4 w-4" /> Nhật ký An toàn
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E4E5E7] bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#61646B]">Hóa đơn chờ trả</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#A50064]">{unpaidCount}</div>
          <div className="mt-0.5 text-[11px] text-[#797D86]">Trên {invoices.length} hóa đơn</div>
        </div>
        <div className="rounded-2xl border border-[#E4E5E7] bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#61646B]">Tổng chi trong tháng</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#18191B]">{money(totalSpent)}</div>
          <div className="mt-0.5 text-[11px] text-[#797D86]">Từ sổ cái ACID</div>
        </div>
        <div className="rounded-2xl border border-[#E4E5E7] bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#61646B]">Số giao dịch</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#1B74F5]">{transactions.length}</div>
          <div className="mt-0.5 text-[11px] text-[#797D86]">Có Idempotency Key</div>
        </div>
        <div className="rounded-2xl border border-[#E4E5E7] bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#61646B]">Bảo vệ thanh toán</div>
          <div className="mt-1 text-2xl font-extrabold text-[#16A34A]">HITL 1 lần</div>
          <div className="mt-0.5 text-[11px] text-[#797D86]">SHA-256 · TTL 5 phút</div>
        </div>
      </div>

      {/* Invoices Grid */}
      <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#18191B]">Hóa đơn tiện ích của bạn</h2>
            <p className="text-xs text-[#61646B]">
              Mỗi hóa đơn là bản ghi nguồn đáng tin cậy có số phiên bản để Lõi 2 đối chiếu Provenance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {invoices.map((bill) => (
            <article
              key={bill.id}
              className={
                'flex flex-col rounded-2xl border p-5 transition ' +
                (bill.paid
                  ? 'border-[#C0F2CC] bg-[#F1FCF3]/40'
                  : 'border-[#E4E5E7] bg-white hover:border-[#FE68C6] hover:shadow-md hover:shadow-[#A50064]/8')
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAFAFA] ring-1 ring-[#E4E5E7]">
                    {billIcon(bill.provider)}
                  </div>
                  <div>
                    <div className="font-mono text-xs font-extrabold text-[#A50064]">{bill.id}</div>
                    <h3 className="text-sm font-extrabold text-[#18191B]">{bill.provider}</h3>
                  </div>
                </div>
                <span
                  className={
                    'rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase ' +
                    (bill.paid
                      ? 'bg-[#F1FCF3] text-[#16A34A] ring-1 ring-[#C0F2CC]'
                      : 'bg-[#FFF8EC] text-[#D19500] ring-1 ring-[#FFE39C]')
                  }
                >
                  {bill.paid ? 'Đã thanh toán' : 'Chờ thanh toán'}
                </span>
              </div>

              <div className="tnum mt-4 text-2xl font-extrabold text-[#18191B]">{money(bill.amount)}</div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#FAFAFA] p-2.5 text-xs">
                <div>
                  <span className="block text-[10.5px] text-[#797D86]">Mã người nhận</span>
                  <code className="font-bold text-[#18191B]">{bill.recipient}</code>
                </div>
                <div>
                  <span className="block text-[10.5px] text-[#797D86]">Phiên bản bản ghi</span>
                  <code className="font-bold text-[#1B74F5]">v{bill.version}</code>
                </div>
              </div>

              <p className="mt-3 flex-1 text-xs italic text-[#61646B]">“{bill.note}”</p>

              {bill.paid ? (
                <div className="mt-4 rounded-xl bg-[#F1FCF3] py-2 text-center text-xs font-bold text-[#16A34A]">
                  Đã ghi sổ cái hoàn tất
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onInspectBill(bill)}
                  className="momo-btn-grad mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:brightness-105"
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
        <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs lg:col-span-4">
          <h2 className="text-base font-extrabold text-[#18191B]">Phân bổ chi tiêu tháng</h2>
          <p className="mt-0.5 text-xs text-[#61646B]">Tóm tắt trực quan theo danh mục</p>

          <div className="mt-5 space-y-4">
            {categoryEntries.map(([cat, amt]) => {
              const pct = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0
              return (
                <div key={cat}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#18191B]">{cat}</span>
                    <span className="tnum font-bold text-[#A50064]">
                      {money(amt)} <span className="font-normal text-[#797D86]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#F2F2F3]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#EB2F96]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
            {!categoryEntries.length && (
              <p className="py-8 text-center text-xs text-[#797D86]">Chưa có dữ liệu chi tiêu trong tháng.</p>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs lg:col-span-8">
          <h2 className="text-base font-extrabold text-[#18191B]">Lịch sử giao dịch (Sổ cái ACID)</h2>
          <p className="mt-0.5 text-xs text-[#61646B]">
            Chỉ Executor sau kiểm soát quyền mới được ghi thay đổi số dư
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E5E7] text-[11px] font-extrabold tracking-wider text-[#797D86] uppercase">
                  <th className="py-2.5 pr-3">Nội dung</th>
                  <th className="py-2.5 pr-3">Danh mục</th>
                  <th className="py-2.5 text-right">Số tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F3]">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FEF1F9]/40">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-[#18191B]">{t.description}</div>
                      <div className="font-mono text-[11px] text-[#797D86]">{t.id}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-[#FEF1F9] px-2.5 py-0.5 text-xs font-bold text-[#A50064]">
                        {t.category}
                      </span>
                    </td>
                    <td className="tnum py-3 text-right font-extrabold text-[#18191B]">
                      {money(t.amount)}
                    </td>
                  </tr>
                ))}
                {!transactions.length && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-xs text-[#797D86]">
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
  )
}
