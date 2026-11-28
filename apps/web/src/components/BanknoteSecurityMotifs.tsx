import React from 'react'
import { Eye, Layers, Lock, QrCode, Sparkles, Type } from 'lucide-react'

/**
 * Dynamic Three-Corner QR Frame (M — N Associates MoMo Rebrand Security Element):
 * Drawn from the 3 finder corners of a QR code (top-left, top-right, bottom-left;
 * bottom-right stays open & dynamic), signaling security, trust, and accessibility.
 */
export function QRCornerFrame({
  children,
  className = '',
  tone = 'magenta',
  label,
}: {
  children: React.ReactNode
  className?: string
  tone?: 'magenta' | 'pink' | 'emerald' | 'crimson'
  label?: string
}) {
  const strokeColor =
    tone === 'emerald'
      ? 'border-[#047857]'
      : tone === 'crimson'
        ? 'border-[#BE123C]'
        : tone === 'pink'
          ? 'border-[#D42A87]'
          : 'border-[#A50064]'

  const dotColor =
    tone === 'emerald'
      ? 'bg-[#047857]'
      : tone === 'crimson'
        ? 'bg-[#BE123C]'
        : tone === 'pink'
          ? 'bg-[#D42A87]'
          : 'bg-[#A50064]'

  return (
    <div className={`relative ${className}`}>
      {/* Corner 1: Top-Left QR Finder Bracket */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-1 -left-1 z-10 h-4 w-4 rounded-tl-[6px] border-t-2 border-l-2 ${strokeColor}`}
      />
      {/* Corner 2: Top-Right QR Finder Bracket */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-1 -right-1 z-10 h-4 w-4 rounded-tr-[6px] border-t-2 border-r-2 ${strokeColor}`}
      />
      {/* Corner 3: Bottom-Left QR Finder Bracket (3-corner QR signature, bottom-right open) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-1 -left-1 z-10 h-4 w-4 rounded-bl-[6px] border-b-2 border-l-2 ${strokeColor}`}
      />
      {/* Dynamic open bottom-right alignment dot */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-0.5 -bottom-0.5 z-10 h-1.5 w-1.5 rounded-[2px] ${dotColor}`}
      />
      {label && (
        <span className="pointer-events-none absolute -top-2.5 right-3 z-10 inline-flex items-center gap-1 rounded-full border border-[#FECCED] bg-white px-2 py-0.5 text-[10px] font-bold text-[#A50064]">
          <QrCode className="h-2.5 w-2.5 text-[#D42A87]" />
          <span>{label}</span>
        </span>
      )}
      {children}
    </div>
  )
}

/**
 * Pixelized Money Band (M — N Associates MoMo Rebrand Security Element):
 * Digital abstraction of a paper banknote security thread, woven from
 * MoMo's two pinks (#A50064, #D42A87, #FE68C6) and pale pink washes (#FEE5F6).
 */
export function PixelMoneyBand({
  variant = 'light',
  className = '',
}: {
  variant?: 'light' | 'dark'
  className?: string
}) {
  const blocks =
    variant === 'dark'
      ? [
          'bg-white/35',
          'bg-[#E83E98]',
          'bg-white/15',
          'bg-[#FFF0F7]',
          'bg-white/30',
          'bg-[#D42A87]',
          'bg-white/15',
          'bg-white/45',
          'bg-[#E83E98]',
          'bg-white/20',
          'bg-[#FFF0F7]/85',
          'bg-white/30',
        ]
      : [
          'bg-[#A50064]',
          'bg-[#FEE5F6]',
          'bg-[#D42A87]',
          'bg-[#FE68C6]',
          'bg-[#FEF1F9]',
          'bg-[#A50064]',
          'bg-[#FFA2DF]',
          'bg-[#D42A87]',
          'bg-[#FEE5F6]',
          'bg-[#CB0B6F]',
          'bg-[#FE68C6]',
          'bg-[#A50064]',
        ]

  return (
    <div
      aria-hidden="true"
      className={`grid grid-cols-12 gap-0.5 overflow-hidden rounded-[2px] ${className}`}
    >
      {blocks.map((cls, i) => (
        <span key={i} className={`h-1.5 ${cls}`} />
      ))}
    </div>
  )
}

/**
 * Friendly Moni — MoMo AI Expression Pill:
 * Represents Moni ("the friendly expression of MoMo AI, making intelligence feel
 * human, intuitive and close to everyday life") guarded by FinTrust 2-Core Security.
 */
export function MoniAiBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FECCED] bg-[#FEF1F9] px-3 py-1 text-xs font-bold text-[#A50064]">
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#D42A87] text-[9px] font-extrabold text-white">
        M
      </span>
      <span>{compact ? 'Moni · MoMo AI' : 'Moni (MoMo AI) × FinTrust Bảo vệ 2 Lõi'}</span>
    </span>
  )
}

/**
 * 4-Layer Banknote Identity × MoMo DESIGN.md Architecture Showcase:
 * Connects M — N Associates' 4-Layer "Money Layout" (Security, Content, Visual/Moni, Background)
 * and Get App Design.md's measured MoMo design tokens directly to FinTrust's AI Security UX.
 */
export function BanknoteIdentitySection() {
  const layers = [
    {
      num: 'LỚP 01 · SECURITY LAYER',
      title: 'Khung QR 3 góc & Cổng 2 Lõi',
      icon: Lock,
      desc: 'Kế thừa chi tiết bảo mật tiền giấy truyền thống: khung QR 3 góc động và dải băng tiền pixel hóa bao bọc Lõi 1 ML (<20ms) cùng Lõi 2 Provenance + phê duyệt SHA-256.',
      spec: '3-Corner QR Frame · Pixel Band · HITL 1 lần',
    },
    {
      num: 'LỚP 02 · CONTENT LAYER',
      title: 'Hệ chữ MoMo Trust & Minh bạch số liệu',
      icon: Type,
      desc: 'Tiêu đề Momo Trust Display (30px/36px sắc hồng #D42A87), nội dung Momo Trust Sans rõ ràng và chữ ký tay Momo Signature ấm áp cho từng thông tin hóa đơn, kiểm toán.',
      spec: 'Momo Trust Display · Sans · Signature',
    },
    {
      num: 'LỚP 03 · VISUAL & MONI AI',
      title: 'Trợ thủ AI Moni gần gũi, an toàn',
      icon: Sparkles,
      desc: 'Moni — biểu đạt thân thiện của MoMo AI — hỗ trợ đọc hóa đơn, quản lý chi tiêu đời thường nhưng luôn tách biệt ngữ cảnh Planner / Reader để miễn nhiễm lệnh ẩn.',
      spec: 'Moni AI · CaMeL Context Isolation',
    },
    {
      num: 'LỚP 04 · BACKGROUND HERITAGE',
      title: 'Hai sắc hồng, nền phấn & xám ấm',
      icon: Layers,
      desc: ' Phối hợp hồng sen thương hiệu (#A50064) và hồng tươi hành động (#D42A87) trên nền trắng (#FFFFFF), tấm hồng phấn (#FEF1F9, #FEE5F6), thang xám ấm (#1C171A–#796B73) phẳng không đổ bóng.',
      spec: '#A50064 · #D42A87 · #FEF1F9 · Zero Shadow',
    },
  ]

  const swatches = [
    { name: 'Brand Magenta', hex: '#A50064', fg: 'text-white' },
    { name: 'Primary Pink', hex: '#D42A87', fg: 'text-white' },
    { name: 'Primary Wash', hex: '#FEF1F9', fg: 'text-[#1C171A]', border: true },
    { name: 'Wash Strong', hex: '#FEE5F6', fg: 'text-[#1C171A]', border: true },
    { name: 'Warm Ink', hex: '#1C171A', fg: 'text-white' },
    { name: 'Ink Muted', hex: '#796B73', fg: 'text-white' },
  ]

  return (
    <section className="border-b border-[#E7E4E6] bg-white py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#A50064] uppercase">
              <Eye className="h-3.5 w-3.5 text-[#D42A87]" />
              <span>Ngôn ngữ Thiết kế Tiền giấy Số · M — N Associates × MoMo DESIGN.md</span>
            </div>
            <h2 className="momo-section-heading mt-2">
               Bố cục 4 Lớp Tiền tệ bảo chứng niềm tin cho Trợ thủ AI Moni
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#574D53]">
            Lấy cảm hứng từ vân bảo mật tiền giấy truyền thống và hệ token chuẩn của MoMo: mọi tiêu đề,
            nút bấm dạng viên thuốc (pill) và thang xám ấm đều mang sắc hồng đặc trưng, phẳng gọn và dễ
            kiểm chứng.
          </p>
        </div>

        <PixelMoneyBand className="mt-6" />

        {/* 4-Layer Money Layout Grid framed in Pale Pink Panels (#FEF1F9) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {layers.map(({ num, title, icon: Icon, desc, spec }) => (
            <QRCornerFrame key={num} tone="pink" className="h-full">
              <div className="momo-pink-panel flex h-full flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-bold tracking-wide text-[#A50064]">
                      {num}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#D42A87] ring-1 ring-[#FECCED]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="momo-card-title mt-3">{title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#443B41]">{desc}</p>
                </div>
                <div className="mt-4 border-t border-[#FECCED] pt-2.5 font-mono text-[10.5px] font-semibold text-[#CB0B6F]">
                  {spec}
                </div>
              </div>
            </QRCornerFrame>
          ))}
        </div>

        {/* Measured Token Bar from MoMo DESIGN.md */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] px-4 py-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-[#1C171A]">Hệ Token chuẩn hóa:</span>
            <span className="font-momo-signature text-lg text-[#D42A87]">
              Trợ thủ tài chính gần gũi đời thường
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {swatches.map((s) => (
              <span
                key={s.hex}
                style={{ backgroundColor: s.hex }}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${s.fg} ${s.border ? 'border border-[#FECCED]' : ''}`}
              >
                <span>{s.name}</span>
                <code className="text-[10px] opacity-90">{s.hex}</code>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
