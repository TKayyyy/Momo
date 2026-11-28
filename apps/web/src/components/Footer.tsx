import React from 'react'
import { ArrowUp } from 'lucide-react'
import { COMPETITION } from '../data/momoContent'
import type { MetaInfo, TabKey } from '../types'
import { FinTrustLogo } from './FinTrustLogo'

type Props = {
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
  onRunFastDemo: () => void
  onOpenLab: () => void
}

export function Footer({ onSelectTab, onOpenLab }: Props) {
  function goHome() {
    onSelectTab('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goDemo() {
    onOpenLab()
  }

  function goAbout() {
    onSelectTab('about')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="mt-auto bg-[#F5F4F2] text-[#1C171A]">
      <div className="mx-auto max-w-6xl px-5 pt-4 pb-10 md:px-8">
        <div className="border-t border-[#E5DCE1] pt-8">
          {/* Row 1: Left Brand Lockup · Center 3 Horizontal Links · Right Back-to-Top */}
          <div className="flex flex-col items-center justify-between gap-5 md:grid md:grid-cols-[1fr_auto_1fr]">
            <button
              type="button"
              onClick={goHome}
              aria-label="Về đầu trang chủ MoMo × FinTrust"
              className="transition-opacity hover:opacity-85 md:justify-self-start"
            >
              <FinTrustLogo variant="horizontal" theme="light" showMoMoLockup size={26} decorative />
            </button>

            <nav
              aria-label="Điều hướng cuối trang"
              className="flex flex-wrap items-center justify-center gap-2 text-[13.5px] font-semibold text-[#574D53] sm:gap-3 md:justify-self-center"
            >
              <button
                type="button"
                onClick={goHome}
                className="rounded-full px-3 py-1 transition-colors hover:bg-white/80 hover:text-[#A50064]"
              >
                Câu chuyện
              </button>
              <span className="text-[#D4C5CE]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={goDemo}
                className="rounded-full px-3 py-1 transition-colors hover:bg-white/80 hover:text-[#A50064]"
              >
                Demo
              </button>
              <span className="text-[#D4C5CE]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={goAbout}
                className="rounded-full px-3 py-1 transition-colors hover:bg-white/80 hover:text-[#A50064]"
              >
                Về đội thi
              </button>
            </nav>

            <button
              type="button"
              onClick={scrollTop}
              aria-label="Cuộn lên đầu trang"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9DF] bg-white/85 px-3.5 py-1.5 text-xs font-bold text-[#574D53] shadow-[0_2px_10px_rgba(28,20,25,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#D82D8B] hover:bg-white hover:text-[#A50064] md:justify-self-end"
            >
              <span>Lên đầu trang</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Row 2: Subtle Editorial Signature */}
          <div className="mt-6 flex flex-col items-center justify-between gap-2 text-center text-xs text-[#85757E] sm:flex-row sm:text-left">
            <p>
              © 2026 FinTrust × MoMo TechDay · Đội{' '}
              <strong className="font-semibold text-[#574D53]">{COMPETITION.teamName}</strong> — Đại
              học Công nghệ Thông tin (ĐHQG-HCM)
            </p>
            <p className="text-[11.5px] text-[#9A8B93]">
              Môi trường Ví mẫu phục vụ trình diễn cuộc thi
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
