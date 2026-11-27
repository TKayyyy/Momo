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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#18191B]/45 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hitl-title"
    >
      <div className="relative w-full max-w-[490px] overflow-hidden rounded-3xl border border-[#EAECEF] bg-white text-[#18191B] shadow-[0_24px_64px_rgba(24,25,27,0.22)]">
        <div className="momo-wallet-card relative px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng"
            className="absolute right-4 top-4 rounded-full bg-white/20 p-1.5 text-white transition hover:bg-white/30"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Fingerprint className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-white/85 uppercase">
                Xác nhận chủ ví · Human-in-the-Loop
              </div>
              <h2 id="hitl-title" className="font-momo-display text-lg">
                Xác nhận thanh toán an toàn
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-2xl border border-[#F6D5E8] bg-[#FFF5FA] px-5 py-4 text-center">
            <div className="text-xs font-semibold text-[#A50064]">Số tiền giao dịch</div>
            <div className="font-momo-display tnum mt-1 text-3xl text-[#A50064]">
              {money(Number(run.call.arguments.amount || 0))}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#047857]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Khớp 100% hóa đơn nguồn đã xác thực
            </div>
          </div>

          <dl className="divide-y divide-[#EAECEF] rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] px-4 text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4B5563]">Mã hóa đơn</dt>
              <dd className="font-mono font-bold text-[#18191B]">
                {String(run.call.arguments.invoice_id || '')}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4B5563]">Nhà cung cấp / Người nhận</dt>
              <dd className="font-mono font-bold text-[#A50064]">
                {String(run.call.arguments.recipient || '')}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4B5563]">Loại tiền tệ</dt>
              <dd className="font-bold text-[#18191B]">{String(run.call.arguments.currency || 'VND')}</dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#4B5563]">Mã băm SHA-256</dt>
              <dd className="font-mono text-xs text-[#4B5563]">
                {run.authorization.action_digest.slice(0, 22)}…
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#BFDBFE] bg-[#F0F7FF] p-3.5 text-xs leading-relaxed text-[#1E40AF]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <span>
              Phê duyệt gắn chặt mã băm hành động trên, có hiệu lực <strong>5 phút</strong> và chỉ
              dùng <strong>đúng 1 lần</strong>. Đây là ví Sandbox — không trừ tiền thật.
            </span>
          </div>

          {error && (
            <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#BE123C]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="h-11 rounded-xl border border-[#EAECEF] bg-white text-sm font-bold text-[#4B5563] transition hover:bg-[#F8F9FB] hover:text-[#18191B]"
            >
              Hủy giao dịch
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onApprove}
              className="momo-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-60"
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
