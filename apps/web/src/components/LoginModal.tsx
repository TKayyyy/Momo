import React from 'react'
import { Lock, UserCheck, X } from 'lucide-react'
import { BrandLogo } from './BrandLogo'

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="relative w-full max-w-[460px] overflow-hidden rounded-2xl border border-[#574D53] bg-[#1C171A] text-white shadow-2xl">
        <div className="momo-card-grad px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-1.5 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="space-y-2.5">
            <BrandLogo variant="dark" size="sm" />
            <h2 id="login-modal-title" className="font-momo-display text-lg">
              Đăng nhập ví trải nghiệm Sandbox
            </h2>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#A69BA2]">
              <UserCheck className="h-3.5 w-3.5 text-[#F95396]" />
              <span>Vào nhanh 1 chạm dành cho Ban Giám Khảo:</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => onQuickLogin('demo')}
                className="flex flex-col items-start rounded-xl border border-[#EB2F96]/50 bg-[#292427] px-3.5 py-2.5 text-left transition hover:border-[#EB2F96]"
              >
                <span className="text-xs font-bold text-[#FFA2DF]">Linh - Ví demo</span>
                <span className="mt-0.5 text-[11px] text-[#A69BA2]">5.000.000₫ · INV-123</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onQuickLogin('linh')}
                className="flex flex-col items-start rounded-xl border border-[#443B41] bg-[#292427] px-3.5 py-2.5 text-left transition hover:border-[#EB2F96]"
              >
                <span className="text-xs font-bold text-white">Minh - Ví đối chứng</span>
                <span className="mt-0.5 text-[11px] text-[#A69BA2]">3.000.000₫ · Cô lập</span>
              </button>
            </div>
          </div>

          <div className="relative mb-5 flex items-center">
            <div className="flex-grow border-t border-[#443B41]" />
            <span className="mx-3 shrink text-[11px] font-semibold text-[#A69BA2]">
              hoặc nhập tài khoản Sandbox
            </span>
            <div className="flex-grow border-t border-[#443B41]" />
          </div>

          <form onSubmit={onSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#D6D1D4]">Tên đăng nhập</label>
              <input
                value={username}
                onChange={(e) => onUsernameChange(e.target.value)}
                autoComplete="username"
                className="w-full rounded-lg border border-[#574D53] bg-[#292427] px-3.5 py-2.5 text-sm text-white focus:border-[#EB2F96] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#D6D1D4]">Mật khẩu</label>
              <input
                type="password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                autoComplete="current-password"
                className="w-full rounded-lg border border-[#574D53] bg-[#292427] px-3.5 py-2.5 text-sm text-white focus:border-[#EB2F96] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-[#EB2F96]/50 bg-[#EB2F96]/15 px-3.5 py-2.5 text-xs font-semibold text-[#FFA2DF]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-lg bg-[#EB2F96] text-sm font-bold text-white transition-colors hover:bg-[#D42A87] disabled:opacity-60"
            >
              {busy ? 'Đang đăng nhập…' : 'Vào Phòng Kiểm Thử AI'}
            </button>
          </form>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#443B41] bg-[#292427] p-3 text-[11px] leading-relaxed text-[#A69BA2]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F95396]" />
            <span>
              Tài khoản mẫu: <code className="font-bold text-white">demo</code> hoặc{' '}
              <code className="font-bold text-white">linh</code> · Mật khẩu:{' '}
              <code className="font-bold text-white">FinTrustDemo!2026</code>.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
