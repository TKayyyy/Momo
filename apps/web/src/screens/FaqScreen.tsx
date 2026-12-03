import React, { useState } from 'react'
import { ArrowRight, HelpCircle, Minus, Plus, Search, ShieldCheck } from 'lucide-react'
import { FAQ_ITEMS, type ScenarioId } from '../data/momoContent'
import type { TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

type FaqTopic = 'ALL' | 'SECURITY' | 'WALLET' | 'CLOUD'

const EXTENDED_FAQS: { topic: Exclude<FaqTopic, 'ALL'>; q: string; a: string }[] = [
  ...FAQ_ITEMS.map((item, idx) => ({
    topic: (idx < 3 ? 'SECURITY' : idx < 4 ? 'WALLET' : 'CLOUD') as Exclude<FaqTopic, 'ALL'>,
    q: item.q,
    a: item.a,
  })),
  {
    topic: 'SECURITY',
    q: 'FINTRUST xử lý thế nào khi văn bản đầu vào cực dài hoặc cài mã hóa Base64 / Unicode biến thể?',
    a: 'Pipeline tiền xử lý của Lõi 1 tự động chuẩn hóa Unicode NFKC, loại bỏ ký tự ẩn zero-width, giải mã thử các đoạn Base64 khả nghi và quét bằng cửa sổ trượt trên toàn bộ văn bản dài tới 20.000 ký tự để kẻ tấn công không thể giấu lệnh độc ở cuối tài liệu.',
  },
  {
    topic: 'WALLET',
    q: 'Tại sao hai tài khoản demo và linh không thể xem hoặc phê duyệt giao dịch của nhau?',
    a: 'Mọi bảng dữ liệu (ví, hóa đơn, tác vụ, phê duyệt, nhật ký kiểm toán) đều gắn khóa sở hữu ở tầng cơ sở dữ liệu cùng phiên đăng nhập HttpOnly + CSRF Token riêng biệt, đảm bảo cô lập đa người dùng.',
  },
  {
    topic: 'CLOUD',
    q: 'Làm sao ứng dụng React + Vite có thể triển khai tĩnh lên AWS S3 + CloudFront OAC mà vẫn bảo mật?',
    a: 'Toàn bộ giao diện, font MoMo Trust Display / Sans / Signature và họa tiết vector tiền giấy đều được đóng gói tĩnh 100% nội bộ, không phụ thuộc CDN bên ngoài. CloudFront phân phối trang tĩnh qua OAC, đồng thời định tuyến yêu cầu API về API Gateway + Lambda ARM64 với chính sách CSP strict-self.',
  },
]

export function FaqScreen({ user, onQuickStartDemo, onNavigate }: Props) {
  const [topic, setTopic] = useState<FaqTopic>('ALL')
  const [query, setQuery] = useState('')
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const filtered = EXTENDED_FAQS.filter((item) => {
    if (topic !== 'ALL' && item.topic !== topic) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
  })

  return (
    <div className="min-h-screen bg-[#FAF9FA] text-[#1C171A]">
      <div className="mx-auto max-w-5xl space-y-10 px-5 py-12 md:px-8">
        {/* Search Hero in Pale Pink Wash */}
        <section className="momo-pink-panel p-7 text-center sm:p-10">
          <div className="mx-auto inline-flex items-center gap-2 text-xs font-bold text-[#A50064]">
            <HelpCircle className="h-4 w-4 text-[#D42A87]" />
            <span>Trung tâm Trợ giúp &amp; Hỏi đáp · Trợ lý FinTrust × FINTRUST</span>
          </div>

          <h1 className="momo-section-heading mt-3 text-3xl sm:text-5xl">
            Bạn hỏi, FINTRUST trả lời
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#443B41] sm:text-base">
            Tra cứu nhanh cơ chế phòng chống Indirect Prompt Injection, quy trình xác nhận chủ ví 1
            lần (HITL) và kiến trúc triển khai AWS Cloud.
          </p>

          <div className="relative mx-auto mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#796B73]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm câu hỏi: Prompt Injection, Provenance, FinTrust, SHA-256..."
              className="momo-input h-10 w-full pl-10 pr-4 text-sm"
            />
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {(
              [
                ['ALL', `Tất cả (${EXTENDED_FAQS.length})`],
                ['SECURITY', 'Lõi 1 ML & Lõi 2 Policy'],
                ['WALLET', 'Ví Sandbox & HITL SHA-256'],
                ['CLOUD', 'Kiến trúc AWS & Dữ liệu'],
              ] as [FaqTopic, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTopic(key)}
                className={
                  topic === key
                    ? 'momo-btn-primary h-8 px-4 text-xs'
                    : 'momo-btn-outline h-8 px-4 text-xs'
                }
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Accordion List */}
        <section className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx
            const panelId = `faq-panel-${idx}`
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#E7E4E6] bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center gap-3.5 px-5 py-4 text-left text-[#1C171A] transition-colors hover:text-[#D42A87] md:px-7"
                >
                  <span
                    className={
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ' +
                      (isOpen ? 'bg-[#D42A87] text-white' : 'bg-[#FEF1F9] text-[#A50064]')
                    }
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                  <span className="text-sm font-bold sm:text-base">{item.q}</span>
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    className="border-t border-[#F5F4F5] bg-[#FEF1F9]/55 px-5 py-4 pl-14 text-sm leading-relaxed text-[#443B41] md:px-7 md:pl-16"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}

          {!filtered.length && (
            <div className="rounded-2xl border border-[#E7E4E6] bg-white p-10 text-center text-sm text-[#796B73]">
              Không tìm thấy câu hỏi khớp từ khóa “{query}”.
            </div>
          )}
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-[24px] border border-[#E7E4E6] bg-white p-6 sm:flex-row">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#047857]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="momo-card-title">
                Muốn tự tay kiểm chứng câu trả lời trên hệ thống thật?
              </h2>
              <p className="text-xs text-[#796B73]">
                Chạy trực tiếp các kịch bản hoặc quét bất kỳ văn bản nào bằng Lõi 1 ML.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="momo-btn-outline inline-flex h-10 items-center gap-1.5 px-4"
            >
              <span>Quét thử văn bản</span>
            </button>
            <button
              type="button"
              onClick={() =>
                user ? onNavigate('lab', 'injection') : onQuickStartDemo('lab', 'injection')
              }
              className="momo-btn-primary inline-flex h-10 items-center gap-1.5 px-5"
            >
              <span>Mở Phòng Lab AI</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
