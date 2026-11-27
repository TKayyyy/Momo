import React from 'react'
import { Lock, ShieldCheck, UserCheck, X } from 'lucide-react'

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
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="relative w-full max-w-[460px] overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="momo-card-grad px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-white/80 uppercase">
                MoMo TechDay 2026 · Sandbox
              </div>
              <h2 id="login-modal-title" className="text-lg font-extrabold">
                Đăng nhập ví trải nghiệm
              </h2>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* 1-click quick login for judges */}
          <div className="mb-5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#61646B]">
              <UserCheck className="h-3.5 w-3.5 text-[#A50064]" />
              <span>Vào nhanh 1 chạm dành cho Ban Giám Khảo:</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => onQuickLogin('demo')}
                className="rounded-2xl border border-[#FECCED] bg-[#FEF1F9] px-3 py-2.5 text-left transition hover:border-[#A50064] hover:bg-[#FEE5F6]"
              >
                <div className="text-sm font-extrabold text-[#A50064]">demo · Minh</div>
                <div className="text-[11px] text-[#61646B]">Ví 5.000.000₫ · 2 hóa đơn</div>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onQuickLogin('linh')}
                className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] px-3 py-2.5 text-left transition hover:border-[#A50064] hover:bg-[#FEF1F9]"
              >
                <div className="text-sm font-extrabold text-[#18191B]">linh · Linh</div>
                <div className="text-[11px] text-[#61646B]">Test cô lập chủ sở hữu</div>
              </button>
            </div>
          </div>

          <div className="relative mb-4 flex items-center justify-center">
            <div className="w-full border-t border-[#E4E5E7]" />
            <span className="bg-white px-3 text-[11px] font-semibold text-[#94979E]">hoặc nhập tài khoản</span>
            <div className="w-full border-t border-[#E4E5E7]" />
          </div>

          <form onSubmit={onSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#303236]">Tài khoản</label>
              <input
                autoComplete="username"
                value={username}
                onChange={(e) => onUsernameChange(e.target.value)}
                required
                className="w-full rounded-xl border border-[#D7D8DB] px-3.5 py-2.5 text-sm text-[#18191B] focus:border-[#A50064] focus:outline-none focus:ring-2 focus:ring-[#FEE5F6]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#303236]">Mật khẩu</label>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                required
                className="w-full rounded-xl border border-[#D7D8DB] px-3.5 py-2.5 text-sm text-[#18191B] focus:border-[#A50064] focus:outline-none focus:ring-2 focus:ring-[#FEE5F6]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#FFC8CB] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#C0151E]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="momo-btn-grad w-full rounded-2xl py-3 text-sm font-extrabold text-white shadow-md shadow-[#A50064]/20 transition disabled:opacity-60"
            >
              {busy ? 'Đang đăng nhập…' : 'Đăng nhập vào Sandbox'}
            </button>
          </form>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#FAFAFA] px-3 py-2 text-[11px] text-[#61646B]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#A50064]" />
            <span>
              Mật khẩu mặc định: <code className="font-semibold text-[#18191B]">FinTrustDemo!2026</code> · Tiền giả lập 100%.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
