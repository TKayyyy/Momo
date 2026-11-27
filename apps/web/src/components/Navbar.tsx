import React from 'react'
import {
  Activity,
  Cpu,
  Home,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
  Wallet as WalletIcon,
} from 'lucide-react'
import { money } from '../api'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'

type Props = {
  activeTab: TabKey
  user: UserInfo | null
  wallet: Wallet | null
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
  onOpenLogin: () => void
  onLogout: () => void
}

const NAV_TABS: { key: TabKey; label: string; short: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'home', label: 'Trang chủ', short: 'Trang chủ', icon: Home },
  { key: 'lab', label: 'Trợ thủ AI Lab', short: 'AI Lab', icon: Sparkles },
  { key: 'wallet', label: 'Ví & Tài chính', short: 'Ví', icon: WalletIcon },
  { key: 'events', label: 'An toàn & Nhật ký', short: 'Nhật ký', icon: Activity },
  { key: 'model', label: 'Công nghệ & TechDay', short: 'Mô hình', icon: Cpu },
]

export function Navbar({
  activeTab,
  user,
  wallet,
  meta,
  onSelectTab,
  onOpenLogin,
  onLogout,
}: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#E4E5E7] bg-white/95 backdrop-blur-md">
      {/* Subtle MoMo top bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#A50064] via-[#EB2F96] to-[#9937E6]" />

      <div className="mx-auto flex h-[66px] max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Authentic MoMo-style rounded square brand mark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D42A87] via-[#A50064] to-[#8B104E] text-white shadow-md shadow-[#A50064]/25 transition-transform group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[16px] font-extrabold tracking-tight text-[#A50064]">FINTRUST</span>
              <span className="rounded-md bg-[#FEF1F9] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#D42A87] ring-1 ring-[#FECCED]">
                AI
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-[#61646B] sm:block">
              MoMo TechDay 2026 · IT Du Ký
            </p>
          </div>
        </button>

        {/* Center horizontal navigation (desktop) */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
          {NAV_TABS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectTab(key)}
                className={
                  'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-all ' +
                  (isActive
                    ? 'bg-[#FEF1F9] text-[#A50064] ring-1 ring-[#FECCED]'
                    : 'text-[#303236] hover:bg-[#F2F2F3] hover:text-[#A50064]')
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <span
            className={
              'hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold xl:inline-flex ' +
              (meta?.detector.ready
                ? 'bg-[#F1FCF3] text-[#16A34A] ring-1 ring-[#C0F2CC]'
                : 'bg-[#FFF8EC] text-[#D19500] ring-1 ring-[#FFE39C]')
            }
          >
            <span
              className={
                'h-2 w-2 rounded-full ' +
                (meta?.detector.ready ? 'bg-[#16A34A]' : 'bg-[#D19500]')
              }
            />
            {meta?.detector.ready ? 'ML Core sẵn sàng' : 'Đang khởi động ML'}
          </span>

          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-[#E4E5E7] bg-[#FAFAFA] py-1 pl-1.5 pr-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A50064] text-xs font-extrabold text-white">
                {user.name[0]}
              </div>
              <div className="hidden leading-tight sm:block">
                <div className="text-xs font-bold text-[#18191B]">{user.name}</div>
                {wallet && (
                  <div className="tnum text-[11px] font-bold text-[#A50064]">
                    {money(wallet.balance)}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Đăng xuất"
                className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#FEF1F9] px-2.5 py-1 text-xs font-bold text-[#A50064] transition hover:bg-[#A50064] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Thoát</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="momo-btn-grad inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#A50064]/20 transition hover:shadow-lg sm:text-[13px]"
            >
              <LogIn className="h-4 w-4" />
              <span>Đăng nhập Sandbox</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet compact navigation strip */}
      <nav
        aria-label="Điều hướng di động"
        className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[#F2F2F3] bg-white px-2 py-1.5 lg:hidden"
      >
        {NAV_TABS.map(({ key, short, icon: Icon }) => {
          const isActive = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={
                'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-bold whitespace-nowrap transition ' +
                (isActive ? 'bg-[#FEF1F9] text-[#A50064]' : 'text-[#61646B] hover:bg-[#F2F2F3]')
              }
            >
              <Icon className="h-4 w-4" />
              <span>{short}</span>
            </button>
          )
        })}
      </nav>
    </header>
  )
}
