import React, { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  Compass,
  Cpu,
  FileText,
  FlaskConical,
  Heart,
  HelpCircle,
  Landmark,
  LogOut,
  Menu,
  Moon,
  ScanSearch,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet as WalletIcon,
  X,
} from 'lucide-react'
import { money } from '../api'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'
import { MoMoSquareMark } from './BrandLogo'

type Props = {
  activeTab: TabKey
  theme: 'dark' | 'light'
  user: UserInfo | null
  wallet: Wallet | null
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
  onToggleTheme: () => void
  onStartTour: () => void
  onOpenLogin: () => void
  onQuickDemo: () => void
  onLogout: () => void
}

/* ─── Primary nav links — matches momo.vn/an-toan-bao-mat header ─── */
const NAV_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'home', label: 'Giải pháp Bảo mật' },
  { key: 'threats', label: 'Tình huống Cảnh giác' },
  { key: 'model', label: 'Công nghệ Bảo mật' },
  { key: 'faq', label: 'Hỏi đáp' },
]

/* ─── Sandbox contextual sub-bar ─── */
const SUBBAR_ITEMS: {
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { key: 'lab', label: 'Phòng Kiểm Thử AI Lab', icon: FlaskConical },
  { key: 'report', label: 'Quét nhanh Prompt ML', icon: ScanSearch },
  { key: 'wallet', label: 'Ví Sandbox & Hóa đơn', icon: WalletIcon },
  { key: 'events', label: 'Nhật ký Audit Trail', icon: ScrollText },
]

/* ─── Mobile drawer sections ─── */
const DRAWER_SECTIONS: {
  title: string
  items: {
    key: TabKey
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: string
  }[]
}[] = [
  {
    title: 'Khám phá',
    items: [
      { key: 'home', label: 'An toàn Bảo mật', icon: ShieldCheck },
      { key: 'assistant', label: 'Trợ thủ Tài chính A.I', icon: Sparkles },
      { key: 'finance', label: 'Tài chính & Ví Trả Sau', icon: Landmark },
    ],
  },
  {
    title: 'Bảo mật & Cảnh giác',
    items: [
      { key: 'threats', label: '5 Tình huống Cảnh giác', icon: ShieldAlert, badge: 'HOT' },
      { key: 'report', label: 'Quét & Báo cáo Lừa đảo', icon: ScanSearch, badge: 'LIVE ML' },
    ],
  },
  {
    title: 'Trải nghiệm Sandbox',
    items: [
      { key: 'lab', label: 'Phòng Kiểm Thử AI Lab', icon: FlaskConical, badge: 'DEMO' },
      { key: 'wallet', label: 'Ví Sandbox & Hóa đơn', icon: WalletIcon },
      { key: 'events', label: 'Nhật ký Audit Trail', icon: ScrollText },
    ],
  },
  {
    title: 'Tri thức & Công nghệ',
    items: [
      { key: 'blog', label: 'Blog Kỹ thuật', icon: BookOpen },
      { key: 'model', label: 'Model Card & Kiến trúc', icon: Cpu },
      { key: 'faq', label: 'Hỏi đáp', icon: HelpCircle },
    ],
  },
  {
    title: 'Thông tin',
    items: [
      { key: 'about', label: 'Đội IT Du Ký & TechDay', icon: Users },
      { key: 'policy', label: 'Điều khoản & Chính sách', icon: FileText },
    ],
  },
]

export function Navbar({
  activeTab,
  theme,
  user,
  wallet,
  onSelectTab,
  onToggleTheme,
  onStartTour,
  onOpenLogin,
  onQuickDemo,
  onLogout,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)

  const showSubbar = ['lab', 'wallet', 'events', 'report'].includes(activeTab)

  /* Home-group active indicator for "Giải pháp Bảo mật" */
  function isNavActive(key: TabKey) {
    if (key === 'home') {
      return ['home', 'assistant', 'finance'].includes(activeTab)
    }
    return activeTab === key
  }

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  /* Close mobile drawer on navigation */
  function nav(tab: TabKey) {
    setMobileOpen(false)
    setAccountOpen(false)
    onSelectTab(tab)
  }

  return (
    <header className="sticky top-0 z-50 w-full flex-none bg-white shadow-[0_2px_12px_rgba(165,0,100,0.07)]">
      {/* ══════════════════════════════════════════════════════════════════
          MAIN NAVBAR — 64px, 1:1 momo.vn/an-toan-bao-mat layout
          ══════════════════════════════════════════════════════════════════ */}
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex h-16 max-w-6xl items-center px-5 md:px-8"
      >
        {/* ── Left: MoMo mark + "An toàn Bảo mật" pill ── */}
        <button
          type="button"
          onClick={() => nav('home')}
          className="flex-none transition-opacity hover:opacity-85 focus:outline-none"
          aria-label="Trang chủ FINTRUST"
        >
          <MoMoSquareMark className="h-9 w-9" />
        </button>

        <button
          type="button"
          onClick={() => nav('home')}
          className="ml-2.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EB2F96] to-[#A50064] px-3 py-1.5 shadow-sm transition-opacity hover:opacity-90 focus:outline-none"
        >
          <Heart className="h-3.5 w-3.5 fill-white text-white" />
          <span className="text-[12.5px] font-bold tracking-wide text-white">
            An toàn
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> </span>Bảo mật
          </span>
        </button>

        {/* ── Center: Primary nav items (exact momo.vn text-only style) ── */}
        <div className="hidden items-center lg:ml-8 lg:flex xl:ml-10">
          {NAV_ITEMS.map(({ key, label }) => {
            const active = isNavActive(key)
            return (
              <button
                key={key}
                type="button"
                onClick={() => nav(key)}
                className={
                  'whitespace-nowrap px-4 py-2 text-[14.5px] font-semibold transition-colors ' +
                  (active ? 'text-[#A50064]' : 'text-[#1C171A] hover:text-[#EB2F96]')
                }
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* ── Right: Tour · Theme toggle · Account · CTA ── */}
        <div className="ml-auto flex flex-nowrap items-center gap-2">
          {/* Guided tour shortcut (desktop only) */}
          <button
            type="button"
            onClick={onStartTour}
            title="Hướng dẫn Demo khoanh vùng (7 bước)"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7E4E6] text-[#A69BA2] transition-colors hover:border-[#EB2F96] hover:text-[#EB2F96] lg:inline-flex"
          >
            <Compass className="h-4 w-4" />
          </button>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Chế độ Sáng' : 'Chế độ Tối'}
            aria-label={theme === 'dark' ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7E4E6] text-[#574D53] transition-colors hover:border-[#EB2F96] hover:text-[#EB2F96]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Account chip */}
          {user ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E7E4E6] bg-[#FAF9FA] px-2.5 text-xs font-bold text-[#1C171A] transition-colors hover:border-[#EB2F96]"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#A50064] text-[10px] font-bold text-white">
                  {user.name[0]}
                </span>
                <span className="tnum text-[#A50064]">
                  {wallet ? money(wallet.balance) : user.name}
                </span>
                <ChevronDown className="h-3 w-3 text-[#A69BA2]" />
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
                      onClick={() => nav('lab')}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#1C171A] hover:bg-[#F5F4F5]"
                    >
                      <FlaskConical className="h-3.5 w-3.5 text-[#EB2F96]" />
                      Phòng Kiểm Thử AI Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => nav('wallet')}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#1C171A] hover:bg-[#F5F4F5]"
                    >
                      <WalletIcon className="h-3.5 w-3.5 text-[#EB2F96]" />
                      Ví &amp; Hóa đơn Sandbox
                    </button>
                    <button
                      type="button"
                      onClick={() => nav('events')}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#1C171A] hover:bg-[#F5F4F5]"
                    >
                      <ScrollText className="h-3.5 w-3.5 text-[#EB2F96]" />
                      Nhật ký Audit Trail
                    </button>
                    <div className="my-1 border-t border-[#F5F4F5]" />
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
              className="hidden h-8 items-center px-3 text-sm font-semibold text-[#1C171A] transition-colors hover:text-[#EB2F96] sm:inline-flex"
            >
              Đăng nhập
            </button>
          )}

          {/* CTA — exact momo.vn rounded-full pink pill "Báo cáo lừa đảo" */}
          <button
            type="button"
            onClick={() => (user ? nav('report') : onQuickDemo())}
            className="hidden h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#EB2F96] px-5 text-[13.5px] font-bold text-white shadow-sm transition-colors hover:bg-[#D42A87] sm:inline-flex"
          >
            Báo cáo lừa đảo
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#1C171A] hover:bg-[#F5F4F5] lg:hidden"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════════════════════════
          SANDBOX SUB-BAR (contextual, only on lab/wallet/events/report)
          Always dark, protected with .keep-dark
          ══════════════════════════════════════════════════════════════════ */}
      {showSubbar && (
        <div className="keep-dark border-t border-[#292427] bg-[#1C171A]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 overflow-x-auto px-5 py-2 md:px-8">
            <div className="flex items-center gap-1.5">
              {SUBBAR_ITEMS.map(({ key, label, icon: Icon }) => {
                const active = activeTab === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => nav(key)}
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
            {user && (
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
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          MOBILE DRAWER (slide-in from right)
          ══════════════════════════════════════════════════════════════════ */}
      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-40 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />

          {/* Panel */}
          <div className="relative ml-auto flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex-1 p-5">
              {/* Top quick actions */}
              <div className="mb-5 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onStartTour()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl bg-[#FEF1F9] px-4 py-3 text-sm font-bold text-[#A50064] transition-colors hover:bg-[#FCE2F1]"
                >
                  <Compass className="h-4 w-4 text-[#EB2F96]" />
                  Hướng dẫn Demo khoanh vùng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    user ? nav('lab') : onQuickDemo()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl bg-[#EB2F96] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#D42A87]"
                >
                  <FlaskConical className="h-4 w-4" />
                  {user ? 'Phòng Kiểm Thử AI' : 'Thử Demo AI'}
                </button>
              </div>

              {/* Grouped navigation */}
              {DRAWER_SECTIONS.map((section) => (
                <div key={section.title} className="mb-4">
                  <div className="mb-1.5 px-1 text-[10px] font-extrabold tracking-widest text-[#A69BA2] uppercase">
                    {section.title}
                  </div>
                  {section.items.map(({ key, label, icon: Icon, badge }) => {
                    const active = activeTab === key
                    return (
                      <button
                        key={key + label}
                        type="button"
                        onClick={() => nav(key)}
                        className={
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ' +
                          (active
                            ? 'bg-[#FEF1F9] font-bold text-[#A50064]'
                            : 'font-semibold text-[#1C171A] hover:bg-[#F5F4F5]')
                        }
                      >
                        <Icon
                          className={
                            'h-4 w-4 shrink-0 ' +
                            (active ? 'text-[#EB2F96]' : 'text-[#A69BA2]')
                          }
                        />
                        <span className="flex-1">{label}</span>
                        {badge && (
                          <span className="rounded bg-[#EB2F96] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            {badge}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>

            {/* Bottom: User area */}
            <div className="border-t border-[#E7E4E6] p-4">
              {user ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 px-3 py-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#A50064] text-xs font-bold text-white">
                      {user.name[0]}
                    </span>
                    <span className="font-bold text-[#1C171A]">{user.name}</span>
                    {wallet && (
                      <span className="tnum ml-auto text-sm font-bold text-[#A50064]">
                        {money(wallet.balance)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      onLogout()
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-[#E41E29] hover:bg-[#FFF1F2]"
                  >
                    <LogOut className="h-4 w-4" />
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      onOpenLogin()
                    }}
                    className="flex w-full items-center justify-center rounded-xl border border-[#E7E4E6] px-4 py-2.5 text-sm font-bold text-[#1C171A] hover:bg-[#F5F4F5]"
                  >
                    Đăng nhập
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      nav('report')
                    }}
                    className="flex w-full items-center justify-center rounded-xl bg-[#EB2F96] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#D42A87]"
                  >
                    Báo cáo lừa đảo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
