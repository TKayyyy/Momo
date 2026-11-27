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
    a: 'Toàn bộ giao diện, font MoMo Trust Display / Sans và hình minh họa đều được đóng gói tĩnh 100% nội bộ, không phụ thuộc CDN bên ngoài. CloudFront phân phối trang tĩnh qua OAC, đồng thời định tuyến yêu cầu API về API Gateway + Lambda ARM64 với chính sách CSP strict-self.',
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
    <div className="min-h-screen bg-[#F8F9FB] text-[#18191B]">
      <div className="mx-auto max-w-5xl space-y-10 px-5 py-12 md:px-8">
        {/* Search Hero */}
        <section className="rounded-3xl border border-[#F3D5E6] bg-gradient-to-b from-[#FFF4F9] to-white p-7 text-center shadow-2xs sm:p-10">
          <div className="mx-auto inline-flex items-center gap-2 text-xs font-bold text-[#A50064]">
            <HelpCircle className="h-4 w-4 text-[#D82D8B]" />
            <span>Trung tâm Trợ giúp &amp; Hỏi đáp · MoMo | FINTRUST</span>
          </div>

          <h1 className="font-momo-display mt-3 text-3xl text-[#18191B] sm:text-5xl">
            Bạn hỏi, <span className="text-[#A50064]">FINTRUST trả lời</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#4B5563] sm:text-base">
            Tra cứu nhanh cơ chế phòng chống Indirect Prompt Injection, quy trình xác nhận chủ ví 1
            lần (HITL) và kiến trúc triển khai AWS Cloud.
          </p>

          <div className="relative mx-auto mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm câu hỏi: Prompt Injection, Provenance, SHA-256, CloudFront..."
              className="h-12 w-full rounded-full border border-[#EAECEF] bg-white pl-11 pr-5 text-sm text-[#18191B] placeholder-[#9CA3AF] shadow-2xs focus:border-[#D82D8B] focus:outline-none"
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
                  'rounded-full px-4 py-1.5 text-xs font-bold transition-colors ' +
                  (topic === key
                    ? 'bg-[#D82D8B] text-white'
                    : 'bg-white text-[#4B5563] ring-1 ring-[#EAECEF] hover:text-[#A50064]')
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
                className="overflow-hidden rounded-2xl border border-[#EAECEF] bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center gap-3.5 px-5 py-4 text-left text-[#18191B] transition-colors hover:text-[#A50064] md:px-7"
                >
                  <span
                    className={
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ' +
                      (isOpen ? 'bg-[#D82D8B] text-white' : 'bg-[#FFF0F6] text-[#A50064]')
                    }
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                  <span className="text-sm font-bold sm:text-base">{item.q}</span>
                </button>
                {isOpen && (
                  <div className="border-t border-[#F3F4F6] bg-[#FAFBFD] px-5 py-4 pl-14 text-sm leading-relaxed text-[#4B5563] md:px-7 md:pl-16">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}

          {!filtered.length && (
            <div className="rounded-2xl border border-[#EAECEF] bg-white p-10 text-center text-sm text-[#6B7280]">
              Không tìm thấy câu hỏi khớp từ khóa “{query}”.
            </div>
          )}
        </section>

        {/* Bottom CTA */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs sm:flex-row">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#047857]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-momo-display text-lg text-[#18191B]">
                Muốn tự tay kiểm chứng câu trả lời trên hệ thống thật?
              </h2>
              <p className="text-xs text-[#6B7280]">
                Chạy trực tiếp các kịch bản hoặc quét bất kỳ văn bản nào bằng Lõi 1 ML.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F3C8DF] bg-[#FFF5FA] px-4 text-xs font-bold text-[#A50064] hover:bg-[#FCE7F3]"
            >
              <span>Quét thử văn bản</span>
            </button>
            <button
              type="button"
              onClick={() =>
                user ? onNavigate('lab', 'injection') : onQuickStartDemo('lab', 'injection')
              }
              className="momo-btn-primary inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold"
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
