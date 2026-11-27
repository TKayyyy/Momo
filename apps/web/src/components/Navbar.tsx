import React, { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  FlaskConical,
  LogOut,
  ScrollText,
  Sparkles,
  Wallet as WalletIcon,
} from 'lucide-react'
import { money } from '../api'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'
import { BrandLogo } from './BrandLogo'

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

const PRIMARY_LINKS: { key: TabKey; label: string; short: string }[] = [
  { key: 'home', label: 'Giải pháp Bảo mật', short: 'Bảo mật' },
  { key: 'assistant', label: 'Trợ thủ AI', short: 'Trợ thủ AI' },
  { key: 'threats', label: 'Tình huống Cảnh giác', short: 'Cảnh giác' },
]

const SANDBOX_ITEMS: {
  key: TabKey
  label: string
  short: string
  desc: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    key: 'lab',
    label: 'Phòng Kiểm Thử AI Lab',
    short: 'AI Lab',
    desc: 'Chạy thử Prompt Injection & kiểm tra Lõi 1 / Lõi 2',
    icon: FlaskConical,
  },
  {
    key: 'wallet',
    label: 'Ví Sandbox & Hóa đơn',
    short: 'Ví & Hóa đơn',
    desc: 'Số dư 5.000.000₫, hóa đơn có phiên bản & sổ cái ACID',
    icon: WalletIcon,
  },
  {
    key: 'events',
    label: 'Nhật ký Audit Trail',
    short: 'Audit Trail',
    desc: 'Truy vết quyết định bảo mật & mã băm SHA-256',
    icon: ScrollText,
  },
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
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const sandboxRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const inSandbox = activeTab === 'lab' || activeTab === 'wallet' || activeTab === 'events'

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (sandboxRef.current && !sandboxRef.current.contains(e.target as Node)) {
        setSandboxOpen(false)
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.07)]">
      {/* Main 64px MoMo-faithful single-line Topbar */}
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-6 px-4 sm:px-6">
        {/* Left: Authentic MoMo | FINTRUST brand lockup */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="shrink-0 text-left transition-opacity hover:opacity-90 focus:outline-none"
        >
          <BrandLogo variant="light" />
        </button>

        {/* Center-Left: Strictly single-line MoMo links (zero wrapping) */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {PRIMARY_LINKS.map(({ key, label }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectTab(key)}
                className={
                  'relative whitespace-nowrap py-2 text-[14px] font-bold transition-colors ' +
                  (active ? 'text-[#D82D8B]' : 'text-[#262626] hover:text-[#D82D8B]')
                }
              >
                {label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[14px] h-[3px] rounded-full bg-[#D82D8B]" />
                )}
              </button>
            )
          })}

          {/* MoMo-style Sandbox dropdown */}
          <div
            ref={sandboxRef}
            className="relative"
            onMouseEnter={() => setSandboxOpen(true)}
            onMouseLeave={() => setSandboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setSandboxOpen((v) => !v)}
              aria-expanded={sandboxOpen}
              className={
                'relative inline-flex items-center gap-1 whitespace-nowrap py-2 text-[14px] font-bold transition-colors ' +
                (inSandbox ? 'text-[#D82D8B]' : 'text-[#262626] hover:text-[#D82D8B]')
              }
            >
              <span>Sandbox</span>
              <ChevronDown
                className={
                  'h-4 w-4 transition-transform duration-150 ' + (sandboxOpen ? 'rotate-180' : '')
                }
              />
              {inSandbox && (
                <span className="absolute inset-x-0 -bottom-[14px] h-[3px] rounded-full bg-[#D82D8B]" />
              )}
            </button>

            {sandboxOpen && (
              <div className="absolute left-0 top-full w-[310px] pt-2">
                <div className="rounded-2xl border border-[#ECECEF] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.12)]">
                  {SANDBOX_ITEMS.map(({ key, label, desc, icon: Icon }) => {
                    const active = activeTab === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSandboxOpen(false)
                          onSelectTab(key)
                        }}
                        className={
                          'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ' +
                          (active ? 'bg-[#FFF0F6]' : 'hover:bg-[#FAFAFA]')
                        }
                      >
                        <div
                          className={
                            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ' +
                            (active
                              ? 'bg-[#D82D8B] text-white'
                              : 'bg-[#FFF0F6] text-[#A50064]')
                          }
                        >
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <div
                            className={
                              'text-[13.5px] font-bold ' +
                              (active ? 'text-[#A50064]' : 'text-[#18191B]')
                            }
                          >
                            {label}
                          </div>
                          <div className="mt-0.5 text-[11.5px] leading-snug text-[#61646B]">
                            {desc}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('model')}
            className={
              'relative whitespace-nowrap py-2 text-[14px] font-bold transition-colors ' +
              (activeTab === 'model' ? 'text-[#D82D8B]' : 'text-[#262626] hover:text-[#D82D8B]')
            }
          >
            Công nghệ
            {activeTab === 'model' && (
              <span className="absolute inset-x-0 -bottom-[14px] h-[3px] rounded-full bg-[#D82D8B]" />
            )}
          </button>
        </nav>

        {/* Right: Single-line Wallet chip (if logged in) + Crisp MoMo Magenta CTA */}
        <div className="ml-auto flex shrink-0 items-center gap-2.5">
          {user ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-[#FAFAFA] pl-1.5 pr-3 text-[12.5px] font-bold text-[#18191B] transition hover:border-[#F2A8D0] hover:bg-[#FFF7FB]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#A50064] text-[11px] font-extrabold text-white">
                  {user.name[0]}
                </span>
                <span className="tnum font-extrabold text-[#A50064]">
                  {wallet ? money(wallet.balance) : user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#797D86]" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-[#ECECEF] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.12)]">
                  <div className="border-b border-[#F2F2F3] px-3 py-2">
                    <div className="text-xs font-extrabold text-[#18191B]">{user.name}</div>
                    {wallet && (
                      <div className="tnum mt-0.5 text-xs font-bold text-[#A50064]">
                        Số dư Sandbox: {money(wallet.balance)}
                      </div>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        onSelectTab('wallet')
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#303236] hover:bg-[#FFF0F6] hover:text-[#A50064]"
                    >
                      <WalletIcon className="h-4 w-4 text-[#D82D8B]" />
                      Ví &amp; Hóa đơn ACID
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        onSelectTab('events')
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#303236] hover:bg-[#FFF0F6] hover:text-[#A50064]"
                    >
                      <ScrollText className="h-4 w-4 text-[#D82D8B]" />
                      Nhật ký Audit Trail
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        onLogout()
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#E41E29] hover:bg-[#FFF1F2]"
                    >
                      <LogOut className="h-4 w-4" />
                      Đăng xuất Sandbox
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden h-9 items-center whitespace-nowrap rounded-lg border border-[#E4E5E7] bg-white px-3.5 text-[13px] font-bold text-[#262626] transition hover:border-[#D82D8B] hover:text-[#A50064] sm:inline-flex"
            >
              Đăng nhập
            </button>
          )}

          {/* Signature MoMo solid magenta single-line CTA button */}
          <button
            type="button"
            onClick={() => (user ? onSelectTab('lab') : onQuickDemo())}
            className={
              'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[13px] font-bold text-white shadow-xs transition ' +
              (activeTab === 'lab'
                ? 'bg-[#A50064] ring-2 ring-[#FFA2DF]'
                : 'bg-[#D82D8B] hover:bg-[#B0006D]')
            }
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{user ? 'AI Lab Demo' : 'Thử Demo ngay'}</span>
            {meta?.detector.ready && (
              <span
                className="ml-0.5 h-2 w-2 shrink-0 rounded-full bg-[#4ADE80]"
                title="Lõi 1 ML đang sẵn sàng"
              />
            )}
          </button>
        </div>
      </div>

      {/* Clean Sandbox Sub-Navigation Ribbon when inside Lab / Wallet / Audit */}
      {inSandbox && user && (
        <div className="border-t border-[#F2F2F3] bg-[#FAFAFA]">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 overflow-x-auto px-4 py-2 sm:px-6">
            <div className="flex items-center gap-2">
              {SANDBOX_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = activeTab === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectTab(key)}
                    className={
                      'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ' +
                      (active
                        ? 'bg-[#A50064] text-white shadow-xs'
                        : 'bg-white text-[#494B50] ring-1 ring-[#E4E5E7] hover:text-[#A50064] hover:ring-[#F2A8D0]')
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
            <div className="hidden shrink-0 items-center gap-2 text-xs text-[#61646B] md:flex">
              <span>Phiên Sandbox:</span>
              <strong className="text-[#18191B]">{user.name}</strong>
              <button
                type="button"
                onClick={onLogout}
                className="ml-1 font-bold text-[#A50064] hover:underline"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tablet & Mobile compact horizontal strip */}
      <nav
        aria-label="Điều hướng rút gọn"
        className="flex items-center gap-1.5 overflow-x-auto border-t border-[#F2F2F3] bg-white px-3 py-1.5 lg:hidden"
      >
        {[
          ...PRIMARY_LINKS,
          { key: 'lab' as TabKey, label: 'AI Lab', short: 'AI Lab' },
          { key: 'wallet' as TabKey, label: 'Ví', short: 'Ví' },
          { key: 'events' as TabKey, label: 'Audit', short: 'Audit' },
          { key: 'model' as TabKey, label: 'Công nghệ', short: 'Công nghệ' },
        ].map(({ key, short }) => {
          const active = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              className={
                'shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition ' +
                (active
                  ? 'bg-[#FFF0F6] text-[#A50064] ring-1 ring-[#F2A8D0]'
                  : 'text-[#494B50] hover:bg-[#F5F5F7]')
              }
            >
              {short}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
