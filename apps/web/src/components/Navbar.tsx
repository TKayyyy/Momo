import React, { useEffect, useRef, useState } from 'react'
import { ChevronDown, FlaskConical, LogOut, Moon, ScrollText, Sun, Wallet as WalletIcon } from 'lucide-react'
import { money } from '../api'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'
import { BrandLogo } from './BrandLogo'

type Props = {
  activeTab: TabKey
  theme: 'dark' | 'light'
  user: UserInfo | null
  wallet: Wallet | null
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
  onToggleTheme: () => void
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
  desc: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    key: 'lab',
    label: 'Phòng Kiểm Thử AI Lab',
    desc: 'Chạy thử Prompt Injection & kiểm tra 2 Lõi bảo vệ',
    icon: FlaskConical,
  },
  {
    key: 'wallet',
    label: 'Ví Sandbox & Hóa đơn',
    desc: 'Số dư 5.000.000₫, hóa đơn có phiên bản & sổ cái ACID',
    icon: WalletIcon,
  },
  {
    key: 'events',
    label: 'Nhật ký Audit Trail',
    desc: 'Truy vết hành động & mã băm SHA-256',
    icon: ScrollText,
  },
]

export function Navbar({
  activeTab,
  theme,
  user,
  wallet,
  onSelectTab,
  onToggleTheme,
  onOpenLogin,
  onQuickDemo,
  onLogout,
}: Props) {
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const sandboxRef = useRef<HTMLLIElement>(null)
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
    <header className="sticky top-0 z-50 w-full flex-none bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      {/* 1:1 momo.vn/an-toan-bao-mat 64px header */}
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex min-h-[64px] max-w-6xl items-center px-5 md:px-8"
      >
        {/* Left: Official MoMo 36x36 | FINTRUST */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex-none text-left transition-opacity hover:opacity-85 focus:outline-none"
        >
          <BrandLogo variant="light" />
        </button>

        {/* Center-left: exact momo.vn/an-toan-bao-mat h-8 rounded-md px-3 text-sm font-bold */}
        <div className="hidden items-center lg:ml-4 lg:flex xl:ml-6">
          <ul className="flex list-none items-center space-x-1">
            {PRIMARY_LINKS.map(({ key, label }) => {
              const active = activeTab === key
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => onSelectTab(key)}
                    className={
                      'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                      (active
                        ? 'bg-[#FEF1F9] text-[#EB2F96]'
                        : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                    }
                  >
                    {label}
                  </button>
                </li>
              )
            })}

            {/* Sandbox Dropdown */}
            <li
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
                  'inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (inSandbox
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                <span>Sandbox</span>
                <ChevronDown
                  className={
                    'h-3.5 w-3.5 transition-transform duration-150 ' +
                    (sandboxOpen ? 'rotate-180' : '')
                  }
                />
              </button>

              {sandboxOpen && (
                <div className="absolute left-0 top-full w-[300px] pt-2">
                  <div className="rounded-xl border border-[#E7E4E6] bg-white p-2 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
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
                            'flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ' +
                            (active ? 'bg-[#FEF1F9]' : 'hover:bg-[#F5F4F5]')
                          }
                        >
                          <div
                            className={
                              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ' +
                              (active
                                ? 'bg-[#EB2F96] text-white'
                                : 'bg-[#FEF1F9] text-[#A50064]')
                            }
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div
                              className={
                                'text-[13.5px] font-bold ' +
                                (active ? 'text-[#A50064]' : 'text-[#1C171A]')
                              }
                            >
                              {label}
                            </div>
                            <div className="mt-0.5 text-[11.5px] leading-snug text-[#796B73]">
                              {desc}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </li>

            <li>
              <button
                type="button"
                onClick={() => onSelectTab('model')}
                className={
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (activeTab === 'model'
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                Công nghệ
              </button>
            </li>
          </ul>
        </div>

        {/* Right: Dark/Light toggle + Account chip + Clean MoMo CTA */}
        <div className="ml-auto flex flex-nowrap items-center space-x-2">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Chuyển sang chế độ Sáng (Light Mode)' : 'Chuyển sang chế độ Tối (Dark Mode)'}
            aria-label={theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E7E4E6] bg-[#FAF9FA] px-2.5 text-xs font-bold text-[#1C171A] transition-colors hover:border-[#EB2F96] hover:bg-[#FEF1F9] hover:text-[#A50064]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#EB2F96]" />
                <span className="hidden md:inline">Sáng</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#A50064]" />
                <span className="hidden md:inline">Tối</span>
              </>
            )}
          </button>
          {user ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-md border border-[#E7E4E6] bg-[#FAF9FA] px-2.5 text-xs font-bold text-[#1C171A] transition-colors hover:bg-[#F5F4F5]"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#A50064] text-[10px] font-bold text-white">
                  {user.name[0]}
                </span>
                <span className="tnum font-bold text-[#A50064]">
                  {wallet ? money(wallet.balance) : user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#796B73]" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[#E7E4E6] bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
                  <div className="border-b border-[#F5F4F5] px-3 py-2">
                    <div className="text-xs font-bold text-[#1C171A]">{user.name}</div>
                    {wallet && (
                      <div className="tnum mt-0.5 text-xs font-bold text-[#A50064]">
                        {money(wallet.balance)}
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
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#1C171A] hover:bg-[#F5F4F5]"
                    >
                      <WalletIcon className="h-3.5 w-3.5 text-[#EB2F96]" />
                      Ví &amp; Hóa đơn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        onSelectTab('events')
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#1C171A] hover:bg-[#F5F4F5]"
                    >
                      <ScrollText className="h-3.5 w-3.5 text-[#EB2F96]" />
                      Nhật ký Audit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        onLogout()
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#E41E29] hover:bg-[#FFF1F2]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-bold text-[#1C171A] transition-colors hover:bg-[#F5F4F5] sm:inline-flex"
            >
              Đăng nhập
            </button>
          )}

          <button
            type="button"
            onClick={() => (user ? onSelectTab('lab') : onQuickDemo())}
            className="inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-[#EB2F96] px-3.5 text-sm font-bold text-white transition-colors hover:bg-[#D42A87]"
          >
            {user ? 'Phòng Kiểm Thử AI' : 'Thử Demo AI'}
          </button>
        </div>
      </nav>

      {/* Clean Sandbox sub-bar when operating inside Lab / Wallet / Audit */}
      {inSandbox && user && (
        <div className="theme-scope border-t border-[#292427] bg-[#1C171A]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 overflow-x-auto px-5 py-2 md:px-8">
            <div className="flex items-center gap-1.5">
              {SANDBOX_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = activeTab === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectTab(key)}
                    className={
                      'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold transition-colors ' +
                      (active
                        ? 'bg-[#EB2F96] text-white'
                        : 'text-[#A69BA2] hover:bg-[#292427] hover:text-white')
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
            <div className="hidden shrink-0 items-center gap-2 text-xs text-[#A69BA2] md:flex">
              <span className="text-white">{user.name}</span>
              <span>·</span>
              <button
                type="button"
                onClick={onLogout}
                className="font-bold text-[#F95396] hover:underline"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact mobile bar */}
      <nav
        aria-label="Điều hướng rút gọn"
        className="flex items-center gap-1 overflow-x-auto border-t border-[#F5F4F5] bg-white px-4 py-1.5 lg:hidden"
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
                'shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-bold transition-colors ' +
                (active
                  ? 'bg-[#FEF1F9] text-[#EB2F96]'
                  : 'text-[#574D53] hover:bg-[#F5F4F5]')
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
