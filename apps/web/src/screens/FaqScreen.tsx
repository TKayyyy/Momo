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
    topic: (idx < 3 ? 'SECURITY' : idx < 5 ? 'WALLET' : 'CLOUD') as Exclude<FaqTopic, 'ALL'>,
    q: item.q,
    a: item.a,
  })),
  {
    topic: 'SECURITY',
    q: 'FINTRUST xử lý thế nào khi văn bản đầu vào cực dài hoặc cài mã hóa Base64 / Unicode biến thể?',
    a: 'Pipeline tiền xử lý của Lõi 1 tự động chuẩn hóa Unicode NFKC, loại bỏ ký tự ẩn zero-width, giải mã thử các đoạn Base64 khả nghi và quét bằng cửa sổ trượt (sliding window) trên toàn bộ văn bản dài tới 20.000 ký tự để kẻ tấn công không thể giấu lệnh độc ở cuối tài liệu.',
  },
  {
    topic: 'WALLET',
    q: 'Tại sao hai tài khoản demo và linh không thể xem hoặc phê duyệt giao dịch của nhau?',
    a: 'Mọi bảng dữ liệu (ví, hóa đơn, tác vụ, phê duyệt, nhật ký kiểm toán) đều gắn khóa sở hữu owner_id ở tầng cơ sở dữ liệu cùng phiên đăng nhập HttpOnly + CSRF Token riêng biệt, đảm bảo cô lập đa người dùng (Multi-tenant Isolation).',
  },
  {
    topic: 'CLOUD',
    q: 'Làm sao ứng dụng React + Vite có thể triển khai tĩnh lên AWS S3 + CloudFront OAC mà vẫn bảo mật?',
    a: 'Toàn bộ giao diện, font MoMo Trust Display / Sans và hình minh họa 3D đều được đóng gói tĩnh 100% trong thư mục dist/assets/ không phụ thuộc CDN bên ngoài. CloudFront phân phối trang tĩnh qua OAC, đồng thời định tuyến /api/* về API Gateway + Lambda ARM64 với chính sách CSP strict-self.',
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
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-5xl space-y-10 px-5 py-12 md:px-8 md:py-16">
        {/* Search Hero (1:1 momo.vn/hoi-dap style) */}
        <section className="rounded-3xl border border-[#443B41] bg-[#292427] p-7 text-center sm:p-10">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#1C171A] px-3.5 py-1 text-xs font-bold text-[#FFA2DF]">
            <HelpCircle className="h-3.5 w-3.5 text-[#EB2F96]" />
            <span>Trung tâm Trợ giúp &amp; Hỏi đáp · MoMo | FINTRUST</span>
          </div>

          <h1 className="font-momo-display mt-3 text-3xl text-white sm:text-5xl">
            Bạn hỏi, <span className="text-gradient-mm">FINTRUST trả lời</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#A69BA2] sm:text-base">
            Tra cứu nhanh cơ chế phòng chống Indirect Prompt Injection, quy trình xác nhận chủ ví 1
            lần (HITL) và kiến trúc triển khai AWS Cloud.
          </p>

          {/* Search box */}
          <div className="relative mx-auto mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A69BA2]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm câu hỏi: Prompt Injection, Provenance, SHA-256, S3 CloudFront..."
              className="h-12 w-full rounded-xl border border-[#574D53] bg-[#1C171A] pl-11 pr-4 text-sm text-white placeholder-[#796B73] focus:border-[#EB2F96] focus:outline-none"
            />
          </div>

          {/* Topic filter pills */}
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
                  'rounded-full px-4 py-1.5 text-xs font-bold transition-colors ' +
                  (topic === key
                    ? 'bg-[#EB2F96] text-white'
                    : 'bg-[#1C171A] text-[#A69BA2] hover:text-white')
                }
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Accordion List */}
        <section className="space-y-3.5">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-[#574D53] bg-[#292427]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center gap-3.5 px-5 py-4 text-left text-white transition-colors hover:text-[#FFA2DF] md:px-7"
                >
                  <span
                    className={
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ' +
                      (isOpen ? 'bg-[#EB2F96] text-white' : 'bg-[#574D53] text-white')
                    }
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                  <span className="text-sm font-bold sm:text-base">{item.q}</span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pl-14 text-sm leading-relaxed text-[#D6D1D4] md:px-7 md:pl-16">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}

          {!filtered.length && (
            <div className="rounded-2xl border border-[#443B41] bg-[#292427] p-10 text-center text-sm text-[#A69BA2]">
              Không tìm thấy câu hỏi khớp từ khóa “{query}”.
            </div>
          )}
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#443B41] bg-[#292427] p-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C171A] text-[#4ADE80]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-momo-display text-lg text-white">
                Muốn tự tay kiểm chứng câu trả lời trên hệ thống thật?
              </h2>
              <p className="text-xs text-[#A69BA2]">
                Chạy trực tiếp các kịch bản hoặc quét bất kỳ văn bản nào bằng Lõi 1 ML.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#574D53] bg-[#1C171A] px-4 text-xs font-bold text-white hover:border-[#EB2F96]"
            >
              <span>Quét thử văn bản</span>
            </button>
            <button
              type="button"
              onClick={() =>
                user ? onNavigate('lab', 'injection') : onQuickStartDemo('lab', 'injection')
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#EB2F96] px-4 text-xs font-bold text-white hover:bg-[#D42A87]"
            >
              <span>Mở AI Lab</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
