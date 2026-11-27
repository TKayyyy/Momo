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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hitl-title"
    >
      <div className="relative w-full max-w-[490px] overflow-hidden rounded-2xl border border-[#574D53] bg-[#1C171A] text-white shadow-2xl">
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
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
              <Fingerprint className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-white/85 uppercase">
                Xác nhận độc lập · Human-in-the-Loop
              </div>
              <h2 id="hitl-title" className="font-momo-display text-lg">
                Xác nhận thanh toán giả lập
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-[#EB2F96]/40 bg-[#292427] px-5 py-4 text-center">
            <div className="text-xs font-semibold text-[#FFA2DF]">Số tiền giao dịch</div>
            <div className="font-momo-display tnum mt-1 text-3xl text-white">
              {money(Number(run.call.arguments.amount || 0))}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4ADE80]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Khớp 100% hóa đơn nguồn đã xác thực
            </div>
          </div>

          <dl className="divide-y divide-[#443B41] rounded-xl border border-[#443B41] bg-[#292427] px-4 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#A69BA2]">Mã hóa đơn</dt>
              <dd className="font-mono font-bold text-white">
                {String(run.call.arguments.invoice_id || '')}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#A69BA2]">Người nhận</dt>
              <dd className="font-mono font-bold text-[#FFA2DF]">
                {String(run.call.arguments.recipient || '')}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#A69BA2]">Tiền tệ</dt>
              <dd className="font-bold text-white">{String(run.call.arguments.currency || 'VND')}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-[#A69BA2]">Băm SHA-256</dt>
              <dd className="font-mono text-xs text-[#D6D1D4]">
                {run.authorization.action_digest.slice(0, 22)}…
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#59B4FF]/30 bg-[#59B4FF]/10 p-3.5 text-xs leading-relaxed text-[#8ED0FF]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Phê duyệt gắn chặt mã băm hành động trên, có hiệu lực <strong>5 phút</strong> và chỉ
              dùng <strong>đúng 1 lần</strong>. Đây là ví Sandbox — không có tiền thật được chuyển.
            </span>
          </div>

          {error && (
            <div className="rounded-lg border border-[#EB2F96]/50 bg-[#EB2F96]/15 px-3.5 py-2.5 text-xs font-semibold text-[#FFA2DF]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="h-11 rounded-lg border border-[#574D53] bg-[#292427] text-sm font-bold text-white transition hover:bg-[#443B41]"
            >
              Hủy giao dịch
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onApprove}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#EB2F96] text-sm font-bold text-white transition-colors hover:bg-[#D42A87] disabled:opacity-60"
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
