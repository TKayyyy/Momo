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
  Users,
} from 'lucide-react'
import { FinTrustEmblem } from '../components/BrandLogo'
import { COMPETITION, type ScenarioId } from '../data/momoContent'
import type { MetaInfo, TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  meta: MetaInfo | null
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onSwitchAccount?: (acct: 'demo' | 'linh') => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

const WORKSPACE_PILLARS = [
  {
    title: 'Con người làm trung tâm (Human Centered)',
    desc: 'AI hỗ trợ đọc hóa đơn dài và tóm tắt chi tiêu mỗi ngày, nhưng mọi quyết định chuyển tiền cuối cùng luôn thuộc về chủ ví qua xác nhận SHA-256 dùng 1 lần.',
    icon: Users,
  },
  {
    title: 'AI cốt lõi & Trung thực thực nghiệm',
    desc: 'Tự xây dựng tập dữ liệu 10.000 mẫu có kiểm toán nguồn gốc (5.000 tiếng Việt), công bố minh bạch Precision / Recall / FPR thực tế trên tập Test tách biệt.',
    icon: Cpu,
  },
  {
    title: 'Phòng thủ 2 Lõi độc lập (Defense-in-Depth)',
    desc: 'Không bao giờ đặt trọn niềm tin vào một bộ lọc LLM duy nhất: tách biệt Lõi 1 Ngữ nghĩa khỏi Lõi 2 Provenance từng tham số và Sổ cái ACID.',
    icon: Layers,
  },
  {
    title: 'Thực thi xuất sắc — Dùng được ngay hôm nay',
    desc: 'Sản phẩm vận hành trực tuyến từ giao diện Web, REST API, 66/66 ca kiểm thử tự động đến 11 module Terraform IaC cho 3 môi trường AWS.',
    icon: Cloud,
  },
]

export function AboutTeamScreen({
  user,
  meta,
  onQuickStartDemo,
  onSwitchAccount,
  onNavigate,
}: Props) {
  return (
    <div className="min-h-screen bg-[#FAF9FA] text-[#1C171A]">
      {/* MoMo Careers-inspired Team Hero */}
      <section className="momo-hero-banner border-b border-[#FECCED] py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFA2DF] bg-white/85 px-3.5 py-1 text-xs font-bold text-[#A50064]">
              <Award className="h-3.5 w-3.5" />
              <span>{COMPETITION.event} · Hồ sơ Đội thi</span>
            </div>

            <h1 className="mt-4 text-3xl text-[#1C171A] sm:text-5xl">
              Đội <span className="text-[#A50064]">{COMPETITION.teamName}</span>
            </h1>
            <p className="font-momo-signature mt-1 text-2xl text-[#D42A87] sm:text-3xl">
              Kiến tạo không gian tài chính số an toàn với AI
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#443B41] sm:text-base">
              {COMPETITION.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E7E4E6] bg-white px-3.5 py-2 text-[#1C171A]">
                <GraduationCap className="h-4 w-4 text-[#D42A87]" />
                {COMPETITION.affiliation}
              </span>
              <span className="rounded-[10px] border border-[#FECCED] bg-white px-3.5 py-2 font-mono text-[#A50064]">
                Mã đội: {COMPETITION.teamCode}
              </span>
            </div>
          </div>

          {/* FinTrust Brand Mark Construction & Lockup Showcase */}
          <div className="rounded-3xl border border-[#292427] bg-[#151515] p-6 text-white shadow-xl lg:col-span-5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#A69BA2]">
              <span>NHẬN DIỆN THƯƠNG HIỆU FINTRUST</span>
              <span className="font-mono text-[#CDF711]">2-CORE SYMMETRY</span>
            </div>

            {/* Geometric Construction Grid + Lockups */}
            <div className="mt-5 grid grid-cols-2 items-center gap-4 rounded-2xl border border-white/10 bg-[#1C171A] p-5">
              {/* Vertical Lockup */}
              <div className="flex flex-col items-center justify-center border-r border-white/10 pr-3 text-center">
                <FinTrustEmblem color="#CDF711" className="h-12 w-[54px]" />
                <span className="mt-2.5 text-lg font-extrabold tracking-[-0.025em] text-white">
                  FinTrust
                </span>
                <span className="mt-1 text-[10px] text-[#A69BA2]">Vertical Lockup</span>
              </div>

              {/* Horizontal Lockup */}
              <div className="flex flex-col items-center justify-center pl-1 text-center">
                <div className="inline-flex items-center gap-2">
                  <FinTrustEmblem color="#CDF711" className="h-8 w-9 shrink-0" />
                  <span className="text-lg font-extrabold tracking-[-0.025em] text-white">
                    FinTrust
                  </span>
                </div>
                <span className="mt-3 text-[10px] text-[#A69BA2]">Horizontal Lockup</span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#CFC6CC]">
              Biểu tượng lục giác đối xứng tâm 180° đại diện cho <strong>2 Lõi bảo vệ độc lập</strong>{' '}
              (Lõi 1 Ngữ nghĩa AI &amp; Lõi 2 Kiểm soát Tất định) khóa chặt an toàn quanh tài sản chủ
              ví mà không chạm trực tiếp luồng dữ liệu thô bên ngoài.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-12 md:px-8 lg:py-16">
        {/* 4 Engineering Culture & Values (momo.careers style) */}
        <section>
          <div className="text-xs font-bold tracking-wider text-[#A50064] uppercase">
            Triết lý xây dựng sản phẩm · Imagine the Future Workspace
          </div>
          <h2 className="mt-1.5 text-2xl text-[#1C171A] sm:text-3xl">
            4 giá trị cốt lõi của <span className="text-[#A50064]">Đội {COMPETITION.teamName}</span>
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {WORKSPACE_PILLARS.map(({ title, desc, icon: Icon }) => (
              <div key={title} className="momo-card rounded-2xl p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF1F9] text-[#A50064]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#1C171A]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#443B41]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2-Minute Judge Walkthrough + Live Telemetry */}
        <section className="rounded-3xl border border-[#E7E4E6] bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="text-xs font-bold text-[#A50064] uppercase">
                Hướng dẫn chấm thử trực tuyến · Không phụ thuộc máy local
              </div>
              <h2 className="mt-1 text-2xl text-[#1C171A]">
                Lộ trình 2 phút trải nghiệm nhanh dành cho Ban Giám Khảo
              </h2>
            </div>

            {onSwitchAccount && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onSwitchAccount('demo')}
                  className="rounded-[9px] border border-[#FFA2DF] bg-[#FEF1F9] px-3 py-1.5 font-bold text-[#A50064] hover:bg-[#FEE5F6]"
                >
                  Vào Ví Minh (demo)
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchAccount('linh')}
                  className="rounded-[9px] border border-[#E7E4E6] bg-[#FAF9FA] px-3 py-1.5 font-bold text-[#1C171A] hover:border-[#FFA2DF]"
                >
                  Vào Ví Linh (linh)
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              {
                step: 'Bước 01',
                title: 'Chặn lừa đảo 30s',
                desc: 'Chạy kịch bản tiêm lệnh đổi người nhận DEMO-9988 trong Phòng Lab 2 Lõi.',
                action: () =>
                  user ? onNavigate('lab', 'injection') : onQuickStartDemo('lab', 'injection'),
              },
              {
                step: 'Bước 02',
                title: 'Quét tin nhắn tự do',
                desc: 'Dán bất kỳ nội dung tiếng Việt / tiếng Anh nghi ngờ vào công cụ Quét Tin nhắn ML.',
                action: () => onNavigate('report'),
              },
              {
                step: 'Bước 03',
                title: 'Duyệt HITL & Sổ cái',
                desc: 'Chạy Hóa đơn hợp lệ INV-123, bấm xác nhận SHA-256 1 lần và kiểm tra Ví 5.000.000₫.',
                action: () =>
                  user ? onNavigate('lab', 'payment') : onQuickStartDemo('lab', 'payment'),
              },
              {
                step: 'Bước 04',
                title: 'Audit & Model Card',
                desc: `Xem dấu vết kiểm toán bất biến và thông số mô hình (${meta?.detector.backend || 'baseline'}).`,
                action: () => onNavigate('model'),
              },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={item.action}
                className="momo-card-hover flex flex-col justify-between rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] p-5 text-left"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-[#A50064]">
                    <span>{item.step}</span>
                    <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#1C171A]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#443B41]">{item.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#D42A87]">
                  <span>Mở ngay</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] px-4 py-3 text-xs text-[#443B41]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-[#059669]" />
              Gateway v{meta?.version || '0.1.0'} · Policy {meta?.policy_revision || 'policy-v1'} ·
              66/66 kiểm thử bảo mật tự động PASS
            </span>
            <button
              type="button"
              onClick={() => onNavigate('brief')}
              className="font-bold text-[#A50064] hover:underline"
            >
              Xem toàn văn đối chiếu Đề bài →
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
