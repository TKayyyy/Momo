import React, { useEffect, useRef, useState } from 'react'
import { Menu, Play, X } from 'lucide-react'
import { COMPETITION } from '../data/momoContent'
import type { MetaInfo, TabKey, UserInfo, Wallet } from '../types'
import { FinTrustLogo, MoMoOpenMark } from './FinTrustLogo'

type Props = {
  activeTab: TabKey
  user: UserInfo | null
  wallet: Wallet | null
  meta: MetaInfo | null
  busy?: boolean
  onSelectTab: (tab: TabKey) => void
  onStartTour: () => void
  onOpenLogin: () => void
  onRunFastDemo: () => void
  onOpenLab: () => void
  onSwitchAccount?: (account: 'demo' | 'linh') => void
  onLogout: () => void
}

const LANDING_ANCHORS = [
  { id: 'ba-chu-de', label: 'Câu chuyện' },
  { id: 'hanh-trinh-ai', label: '4 Bước bảo vệ' },
  { id: 'co-che', label: 'Cơ chế 2 Lõi' },
  { id: 'thuc-nghiem', label: 'Số liệu AI' },
  { id: 'doi-thi', label: 'Đội thi' },
]

export function Navbar({ activeTab, onSelectTab, onOpenLab }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showTopBar, setShowTopBar] = useState(false)
  const lastScrollY = useRef(0)

  const isLandingPage = activeTab === 'home'
  const isDemoPage = !isLandingPage && activeTab !== 'about'
  const isSubPage = !isLandingPage

  useEffect(() => {
    setMobileOpen(false)
    lastScrollY.current = window.scrollY

    if (!isLandingPage) {
      setShowTopBar(true)
      return
    }

    setShowTopBar(false)

    function onScroll() {
      const y = Math.max(0, window.scrollY)
      const delta = y - lastScrollY.current

      if (y <= 36) {
        setShowTopBar(false)
        lastScrollY.current = y
        return
      }

      if (delta < -8) {
        setShowTopBar(true)
        lastScrollY.current = y
      } else if (delta > 8) {
        setShowTopBar(false)
        setMobileOpen(false)
        lastScrollY.current = y
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [activeTab, isLandingPage])

  function scrollToAnchor(id: string) {
    setMobileOpen(false)
    if (isLandingPage) {
      setShowTopBar(false)
    }
    if (isSubPage) {
      onSelectTab('home')
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function goHomeTop() {
    setMobileOpen(false)
    setShowTopBar(false)
    onSelectTab('home')
  }

  function goDemo() {
    setMobileOpen(false)
    if (!isDemoPage) {
      onOpenLab()
    }
  }

  function goAbout() {
    setMobileOpen(false)
    if (activeTab !== 'about') {
      onSelectTab('about')
    }
  }

  // =========================================================================
  // 1) LANDING PAGE (#/) — Minimalist MoMo-style centered 2-logo top bar
  // =========================================================================
  if (isLandingPage) {
    return (
      <header
        className={
          'fixed top-0 inset-x-0 z-50 w-full flex-none border-b border-white/70 bg-white/82 backdrop-blur-xl shadow-[0_4px_20px_rgba(28,16,24,0.04)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ' +
          (showTopBar
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0')
        }
      >
        <nav
          aria-label="Thương hiệu MoMo × FinTrust"
          className="mx-auto flex h-[52px] max-w-6xl items-center justify-center px-4"
        >
          <button
            type="button"
            onClick={goHomeTop}
            aria-label="Về đầu trang chủ MoMo × FinTrust"
            className="inline-flex items-center rounded-full px-3 py-1.5 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
          >
            <MoMoOpenMark size={28} color="#A50064" className="shrink-0" />
            <span className="mx-3 h-5 w-px shrink-0 bg-[#E6D6E0]" aria-hidden="true" />
            <FinTrustLogo variant="symbol" size={28} decorative />
          </button>
        </nav>
      </header>
    )
  }

  // =========================================================================
  // 2) SHARED SUBPAGE TOP BAR (#/demo & #/ve-chung-toi)
  //    Borderless open-air horizontal links + pure GPU translate3d underline!
  // =========================================================================
  const activeIdx = activeTab === 'about' ? 2 : 1
  const primaryTabs = [
    { key: 'home' as const, label: 'Câu chuyện', active: false, onClick: goHomeTop },
    { key: 'demo' as const, label: 'Demo', active: isDemoPage, onClick: goDemo },
    {
      key: 'about' as const,
      label: 'Về đội thi',
      active: activeTab === 'about',
      onClick: goAbout,
    },
  ]

  return (
    <header className="sticky top-0 inset-x-0 z-50 w-full flex-none border-b border-[#EAE1E6]/90 bg-white/86 backdrop-blur-xl">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex h-[56px] max-w-6xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:px-8"
      >
        {/* Left Slot (1fr): Clean Brand Lockup */}
        <div className="flex items-center md:justify-self-start">
          <button
            type="button"
            onClick={goHomeTop}
            className="flex-none py-1 text-left transition-opacity hover:opacity-80"
            aria-label="Trang chủ FinTrust × MoMo"
          >
            <FinTrustLogo variant="horizontal" showMoMoLockup size={25} decorative />
          </button>
        </div>

        {/* Center Slot (auto): Borderless 3-Column Links w/ Pure GPU Sliding Underline */}
        <div
          role="tablist"
          aria-label="Chuyển trang"
          className="relative hidden h-full w-[312px] grid-cols-3 items-center md:grid md:justify-self-center"
        >
          {primaryTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              aria-current={tab.active ? 'page' : undefined}
              className={
                'flex h-full w-full items-center justify-center text-[13.5px] whitespace-nowrap transition-colors duration-200 ' +
                (tab.active
                  ? 'font-bold text-[#A50064]'
                  : 'font-semibold text-[#6E6068] hover:text-[#1C171A]')
              }
            >
              {tab.label}
            </button>
          ))}

          {/* Hardware-accelerated sliding luminous indicator (zero box, zero FLIP distortion) */}
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(${activeIdx * 104 + 28}px, 0, 0)`,
            }}
            className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] w-[48px] rounded-full bg-gradient-to-r from-[#E12D89] to-[#A50064] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          />
        </div>

        {/* Right Slot (1fr): Subtle Editorial Signature (No Boxy Pill) */}
        <div className="flex items-center justify-end gap-2 md:justify-self-end">
          <span className="hidden text-xs font-semibold text-[#85757E] md:inline">
            Đội <strong className="font-bold text-[#574D53]">{COMPETITION.teamName}</strong>
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1C171A] hover:bg-[#FAF5F8] md:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Compact Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[56px] z-40 md:hidden">
          <div
            className="absolute inset-0 bg-[#18121B]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-72 max-w-[84vw] flex-col justify-between border-l border-[#EAE1E6] bg-white p-5">
            <div className="space-y-4">
              <div className="space-y-1">
                {primaryTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={tab.onClick}
                    className={
                      'flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-colors ' +
                      (tab.active
                        ? 'bg-[#FDF1F8] text-[#A50064]'
                        : 'text-[#1C171A] hover:bg-[#FAF8F9]')
                    }
                  >
                    <span>{tab.label}</span>
                    {tab.key === 'demo' && !tab.active && (
                      <Play className="h-3.5 w-3.5 fill-current text-[#D42A87]" />
                    )}
                  </button>
                ))}
              </div>

              <div className="border-t border-[#EFE9ED] pt-3">
                <div className="mb-2 px-2 text-[11px] font-bold tracking-wider text-[#85757E] uppercase">
                  Mục trên Câu chuyện
                </div>
                <div className="space-y-1">
                  {LANDING_ANCHORS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToAnchor(item.id)}
                      className="block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#574D53] hover:bg-[#FDF1F8] hover:text-[#A50064]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#EFE9ED] pt-3 text-[11px] text-[#85757E]">
              MoMo TechDay 2026 · Đội {COMPETITION.teamName}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
