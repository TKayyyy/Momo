import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Compass,
  Heart,
  MapPin,
  Palette,
  Sparkles,
  Users,
} from 'lucide-react'
import { BrandExplorationBoard } from '../components/BrandExplorationBoard'
import { FinTrustLogo } from '../components/FinTrustLogo'
import { COMPETITION, TEAM_MAKERS, type ScenarioId } from '../data/momoContent'
import type { MetaInfo, TabKey, UserInfo } from '../types'

type Props = {
  user: UserInfo | null
  meta: MetaInfo | null
  onQuickStartDemo: (targetTab?: TabKey, scenario?: ScenarioId) => void
  onSwitchAccount?: (acct: 'demo' | 'linh') => void
  onNavigate: (tab: TabKey, scenario?: ScenarioId) => void
}

const STORY_CHAPTERS = [
  {
    num: '01',
    phase: 'Đồng cảm',
    title: 'Bắt đầu từ những thói quen rất đời thường',
    desc: 'Tụi mình quan sát cách mọi người đóng tiền điện, chia hóa đơn ăn trưa hay hỏi nhanh chi tiêu cuối tháng — để hiểu đâu là khoảnh khắc người dùng cần sự an tâm nhất.',
  },
  {
    num: '02',
    phase: 'Ngôn ngữ',
    title: 'Tập cho trợ thủ hiểu lời ăn tiếng nói người Việt',
    desc: 'Biên soạn tỉ mỉ hàng nghìn mẩu ghi chú, lời nhắn và tình huống thực tế bằng tiếng Việt để trợ thủ phân biệt đâu là lời nhắc thật, đâu là chiêu trò đánh tráo.',
  },
  {
    num: '03',
    phase: 'Trải nghiệm',
    title: 'Giấu sự phức tạp vào sau một chạm nhẹ nhàng',
    desc: 'Không làm người dùng hoang mang bởi những bảng cảnh báo rối rắm. Mọi sự bảo vệ diễn ra êm ái phía sau, giữ trọn cảm giác thân thuộc của chiếc Ví hàng ngày.',
  },
  {
    num: '04',
    phase: 'Hình hài',
    title: 'Gọt giũa 12 phác thảo để tìm ra một dấu ấn',
    desc: 'Thử nghiệm nhiều hướng tạo hình khác nhau trước khi dừng lại ở biểu tượng FT tối giản — vừa hiện đại, vừa hòa hợp tự nhiên với sắc hồng ấm áp của MoMo.',
  },
]

const TEAM_SPIRIT = [
  {
    icon: Heart,
    title: 'Lấy sự an tâm của con người làm gốc',
    desc: 'Trí tuệ nhân tạo có thể đọc nhanh và gợi ý khéo léo đến đâu, quyền quyết định cuối cùng với đồng tiền mồ hôi công sức vẫn luôn nằm trọn trong tay bạn.',
  },
  {
    icon: Compass,
    title: 'Đơn giản ở bề nổi, chỉn chu ở chiều sâu',
    desc: 'Một sản phẩm tốt không bắt người dùng phải hiểu công nghệ bên dưới. Càng kỹ lưỡng ở hậu trường, trải nghiệm trước mắt người dùng càng nhẹ tênh.',
  },
  {
    icon: Users,
    title: 'Tinh thần xê dịch và dám làm thật',
    desc: 'Đúng như cái tên "IT Du Ký", tụi mình bước vào cuộc thi như một chuyến đi khám phá: học từ bài toán thật, vẽ từng chi tiết và dựng nên sản phẩm ai cũng chạm thử được.',
  },
]

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function AboutTeamScreen({ onNavigate }: Props) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F4F2] text-[#1C171A]">
      {/* =====================================================================
          SCENE 1 · WARM EDITORIAL HERO — HUMAN STORY FIRST
         ===================================================================== */}
      <section
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 58% at 50% 0%, #FDE3F2 0%, rgba(253, 235, 246, 0.72) 52%, rgba(245, 244, 242, 0) 100%)',
        }}
        className="pt-12 pb-10 sm:pt-16 sm:pb-14 lg:pt-20"
      >
        <div className="mx-auto max-w-5xl px-5 text-center md:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F6C8E3] bg-white/85 px-4 py-1.5 text-xs font-bold text-[#A50064] shadow-[0_4px_16px_rgba(212,42,135,0.08)] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#D82D8B]" />
              <span>Câu chuyện đội thi · MoMo TechDay 2026</span>
            </span>

            <h1 className="font-momo-display mt-5 text-[clamp(26px,7.8vw,36px)] leading-[1.14] tracking-[-0.02em] text-[#1C171A] sm:text-[54px] lg:text-[62px]">
              Xin chào, tụi mình là
              <span className="font-momo-signature mt-1 block whitespace-nowrap text-[52px] leading-[1.08] font-normal text-[#D82D8B] sm:text-[68px] lg:text-[76px]">
                {COMPETITION.teamName}
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4E4349] sm:text-[17.5px]">
              Một nhóm sinh viên yêu cái đẹp của sản phẩm đời thường — cùng chung mong muốn giúp
              mọi người tận hưởng trợ thủ AI mỗi ngày với cảm giác{' '}
              <strong className="font-bold text-[#1C171A]">nhẹ nhàng, gần gũi và trọn vẹn an tâm</strong>.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-[#574D53]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 shadow-[0_4px_14px_rgba(28,20,25,0.04)]">
                <MapPin className="h-3.5 w-3.5 text-[#D82D8B]" />
                <span>Đại học Công nghệ Thông tin · ĐHQG-HCM</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 shadow-[0_4px_14px_rgba(28,20,25,0.04)]">
                <Palette className="h-3.5 w-3.5 text-[#A50064]" />
                <span>Chủ đề: {COMPETITION.subtheme}</span>
              </span>
            </div>
          </motion.div>

          {/* Dual Pastel 3D Story Cards */}
          <div className="mt-12 grid grid-cols-1 gap-6 text-left md:grid-cols-2">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: SMOOTH_EASE }}
              className="group flex flex-col justify-between overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_14px_40px_rgba(28,20,25,0.045)] sm:p-8"
            >
              <div className="overflow-hidden rounded-[24px] bg-[#FCEEF6]">
                <img
                  src="/art/shield-piggy-defense.jpg"
                  alt="Minh họa 3D lá chắn hồng bảo vệ heo đất tiết kiệm"
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-64"
                />
              </div>
              <div className="mt-6">
                <span className="text-xs font-bold tracking-wide text-[#D82D8B] uppercase">
                  Trăn trở ban đầu
                </span>
                <h2 className="font-momo-display mt-1.5 text-[22px] leading-snug text-[#1C171A] sm:text-[25px]">
                  Khi ba mẹ và người thân bắt đầu nhờ AI lo chuyện chi tiêu
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#574D53]">
                  Ai cũng thích một trợ thủ đọc giúp hóa đơn dài hay tóm tắt tiền chợ cuối tháng.
                  Nhưng chỉ cần một lời nhắn giả mạo khéo léo trà trộn vào, sự tiện lợi ấy rất dễ
                  trở thành nỗi lo mất tiền oan.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: SMOOTH_EASE }}
              className="group flex flex-col justify-between overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_14px_40px_rgba(28,20,25,0.045)] sm:p-8"
            >
              <div className="overflow-hidden rounded-[24px] bg-[#FDF1F7]">
                <img
                  src="/art/approved-wallet-coins.jpg"
                  alt="Minh họa 3D chiếc ví hồng an toàn cùng dấu xác nhận xanh"
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-64"
                />
              </div>
              <div className="mt-6">
                <span className="text-xs font-bold tracking-wide text-[#059669] uppercase">
                  Lời giải của tụi mình
                </span>
                <h2 className="font-momo-display mt-1.5 text-[22px] leading-snug text-[#1C171A] sm:text-[25px]">
                  Giữ nguyên sự ấm áp một chạm, thêm một người gác cổng tận tâm
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#574D53]">
                  Đội IT Du Ký phát triển trợ lý thanh toán FinTrust cùng cổng bảo vệ hai lớp:
                  trợ lý đọc hóa đơn và chuẩn bị đề xuất, còn quyền thực hiện được kiểm tra độc lập
                  trước khi chủ ví xác nhận.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-5 py-12 md:px-8 lg:space-y-24 lg:py-16">
        {/* ===================================================================
            SCENE 2 · 4 CREATIVE JOURNEY CHAPTERS (WARM EDITORIAL CARDS)
           =================================================================== */}
        <section>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold tracking-widest text-[#D82D8B] uppercase">
              Nhật ký thực hiện
            </span>
            <h2 className="font-momo-display mt-2 text-[28px] leading-[1.18] text-[#1C171A] sm:text-[40px]">
              Bốn chặng đường nhỏ phía sau{' '}
              <span className="font-momo-signature px-1 text-[38px] font-normal text-[#D82D8B] sm:text-[50px]">
                một trải nghiệm êm
              </span>
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STORY_CHAPTERS.map((item) => (
              <div
                key={item.num}
                className="flex flex-col justify-between rounded-[28px] bg-white p-6 shadow-[0_10px_32px_rgba(28,20,25,0.035)] transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-momo-display text-3xl text-[#F2A7D0]">{item.num}</span>
                    <span className="rounded-full bg-[#FEF1F9] px-3 py-1 text-[11px] font-bold text-[#A50064]">
                      {item.phase}
                    </span>
                  </div>
                  <h3 className="font-momo-display mt-5 text-[19px] leading-snug text-[#1C171A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#574D53]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            SCENE 3 · DESIGN STUDIO SHOWCASE & BRAND ARTWORK GALLERY
           =================================================================== */}
        <section>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-xs font-extrabold tracking-widest text-[#D82D8B] uppercase">
              Câu chuyện thị giác &amp; Ấn phẩm
            </span>
            <h2 className="font-momo-display mt-2 text-[28px] leading-[1.18] text-[#1C171A] sm:text-[40px]">
              Khi niềm tin được kể bằng<br />
              <span className="inline-block whitespace-nowrap font-momo-signature px-1 text-[38px] font-normal text-[#D82D8B] sm:text-[50px]">
                ngôn ngữ sắc hồng
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#574D53] sm:text-[15px]">
              Không dùng hình ảnh ổ khóa hay tấm khiên khô cứng, tụi mình tìm kiếm một dấu ấn thanh
              thoát, thân thiện như chính nụ cười trên giao diện MoMo mỗi ngày.
            </p>
          </div>

          <BrandExplorationBoard />
        </section>

        {/* ===================================================================
            SCENE 3.5 · TEAM MAKERS ROSTER — NHỮNG MẢNH GHÉP CỦA IT DU KÝ
           =================================================================== */}
        <section>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold tracking-widest text-[#D82D8B] uppercase">
              Con người phía sau dự án
            </span>
            <h2 className="font-momo-display mt-2 text-[28px] leading-[1.18] text-[#1C171A] sm:text-[40px]">
              Những mảnh ghép của<br />
              <span className="inline-block whitespace-nowrap font-momo-signature px-1 text-[38px] font-normal text-[#D82D8B] sm:text-[50px]">
                {COMPETITION.teamName}
              </span>
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#574D53] sm:text-[15px]">
              Từ giảng đường Đại học Công nghệ Thông tin (ĐHQG-HCM), mỗi thành viên góp một góc nhìn
              để ghép nên trải nghiệm trọn vẹn nhất.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TEAM_MAKERS.map((m) => (
              <div
                key={m.role}
                className="flex flex-col justify-between rounded-[30px] bg-white p-7 shadow-[0_12px_36px_rgba(28,20,25,0.04)] transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`font-momo-display flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${m.tint} text-base ${m.accent} shadow-2xs`}
                    >
                      {m.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      {m.name ? (
                        <h3 className="text-[16px] font-extrabold text-[#1C171A]">{m.name}</h3>
                      ) : (
                        <div
                          aria-label="Chỗ trống tên thành viên"
                          className="mb-1.5 h-5 w-36 rounded-md border-b border-dashed border-[#DFC4D4]"
                        />
                      )}
                      <div className={`text-xs font-bold ${m.accent}`}>{m.role}</div>
                    </div>
                  </div>

                  <p className="mt-4 text-[13.5px] leading-relaxed text-[#574D53]">
                    &ldquo;{m.note}&rdquo;
                  </p>
                </div>

                <div className="mt-5 border-t border-[#F3ECEF] pt-3.5 text-[11.5px] font-medium text-[#85757E]">
                  {m.faculty}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ===================================================================
            SCENE 4 · TEAM VALUES & GENTLE INVITATION TO TRY
           =================================================================== */}
        <section className="space-y-12">
          <div>
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold tracking-widest text-[#D82D8B] uppercase">
                Điều tụi mình trân trọng
              </span>
              <h2 className="font-momo-display mt-2 text-[28px] leading-[1.18] text-[#1C171A] sm:text-[38px]">
                Ba nguyên tắc giữ lửa cho {COMPETITION.teamName}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {TEAM_SPIRIT.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-[28px] border border-[#F7D7EA] bg-gradient-to-b from-[#FFF7FB] to-white p-7 shadow-[0_8px_28px_rgba(212,42,135,0.04)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FCE6F3] text-[#C81E78]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-momo-display mt-5 text-[19px] leading-snug text-[#1C171A]">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#574D53]">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Warm Invitation Banner */}
          <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#FFF0F8] via-white to-[#FCE6F3] p-8 text-center shadow-[0_16px_44px_rgba(212,42,135,0.08)] ring-1 ring-[#F6CCE4] sm:p-12">
            <div className="mx-auto flex justify-center">
              <FinTrustLogo variant="symbol" size={44} animated decorative />
            </div>

            <h2 className="font-momo-display mx-auto mt-4 max-w-xl text-[26px] leading-[1.18] text-[#1C171A] sm:text-[36px]">
              Cảm ơn bạn đã ghé thăm góc nhỏ của đội
            </h2>

            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#574D53] sm:text-[15px]">
              Mời bạn bước sang trang Demo để tự tay chạm thử các tình huống thanh toán hóa đơn và
              trò chuyện cùng trợ thủ FinTrust nhé.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('lab', 'injection')}
                className="momo-btn-primary inline-flex h-12 items-center gap-2 px-7 text-sm"
              >
                <span>Trải nghiệm bản Demo</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="momo-btn-outline inline-flex h-12 items-center gap-2 bg-white px-6 text-sm"
              >
                <span>Xem lại Câu chuyện từ đầu</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
