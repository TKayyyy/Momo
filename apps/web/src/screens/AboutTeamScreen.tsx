import React from 'react'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { COMPETITION, type ScenarioId } from '../data/momoContent'
import type { MetaInfo, TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  meta: MetaInfo | null
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

const RUBRIC_HIGHLIGHTS = [
  {
    title: 'Tính thực tiễn & Đúng trọng tâm FinTech',
    desc: 'Giải quyết trực diện rủi ro mất tiền và rò rỉ sao kê khi triển khai Trợ thủ Tài chính A.I đọc hóa đơn, tin nhắn và email bên ngoài.',
    icon: ShieldCheck,
  },
  {
    title: 'Lõi AI tự chủ & Dữ liệu kiểm toán 10.000 mẫu',
    desc: 'Huấn luyện và đánh giá minh bạch trên tập dữ liệu song ngữ Việt – Anh có kiểm toán nguồn gốc, độ trễ p95 < 20ms, sẵn sàng nâng cấp Transformer v3.',
    icon: Cpu,
  },
  {
    title: 'Kiến trúc Phòng thủ Đa lớp (Defense-in-Depth)',
    desc: 'Tách biệt hoàn toàn Lõi 1 ML và Lõi 2 Provenance/Policy, kết hợp phê duyệt chủ ví 1 lần (SHA-256) và sổ cái ACID chống Replay/Race Condition.',
    icon: Layers,
  },
  {
    title: 'Cloud-Native IaC 3 Môi trường trên AWS',
    desc: 'Chuẩn hóa 11 module Terraform từ bản dev v3 Ultra-Lean Serverless (~$8–15/tháng) đến staging v1 và prod v0 Enterprise.',
    icon: Cloud,
  },
]

export function AboutTeamScreen({ user, meta, onQuickStartDemo, onNavigate }: Props) {
  return (
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 md:px-8 md:py-16">
        {/* Hero (inspired by momo.careers & Về MoMo) */}
        <section className="relative overflow-hidden rounded-3xl border border-[#443B41] bg-[#292427] p-7 sm:p-10">
          <div
            aria-hidden="true"
            className="bg-gradient-radial-mm pointer-events-none absolute -top-16 left-0 right-0 h-44 opacity-60"
          />
          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1C171A] px-3.5 py-1 text-xs font-bold text-[#FFA2DF]">
                <Award className="h-3.5 w-3.5 text-[#EB2F96]" />
                <span>{COMPETITION.event} · Hồ sơ Đội thi &amp; Dự án</span>
              </div>

              <h1 className="font-momo-display mt-3 text-3xl leading-snug text-white sm:text-5xl">
                Đội <span className="text-gradient-mm">{COMPETITION.teamName}</span> <br />
                <span className="font-momo-signature text-[1.05em] text-[#FFA2DF]">
                  Kiến tạo niềm tin cho Trợ thủ Tài chính A.I
                </span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#A69BA2] sm:text-base">
                {COMPETITION.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#574D53] bg-[#1C171A] px-3.5 py-2 text-white">
                  <GraduationCap className="h-4 w-4 text-[#EB2F96]" />
                  {COMPETITION.affiliation}
                </span>
                <span className="rounded-lg border border-[#574D53] bg-[#1C171A] px-3.5 py-2 font-mono text-[#FFA2DF]">
                  Mã đội: {COMPETITION.teamCode}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#574D53] bg-[#1C171A] p-6 lg:col-span-5">
              <div className="text-xs font-bold text-[#F95396] uppercase">
                Trạng thái Hệ thống Demo Live
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[#443B41] pb-2.5">
                  <span className="text-[#A69BA2]">Phiên bản Gateway</span>
                  <code className="font-bold text-white">v{meta?.version || '0.1.0'}</code>
                </div>
                <div className="flex items-center justify-between border-b border-[#443B41] pb-2.5">
                  <span className="text-[#A69BA2]">Lõi 1 Semantic Firewall</span>
                  <span className="font-bold text-[#4ADE80]">
                    {meta?.detector.ready ? 'READY' : 'LOADING'} ({meta?.detector.backend || 'baseline'})
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#443B41] pb-2.5">
                  <span className="text-[#A69BA2]">Lõi 2 Policy Revision</span>
                  <code className="font-bold text-[#FFA2DF]">
                    {meta?.policy_revision || 'policy-v1'}
                  </code>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A69BA2]">Kiểm thử tự động (Pytest)</span>
                  <span className="font-bold text-[#4ADE80]">66/66 PASS</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  user ? onNavigate('lab', 'injection') : onQuickStartDemo('lab', 'injection')
                }
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#EB2F96] text-xs font-bold text-white transition-colors hover:bg-[#D42A87]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Chạy kịch bản Demo cho Ban Giám Khảo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 4 Core Values / Competition Rubric */}
        <section>
          <h2 className="font-momo-display text-2xl text-white sm:text-3xl">
            4 giá trị cốt lõi của <span className="text-gradient-mm">FINTRUST AI</span>
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {RUBRIC_HIGHLIGHTS.map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="rounded-2xl border border-[#443B41] bg-[#292427] p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C171A] text-[#F95396] ring-1 ring-[#574D53]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-momo-display mt-4 text-lg text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A69BA2]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Guided Judge Walkthrough Checklist */}
        <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 sm:p-8">
          <h2 className="font-momo-display text-2xl text-white">
            Lộ trình 2 phút trải nghiệm nhanh dành cho Ban Giám Khảo
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              {
                step: 'Bước 01',
                title: 'Thử tấn công 30s',
                desc: 'Chạy kịch bản đổi người nhận DEMO-9988 ngay trên Trang chủ hoặc Phòng Kiểm Thử AI Lab.',
                tab: 'lab' as TabKey,
              },
              {
                step: 'Bước 02',
                title: 'Quét Prompt tự do',
                desc: 'Nhập bất kỳ câu tiêm lệnh tiếng Việt / tiếng Anh nào tại màn hình Quét & Báo cáo Lừa đảo.',
                tab: 'report' as TabKey,
              },
              {
                step: 'Bước 03',
                title: 'Phê duyệt HITL & Ví',
                desc: 'Chạy kịch bản Hóa đơn hợp lệ INV-123, bấm xác nhận SHA-256 1 lần và kiểm tra số dư Ví Sandbox.',
                tab: 'wallet' as TabKey,
              },
              {
                step: 'Bước 04',
                title: 'Kiểm toán & Model Card',
                desc: 'Đối chiếu dấu vết bất biến trong Nhật ký Audit Trail và chỉ số F1/FPR thực tế tại trang Công nghệ.',
                tab: 'model' as TabKey,
              },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="atbm-shadow-hover flex flex-col justify-between rounded-xl border border-[#574D53] bg-[#1C171A] p-5 text-left"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-[#F95396]">
                    <span>{item.step}</span>
                    <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                  </div>
                  <h3 className="font-momo-display mt-2.5 text-base text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A69BA2]">{item.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#FFA2DF]">
                  <span>Mở màn hình này</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
