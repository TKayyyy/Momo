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
    <footer className="keep-dark mt-auto border-t border-[#292427] bg-[#1C171A] text-[#C9CBCF]">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Team */}
          <div className="space-y-3.5">
            <BrandLogo variant="dark" size="sm" />
            <p className="text-xs leading-relaxed text-[#A8ABB2]">
              Sản phẩm dự thi <strong className="text-white">{COMPETITION.event}</strong> của{' '}
              <strong className="text-white">
                Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
              </strong>{' '}
              — {COMPETITION.affiliation}.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-[#FECCED]">
              <Lock className="h-3.5 w-3.5" />
              <span>Môi trường Sandbox · 100% tiền &amp; hóa đơn giả lập</span>
            </div>
          </div>

          {/* Column 2: Về chúng tôi & Tri thức (exact momo.vn Footer Group 1!) */}
          <div>
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-white uppercase">
              Về chúng tôi &amp; Tri thức
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => onSelectTab('about')} className="hover:text-[#FE68C6]">
                  Đội {COMPETITION.teamName} &amp; Lộ trình Giám khảo
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('assistant')} className="hover:text-[#FE68C6]">
                  Trợ Thủ Tài Chính với A.I
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('home')} className="hover:text-[#FE68C6]">
                  An toàn - Bảo mật A.I
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('blog')} className="hover:text-[#FE68C6]">
                  Bản tin An toàn &amp; Blog Kỹ thuật
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('faq')} className="hover:text-[#FE68C6]">
                  Trung tâm Trợ giúp &amp; Hỏi đáp
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('policy')} className="hover:text-[#FE68C6]">
                  Điều khoản, Quyền riêng tư &amp; Cloud Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Dịch vụ & Sandbox nổi bật (exact momo.vn Footer Group 2!) */}
          <div>
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-white uppercase">
              Dịch vụ &amp; Sandbox nổi bật
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => onSelectTab('lab')} className="font-bold text-[#FFA2DF] hover:text-[#FE68C6]">
                  ★ Phòng Kiểm Thử AI Lab (Demo 2 Lõi)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('report')} className="hover:text-[#FE68C6]">
                  Quét &amp; Báo cáo Lừa đảo Prompt (ML Scanner)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('finance')} className="hover:text-[#FE68C6]">
                  Trung Tâm Tài Chính &amp; Ví Trả Sau
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('wallet')} className="hover:text-[#FE68C6]">
                  Ví Sandbox 5.000.000₫ &amp; Hóa đơn ACID
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('events')} className="hover:text-[#FE68C6]">
                  Nhật ký An toàn (Audit Trail SHA-256)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('threats')} className="hover:text-[#FE68C6]">
                  5 Tình huống Cảnh giác Prompt Injection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('model')} className="hover:text-[#FE68C6]">
                  Model Card &amp; Kiến trúc AWS Cloud
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Competition & Cloud Info */}
          <div>
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-white uppercase">
              Chuẩn Bảo mật &amp; Hạ tầng Cloud
            </h3>
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#121212] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#94979E]">Phiên bản</span>
                <span className="font-mono font-bold text-white">v{meta?.version || '0.1.0'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94979E]">Policy Engine</span>
                <span className="font-mono text-[#FECCED]">{meta?.policy_revision || 'policy-v1'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94979E]">Lõi 1 ML</span>
                <span className="font-semibold text-[#4ADE80]">
                  {meta?.detector.backend || 'baseline'}
                </span>
              </div>
              <div className="border-t border-white/10 pt-2 text-[11px] text-[#94979E]">
                AWS IaC: <span className="text-white">dev (v3) · staging (v1) · prod (v0)</span>
              </div>
            </div>

            <ul className="mt-3 space-y-1.5 text-[11px] text-[#A8ABB2]">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#EB2F96]" />
                <span>OWASP LLM01 / LLM06:2025 &amp; NIST AI 600-1</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Cloud className="h-3.5 w-3.5 text-[#59B4FF]" />
                <span>AWS GenAI Lens · CaMeL · Fides · Progent</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-[#4ADE80]" />
                <span>13 màn hình · 66/66 Security Pytest PASS</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#94979E] sm:flex-row">
          <div>
            © 2026 MoMo | FINTRUST · Đội {COMPETITION.teamName} ({COMPETITION.teamCode}) · Dự thi{' '}
            {COMPETITION.event}.
          </div>
          <div>
            Giao diện lấy cảm hứng trải nghiệm từ hệ sinh thái MoMo · Không phải ứng dụng thanh toán thật.
          </div>
        </div>
      </div>
    </footer>
  )
}
