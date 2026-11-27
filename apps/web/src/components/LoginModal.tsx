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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18191B]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-[#EAECEF] bg-white text-[#18191B] shadow-[0_24px_64px_rgba(24,25,27,0.22)]">
        <div className="relative border-b border-[#F5DCEB] bg-gradient-to-br from-[#FFF4F9] to-white px-6 py-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-4 top-4 rounded-full bg-white p-1.5 text-[#71717A] ring-1 ring-[#EAECEF] transition hover:bg-[#FFF0F6] hover:text-[#A50064]"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="space-y-2.5">
            <BrandLogo size="sm" />
            <h2 id="login-modal-title" className="font-momo-display text-lg text-[#18191B]">
              Đăng nhập Ví trải nghiệm Sandbox
            </h2>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#4B5563]">
              <UserCheck className="h-3.5 w-3.5 text-[#D82D8B]" />
              <span>Vào nhanh 1 chạm dành cho Ban Giám Khảo:</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => onQuickLogin('demo')}
                className="flex flex-col items-start rounded-2xl border border-[#F3C8DF] bg-[#FFF5FA] px-3.5 py-3 text-left transition hover:border-[#D82D8B] hover:shadow-xs"
              >
                <span className="text-xs font-bold text-[#A50064]">Minh · Ví demo</span>
                <span className="mt-0.5 text-[11px] text-[#4B5563]">5.000.000₫ · INV-123, 124</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onQuickLogin('linh')}
                className="flex flex-col items-start rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] px-3.5 py-3 text-left transition hover:border-[#D82D8B] hover:bg-[#FFF5FA]"
              >
                <span className="text-xs font-bold text-[#18191B]">Linh · Ví đối chứng</span>
                <span className="mt-0.5 text-[11px] text-[#4B5563]">5.000.000₫ · INV-999</span>
              </button>
            </div>
          </div>

          <div className="relative mb-5 flex items-center">
            <div className="flex-grow border-t border-[#EAECEF]" />
            <span className="mx-3 shrink text-[11px] font-semibold text-[#71717A]">
              hoặc nhập tài khoản Sandbox
            </span>
            <div className="flex-grow border-t border-[#EAECEF]" />
          </div>

          <form onSubmit={onSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5563]">Tên đăng nhập</label>
              <input
                value={username}
                onChange={(e) => onUsernameChange(e.target.value)}
                autoComplete="username"
                className="w-full rounded-xl border border-[#EAECEF] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#18191B] transition focus:border-[#D82D8B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5563]">Mật khẩu</label>
              <input
                type="password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#EAECEF] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#18191B] transition focus:border-[#D82D8B] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#BE123C]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="momo-btn-primary h-11 w-full rounded-xl text-sm font-bold disabled:opacity-60"
            >
              {busy ? 'Đang đăng nhập…' : 'Vào Phòng Kiểm Thử AI'}
            </button>
          </form>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#EAECEF] bg-[#F8F9FB] p-3 text-[11px] leading-relaxed text-[#4B5563]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D82D8B]" />
            <span>
              Tài khoản mẫu: <code className="font-bold text-[#18191B]">demo</code> hoặc{' '}
              <code className="font-bold text-[#18191B]">linh</code> · Mật khẩu:{' '}
              <code className="font-bold text-[#18191B]">FinTrustDemo!2026</code>.
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
