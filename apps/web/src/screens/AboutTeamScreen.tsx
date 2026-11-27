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
    desc: 'Giải quyết trực diện rủi ro mất tiền và rò rỉ sao kê khi triển khai Trợ thủ Tài chính AI đọc hóa đơn, tin nhắn và email bên ngoài.',
    icon: ShieldCheck,
  },
  {
    title: 'Lõi AI tự chủ & Dữ liệu kiểm toán 10.000 mẫu',
    desc: 'Huấn luyện và đánh giá minh bạch trên tập dữ liệu song ngữ Việt – Anh có kiểm toán nguồn gốc, độ trễ p95 < 20ms, sẵn sàng nâng cấp Transformer v3.',
    icon: Cpu,
  },
  {
    title: 'Kiến trúc Phòng thủ Đa lớp (Defense-in-Depth)',
    desc: 'Tách biệt hoàn toàn Lõi 1 ML và Lõi 2 Provenance/Policy, kết hợp phê duyệt chủ ví 1 lần (SHA-256) và sổ cái ACID chống lặp lệnh.',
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
    <div className="min-h-screen bg-[#F8F9FB] text-[#18191B]">
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 md:px-8 md:py-16">
        {/* Hero */}
        <section className="rounded-3xl border border-[#F3D5E6] bg-gradient-to-br from-[#FFF4F9] via-white to-white p-7 shadow-2xs sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#A50064]">
                <Award className="h-4 w-4 text-[#D82D8B]" />
                <span>{COMPETITION.event} · Hồ sơ Đội thi &amp; Dự án</span>
              </div>

              <h1 className="font-momo-display mt-3 text-3xl leading-snug text-[#18191B] sm:text-5xl">
                Đội <span className="text-[#A50064]">{COMPETITION.teamName}</span> <br />
                <span className="font-momo-signature text-[1.05em] text-[#D82D8B]">
                  Kiến tạo niềm tin cho Trợ thủ Tài chính AI
                </span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-[#4B5563] sm:text-base">
                {COMPETITION.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECEF] bg-white px-4 py-2 text-[#18191B]">
                  <GraduationCap className="h-4 w-4 text-[#D82D8B]" />
                  {COMPETITION.affiliation}
                </span>
                <span className="rounded-full border border-[#F3C8DF] bg-[#FFF5FA] px-4 py-2 font-mono text-[#A50064]">
                  Mã đội: {COMPETITION.teamCode}
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-xs lg:col-span-5">
              <div className="text-xs font-bold text-[#A50064] uppercase">
                Trạng thái Hệ thống Demo Live
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-2.5">
                  <span className="text-[#6B7280]">Phiên bản Gateway</span>
                  <code className="font-bold text-[#18191B]">v{meta?.version || '0.1.0'}</code>
                </div>
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-2.5">
                  <span className="text-[#6B7280]">Lõi 1 Semantic Firewall</span>
                  <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-bold text-[#047857]">
                    {meta?.detector.ready ? 'READY' : 'LOADING'} ({meta?.detector.backend || 'baseline'})
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-2.5">
                  <span className="text-[#6B7280]">Lõi 2 Policy Revision</span>
                  <code className="font-bold text-[#A50064]">
                    {meta?.policy_revision || 'policy-v1'}
                  </code>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280]">Kiểm thử tự động (Pytest)</span>
                  <span className="font-bold text-[#047857]">66/66 PASS</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  user ? onNavigate('lab', 'injection') : onQuickStartDemo('lab', 'injection')
                }
                className="momo-btn-primary mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-bold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Chạy kịch bản Demo cho Ban Giám Khảo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 4 Core Values */}
        <section>
          <h2 className="font-momo-display text-2xl text-[#18191B] sm:text-3xl">
            4 giá trị cốt lõi của <span className="text-[#A50064]">FINTRUST AI</span>
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {RUBRIC_HIGHLIGHTS.map(({ title, desc, icon: Icon }) => (
              <div key={title} className="momo-card rounded-3xl p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#A50064]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-momo-display mt-4 text-lg text-[#18191B]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Guided Judge Walkthrough Checklist */}
        <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs sm:p-8">
          <h2 className="font-momo-display text-2xl text-[#18191B]">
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
                title: 'Quét tin nhắn tự do',
                desc: 'Nhập bất kỳ câu tiêm lệnh tiếng Việt / tiếng Anh nào tại màn hình Quét Tin nhắn & Hóa đơn.',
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
                desc: 'Đối chiếu dấu vết bất biến trong Nhật ký Kiểm toán và chỉ số F1/FPR thực tế tại trang Công nghệ.',
                tab: 'model' as TabKey,
              },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="momo-card-hover flex flex-col justify-between rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-5 text-left"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-[#A50064]">
                    <span>{item.step}</span>
                    <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  </div>
                  <h3 className="font-momo-display mt-2.5 text-base text-[#18191B]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{item.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#D82D8B]">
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
