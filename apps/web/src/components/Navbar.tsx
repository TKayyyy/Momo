import React, { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  Compass,
  Cpu,
  FileText,
  FlaskConical,
  HelpCircle,
  Landmark,
  LogOut,
  Menu,
  ScanSearch,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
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
  onSelectTab: (tab: TabKey) => void
  onStartTour: () => void
  onOpenLogin: () => void
  onQuickDemo: () => void
  onLogout: () => void
}

type DropdownItem = {
  key: TabKey
  label: string
  desc: string
  icon: React.ComponentType<{ className?: string }>
}

const SOLUTIONS_ITEMS: DropdownItem[] = [
  {
    key: 'assistant',
    label: 'Trợ thủ Tài chính AI',
    desc: 'Cách FINTRUST bảo vệ trợ lý đọc hóa đơn & tóm tắt chi tiêu',
    icon: Sparkles,
  },
  {
    key: 'finance',
    label: 'Tài chính & Ví Trả Sau',
    desc: 'Mô phỏng hạn mức và quy tắc đối chiếu nguồn gốc thanh toán',
    icon: Landmark,
  },
  {
    key: 'model',
    label: 'Công nghệ & Model Card',
    desc: 'Chỉ số F1/FPR tập test 10.000 mẫu & hạ tầng AWS Cloud',
    icon: Cpu,
  },
]

const DEMO_ITEMS: DropdownItem[] = [
  {
    key: 'lab',
    label: 'Phòng Kiểm Thử AI Lab',
    desc: 'Chạy thử các kịch bản tấn công và thanh toán qua 2 Lõi bảo vệ',
    icon: FlaskConical,
  },
  {
    key: 'report',
    label: 'Quét Tin nhắn & Hóa đơn',
    desc: 'Dán văn bản nghi ngờ để Lõi 1 ML khoanh vùng dấu hiệu tiêm lệnh',
    icon: ScanSearch,
  },
  {
    key: 'wallet',
    label: 'Ví MoMo Sandbox',
    desc: 'Quản lý số dư giả lập 5.000.000₫, hóa đơn v1 và sổ cái ACID',
    icon: WalletIcon,
  },
  {
    key: 'events',
    label: 'Nhật ký Kiểm toán',
    desc: 'Theo dõi mọi quyết định chặn (DENY) và xác nhận SHA-256',
    icon: ScrollText,
  },
]

const AWARENESS_ITEMS: DropdownItem[] = [
  {
    key: 'threats',
    label: '5 Tình huống Lừa đảo AI',
    desc: 'Nhận diện các chiêu trò cài lệnh ẩn trong hóa đơn & tin nhắn',
    icon: ShieldAlert,
  },
  {
    key: 'blog',
    label: 'Cẩm nang & Blog',
    desc: 'Phân tích chuyên sâu cơ chế CaMeL, Provenance & Sổ cái ACID',
    icon: BookOpen,
  },
  {
    key: 'faq',
    label: 'Hỏi đáp thường gặp',
    desc: 'Giải đáp nhanh về bảo mật AI, Ví Sandbox và AWS',
    icon: HelpCircle,
  },
]

const SUBBAR_ITEMS: {
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { key: 'lab', label: 'Phòng Lab AI', icon: FlaskConical },
  { key: 'report', label: 'Quét Văn Bản', icon: ScanSearch },
  { key: 'wallet', label: 'Ví Sandbox', icon: WalletIcon },
  { key: 'events', label: 'Nhật ký Kiểm toán', icon: ScrollText },
]

const DRAWER_SECTIONS: {
  title: string
  items: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[]
}[] = [
  {
    title: 'Trang chủ & Giải pháp',
    items: [
      { key: 'home', label: 'Trang chủ Bảo mật', icon: ShieldCheck },
      { key: 'assistant', label: 'Trợ thủ Tài chính AI', icon: Sparkles },
      { key: 'finance', label: 'Tài chính & Ví Trả Sau', icon: Landmark },
      { key: 'model', label: 'Công nghệ & Model Card', icon: Cpu },
    ],
  },
  {
    title: 'Trải nghiệm Demo Sandbox',
    items: [
      { key: 'lab', label: 'Phòng Kiểm Thử AI Lab', icon: FlaskConical },
      { key: 'report', label: 'Quét Tin nhắn & Hóa đơn', icon: ScanSearch },
      { key: 'wallet', label: 'Ví MoMo Sandbox', icon: WalletIcon },
      { key: 'events', label: 'Nhật ký Kiểm toán', icon: ScrollText },
    ],
  },
  {
    title: 'Cảnh giác & Tri thức',
    items: [
      { key: 'threats', label: '5 Tình huống Lừa đảo AI', icon: ShieldAlert },
      { key: 'blog', label: 'Cẩm nang & Blog', icon: BookOpen },
      { key: 'faq', label: 'Hỏi đáp thường gặp', icon: HelpCircle },
    ],
  },
  {
    title: 'Đội thi & Chính sách',
    items: [
      { key: 'about', label: 'Về Đội IT Du Ký', icon: Users },
      { key: 'policy', label: 'Điều khoản & Quyền riêng tư', icon: FileText },
    ],
  },
]

type MenuKey = 'solutions' | 'demo' | 'awareness' | null

export function Navbar({
  activeTab,
  user,
  wallet,
  onSelectTab,
  onStartTour,
  onOpenLogin,
  onQuickDemo,
  onLogout,
}: Props) {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const inSolutions = ['assistant', 'finance', 'model'].includes(activeTab)
  const inDemo = ['lab', 'report', 'wallet', 'events'].includes(activeTab)
  const inAwareness = ['threats', 'blog', 'faq'].includes(activeTab)
  const showSubbar = ['lab', 'report', 'wallet', 'events'].includes(activeTab)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  function nav(tab: TabKey) {
    setOpenMenu(null)
    setMobileOpen(false)
    setAccountOpen(false)
    onSelectTab(tab)
  }

  function renderDropdown(title: string, items: DropdownItem[], widthClass = 'w-[340px]') {
    return (
      <div className={`absolute left-0 top-full pt-2 ${widthClass}`}>
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-2 shadow-[0_16px_40px_rgba(24,25,27,0.10)]">
          <div className="px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#71717A] uppercase">
            {title}
          </div>
          {items.map(({ key, label, desc, icon: Icon }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => nav(key)}
                className={
                  'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ' +
                  (active ? 'bg-[#FFF5F9]' : 'hover:bg-[#F8F9FB]')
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
                <div className="min-w-0 flex-1">
                  <div
                    className={
                      'text-[13.5px] font-bold ' +
                      (active ? 'text-[#A50064]' : 'text-[#18191B]')
                    }
                  >
                    {label}
                  </div>
                  <div className="mt-0.5 text-[12px] leading-snug text-[#6B7280]">{desc}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <header className="sticky top-0 z-50 w-full flex-none border-b border-[#F0E6EC] bg-white/95 backdrop-blur-md">
      <nav
        ref={navRef}
        aria-label="Điều hướng chính"
        className="mx-auto flex h-[68px] max-w-6xl items-center px-5 md:px-8"
      >
        {/* Left: MoMo | FINTRUST sub-brand lockup */}
        <button
          type="button"
          onClick={() => nav('home')}
          className="flex-none text-left transition-opacity hover:opacity-90 focus:outline-none"
          aria-label="Trang chủ MoMo FINTRUST"
        >
          <BrandLogo />
        </button>

        {/* Center: 5 clean MoMo nav items */}
        <ul className="hidden list-none items-center gap-1 lg:ml-6 lg:flex xl:ml-8">
          <li>
            <button
              type="button"
              onClick={() => nav('home')}
              className={
                'inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3 text-[14px] font-semibold transition-colors ' +
                (activeTab === 'home'
                  ? 'bg-[#FFF0F6] font-bold text-[#A50064]'
                  : 'text-[#18191B] hover:bg-[#F8F9FB] hover:text-[#D82D8B]')
              }
            >
              Trang chủ
            </button>
          </li>

          <li
            className="relative"
            onMouseEnter={() => setOpenMenu('solutions')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'solutions' ? null : 'solutions'))}
              className={
                'inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[14px] font-semibold transition-colors ' +
                (inSolutions
                  ? 'bg-[#FFF0F6] font-bold text-[#A50064]'
                  : 'text-[#18191B] hover:bg-[#F8F9FB] hover:text-[#D82D8B]')
              }
            >
              <span>Giải pháp</span>
              <ChevronDown
                className={
                  'h-3.5 w-3.5 transition-transform duration-150 ' +
                  (openMenu === 'solutions' ? 'rotate-180' : '')
                }
              />
            </button>
            {openMenu === 'solutions' && renderDropdown('Giải pháp & Công nghệ', SOLUTIONS_ITEMS)}
          </li>

          <li
            className="relative"
            onMouseEnter={() => setOpenMenu('demo')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'demo' ? null : 'demo'))}
              className={
                'inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[14px] font-semibold transition-colors ' +
                (inDemo
                  ? 'bg-[#FFF0F6] font-bold text-[#A50064]'
                  : 'text-[#18191B] hover:bg-[#F8F9FB] hover:text-[#D82D8B]')
              }
            >
              <span>Trải nghiệm Demo</span>
              <ChevronDown
                className={
                  'h-3.5 w-3.5 transition-transform duration-150 ' +
                  (openMenu === 'demo' ? 'rotate-180' : '')
                }
              />
            </button>
            {openMenu === 'demo' &&
              renderDropdown('Không gian Sandbox Trực tiếp', DEMO_ITEMS, 'w-[355px]')}
          </li>

          <li
            className="relative"
            onMouseEnter={() => setOpenMenu('awareness')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'awareness' ? null : 'awareness'))}
              className={
                'inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[14px] font-semibold transition-colors ' +
                (inAwareness
                  ? 'bg-[#FFF0F6] font-bold text-[#A50064]'
                  : 'text-[#18191B] hover:bg-[#F8F9FB] hover:text-[#D82D8B]')
              }
            >
              <span>Cảnh giác</span>
              <ChevronDown
                className={
                  'h-3.5 w-3.5 transition-transform duration-150 ' +
                  (openMenu === 'awareness' ? 'rotate-180' : '')
                }
              />
            </button>
            {openMenu === 'awareness' && renderDropdown('Kiến thức An toàn AI', AWARENESS_ITEMS)}
          </li>

          <li>
            <button
              type="button"
              onClick={() => nav('about')}
              className={
                'inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3 text-[14px] font-semibold transition-colors ' +
                (activeTab === 'about'
                  ? 'bg-[#FFF0F6] font-bold text-[#A50064]'
                  : 'text-[#18191B] hover:bg-[#F8F9FB] hover:text-[#D82D8B]')
              }
            >
              Về Đội thi
            </button>
          </li>
        </ul>

        {/* Right: Tour + Account/Login + Primary MoMo Pill CTA */}
        <div className="ml-auto flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={onStartTour}
            title="Bật hướng dẫn Demo từng bước"
            className="hidden h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#F3C8DF] bg-[#FFF5FA] px-3.5 text-xs font-bold text-[#A50064] transition-colors hover:bg-[#FCE7F3] sm:inline-flex"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Hướng dẫn</span>
          </button>

          {user ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#EAECEF] bg-[#F8F9FB] px-3 text-xs font-bold text-[#18191B] transition-colors hover:border-[#F3B6D5] hover:bg-[#FFF5FA]"
              >
                <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[#A50064] text-[10px] font-bold text-white">
                  {user.name[0]}
                </span>
                <span className="tnum text-[#A50064]">
                  {wallet ? money(wallet.balance) : user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#71717A]" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-[#EAECEF] bg-white p-1.5 shadow-[0_16px_40px_rgba(24,25,27,0.12)]">
                  <div className="border-b border-[#F3F4F6] px-3 py-2.5">
                    <div className="text-xs font-bold text-[#18191B]">{user.name}</div>
                    {wallet && (
                      <div className="tnum mt-0.5 text-xs font-bold text-[#A50064]">
                        Số dư: {money(wallet.balance)}
                      </div>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => nav('wallet')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#18191B] hover:bg-[#FFF5FA] hover:text-[#A50064]"
                    >
                      <WalletIcon className="h-4 w-4 text-[#D82D8B]" />
                      <span>Ví &amp; Hóa đơn</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => nav('events')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#18191B] hover:bg-[#FFF5FA] hover:text-[#A50064]"
                    >
                      <ScrollText className="h-4 w-4 text-[#D82D8B]" />
                      <span>Nhật ký Kiểm toán</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => nav('lab')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#18191B] hover:bg-[#FFF5FA] hover:text-[#A50064]"
                    >
                      <FlaskConical className="h-4 w-4 text-[#D82D8B]" />
                      <span>Phòng Lab AI</span>
                    </button>
                    <div className="my-1 border-t border-[#F3F4F6]" />
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false)
                        onLogout()
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#BE123C] hover:bg-[#FFF1F2]"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden h-9 items-center px-3 text-[13.5px] font-semibold text-[#18191B] transition-colors hover:text-[#A50064] sm:inline-flex"
            >
              Đăng nhập
            </button>
          )}

          <button
            type="button"
            onClick={() => (user ? nav('lab') : onQuickDemo())}
            className="hidden h-9 shrink-0 items-center justify-center rounded-full bg-[#D82D8B] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors hover:bg-[#A50064] sm:inline-flex"
          >
            {user ? 'Phòng Lab AI' : 'Thử Demo ngay'}
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#18191B] hover:bg-[#F8F9FB] lg:hidden"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Contextual Sandbox Light Sub-Bar */}
      {showSubbar && (
        <div className="border-t border-[#F5DCEB] bg-[#FFF7FB]">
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
                      'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ' +
                      (active
                        ? 'bg-[#D82D8B] text-white shadow-2xs'
                        : 'text-[#4B5563] hover:bg-white hover:text-[#A50064]')
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
            {user && (
              <div className="hidden shrink-0 items-center gap-2 text-xs text-[#6B7280] md:flex">
                <span className="font-semibold text-[#18191B]">{user.name}</span>
                <span>·</span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="font-bold text-[#A50064] hover:underline"
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[68px] z-40 lg:hidden">
          <div className="absolute inset-0 bg-[#18191B]/35 backdrop-blur-2xs" onClick={() => setMobileOpen(false)} />
          <div className="relative ml-auto flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto border-l border-[#EAECEF] bg-white shadow-2xl">
            <div className="flex-1 p-5">
              <div className="mb-5 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onStartTour()
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F3C8DF] bg-[#FFF5FA] px-4 py-2.5 text-sm font-bold text-[#A50064]"
                >
                  <Compass className="h-4 w-4" />
                  <span>Hướng dẫn tương tác</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    user ? nav('lab') : onQuickDemo()
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D82D8B] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <FlaskConical className="h-4 w-4" />
                  <span>{user ? 'Mở Phòng Lab AI' : 'Thử Demo ngay'}</span>
                </button>
              </div>

              {DRAWER_SECTIONS.map((section) => (
                <div key={section.title} className="mb-4">
                  <div className="mb-1.5 px-2 text-[11px] font-bold tracking-wide text-[#71717A] uppercase">
                    {section.title}
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map(({ key, label, icon: Icon }) => {
                      const active = activeTab === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => nav(key)}
                          className={
                            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ' +
                            (active
                              ? 'bg-[#FFF0F6] font-bold text-[#A50064]'
                              : 'font-semibold text-[#18191B] hover:bg-[#F8F9FB]')
                          }
                        >
                          <Icon
                            className={
                              'h-4 w-4 shrink-0 ' + (active ? 'text-[#D82D8B]' : 'text-[#71717A]')
                            }
                          />
                          <span>{label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EAECEF] bg-[#F8F9FB] p-4">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-2 text-xs">
                    <span className="font-bold text-[#18191B]">{user.name}</span>
                    {wallet && (
                      <span className="tnum font-bold text-[#A50064]">{money(wallet.balance)}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      onLogout()
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] py-2 text-xs font-bold text-[#BE123C]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onOpenLogin()
                  }}
                  className="flex w-full items-center justify-center rounded-xl border border-[#EAECEF] bg-white py-2.5 text-sm font-bold text-[#18191B]"
                >
                  Đăng nhập tài khoản Sandbox
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
