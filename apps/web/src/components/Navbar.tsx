import React, { useEffect, useState } from 'react'
import {
  ArrowLeftRight,
  Compass,
  FlaskConical,
  LogOut,
  Menu,
  ScanSearch,
  ScrollText,
  Wallet as WalletIcon,
  X,
} from 'lucide-react'
import { money } from '../api'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'
import { BrandLogo } from './BrandLogo'

type Props = {
  activeTab: TabKey
  user: UserInfo | null
  wallet: Wallet | null
  meta: MetaInfo | null
  busy?: boolean
  onSelectTab: (tab: TabKey) => void
  onStartTour: () => void
  onOpenLogin: () => void
  onQuickDemo: () => void
  onSwitchAccount?: (account: 'demo' | 'linh') => void
  onLogout: () => void
}

const MAIN_NAV: {
  key: TabKey
  label: string
  match: TabKey[]
}[] = [
    { key: 'home', label: 'Tổng quan', match: ['home', 'assistant', 'finance'] },
    { key: 'brief', label: 'Đề bài & Giải pháp', match: ['brief', 'threats', 'blog'] },
    { key: 'lab', label: 'Demo Trực tuyến', match: ['lab', 'report', 'wallet', 'events'] },
    { key: 'model', label: 'Công nghệ & AI', match: ['model', 'faq'] },
    { key: 'about', label: 'Đội thi', match: ['about', 'policy'] },
  ]

const SANDBOX_TABS: {
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
    { key: 'lab', label: 'Phòng Lab 2 Lõi', icon: FlaskConical },
    { key: 'report', label: 'Quét Tin nhắn ML', icon: ScanSearch },
    { key: 'wallet', label: 'Ví Sandbox 5tr', icon: WalletIcon },
    { key: 'events', label: 'Nhật ký Kiểm toán', icon: ScrollText },
  ]

export function Navbar({
  activeTab,
  user,
  wallet,
  busy,
  onSelectTab,
  onStartTour,
  onOpenLogin,
  onQuickDemo,
  onSwitchAccount,
  onLogout,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)

  const inSandbox = ['lab', 'report', 'wallet', 'events'].includes(activeTab)

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [activeTab])

  function nav(tab: TabKey) {
    setMobileOpen(false)
    onSelectTab(tab)
  }

  return (
    <header className="sticky top-0 z-50 w-full flex-none border-b border-[#E7E4E6] bg-white/92 backdrop-blur-md">
      {/* TechDay 3px Pink Scroll Progress Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-[#FE68C6] via-[#D42A87] to-[#A50064] transition-[width] duration-100"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex h-[64px] max-w-6xl items-center px-5 md:px-8"
      >
        <button
          type="button"
          onClick={() => nav('home')}
          className="flex-none text-left transition-opacity hover:opacity-90 focus:outline-none"
          aria-label="Trang chủ MoMo FinTrust"
        >
          <BrandLogo />
        </button>

        {/* Flat 5-item navigation inspired by techday.momo.vn & momo.careers */}
        <ul className="hidden list-none items-center gap-0.5 lg:ml-7 lg:flex xl:ml-9">
          {MAIN_NAV.map((item) => {
            const active = item.match.includes(activeTab)
            return (
              <li key={item.key}>
                <button
                  type="button"
                  data-active={active ? 'true' : 'false'}
                  onClick={() => nav(item.key)}
                  className={
                    'momo-nav-link inline-flex h-9 items-center whitespace-nowrap px-3 text-[14px] transition-colors ' +
                    (active
                      ? 'font-bold text-[#A50064]'
                      : 'font-semibold text-[#1C171A] hover:text-[#A50064]')
                  }
                >
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>

        {/* Right Actions */}
        <div className="ml-auto flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={onStartTour}
            title="Bật hướng dẫn khoanh vùng từng bước"
            className="hidden h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-[#FECCED] bg-[#FEF1F9] px-3 text-xs font-bold text-[#A50064] transition-colors hover:bg-[#FEE5F6] sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Tour hướng dẫn</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => nav('wallet')}
              className="hidden h-9 items-center gap-2 rounded-[10px] border border-[#E7E4E6] bg-[#FAF9FA] px-3 text-xs font-bold text-[#1C171A] transition-colors hover:border-[#FFA2DF] hover:bg-[#FEF1F9] sm:inline-flex"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#A50064] text-[10px] font-bold text-white">
                {user.name[0]}
              </span>
              <span className="tnum text-[#A50064]">
                {wallet ? money(wallet.balance) : user.name}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden h-9 items-center px-2.5 text-[13.5px] font-semibold text-[#443B41] transition-colors hover:text-[#A50064] sm:inline-flex"
            >
              Tài khoản
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => (inSandbox && user ? nav('lab') : user ? nav('lab') : onQuickDemo())}
            className="momo-btn-primary hidden h-9 shrink-0 items-center justify-center rounded-[10px] px-4 text-[13px] font-bold sm:inline-flex"
          >
            {inSandbox ? 'Đang mở Sandbox' : 'Dùng thử ngay'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#1C171A] hover:bg-[#FAF9FA] lg:hidden"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Unified 4-in-1 Sandbox Bar + 1-Click Judge Multi-Tenant Switcher */}
      {inSandbox && (
        <div className="border-t border-[#FECCED] bg-[#FEF1F9]/85">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2 md:px-8">
            <div className="flex items-center gap-1 overflow-x-auto">
              {SANDBOX_TABS.map(({ key, label, icon: Icon }) => {
                const active = activeTab === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => nav(key)}
                    className={
                      'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[9px] px-3 py-1.5 text-xs font-bold transition-colors ' +
                      (active
                        ? 'bg-[#A50064] text-white shadow-2xs'
                        : 'text-[#443B41] hover:bg-white hover:text-[#A50064]')
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2 text-xs">
              {onSwitchAccount && (
                <div className="inline-flex items-center gap-1 rounded-[9px] border border-[#E7E4E6] bg-white p-0.5">
                  <span className="hidden items-center gap-1 pl-2 pr-1 text-[11px] font-semibold text-[#6B5D66] md:inline-flex">
                    <ArrowLeftRight className="h-3 w-3 text-[#A50064]" />
                    Ví thử nghiệm:
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSwitchAccount('demo')}
                    className={
                      'rounded-[7px] px-2.5 py-1 text-[11px] font-bold transition-colors ' +
                      (user?.id === 'demo'
                        ? 'bg-[#FEF1F9] text-[#A50064]'
                        : 'text-[#443B41] hover:text-[#1C171A]')
                    }
                  >
                    Minh (demo)
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSwitchAccount('linh')}
                    className={
                      'rounded-[7px] px-2.5 py-1 text-[11px] font-bold transition-colors ' +
                      (user?.id === 'linh'
                        ? 'bg-[#FEF1F9] text-[#A50064]'
                        : 'text-[#443B41] hover:text-[#1C171A]')
                    }
                  >
                    Linh (linh)
                  </button>
                </div>
              )}

              {user && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Đăng xuất phiên Sandbox"
                  className="inline-flex items-center gap-1 rounded-[9px] px-2 py-1 text-[11px] font-bold text-[#6B5D66] hover:bg-white hover:text-[#BE123C]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Thoát</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clean Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[64px] z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-[#1C171A]/35 backdrop-blur-2xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-76 max-w-[85vw] flex-col justify-between border-l border-[#E7E4E6] bg-white p-5 shadow-2xl">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    user ? nav('lab') : onQuickDemo()
                  }}
                  className="momo-btn-primary flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-bold"
                >
                  <FlaskConical className="h-4 w-4" />
                  <span>Dùng thử Demo ngay</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onStartTour()
                  }}
                  className="flex items-center justify-center gap-2 rounded-[10px] border border-[#FECCED] bg-[#FEF1F9] px-4 py-2.5 text-sm font-bold text-[#A50064]"
                >
                  <Compass className="h-4 w-4" />
                  <span>Tour hướng dẫn tương tác</span>
                </button>
              </div>

              <div className="border-t border-[#E7E4E6] pt-3">
                <div className="mb-1.5 px-2 text-[11px] font-bold tracking-wider text-[#6B5D66] uppercase">
                  Danh mục chính
                </div>
                <div className="space-y-1">
                  {MAIN_NAV.map((item) => {
                    const active = item.match.includes(activeTab)
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => nav(item.key)}
                        className={
                          'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ' +
                          (active
                            ? 'bg-[#FEF1F9] font-bold text-[#A50064]'
                            : 'font-semibold text-[#1C171A] hover:bg-[#FAF9FA]')
                        }
                      >
                        <span>{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-[#E7E4E6] pt-3">
                <div className="mb-1.5 px-2 text-[11px] font-bold tracking-wider text-[#6B5D66] uppercase">
                  Công cụ Sandbox trực tuyến
                </div>
                <div className="space-y-1">
                  {SANDBOX_TABS.map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => nav(key)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#443B41] hover:bg-[#FAF9FA] hover:text-[#A50064]"
                    >
                      <Icon className="h-4 w-4 text-[#D42A87]" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#E7E4E6] pt-3">
              {user ? (
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#1C171A]">{user.name}</div>
                    {wallet && (
                      <div className="tnum font-bold text-[#A50064]">{money(wallet.balance)}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      onLogout()
                    }}
                    className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3 py-1.5 font-bold text-[#BE123C]"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onOpenLogin()
                  }}
                  className="w-full rounded-[10px] border border-[#E7E4E6] py-2 text-xs font-bold text-[#1C171A]"
                >
                  Đăng nhập thủ công (demo / linh)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
