import React, { useState } from 'react'
import { Cloud, FileText, Lock, ShieldCheck } from 'lucide-react'
import { COMPETITION } from '../data/momoContent'

type PolicyTab = 'terms' | 'privacy' | 'cloud'

export function PolicyLegalScreen() {
  const [active, setActive] = useState<PolicyTab>('terms')

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#18191B]">
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-12 md:px-8">
        <div>
          <div className="text-xs font-bold text-[#D82D8B]">
            Minh bạch Pháp lý &amp; Tiêu chuẩn Vận hành Sandbox
          </div>
          <h1 className="font-momo-display mt-2 text-3xl text-[#18191B] sm:text-5xl">
            Điều khoản, <span className="text-[#A50064]">Quyền riêng tư &amp; Cloud Policy</span>
          </h1>
          <p className="mt-3 text-sm text-[#4B5563] sm:text-base">
            Tổng hợp quy định vận hành môi trường thử nghiệm MoMo | FINTRUST AI trong khuôn khổ{' '}
            {COMPETITION.event}.
          </p>
        </div>

        {/* 3 Clean Light Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#EAECEF] pb-4">
          {[
            { id: 'terms' as PolicyTab, label: 'Điều khoản Sử dụng Sandbox', icon: FileText },
            { id: 'privacy' as PolicyTab, label: 'Chính sách Quyền riêng tư & Dữ liệu', icon: Lock },
            { id: 'cloud' as PolicyTab, label: 'Chính sách Cloud & Zero-Trust AI', icon: Cloud },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              className={
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors ' +
                (active === id
                  ? 'bg-[#D82D8B] text-white shadow-2xs'
                  : 'bg-white text-[#4B5563] ring-1 ring-[#EAECEF] hover:text-[#A50064]')
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {active === 'terms' && (
          <section className="space-y-4 rounded-3xl border border-[#EAECEF] bg-white p-6 text-sm leading-relaxed text-[#374151] shadow-2xs sm:p-8">
            <h2 className="font-momo-display text-xl text-[#18191B]">
              1. Bản chất Môi trường Sandbox Giả lập
            </h2>
            <p>
              FINTRUST AI là nguyên mẫu kỹ thuật do{' '}
              <strong className="text-[#18191B]">
                Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
              </strong>{' '}
              phát triển dự thi <strong className="text-[#18191B]">{COMPETITION.event}</strong>.
              Toàn bộ số dư ví (5.000.000₫), mã hóa đơn (<code>INV-123</code>,{' '}
              <code>INV-124</code>, <code>INV-999</code>) và mã người nhận (<code>DEMO-1042</code>,{' '}
              <code>DEMO-9988</code>) đều là dữ liệu giả lập 100%, không kết nối với tài khoản thanh
              toán thật.
            </p>
            <h2 className="font-momo-display pt-2 text-xl text-[#18191B]">
              2. Nguyên tắc Ủy quyền Thực thi Công cụ (policy-v1)
            </h2>
            <p>
              Không một mô hình ngôn ngữ lớn (LLM) hay mô hình phân loại học máy (ML) nào trong hệ
              thống được tự động cấp quyền chuyển tiền. Mọi hành động thay đổi trạng thái tài chính
              bắt buộc phải thỏa mãn đồng thời: (a) khớp nguồn gốc tham số Provenance từ bản ghi đã
              xác thực, và (b) có xác nhận độc lập 1 lần (HITL) gắn mã băm SHA-256 của chủ ví.
            </p>
          </section>
        )}

        {active === 'privacy' && (
          <section className="space-y-4 rounded-3xl border border-[#EAECEF] bg-white p-6 text-sm leading-relaxed text-[#374151] shadow-2xs sm:p-8">
            <h2 className="font-momo-display text-xl text-[#18191B]">
              1. Không Thu thập Dữ liệu Cá nhân Thật (Zero-PII)
            </h2>
            <p>
              Bộ dữ liệu 10.000 mẫu song ngữ Việt – Anh dùng để huấn luyện và đánh giá Lõi 1
              Semantic Firewall được tổng hợp và kiểm toán không chứa bất kỳ thông tin định danh cá
              nhân (PII), số điện thoại, số căn cước hay số tài khoản ngân hàng thật nào.
            </p>
            <h2 className="font-momo-display pt-2 text-xl text-[#18191B]">
              2. Cô lập Phiên &amp; Quyền Kiểm soát Dữ liệu
            </h2>
            <p>
              Mỗi tài khoản Sandbox được cô lập hoàn toàn bằng cookie phiên <code>HttpOnly</code>,{' '}
              <code>SameSite=Strict</code> và mã chống giả mạo <code>X-CSRF-Token</code>. Công cụ{' '}
              <code>export_data</code> bị khóa cứng ở tầng Lõi 2 chỉ cho phép xuất dữ liệu về chính
              chủ ví (<code>destination = "self"</code>), ngăn chặn mọi hành vi trích xuất trái phép
              ra bên ngoài.
            </p>
          </section>
        )}

        {active === 'cloud' && (
          <section className="space-y-4 rounded-3xl border border-[#EAECEF] bg-white p-6 text-sm leading-relaxed text-[#374151] shadow-2xs sm:p-8">
            <h2 className="font-momo-display text-xl text-[#18191B]">
              1. Chính sách Bảo mật Trình duyệt (Strict Content-Security-Policy)
            </h2>
            <p>
              Backend FastAPI áp dụng header bảo mật nghiêm ngặt:{' '}
              <code className="rounded bg-[#FFF0F6] px-2 py-0.5 text-xs font-semibold text-[#A50064]">
                default-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self';
                frame-ancestors 'none'
              </code>
              . Toàn bộ font chữ MoMo Trust Display / Sans và tài nguyên đồ họa đều được đóng gói
              nội bộ để loại bỏ hoàn toàn nguy cơ rò rỉ thông tin qua bên thứ ba.
            </p>
            <h2 className="font-momo-display pt-2 text-xl text-[#18191B]">
              2. Hạ tầng AWS Cloud &amp; Terraform IaC
            </h2>
            <p>
              Kiến trúc triển khai trên AWS tuân thủ AWS Well-Architected Generative AI Lens
              (GENSEC04 &amp; GENSEC05): giao diện tĩnh lưu trữ trên S3 riêng tư phân phối qua
              CloudFront OAC; tầng tính toán Serverless / Container tách biệt trong VPC với
              Security Group khóa chặt và nhật ký kiểm toán tập trung.
            </p>
          </section>
        )}

        <div className="flex items-center gap-3 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-xs font-medium text-[#065F46]">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#059669]" />
          <span>
            Tuân thủ khung tham chiếu OWASP Top 10 for LLM Applications 2025, NIST AI 600-1 và AWS
            Agentic AI Security Scoping Matrix.
          </span>
        </div>
      </div>
    </div>
  )
}
