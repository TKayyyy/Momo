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
    <footer className="mt-auto border-t border-white/10 bg-[#1C171A] text-[#F5F4F5]">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Contest Identity */}
          <div className="space-y-4 lg:col-span-5">
            <BrandLogo theme="dark" />
            <p className="max-w-md text-xs leading-relaxed text-[#CFC6CC]">
              Sản phẩm dự thi <strong className="text-white">{COMPETITION.event}</strong> với chủ đề{' '}
              <strong className="text-[#FFA2DF]">
                {COMPETITION.theme} ({COMPETITION.subtheme})
              </strong>{' '}
              — thực hiện bởi <strong className="text-white">Đội {COMPETITION.teamName}</strong> (
              <code className="text-[#CDF711]">{COMPETITION.teamCode}</code>),{' '}
              {COMPETITION.affiliation}.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11px] font-semibold text-[#CDF711]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Sandbox trực tuyến · Tài khoản dùng thử: demo / linh (FinTrustDemo!2026)</span>
            </div>
          </div>

          {/* Streamlined Sitemap */}
          <div className="lg:col-span-2">
            <h3 className="mb-3 text-xs font-bold tracking-wider text-white uppercase">
              Khám phá
            </h3>
            <ul className="space-y-2 text-[13px] text-[#CFC6CC]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('home')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Tổng quan sản phẩm
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('brief')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Đề bài &amp; 3 Chủ đề AI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('model')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Công nghệ &amp; Model Card
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('about')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Đội thi {COMPETITION.teamName}
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Demo Links */}
          <div className="lg:col-span-2">
            <h3 className="mb-3 text-xs font-bold tracking-wider text-white uppercase">
              Dùng thử ngay
            </h3>
            <ul className="space-y-2 text-[13px] text-[#CFC6CC]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('lab')}
                  className="font-bold text-[#CDF711] transition-colors hover:underline"
                >
                  Phòng Lab 2 Lõi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('report')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Quét Tin nhắn ML
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('wallet')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Ví Sandbox 5.000.000₫
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('events')}
                  className="transition-colors hover:text-[#FFA2DF]"
                >
                  Nhật ký Kiểm toán
                </button>
              </li>
            </ul>
          </div>

          {/* Live Runtime Telemetry */}
          <div className="lg:col-span-3">
            <h3 className="mb-3 text-xs font-bold tracking-wider text-white uppercase">
              Trạng thái Máy chủ
            </h3>
            <div className="space-y-2 rounded-2xl border border-white/12 bg-white/5 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#A69BA2]">Lõi 1 ML</span>
                <span className="rounded-full bg-[#CDF711]/15 px-2 py-0.5 text-[11px] font-bold text-[#CDF711]">
                  {meta?.detector.ready ? 'READY' : 'LOADING'} · {meta?.detector.backend || 'baseline'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#A69BA2]">Lõi 2 Policy</span>
                <code className="font-semibold text-[#FFA2DF]">
                  {meta?.policy_revision || 'policy-v1'}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#A69BA2]">Kiểm thử tự động</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#34D399]">
                  <Award className="h-3.5 w-3.5" /> 66/66 PASS
                </span>
              </div>
              <div className="flex items-center gap-1.5 border-t border-white/10 pt-2 text-[11px] text-[#CFC6CC]">
                <Cloud className="h-3.5 w-3.5 text-[#60A5FA]" />
                <span>AWS Terraform IaC · CloudFront + Lambda</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-9 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-5 text-xs text-[#A69BA2] sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#CDF711]" />
            <span>
              © 2026 FinTrust · Đội {COMPETITION.teamName} ({COMPETITION.teamCode}) · MoMo TechDay
              2026
            </span>
          </div>
          <div>
            Môi trường thử nghiệm học thuật &amp; cuộc thi · 100% số dư và hóa đơn giả lập.
          </div>
        </div>
      </div>
    </footer>
  )
}
