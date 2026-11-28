import React, { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sparkles, Wallet, X } from 'lucide-react'
import { FinTrustLogo } from './FinTrustLogo'

type Props = {
  open: boolean
  username: string
  password: string
  busy: boolean
  error: string
  onUsernameChange: (v: string) => void
  onPasswordChange: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
  onQuickLogin: (account: 'demo' | 'linh') => void
  onClose: () => void
}

export function LoginModal({
  open,
  username,
  password,
  busy,
  error,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  onQuickLogin,
  onClose,
}: Props) {
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181016]/50 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[440px] overflow-hidden rounded-[32px] bg-white text-[#1C171A] shadow-[0_28px_70px_rgba(24,12,20,0.25)]"
          >
            <div className="relative bg-gradient-to-b from-[#FDF0F8] to-white px-6 pt-6 pb-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#574D53] shadow-2xs transition hover:bg-[#FEE5F6] hover:text-[#A50064]"
              >
                <X className="h-4 w-4" />
              </button>

              <FinTrustLogo variant="horizontal" size={28} showMoMoLockup />
              <h2
                id="login-modal-title"
                className="font-momo-display mt-3 text-2xl text-[#1C171A]"
              >
                Chọn Ví mẫu để trải nghiệm
              </h2>
              <p className="mt-1 text-xs text-[#6E6068]">
                Mỗi tài khoản có số dư và hóa đơn riêng biệt để bạn tự do thử nghiệm.
              </p>
            </div>

            <div className="px-6 pt-2 pb-6">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onQuickLogin('demo')}
                  className="group flex flex-col items-start rounded-[22px] bg-[#FDF1F8] p-4 text-left ring-1 ring-[#F5C6E3] transition hover:-translate-y-0.5 hover:ring-[#D42A87]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#D42A87] shadow-2xs">
                    <Wallet className="h-4 w-4" />
                  </span>
                  <span className="mt-2.5 text-[13px] font-extrabold text-[#A50064]">
                    Ví của Minh
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#6E6068]">
                    5.000.000 ₫ · Hóa đơn Điện, Mạng
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onQuickLogin('linh')}
                  className="group flex flex-col items-start rounded-[22px] bg-[#FAF7F9] p-4 text-left ring-1 ring-[#ECE4E9] transition hover:-translate-y-0.5 hover:bg-[#FDF1F8] hover:ring-[#D42A87]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#574D53] shadow-2xs group-hover:text-[#D42A87]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="mt-2.5 text-[13px] font-extrabold text-[#1C171A]">
                    Ví của Linh
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#6E6068]">
                    5.000.000 ₫ · Tài khoản đối chứng
                  </span>
                </button>
              </div>

              <div className="relative my-5 flex items-center">
                <div className="grow border-t border-[#EFE9ED]" />
                <span className="mx-3 shrink text-[11px] font-medium text-[#8C7E86]">
                  hoặc đăng nhập thủ công
                </span>
                <div className="grow border-t border-[#EFE9ED]" />
              </div>

              <form onSubmit={onSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#443B41]">
                    Tên tài khoản
                  </label>
                  <input
                    value={username}
                    onChange={(e) => onUsernameChange(e.target.value)}
                    autoComplete="username"
                    placeholder="demo hoặc linh"
                    className="momo-input h-11 w-full rounded-2xl bg-[#FAF8FA] px-3.5 text-sm focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#443B41]">Mật khẩu</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    autoComplete="current-password"
                    className="momo-input h-11 w-full rounded-2xl bg-[#FAF8FA] px-3.5 text-sm focus:bg-white"
                  />
                </div>

                {error && (
                  <div className="rounded-2xl bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#BE123C]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="momo-btn-primary mt-1 h-12 w-full text-sm disabled:opacity-60"
                >
                  {busy ? 'Đang mở Ví…' : 'Mở không gian Demo'}
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
