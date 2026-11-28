import React, { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Fingerprint, ShieldCheck, X } from 'lucide-react'
import { money } from '../api'
import type { Run } from '../types'
import { FinTrustLogo, MoMoOpenMark } from './FinTrustLogo'

type Props = {
  open: boolean
  run: Run | null
  busy: boolean
  error: string
  onApprove: () => void
  onClose: () => void
}

export function ApprovalModal({ open, run, busy, error, onApprove, onClose }: Props) {
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!open || busy) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  return (
    <AnimatePresence>
      {open && run && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#181016]/50 p-3 backdrop-blur-md sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hitl-title"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[460px] overflow-hidden rounded-[32px] bg-white text-[#1C171A] shadow-[0_28px_70px_rgba(24,12,20,0.28)]"
          >
            {/* Soft MoMo Pink Receipt Header */}
            <div
              style={{
                backgroundImage:
                  'radial-gradient(circle at 85% 15%, rgba(255, 182, 230, 0.45) 0%, transparent 55%), linear-gradient(135deg, #D82D8B 0%, #A50064 100%)',
              }}
              className="relative px-6 pt-6 pb-7 text-white"
            >
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label="Đóng phiếu xác nhận"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/18 text-white transition hover:bg-white/28"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
                  <MoMoOpenMark size={22} color="#FFFFFF" />
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
                  <FinTrustLogo variant="symbol" theme="monochrome-white" size={22} decorative />
                </span>
                <div className="ml-1">
                  <div className="text-[11px] font-bold text-white/85">Phiếu xác nhận 1 chạm</div>
                  <h2 id="hitl-title" className="font-momo-display text-lg leading-tight">
                    Xác nhận thanh toán hóa đơn
                  </h2>
                </div>
              </div>
            </div>

            {/* Electronic Receipt Body */}
            <div className="-mt-3 rounded-t-[24px] bg-white px-6 pt-6 pb-6">
              {/* Highlighted Amount Ticket */}
              <div className="rounded-[24px] bg-[#FDF2F8] px-5 py-5 text-center">
                <div className="text-xs font-semibold text-[#796B73]">Số tiền thanh toán</div>
                <div className="font-momo-display tnum mt-1 text-[34px] leading-tight text-[#A50064]">
                  {money(Number(run.call.arguments.amount || 0))}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold text-[#047857]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Đã đối chiếu khớp 100% hóa đơn gốc</span>
                </div>
              </div>

              {/* Perforated Receipt Details */}
              <dl className="mt-4 divide-y divide-dashed divide-[#EAE2E7] rounded-[22px] bg-[#FAF8FA] px-4.5 text-[13px]">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#6E6068]">Mã hóa đơn</dt>
                  <dd className="font-bold text-[#1C171A]">
                    {String(run.call.arguments.invoice_id || '')}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#6E6068]">Đơn vị thụ hưởng</dt>
                  <dd className="font-extrabold text-[#A50064]">
                    {String(run.call.arguments.recipient || '')}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#6E6068]">Hiệu lực phiếu duyệt</dt>
                  <dd className="font-semibold text-[#1C171A]">Dùng 1 lần · 5 phút</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#6E6068]">Mã niêm phong giao dịch</dt>
                  <dd className="font-mono text-[11.5px] text-[#796B73]">
                    #{run.authorization.action_digest.slice(0, 14)}…
                  </dd>
                </div>
              </dl>

              <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#796B73]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
                <span>Môi trường Ví trải nghiệm — không phát sinh trừ tiền thật.</span>
              </p>

              {error && (
                <div className="mt-3 rounded-2xl bg-[#FFF1F2] px-4 py-2.5 text-xs font-semibold text-[#BE123C] ring-1 ring-[#FECDD3]">
                  {error}
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onClose}
                  className="momo-btn-outline h-12 text-sm"
                >
                  Để sau
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onApprove}
                  className="momo-btn-primary inline-flex h-12 items-center justify-center gap-2 text-sm shadow-[0_10px_24px_rgba(212,42,135,0.28)] disabled:opacity-60"
                >
                  <Fingerprint className="h-4 w-4" />
                  <span>{busy ? 'Đang xử lý…' : 'Xác nhận ngay'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
