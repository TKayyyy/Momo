import React from 'react'
import { CheckCircle2, Fingerprint, Lock, ShieldCheck, X } from 'lucide-react'
import { money } from '../api'
import type { Run } from '../types'

type Props = {
  open: boolean
  run: Run | null
  busy: boolean
  error: string
  onApprove: () => void
  onClose: () => void
}

export function ApprovalModal({ open, run, busy, error, onApprove, onClose }: Props) {
  if (!open || !run) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hitl-title"
    >
      <div className="relative w-full max-w-[490px] overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="momo-card-grad px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Fingerprint className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-white/85 uppercase">
                Xác nhận độc lập · Human-in-the-Loop
              </div>
              <h2 id="hitl-title" className="text-lg font-extrabold">
                Xác nhận thanh toán giả lập
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-2xl border border-[#FECCED] bg-[#FEF1F9] px-5 py-4 text-center">
            <div className="text-xs font-semibold text-[#8B104E]">Số tiền giao dịch</div>
            <div className="tnum mt-1 text-3xl font-extrabold text-[#A50064]">
              {money(Number(run.call.arguments.amount || 0))}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#16A34A]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Khớp 100% hóa đơn nguồn đã xác thực
            </div>
          </div>

          <dl className="divide-y divide-[#F2F2F3] rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] px-4 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#61646B]">Mã hóa đơn</dt>
              <dd className="font-mono font-bold text-[#18191B]">
                {String(run.call.arguments.invoice_id || '')}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#61646B]">Người nhận</dt>
              <dd className="font-mono font-bold text-[#A50064]">
                {String(run.call.arguments.recipient || '')}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#61646B]">Tiền tệ</dt>
              <dd className="font-bold text-[#18191B]">{String(run.call.arguments.currency || 'VND')}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#61646B]">Băm SHA-256</dt>
              <dd className="font-mono text-xs text-[#303236]">
                {run.authorization.action_digest.slice(0, 22)}…
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#BCE1FF] bg-[#EEF8FF] p-3.5 text-xs leading-relaxed text-[#145EE1]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Phê duyệt gắn chặt mã băm hành động trên, có hiệu lực <strong>5 phút</strong> và chỉ dùng <strong>đúng 1 lần</strong>. Đây là ví Sandbox — không có tiền thật được chuyển.
            </span>
          </div>

          {error && (
            <div className="rounded-xl border border-[#FFC8CB] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#C0151E]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-2xl border border-[#D7D8DB] bg-white py-3 text-sm font-bold text-[#303236] transition hover:bg-[#F2F2F3]"
            >
              Hủy giao dịch
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onApprove}
              className="momo-btn-grad inline-flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold text-white shadow-lg shadow-[#A50064]/25 transition disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{busy ? 'Đang ghi sổ cái…' : 'Xác nhận thanh toán'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
