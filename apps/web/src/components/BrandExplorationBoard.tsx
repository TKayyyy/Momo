import React, { useState } from 'react'
import { Check, Download, Sparkles } from 'lucide-react'
import {
  FINTRUST_PATH_F,
  FINTRUST_PATH_T,
  FinTrustLogo,
  MoMoOpenMark,
} from './FinTrustLogo'

type ConceptItem = {
  num: string
  name: string
  viSubtitle: string
  selected?: boolean
  renderSvg: (mono: boolean) => React.ReactNode
}

const BRAND_SWATCHES = [
  { role: 'Hồng Sen Đậm', note: 'Sắc chủ đạo tin cậy', hex: '#A50064', fg: 'text-white' },
  { role: 'Hồng Tươi FinTrust', note: 'Điểm nhấn năng lượng', hex: '#D42A87', fg: 'text-white' },
  { role: 'Hồng Ánh Dương', note: 'Chuyển sắc mềm mại', hex: '#FE68C6', fg: 'text-[#1C171A]' },
  { role: 'Phấn Hồng Sớm', note: 'Nền thẻ dịu mắt', hex: '#FFF0F7', fg: 'text-[#1C171A]', border: true },
  { role: 'Lụa Ngà Ấm', note: 'Không gian thở', hex: '#F5F4F2', fg: 'text-[#1C171A]', border: true },
  { role: 'Mực Đêm Trầm', note: 'Chữ đọc rõ nét', hex: '#18121B', fg: 'text-white' },
]

const ASSET_DOWNLOADS = [
  { file: 'logo.svg', label: 'Logo ngang chính thức' },
  { file: 'logo-symbol.svg', label: 'Biểu tượng FT rời' },
  { file: 'logo-dark.svg', label: 'Phiên bản nền tối' },
  { file: 'logo-monochrome.svg', label: 'Phiên bản đơn sắc' },
  { file: 'app-icon.svg', label: 'Biểu tượng ứng dụng' },
  { file: 'og-image.png', label: 'Ảnh bìa chia sẻ' },
]

const CONCEPTS: ConceptItem[] = [
  {
    num: '01',
    name: 'Song Hành (FT)',
    viSubtitle: 'Thiết kế chính thức được chọn',
    selected: true,
    renderSvg: (mono) => (
      <>
        <path d={FINTRUST_PATH_F} fill={mono ? '#18121B' : '#A50064'} />
        <path d={FINTRUST_PATH_T} fill={mono ? '#18121B' : '#D42A87'} />
      </>
    ),
  },
  {
    num: '02',
    name: 'Khoảng Sáng Âm',
    viSubtitle: 'Khắc chữ tinh tế trong khung vuông',
    renderSvg: (mono) => (
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 8H54C55.1 8 56 8.9 56 10V54C56 55.1 55.1 56 54 56H10C8.9 56 8 55.1 8 54V10C8 8.9 8.9 8 10 8ZM16 16V48H23V35H32V28H23V23H36V16H16ZM36 23V30H41V48H48V23H36Z"
        fill={mono ? '#18121B' : '#A50064'}
      />
    ),
  },
  {
    num: '03',
    name: 'Đan Cài',
    viSubtitle: 'Hai vòng tay bảo bọc tâm điểm',
    renderSvg: (mono) => (
      <>
        <path d="M10 10H40V20H20V42H10V10Z" fill={mono ? '#18121B' : '#A50064'} />
        <path d="M54 54H24V44H44V22H54V54Z" fill={mono ? '#18121B' : '#D42A87'} />
        <rect x="27" y="27" width="10" height="10" fill={mono ? '#18121B' : '#E83E98'} />
      </>
    ),
  },
  {
    num: '04',
    name: 'Hội Tụ',
    viSubtitle: 'Bốn cánh hoa hướng về viên ngọc sáng',
    renderSvg: (mono) => (
      <>
        <path d="M10 10H29L29 23L23 29H10V10Z" fill={mono ? '#18121B' : '#A50064'} />
        <path d="M35 10H54V29H41L35 23V10Z" fill={mono ? '#18121B' : '#D42A87'} />
        <path d="M10 35H23L29 41V54H10V35Z" fill={mono ? '#18121B' : '#D42A87'} />
        <path d="M41 35H54V54H35V41L41 35Z" fill={mono ? '#18121B' : '#A50064'} />
      </>
    ),
  },
  {
    num: '05',
    name: 'Dòng Chảy Êm',
    viSubtitle: 'Ba dải lụa chuyển động nhịp nhàng',
    renderSvg: (mono) => (
      <>
        <path d="M14 12H48L40 22H6L14 12Z" fill={mono ? '#18121B' : '#A50064'} />
        <path d="M20 27H54L46 37H12L20 27Z" fill={mono ? '#18121B' : '#D42A87'} />
        <path d="M26 42H58L50 52H18L26 42Z" fill={mono ? '#18121B' : '#E83E98'} />
      </>
    ),
  },
  {
    num: '06',
    name: 'Nhịp Điệu Số',
    viSubtitle: 'Những ô gạch nhỏ xếp thành chữ FT',
    renderSvg: (mono) => (
      <>
        <rect x="10" y="10" width="12" height="12" rx="3" fill={mono ? '#18121B' : '#A50064'} />
        <rect x="26" y="10" width="12" height="12" rx="3" fill={mono ? '#18121B' : '#A50064'} />
        <rect x="42" y="10" width="12" height="12" rx="3" fill={mono ? '#18121B' : '#D42A87'} />
        <rect x="10" y="26" width="12" height="12" rx="3" fill={mono ? '#18121B' : '#A50064'} />
        <rect x="26" y="26" width="12" height="12" rx="3" fill={mono ? '#18121B' : '#E83E98'} />
        <rect x="10" y="42" width="12" height="12" rx="3" fill={mono ? '#18121B' : '#A50064'} />
        <rect x="42" y="26" width="12" height="28" rx="3" fill={mono ? '#18121B' : '#D42A87'} />
      </>
    ),
  },
  {
    num: '07',
    name: 'Cân Bằng',
    viSubtitle: 'Hai nửa đối xứng hoàn hảo',
    renderSvg: (mono) => (
      <>
        <path d="M32 6L54 28H24L32 20L22 20L10 28L32 6Z" fill={mono ? '#18121B' : '#A50064'} />
        <path d="M32 58L10 36H40L32 44H42L54 36L32 58Z" fill={mono ? '#18121B' : '#D42A87'} />
      </>
    ),
  },
  {
    num: '08',
    name: 'Cánh Én Mở Lối',
    viSubtitle: 'Hướng về phía trước đầy chủ động',
    renderSvg: (mono) => (
      <>
        <path d="M10 12H26L44 32L26 52H10L28 32L10 12Z" fill={mono ? '#18121B' : '#A50064'} />
        <path d="M32 12H44L56 25.5L48 32L32 12Z" fill={mono ? '#18121B' : '#D42A87'} />
        <path d="M48 32L56 38.5L44 52H32L48 32Z" fill={mono ? '#18121B' : '#E83E98'} />
      </>
    ),
  },
  {
    num: '09',
    name: 'Gắn Kết Bền Lâu',
    viSubtitle: 'Vòng nối liền mạch không điểm đứt',
    renderSvg: (mono) => (
      <>
        <path
          d="M22 10H40L24 32L34 46H46L40 54H26L10 32L22 10Z"
          fill={mono ? '#18121B' : '#A50064'}
        />
        <path
          d="M42 54H24L40 32L30 18H18L24 10H38L54 32L42 54Z"
          fill={mono ? '#18121B' : '#D42A87'}
        />
      </>
    ),
  },
  {
    num: '10',
    name: 'Nhịp Lắng Nghe',
    viSubtitle: 'Lấy cảm hứng từ sóng âm trò chuyện',
    renderSvg: (mono) => (
      <>
        <rect x="9" y="24" width="8" height="22" rx="4" fill={mono ? '#18121B' : '#A50064'} />
        <rect x="21" y="10" width="8" height="44" rx="4" fill={mono ? '#18121B' : '#A50064'} />
        <rect x="33" y="18" width="8" height="32" rx="4" fill={mono ? '#18121B' : '#D42A87'} />
        <rect x="45" y="14" width="8" height="24" rx="4" fill={mono ? '#18121B' : '#E83E98'} />
      </>
    ),
  },
  {
    num: '11',
    name: 'Mái Vòm Bình Yên',
    viSubtitle: 'Nét cong che chở thân thiện',
    renderSvg: (mono) => (
      <>
        <path
          d="M12 32C12 19.85 21.85 10 34 10H52V22H34C28.48 22 24 26.48 24 32V54H12V32Z"
          fill={mono ? '#18121B' : '#A50064'}
        />
        <rect x="36" y="30" width="16" height="24" rx="4" fill={mono ? '#18121B' : '#D42A87'} />
      </>
    ),
  },
  {
    num: '12',
    name: 'Mái Nhà Chung',
    viSubtitle: 'Nét ngang liền khối vững chãi',
    renderSvg: (mono) => (
      <path
        d="M6 14H58V23H48V50H39V23H31L26 30H33V38H20V50H11V23H6V14Z"
        fill={mono ? '#18121B' : '#A50064'}
      />
    ),
  },
]

export function BrandExplorationBoard() {
  const [monoPreview, setMonoPreview] = useState(false)

  return (
    <div id="brand-system" className="scroll-mt-24 space-y-8">
      {/* 1. OFFICIAL CO-BRAND SHOWCASE (Light Silk & Deep Plum Cards) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Light Studio Showcase */}
        <div className="flex flex-col justify-between rounded-[32px] bg-white p-7 shadow-[0_12px_38px_rgba(28,20,25,0.04)] sm:p-9 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF1F9] px-3 py-1 text-[11px] font-bold text-[#A50064]">
              <Sparkles className="h-3 w-3 text-[#D82D8B]" />
              <span>Dấu ấn chính thức</span>
            </span>
            <h3 className="font-momo-display mt-3 text-[22px] leading-snug text-[#1C171A] sm:text-[26px]">
              Sự đồng điệu giữa MoMo và FinTrust
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#574D53]">
              Chữ <strong>F</strong> mềm mại song hành cùng trụ <strong>T</strong> vững vàng, ngăn
              cách bởi một khoảng sáng thoáng đãng — tượng trưng cho người bạn trợ thủ thông minh và
              lớp giữ ví điềm tĩnh luôn đứng cạnh nhau.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 rounded-[24px] bg-[#FAF7F9] px-6 py-8 sm:gap-10">
            <div className="flex flex-col items-center gap-2">
              <MoMoOpenMark size={48} color="#A50064" />
              <span className="text-xs font-bold text-[#796B73]">MoMo</span>
            </div>

            <span className="h-10 w-px bg-[#E6DCE2]" aria-hidden="true" />

            <div className="flex flex-col items-center gap-2">
              <FinTrustLogo variant="horizontal" theme="light" size={44} />
              <span className="text-xs font-bold text-[#796B73]">Nhận diện chính</span>
            </div>
          </div>
        </div>

        {/* Evening / Dark Velvet Showcase + App Icon */}
        <div
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 15%, rgba(232, 62, 152, 0.28) 0%, transparent 55%)',
          }}
          className="flex flex-col justify-between rounded-[32px] bg-[#1A1018] p-7 text-white shadow-[0_14px_40px_rgba(24,12,20,0.14)] sm:p-9 lg:col-span-5"
        >
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#FF8AD4] uppercase">
              Trên nền tối &amp; Biểu tượng ứng dụng
            </span>
            <h3 className="font-momo-display mt-2 text-[21px] leading-snug text-white">
              Rõ ràng ở mọi kích thước nhìn
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">
              Dù xuất hiện nhỏ xinh trên thanh trình duyệt hay nổi bật trên màn hình điện thoại, nét
              chữ vẫn giữ nguyên sự thanh thoát.
            </p>
          </div>

          <div className="mt-7 flex items-center justify-between gap-4 rounded-[24px] border border-white/10 bg-white/[0.05] p-5">
            <FinTrustLogo variant="horizontal" theme="dark" size={34} />
            <img
              src="/app-icon.svg"
              alt="Biểu tượng ứng dụng FinTrust"
              className="h-14 w-14 shrink-0 rounded-2xl shadow-md"
            />
          </div>
        </div>
      </div>

      {/* 2. EMOTIONAL COLOR PALETTE */}
      <div className="rounded-[32px] bg-white p-6 shadow-[0_10px_32px_rgba(28,20,25,0.035)] sm:p-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-momo-display text-xl text-[#1C171A] sm:text-2xl">
            Bảng màu ấm áp &amp; thân thuộc
          </h3>
          <span className="text-xs font-medium text-[#796B73]">
            Lấy cảm hứng từ sắc hồng cánh sen MoMo và chất giấy lụa dịu mắt
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {BRAND_SWATCHES.map((sw) => (
            <div
              key={sw.hex}
              style={{ backgroundColor: sw.hex }}
              className={`flex h-28 flex-col justify-between rounded-[20px] p-4 transition-transform duration-200 hover:-translate-y-0.5 ${sw.fg} ${sw.border ? 'border border-[#EBE5E8]' : ''}`}
            >
              <div>
                <div className="text-xs font-extrabold">{sw.role}</div>
                <div className="mt-0.5 text-[10.5px] opacity-80">{sw.note}</div>
              </div>
              <span className="text-[11px] font-bold tracking-wide opacity-90">{sw.hex}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. SKETCHBOOK GALLERY — 12 VISUAL EXPLORATIONS + ASSET DOWNLOADS */}
      <div className="rounded-[32px] bg-white p-6 shadow-[0_10px_32px_rgba(28,20,25,0.035)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-momo-display text-xl text-[#1C171A] sm:text-2xl">
               Sổ tay phác thảo 12 ý tưởng biểu tượng
            </h3>
            <p className="mt-1 text-xs text-[#6E6068] sm:text-[13.5px]">
              Mỗi phác thảo là một cách kể chuyện khác nhau về sự gắn kết, trước khi tụi mình chọn
              ra phương án số 01.
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center rounded-full border border-[#EDE4EA] bg-[#F8F5F7] p-1">
            <button
              type="button"
              aria-pressed={!monoPreview}
              onClick={() => setMonoPreview(false)}
              className={
                'rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ' +
                (!monoPreview
                  ? 'bg-[#D42A87] text-white shadow-xs'
                  : 'text-[#574D53] hover:text-[#1C171A]')
              }
            >
              Sắc hồng MoMo
            </button>
            <button
              type="button"
              aria-pressed={monoPreview}
              onClick={() => setMonoPreview(true)}
              className={
                'rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ' +
                (monoPreview
                  ? 'bg-[#18121B] text-white shadow-xs'
                  : 'text-[#574D53] hover:text-[#1C171A]')
              }
            >
              Bản nét mực
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {CONCEPTS.map((c) => (
            <div
              key={c.num}
              className={
                'group flex flex-col justify-between rounded-[22px] p-4 transition-all duration-200 hover:-translate-y-0.5 ' +
                (c.selected
                  ? 'bg-[#FFF0F7] ring-2 ring-[#D42A87]'
                  : 'border border-[#EFEAEF] bg-[#FCFAFB] hover:border-[#E7B8D3] hover:bg-white')
              }
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#A50064]">{c.num}</span>
                {c.selected && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#A50064] px-2 py-0.5 text-[9.5px] font-bold text-white">
                    <Check className="h-2.5 w-2.5" /> Đã chọn
                  </span>
                )}
              </div>

              <div className="my-4 flex items-center justify-center rounded-2xl bg-white py-5 shadow-[0_2px_10px_rgba(28,20,25,0.03)]">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label={`${c.num} ${c.name}`}
                  className="transition-transform duration-300 group-hover:scale-105"
                >
                  {c.renderSvg(monoPreview)}
                </svg>
              </div>

              <div>
                <h4 className="text-[13px] font-bold text-[#1C171A]">{c.name}</h4>
                <p className="mt-0.5 text-[11px] leading-snug text-[#6E6068]">{c.viSubtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Friendly Brand Kit Downloads */}
        <div className="mt-7 flex flex-col justify-between gap-4 rounded-[24px] bg-[#FDF3F8] p-5 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-bold text-[#A50064]">Tải trọn bộ ấn phẩm của đội</div>
            <p className="text-xs text-[#6E6068]">
              Dành cho bài thuyết trình, ấn phẩm in ấn và chia sẻ truyền thông
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {ASSET_DOWNLOADS.map((a) => (
              <a
                key={a.file}
                href={`/${a.file}`}
                download={a.file}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F3C2DF] bg-white px-3.5 py-1.5 text-xs font-bold text-[#A50064] shadow-2xs transition hover:border-[#D42A87] hover:bg-[#FEF1F9]"
              >
                <Download className="h-3.5 w-3.5 text-[#D82D8B]" />
                <span>{a.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
