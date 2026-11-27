import React from 'react'
import { Award, Cloud, Lock, ShieldCheck } from 'lucide-react'
import { COMPETITION } from '../data/momoContent'
import type { MetaInfo, TabKey } from '../types'
import { BrandLogo } from './BrandLogo'

type Props = {
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
}

export function Footer({ meta, onSelectTab }: Props) {
  return (
    <footer className="mt-auto border-t border-[#EAECEF] bg-[#F8F9FB] text-[#4B5563]">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Team */}
          <div className="space-y-4">
            <BrandLogo size="sm" />
            <p className="text-xs leading-relaxed text-[#4B5563]">
              Sản phẩm dự thi <strong className="text-[#18191B]">{COMPETITION.event}</strong> của{' '}
              <strong className="text-[#18191B]">
                Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
              </strong>{' '}
              — {COMPETITION.affiliation}.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F6D5E8] bg-[#FFF5F9] px-3 py-1.5 text-[11px] font-semibold text-[#A50064]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Môi trường Sandbox · 100% tiền giả lập</span>
            </div>
          </div>

          {/* Column 2: Giải pháp & Sản phẩm */}
          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-wider text-[#18191B] uppercase">
              Giải pháp &amp; Sản phẩm
            </h3>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('home')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Trang chủ An toàn Bảo mật
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('assistant')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Trợ thủ Tài chính AI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('finance')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Tài chính &amp; Ví Trả Sau
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('model')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Công nghệ &amp; Model Card
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('about')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Đội {COMPETITION.teamName} &amp; TechDay 2026
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Trải nghiệm & Cảnh giác */}
          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-wider text-[#18191B] uppercase">
              Trải nghiệm &amp; Cảnh giác
            </h3>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('lab')}
                  className="font-bold text-[#A50064] transition-colors hover:text-[#D82D8B]"
                >
                  Phòng Kiểm Thử AI Lab
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('report')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Quét Tin nhắn &amp; Hóa đơn
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('wallet')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Ví Sandbox &amp; Hóa đơn
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('events')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Nhật ký Kiểm toán
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('threats')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  5 Tình huống Lừa đảo AI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('blog')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Cẩm nang &amp; Blog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('faq')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Hỏi đáp thường gặp
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('policy')}
                  className="transition-colors hover:text-[#A50064]"
                >
                  Điều khoản &amp; Quyền riêng tư
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Live System Info Card */}
          <div>
            <h3 className="mb-3.5 text-xs font-bold tracking-wider text-[#18191B] uppercase">
              Thông số Hệ thống
            </h3>
            <div className="space-y-2.5 rounded-2xl border border-[#EAECEF] bg-white p-4 text-xs shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">Phiên bản</span>
                <span className="font-mono font-bold text-[#18191B]">v{meta?.version || '0.1.0'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">Lõi 1 ML</span>
                <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#047857]">
                  {meta?.detector.ready ? 'Sẵn sàng' : 'Đang nạp'} · {meta?.detector.backend || 'baseline'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A]">Lõi 2 Policy</span>
                <span className="font-mono font-semibold text-[#A50064]">
                  {meta?.policy_revision || 'policy-v1'}
                </span>
              </div>
              <div className="border-t border-[#F3F4F6] pt-2 text-[11px] text-[#71717A]">
                AWS IaC: <span className="font-semibold text-[#18191B]">dev · staging · prod</span>
              </div>
            </div>

            <ul className="mt-3.5 space-y-1.5 text-[11.5px] text-[#4B5563]">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D82D8B]" />
                <span>OWASP LLM01 / LLM06:2025 &amp; NIST AI 600-1</span>
              </li>
              <li className="flex items-center gap-2">
                <Cloud className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>CaMeL · Fides · AWS GenAI Security Lens</span>
              </li>
              <li className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-[#047857]" />
                <span>66/66 ca kiểm thử bảo mật tự động đạt</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#EAECEF] pt-6 text-xs text-[#71717A] sm:flex-row">
          <div>
            © 2026 MoMo | FINTRUST · Đội {COMPETITION.teamName} ({COMPETITION.teamCode}) · {COMPETITION.event}
          </div>
          <div>
            Giao diện minh họa trải nghiệm an toàn tài chính · Không phải ứng dụng thanh toán thật.
          </div>
        </div>
      </div>
    </footer>
  )
}
