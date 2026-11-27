import React, { useEffect, useRef, useState } from 'react'
import {
  Award,
  BookOpen,
  ChevronDown,
  Compass,
  Cpu,
  FileText,
  FlaskConical,
  HelpCircle,
  Landmark,
  LogOut,
  Moon,
  ScanSearch,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet as WalletIcon,
} from 'lucide-react'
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
  onStartTour: () => void
  onOpenLogin: () => void
  onQuickDemo: () => void
  onLogout: () => void
}

type MegaItem = {
  key: TabKey
  label: string
  desc: string
  badge?: string
  icon: React.ComponentType<{ className?: string }>
}

const KNOWLEDGE_ITEMS: MegaItem[] = [
  {
    key: 'threats',
    label: '5 Tình huống Cảnh giác',
    desc: 'Nhận diện 5 kịch bản Indirect Prompt Injection nguy hiểm nhất',
    badge: 'HOT',
    icon: ShieldAlert,
  },
  {
    key: 'report',
    label: 'Quét & Báo cáo Lừa đảo Prompt',
    desc: 'Dán văn bản nghi ngờ để Lõi 1 ML quét trực tiếp (POST /api/inspect)',
    badge: 'LIVE ML',
    icon: ScanSearch,
  },
  {
    key: 'blog',
    label: 'Bản tin An toàn & Blog Kỹ thuật',
    desc: 'Phân tích chuyên sâu CaMeL, Fides, Provenance & bài học thực chiến',
    icon: BookOpen,
  },
  {
    key: 'faq',
    label: 'Trung tâm Trợ giúp & Hỏi đáp',
    desc: 'Tra cứu nhanh câu hỏi thường gặp về bảo mật AI & Ví Sandbox',
    icon: HelpCircle,
  },
]

const SANDBOX_ITEMS: MegaItem[] = [
  {
    key: 'lab',
    label: 'Phòng Kiểm Thử AI Lab',
    desc: 'Chạy trực tiếp Lõi 1 ML, Lõi 2 Policy & phê duyệt HITL (POST /api/run)',
    badge: 'DEMO CHÍNH',
    icon: FlaskConical,
  },
  {
    key: 'wallet',
    label: 'Ví Sandbox & Hóa đơn ACID',
    desc: 'Số dư 5.000.000₫, hóa đơn có phiên bản v1 & sổ cái chống chi trùng',
    icon: WalletIcon,
  },
  {
    key: 'events',
    label: 'Nhật ký Audit Trail',
    desc: 'Truy vết bất biến mọi phán quyết DENY / REVIEW & mã băm SHA-256',
    icon: ScrollText,
  },
  {
    key: 'model',
    label: 'Model Card & Kiến trúc AWS',
    desc: 'Chỉ số F1/FPR tập Test 10.000 mẫu & Terraform IaC 3 môi trường',
    icon: Cpu,
  },
]

const SUBBAR_SANDBOX: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'lab', label: 'Phòng Kiểm Thử AI Lab', icon: FlaskConical },
  { key: 'report', label: 'Quét nhanh Prompt ML', icon: ScanSearch },
  { key: 'wallet', label: 'Ví Sandbox & Hóa đơn', icon: WalletIcon },
  { key: 'events', label: 'Nhật ký Audit Trail', icon: ScrollText },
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
  const [openMenu, setOpenMenu] = useState<'knowledge' | 'sandbox' | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const inKnowledge = ['threats', 'report', 'blog', 'faq'].includes(activeTab)
  const inSandbox = ['lab', 'wallet', 'events', 'model'].includes(activeTab)
  const showSubbar = ['lab', 'wallet', 'events', 'report'].includes(activeTab)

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

  return (
    <header className="sticky top-0 z-50 w-full flex-none bg-white shadow-[0_2px_12px_rgba(165,0,100,0.07)]">
      {/* =====================================================================
          TIER 1: Authentic momo.vn/tai-chinh Top Utility Strip (34px)
          ===================================================================== */}
      <div className="hidden border-b border-[#F3E8EE] bg-gradient-to-r from-[#FFF5FA] via-[#FFF9FC] to-[#F6F3FF] text-[#574D53] lg:block">
        <div className="mx-auto flex h-8.5 max-w-6xl items-center justify-between px-5 text-xs font-semibold md:px-8">
          <ul className="flex items-center gap-5">
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('about')}
                className={
                  'inline-flex items-center gap-1 transition-colors hover:text-[#A50064] ' +
                  (activeTab === 'about' ? 'font-bold text-[#A50064]' : '')
                }
              >
                <Users className="h-3.5 w-3.5 text-[#EB2F96]" />
                <span>Về Đội IT Du Ký</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('blog')}
                className={
                  'transition-colors hover:text-[#A50064] ' +
                  (activeTab === 'blog' ? 'font-bold text-[#A50064]' : '')
                }
              >
                Bản tin An toàn &amp; Blog
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('faq')}
                className={
                  'transition-colors hover:text-[#A50064] ' +
                  (activeTab === 'faq' ? 'font-bold text-[#A50064]' : '')
                }
              >
                Trợ giúp &amp; Hỏi đáp
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('policy')}
                className={
                  'transition-colors hover:text-[#A50064] ' +
                  (activeTab === 'policy' ? 'font-bold text-[#A50064]' : '')
                }
              >
                Điều khoản &amp; Quyền riêng tư
              </button>
            </li>
          </ul>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1 rounded-full bg-[#EB2F96] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#A50064]"
            >
              <Compass className="h-3 w-3" />
              <span>Hướng dẫn Demo khoanh vùng (7 bước)</span>
            </button>
            <span className="h-3.5 w-px bg-[#E7E4E6]" />
            <button
              type="button"
              onClick={() => onSelectTab('report')}
              className="inline-flex items-center gap-1 font-bold text-[#D42A87] hover:underline"
            >
              <ScanSearch className="h-3.5 w-3.5" />
              <span>Quét nhanh Lừa đảo Prompt</span>
            </button>
            <span className="h-3.5 w-px bg-[#E7E4E6]" />
            <button
              type="button"
              onClick={() => onSelectTab('about')}
              className="inline-flex items-center gap-1 rounded-full bg-[#FEF1F9] px-2.5 py-0.5 text-[11px] font-bold text-[#A50064] ring-1 ring-[#F9B5C3]"
            >
              <Award className="h-3 w-3 text-[#EB2F96]" />
              <span>MoMo TechDay 2026 · TD26-T9B9QF</span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          TIER 2: Main 64px MoMo Portal Header with Mega-Menus
          ===================================================================== */}
      <nav
        ref={navRef}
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

        {/* Center-left: Single-line Primary Navigation + 2 Mega-Menus */}
        <div className="hidden items-center lg:ml-4 lg:flex xl:ml-6">
          <ul className="flex list-none items-center space-x-1">
            <li>
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className={
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (activeTab === 'home'
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                An toàn Bảo mật
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => onSelectTab('assistant')}
                className={
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (activeTab === 'assistant'
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                Trợ thủ AI
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => onSelectTab('finance')}
                className={
                  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (activeTab === 'finance'
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                Tài chính &amp; Ví Trả Sau
              </button>
            </li>

            {/* Mega-Menu 1: Cảnh giác & Tri thức */}
            <li
              className="relative"
              onMouseEnter={() => setOpenMenu('knowledge')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'knowledge' ? null : 'knowledge'))}
                className={
                  'inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (inKnowledge
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                <span>Cảnh giác &amp; Tri thức</span>
                <ChevronDown
                  className={
                    'h-3.5 w-3.5 transition-transform duration-150 ' +
                    (openMenu === 'knowledge' ? 'rotate-180' : '')
                  }
                />
              </button>

              {openMenu === 'knowledge' && (
                <div className="absolute left-0 top-full w-[350px] pt-2">
                  <div className="rounded-2xl border border-[#E7E4E6] bg-white p-2.5 shadow-[0_18px_48px_rgba(28,23,26,0.16)]">
                    <div className="px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#A50064] uppercase">
                      Trung tâm Cảnh giác &amp; Kiến thức
                    </div>
                    {KNOWLEDGE_ITEMS.map(({ key, label, desc, badge, icon: Icon }) => {
                      const active = activeTab === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setOpenMenu(null)
                            onSelectTab(key)
                          }}
                          className={
                            'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ' +
                            (active ? 'bg-[#FEF1F9]' : 'hover:bg-[#F5F4F5]')
                          }
                        >
                          <div
                            className={
                              'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ' +
                              (active
                                ? 'bg-[#EB2F96] text-white'
                                : 'bg-[#FEF1F9] text-[#A50064]')
                            }
                          >
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={
                                  'text-[13.5px] font-bold ' +
                                  (active ? 'text-[#A50064]' : 'text-[#1C171A]')
                                }
                              >
                                {label}
                              </span>
                              {badge && (
                                <span className="rounded bg-[#EB2F96] px-1.5 py-0.5 text-[9.5px] font-bold text-white">
                                  {badge}
                                </span>
                              )}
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

            {/* Mega-Menu 2: Sandbox & Công nghệ */}
            <li
              className="relative"
              onMouseEnter={() => setOpenMenu('sandbox')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'sandbox' ? null : 'sandbox'))}
                className={
                  'inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-bold transition-colors ' +
                  (inSandbox
                    ? 'bg-[#FEF1F9] text-[#EB2F96]'
                    : 'text-[#1C171A] hover:bg-[#F5F4F5]')
                }
              >
                <span>Sandbox &amp; Công nghệ</span>
                <ChevronDown
                  className={
                    'h-3.5 w-3.5 transition-transform duration-150 ' +
                    (openMenu === 'sandbox' ? 'rotate-180' : '')
                  }
                />
              </button>

              {openMenu === 'sandbox' && (
                <div className="absolute left-0 top-full w-[360px] pt-2">
                  <div className="rounded-2xl border border-[#E7E4E6] bg-white p-2.5 shadow-[0_18px_48px_rgba(28,23,26,0.16)]">
                    <div className="px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#A50064] uppercase">
                      Trải nghiệm Sandbox &amp; Hạ tầng AI
                    </div>
                    {SANDBOX_ITEMS.map(({ key, label, desc, badge, icon: Icon }) => {
                      const active = activeTab === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setOpenMenu(null)
                            onSelectTab(key)
                          }}
                          className={
                            'flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ' +
                            (active ? 'bg-[#FEF1F9]' : 'hover:bg-[#F5F4F5]')
                          }
                        >
                          <div
                            className={
                              'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ' +
                              (active
                                ? 'bg-[#EB2F96] text-white'
                                : 'bg-[#FEF1F9] text-[#A50064]')
                            }
                          >
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={
                                  'text-[13.5px] font-bold ' +
                                  (active ? 'text-[#A50064]' : 'text-[#1C171A]')
                                }
                              >
                                {label}
                              </span>
                              {badge && (
                                <span className="rounded bg-[#A50064] px-1.5 py-0.5 text-[9.5px] font-bold text-white">
                                  {badge}
                                </span>
                              )}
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
          </ul>
        </div>

        {/* Right: Dark/Light toggle + Account chip + Primary MoMo CTA */}
        <div className="ml-auto flex flex-nowrap items-center space-x-2">
          <button
            type="button"
            onClick={onToggleTheme}
            title={
              theme === 'dark'
                ? 'Chuyển sang Giao diện Sáng (MoMo Light)'
                : 'Chuyển sang Giao diện Tối (MoMo Security Dark)'
            }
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

      {/* =====================================================================
          TIER 3: Contextual Sandbox & Tools Sub-Bar
          ===================================================================== */}
      {showSubbar && (
        <div className="theme-scope border-t border-[#292427] bg-[#1C171A]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 overflow-x-auto px-5 py-2 md:px-8">
            <div className="flex items-center gap-1.5">
              {SUBBAR_SANDBOX.map(({ key, label, icon: Icon }) => {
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

      {/* Mobile / Tablet Quick Horizontal Navigation */}
      <nav
        aria-label="Điều hướng di động"
        className="flex items-center gap-1 overflow-x-auto border-t border-[#F5F4F5] bg-white px-4 py-1.5 lg:hidden"
      >
        {(
          [
            ['home', 'Bảo mật', ShieldCheck],
            ['assistant', 'Trợ thủ AI', Sparkles],
            ['finance', 'Tài chính', Landmark],
            ['report', 'Quét Prompt', ScanSearch],
            ['threats', 'Cảnh giác', ShieldAlert],
            ['lab', 'AI Lab', FlaskConical],
            ['wallet', 'Ví', WalletIcon],
            ['events', 'Audit', ScrollText],
            ['blog', 'Blog', BookOpen],
            ['faq', 'Hỏi đáp', HelpCircle],
            ['model', 'Công nghệ', Cpu],
            ['about', 'Đội thi', Users],
            ['policy', 'Chính sách', FileText],
          ] as [TabKey, string, React.ComponentType<{ className?: string }>][]
        ).map(([key, short]) => {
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
