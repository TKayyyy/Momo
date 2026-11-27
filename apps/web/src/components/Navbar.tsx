import React from 'react'
import { LogOut, ShieldCheck, Sparkles } from 'lucide-react'
import { money } from '../api'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'

type Props = {
  activeTab: TabKey
  user: UserInfo | null
  wallet: Wallet | null
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
  onOpenLogin: () => void
  onQuickDemo: () => void
  onLogout: () => void
}

// Mirrors real momo.vn/an-toan-bao-mat clean unboxed top links
const NAV_LINKS: { key: TabKey; label: string; short: string }[] = [
  { key: 'home', label: 'Giải pháp Bảo mật', short: 'Bảo mật' },
  { key: 'assistant', label: 'Trợ thủ AI', short: 'Trợ thủ AI' },
  { key: 'threats', label: 'Tình huống Cảnh giác', short: 'Cảnh giác' },
  { key: 'wallet', label: 'Ví & Hóa đơn', short: 'Ví' },
  { key: 'events', label: 'Nhật ký Audit', short: 'Audit' },
  { key: 'model', label: 'Công nghệ & TechDay', short: 'Công nghệ' },
]

export function Navbar({
  activeTab,
  user,
  wallet,
  meta,
  onSelectTab,
  onOpenLogin,
  onQuickDemo,
  onLogout,
}: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#EFEFEF] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[66px] max-w-[1260px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: 1:1 momo.vn/an-toan-bao-mat square pink logo + pink-outlined Shield pill */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 flex-col items-center justify-center rounded-xl bg-[#A50064] leading-none text-white shadow-sm transition-transform group-hover:scale-105">
            <span className="text-[11px] font-black tracking-tight">FIN</span>
            <span className="text-[10px] font-extrabold tracking-tight text-[#FFA2DF]">AI</span>
          </div>

          <span className="hidden h-6 w-px bg-[#E4E5E7] sm:block" />

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2A8D0] bg-[#FFF7FB] px-2.5 py-1 text-[#A50064]">
            <ShieldCheck className="h-4 w-4 text-[#D82D8B]" strokeWidth={2.4} />
            <div className="leading-[1.08]">
              <div className="text-[11px] font-extrabold">An toàn</div>
              <div className="text-[10.5px] font-bold text-[#D82D8B]">Bảo mật AI</div>
            </div>
          </div>
        </button>

        {/* Center: Clean airy momo.vn navigation links (zero boxy clutter) */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map(({ key, label }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectTab(key)}
                className={
                  'relative rounded-lg px-3 py-2 text-[13.5px] font-bold transition-colors ' +
                  (active
                    ? 'text-[#D82D8B]'
                    : 'text-[#18191B] hover:bg-[#FEF1F9] hover:text-[#A50064]')
                }
              >
                {label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[15px] h-[3px] rounded-full bg-[#D82D8B]" />
                )}
              </button>
            )
          })}
        </nav>

        {/* Right: Signature MoMo Magenta CTA button (like "Báo cáo lừa đảo" in screenshot!) */}
        <div className="flex items-center gap-2.5">
          {user && (
            <div className="hidden items-center gap-2 rounded-full border border-[#E4E5E7] bg-[#FAFAFA] py-1 pl-1.5 pr-2.5 md:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A50064] text-[11px] font-extrabold text-white">
                {user.name[0]}
              </span>
              <div className="leading-tight">
                <div className="text-[11px] font-bold text-[#18191B]">{user.name}</div>
                {wallet && (
                  <div className="tnum text-[10.5px] font-extrabold text-[#A50064]">
                    {money(wallet.balance)}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Đăng xuất"
                className="ml-1 rounded-full p-1 text-[#797D86] transition hover:bg-[#FEE5F6] hover:text-[#A50064]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => (user ? onSelectTab('lab') : onQuickDemo())}
            className={
              'inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition sm:text-[13px] ' +
              (activeTab === 'lab'
                ? 'bg-[#A50064] ring-2 ring-[#FFA2DF]'
                : 'bg-[#D82D8B] hover:bg-[#A50064]')
            }
          >
            <Sparkles className="h-4 w-4" />
            <span>{user ? 'Phòng Kiểm Thử AI' : 'Thử Demo ngay'}</span>
            {meta?.detector.ready && (
              <span className="ml-0.5 h-2 w-2 rounded-full bg-[#4ADE80]" title="ML đang sẵn sàng" />
            )}
          </button>

          {!user && (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden rounded-xl border border-[#E4E5E7] bg-white px-3 py-2 text-xs font-bold text-[#303236] transition hover:border-[#D82D8B] hover:text-[#A50064] sm:inline-flex"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>

      {/* Tablet & Mobile sub-navigation bar */}
      <nav
        aria-label="Điều hướng rút gọn"
        className="flex items-center gap-1 overflow-x-auto border-t border-[#F2F2F3] bg-white px-3 py-1.5 xl:hidden"
      >
        {NAV_LINKS.map(({ key, short }) => {
          const active = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ' +
                (active
                  ? 'bg-[#FEF1F9] text-[#A50064] ring-1 ring-[#FECCED]'
                  : 'text-[#494B50] hover:bg-[#F2F2F3]')
              }
            >
              {short}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => (user ? onSelectTab('lab') : onQuickDemo())}
          className={
            'shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold transition ' +
            (activeTab === 'lab'
              ? 'bg-[#A50064] text-white'
              : 'bg-[#FEF1F9] text-[#D82D8B]')
          }
        >
          ★ AI Lab
        </button>
      </nav>
    </header>
  )
}
