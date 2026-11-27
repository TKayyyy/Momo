import React from 'react'
import { Award, Cloud, Lock, ShieldCheck } from 'lucide-react'
import { COMPETITION } from '../data/momoContent'
import type { MetaInfo, TabKey } from '../types'

type Props = {
  meta: MetaInfo | null
  onSelectTab: (tab: TabKey) => void
}

export function Footer({ meta, onSelectTab }: Props) {
  return (
    <footer className="mt-auto bg-[#242628] text-[#C9CBCF]">
      <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Team */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D42A87] to-[#A50064] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-extrabold text-white">FINTRUST AI</div>
                <div className="text-[11px] text-[#FF9DBE]">Financial Agent Security Gateway</div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#A8ABB2]">
              Sản phẩm dự thi <strong className="text-white">{COMPETITION.event}</strong> của{' '}
              <strong className="text-white">Đội {COMPETITION.teamName} ({COMPETITION.teamCode})</strong> —{' '}
              {COMPETITION.affiliation}.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-[#FECCED]">
              <Lock className="h-3.5 w-3.5" />
              <span>Môi trường Sandbox · 100% tiền &amp; hóa đơn giả lập</span>
            </div>
          </div>

          {/* Column 2: Product Screens */}
          <div>
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-white uppercase">
              Khám phá &amp; Sandbox
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => onSelectTab('home')} className="hover:text-[#FE68C6]">
                  An toàn Bảo mật AI · Trang chủ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('assistant')} className="hover:text-[#FE68C6]">
                  Trợ thủ Tài chính với A.I
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('threats')} className="hover:text-[#FE68C6]">
                  5 Tình huống Cảnh giác Prompt Injection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('lab')} className="hover:text-[#FE68C6]">
                  Phòng Kiểm Thử AI Lab (Demo trực tiếp)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('wallet')} className="hover:text-[#FE68C6]">
                  Ví Sandbox &amp; Hóa đơn có phiên bản
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('events')} className="hover:text-[#FE68C6]">
                  Trung tâm An toàn &amp; Audit Trail
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectTab('model')} className="hover:text-[#FE68C6]">
                  Công nghệ, Model Card &amp; TechDay 2026
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Security & Standards */}
          <div>
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-white uppercase">
              Chuẩn An toàn Bảo mật
            </h3>
            <ul className="space-y-2 text-xs text-[#A8ABB2]">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#EB2F96]" />
                <span>OWASP LLM01 &amp; LLM06:2025</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#EB2F96]" />
                <span>NIST AI 600-1 &amp; AI 100-2 (2025)</span>
              </li>
              <li className="flex items-center gap-2">
                <Cloud className="h-3.5 w-3.5 text-[#59B4FF]" />
                <span>AWS GenAI Lens (GENSEC04 / GENSEC05)</span>
              </li>
              <li className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-[#4ADE80]" />
                <span>CaMeL · Fides · Progent · ROPE</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Competition & Cloud Info */}
          <div>
            <h3 className="mb-3 text-xs font-extrabold tracking-wider text-white uppercase">
              Kiến trúc Cloud &amp; Phiên bản
            </h3>
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#1B1D1F] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#94979E]">Phiên bản</span>
                <span className="font-mono font-bold text-white">v{meta?.version || '0.1.0'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94979E]">Policy Engine</span>
                <span className="font-mono text-[#FECCED]">{meta?.policy_revision || 'policy-v1'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#94979E]">Lõi AI mặc định</span>
                <span className="font-semibold text-[#4ADE80]">
                  {meta?.detector.backend || 'baseline'}
                </span>
              </div>
              <div className="border-t border-white/10 pt-2 text-[11px] text-[#94979E]">
                AWS IaC: <span className="text-white">dev (v3) · staging (v1) · prod (v0)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#94979E] sm:flex-row">
          <div>
            © 2026 FINTRUST AI · Đội {COMPETITION.teamName} ({COMPETITION.teamCode}) · Dự thi {COMPETITION.event}.
          </div>
          <div>
            Giao diện lấy cảm hứng trải nghiệm từ hệ sinh thái MoMo · Không phải ứng dụng thanh toán thật.
          </div>
        </div>
      </div>
    </footer>
  )
}
