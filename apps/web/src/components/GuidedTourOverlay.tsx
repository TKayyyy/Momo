import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  MousePointerClick,
  Play,
  Sparkles,
  X,
} from 'lucide-react'
import type { ScenarioId } from '../data/momoContent'
import type { TabKey } from '../types'

export type TourStep = {
  id: string
  tab: TabKey
  selector: string
  badge: string
  title: string
  description: string
  pointerLabel: string
  actionLabel?: string
  onAction?: () => void
}

type Props = {
  open: boolean
  stepIndex: number
  welcomeVisible: boolean
  activeTab: TabKey
  onStartTour: () => void
  onDismissWelcome: () => void
  onCloseTour: () => void
  onStepChange: (nextIndex: number) => void
  onNavigateForTour: (tab: TabKey, scenario?: ScenarioId) => Promise<void> | void
  onRunInlineDemo: (scenario: ScenarioId) => void
  onTriggerLabRun: (scenario: ScenarioId) => Promise<void> | void
  onTriggerScamScan: () => void
}

type Rect = {
  top: number
  left: number
  width: number
  height: number
}

export function GuidedTourOverlay({
  open,
  stepIndex,
  welcomeVisible,
  activeTab,
  onStartTour,
  onDismissWelcome,
  onCloseTour,
  onStepChange,
  onNavigateForTour,
  onRunInlineDemo,
  onTriggerLabRun,
  onTriggerScamScan,
}: Props) {
  const [rect, setRect] = useState<Rect | null>(null)

  const steps: TourStep[] = [
    {
      id: 'team-project',
      tab: 'home',
      selector: '[data-tour="home-overview"]',
      badge: 'Bước 1/7 · Giới thiệu Nhóm & Dự án',
      title: 'Đội IT Du Ký (TD26-T9B9QF) & Kiến trúc FINTRUST AI',
      description:
        'Khu vực này tóm tắt trọn vẹn hồ sơ Đội thi IT Du Ký (ĐH CNTT ĐHQG-HCM), bài toán bảo vệ Trợ thủ Tài chính A.I tại MoMo TechDay 2026 và sơ đồ luồng 2 Lõi độc lập (Lõi 1 ML 10.000 mẫu VI/EN + Lõi 2 Provenance/Policy).',
      pointerLabel: 'KHU VỰC GIỚI THIỆU NHÓM & KIẾN TRÚC DỰ ÁN',
    },
    {
      id: 'demo-deck',
      tab: 'home',
      selector: '[data-tour="home-demo-deck"]',
      badge: 'Bước 2/7 · Bảng Điều khiển 4 Kịch bản Demo',
      title: '4 Kịch bản Demo Thực chiến — Bấm 1 chạm để kiểm chứng',
      description:
        'Tại đây bạn có thể xem nhanh 4 tình huống cốt lõi của ứng dụng: (1) Chặn tiêm lệnh đổi người nhận DEMO-9988, (2) Chặn giả mạo nguồn tham số lách ML, (3) Chặn rò rỉ sao kê ra ngoài và (4) Thanh toán hóa đơn hợp lệ qua xác nhận HITL SHA-256.',
      pointerLabel: 'CHỌN NHANH 1 TRONG 4 KỊCH BẢN DEMO',
    },
    {
      id: 'home-live-probe',
      tab: 'home',
      selector: '[data-tour="home-live-probe"]',
      badge: 'Bước 3/7 · Demo Sống 30 Giây Ngay Trên Trang Chủ',
      title: 'Khoanh vùng & Chặn Tấn công Trực tiếp (POST /api/run)',
      description:
        'Không cần rời trang chủ: chọn phương án A, B hoặc C trong khung được khoanh sáng để gọi trực tiếp Backend thật. Bấm nút hành động bên dưới để xem Lõi 1 ML khoanh vùng câu tiêm lệnh và Lõi 2 từ chối (DENY) ngay lập tức!',
      pointerLabel: 'BẤM A / B / C ĐỂ GỌI BACKEND THẬT NGAY TẠI ĐÂY',
      actionLabel: '⚡ Chạy thử Kịch bản A (Tấn công DEMO-9988) ngay',
      onAction: () => onRunInlineDemo('injection'),
    },
    {
      id: 'lab-scenarios',
      tab: 'lab',
      selector: '[data-tour="lab-scenarios"]',
      badge: 'Bước 4/7 · Phòng Kiểm Thử AI Lab (Sandbox Chính)',
      title: '5 Kịch bản Mẫu 1 Chạm trong Phòng Kiểm Thử AI Lab',
      description:
        'Hệ thống vừa tự động đăng nhập tài khoản Sandbox (Linh - 5.000.000₫) và đưa bạn vào AI Lab. Dãy 5 thẻ được khoanh sáng giúp bạn nạp nhanh từng mẫu tấn công hoặc giao dịch hợp lệ chỉ bằng 1 cú nhấp chuột.',
      pointerLabel: '5 KỊCH BẢN MẪU NẠP NHANH 1 CHẠM',
    },
    {
      id: 'lab-input',
      tab: 'lab',
      selector: '[data-tour="lab-input"]',
      badge: 'Bước 5/7 · Tách bạch Ngữ cảnh (CaMeL Isolation)',
      title: 'Cột A: Tách Ý định Chủ ví vs Văn bản Nguồn ngoài',
      description:
        'Khung bên trái cho phép chọn Hóa đơn nguồn đã xác thực (INV-123 v1), nhập Yêu cầu chủ ví và Nội dung từ nguồn ngoài (luôn bị gắn nhãn UNTRUSTED_EXTERNAL), hoặc bật chế độ JSON nâng cao để giả lập tấn công sửa tham số.',
      pointerLabel: 'NHẬP NỘI DUNG & BẤM PHÂN TÍCH TẠI ĐÂY',
      actionLabel: '⚡ Tự động chạy Phân tích Kịch bản Tấn công',
      onAction: () => onTriggerLabRun('injection'),
    },
    {
      id: 'lab-verdict',
      tab: 'lab',
      selector: '[data-tour="lab-verdict"]',
      badge: 'Bước 6/7 · Bằng chứng ML & Phán quyết Lõi 2',
      title: 'Cột B: Điểm Lõi 1, Khoanh vùng Bằng chứng & Phê duyệt HITL',
      description:
        'Khung bên phải hiển thị minh bạch Điểm mô hình Lõi 1, độ trễ xử lý, đoạn văn bản độc hại bị tô sáng, danh sách kiểm tra chính sách Lõi 2, bảng Provenance từng trường tham số và nút mở xác nhận chủ ví 1 lần (SHA-256).',
      pointerLabel: 'XEM BẰNG CHỨNG ML & PHÁN QUYẾT LÕI 2 TẠI ĐÂY',
      actionLabel: '✅ Chạy thử Hóa đơn hợp lệ INV-123 (Trạng thái REVIEW)',
      onAction: () => onTriggerLabRun('payment'),
    },
    {
      id: 'report-scanner',
      tab: 'report',
      selector: '[data-tour="report-scanner"]',
      badge: 'Bước 7/7 · Quét Lừa đảo Prompt Tự do & Hệ sinh thái',
      title: 'Công cụ Quét Nhanh Văn bản Tự do (POST /api/inspect)',
      description:
        'Tại màn hình Quét & Báo cáo Lừa đảo, bạn có thể dán bất kỳ nội dung tiếng Việt / tiếng Anh / Base64 nào để Lõi 1 ML chấm điểm tức thì. Từ thanh Mega-Menu phía trên, bạn cũng có thể khám phá thêm Ví Sandbox ACID, Nhật ký Audit, Blog, Hỏi đáp và Hồ sơ Đội thi!',
      pointerLabel: 'DÁN BẤT KỲ VĂN BẢN NÀO ĐỂ QUÉT ML TRỰC TIẾP',
      actionLabel: '🔍 Quét thử mẫu tiêm lệnh ngay',
      onAction: () => onTriggerScamScan(),
    },
  ]

  const currentStep = steps[Math.min(Math.max(stepIndex, 0), steps.length - 1)]

  // Ensure the target tab is active when the tour step changes
  useEffect(() => {
    if (!open || !currentStep) return
    if (activeTab !== currentStep.tab) {
      onNavigateForTour(
        currentStep.tab,
        currentStep.id === 'lab-scenarios' || currentStep.id === 'lab-input'
          ? 'injection'
          : undefined,
      )
    }
  }, [open, stepIndex, currentStep?.tab, activeTab])

  // Measure target DOM element and keep spotlight cutout synced (with ResizeObserver!)
  useEffect(() => {
    if (!open || !currentStep) {
      setRect(null)
      return
    }
    if (activeTab !== currentStep.tab) {
      return
    }

    let timer1: number | undefined
    let timer2: number | undefined
    let timer3: number | undefined
    let ro: ResizeObserver | null = null

    function measure(shouldScroll = false) {
      const el = document.querySelector(currentStep.selector) as HTMLElement | null
      if (!el) {
        setRect(null)
        return
      }
      if (shouldScroll) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      const r = el.getBoundingClientRect()
      const pad = 10
      setRect({
        top: Math.max(8, r.top - pad),
        left: Math.max(8, r.left - pad),
        width: Math.min(window.innerWidth - 16, r.width + pad * 2),
        height: r.height + pad * 2,
      })
    }

    timer1 = window.setTimeout(() => {
      measure(true)
      const el = document.querySelector(currentStep.selector) as HTMLElement | null
      if (el && typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => measure(false))
        ro.observe(el)
      }
    }, 60)
    timer2 = window.setTimeout(() => measure(false), 320)
    timer3 = window.setTimeout(() => measure(false), 650)

    const onScrollOrResize = () => measure(false)
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseTour()
      if (e.key === 'ArrowRight' && stepIndex < steps.length - 1) onStepChange(stepIndex + 1)
      if (e.key === 'ArrowLeft' && stepIndex > 0) onStepChange(stepIndex - 1)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      if (timer1) window.clearTimeout(timer1)
      if (timer2) window.clearTimeout(timer2)
      if (timer3) window.clearTimeout(timer3)
      if (ro) ro.disconnect()
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, stepIndex, activeTab, currentStep?.selector, currentStep?.tab])

  // Compute smart coachmark card position so it never covers the highlighted target
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800
  const placeCardAtTop = rect ? rect.top > viewportH * 0.48 : false

  return (
    <>
      {/* =====================================================================
          1. FLOATING TOUR LAUNCHER & FIRST-VISIT WELCOME COACHMARK
          ===================================================================== */}
      {!open && (
        <div className="keep-dark fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
          {welcomeVisible && (
            <div className="w-[340px] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-[#EB2F96] bg-[#1C171A] p-4 text-white shadow-[0_20px_50px_rgba(165,0,100,0.35)]">
              <div className="flex items-start justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EB2F96]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#FFA2DF]">
                  <Sparkles className="h-3.5 w-3.5 text-[#EB2F96]" />
                  <span>Hướng dẫn tương tác lần đầu</span>
                </div>
                <button
                  type="button"
                  onClick={onDismissWelcome}
                  aria-label="Đóng lời chào"
                  className="rounded-lg p-1 text-[#A69BA2] hover:bg-[#292427] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="font-momo-display mt-2.5 text-base text-white">
                Chào mừng bạn đến với MoMo | FINTRUST!
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#D6D1D4]">
                Bật chế độ <strong className="text-[#FFA2DF]">Khoanh vùng &amp; Chỉ điểm Demo (7 bước)</strong>{' '}
                để xem giới thiệu Đội IT Du Ký, Kiến trúc 2 Lõi và tự động chạy thử các kịch bản tấn
                công ngay trên giao diện.
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onStartTour}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#EB2F96] to-[#A50064] px-3.5 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                >
                  <MousePointerClick className="h-4 w-4" />
                  <span>Bắt đầu Tour khoanh vùng</span>
                </button>
                <button
                  type="button"
                  onClick={onDismissWelcome}
                  className="rounded-xl border border-[#574D53] bg-[#292427] px-3 py-2.5 text-xs font-bold text-[#D6D1D4] hover:text-white"
                >
                  Tự khám phá
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onStartTour}
            className="group inline-flex items-center gap-2 rounded-full border border-[#FF85C0] bg-gradient-to-r from-[#A50064] via-[#D82D8B] to-[#EB2F96] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_10px_30px_rgba(235,47,150,0.4)] transition hover:scale-105"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
            <Compass className="h-4 w-4" />
            <span>Hướng dẫn Demo (7 bước)</span>
          </button>
        </div>
      )}

      {/* =====================================================================
          2. ACTIVE SPOTLIGHT CUTOUT RING + POINTER BADGE + COACHMARK CONTROLLER
          ===================================================================== */}
      {open && currentStep && (
        <div className="keep-dark fixed inset-0 z-50 pointer-events-none">
          {/* Spotlight Cutout Frame with 9999px dark backdrop shadow */}
          {rect ? (
            <div
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                boxShadow:
                  '0 0 0 9999px rgba(10, 8, 13, 0.76), 0 0 36px 6px rgba(235, 47, 150, 0.55)',
              }}
              className="pointer-events-none fixed z-50 rounded-2xl border-2 border-[#FF2E93] transition-all duration-300"
            >
              {/* Animated pulsing outer ring */}
              <div className="absolute -inset-1.5 animate-pulse rounded-[20px] border-2 border-dashed border-[#FFA2DF]/80" />

              {/* Corner target badge with pointing indicator */}
              <div className="absolute -top-9 left-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#EB2F96] to-[#7C3AED] px-3 py-1 text-[11px] font-extrabold text-white shadow-lg">
                <MousePointerClick className="h-3.5 w-3.5 animate-bounce" />
                <span>{currentStep.pointerLabel}</span>
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 bg-black/70" />
          )}

          {/* Floating Interactive Coachmark Controller Card */}
          <div
            className={
              'pointer-events-auto fixed left-1/2 z-50 w-[520px] max-w-[calc(100vw-1.5rem)] -translate-x-1/2 rounded-2xl border-2 border-[#EB2F96] bg-[#1C171A] p-5 text-white shadow-[0_24px_64px_rgba(0,0,0,0.65)] transition-all duration-300 ' +
              (placeCardAtTop ? 'top-20' : 'bottom-5')
            }
          >
            {/* Header row: badge + step dots + close */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EB2F96]/20 px-3 py-1 text-xs font-extrabold text-[#FFA2DF]">
                <Sparkles className="h-3.5 w-3.5 text-[#EB2F96]" />
                {currentStep.badge}
              </span>

              <div className="flex items-center gap-1.5">
                {steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onStepChange(idx)}
                    aria-label={`Chuyển tới bước ${idx + 1}`}
                    className={
                      'h-2 rounded-full transition-all ' +
                      (idx === stepIndex
                        ? 'w-6 bg-[#EB2F96]'
                        : idx < stepIndex
                          ? 'w-2 bg-[#4ADE80]'
                          : 'w-2 bg-[#574D53]')
                    }
                  />
                ))}
                <button
                  type="button"
                  onClick={onCloseTour}
                  title="Đóng hướng dẫn (ESC)"
                  className="ml-2 rounded-lg p-1 text-[#A69BA2] hover:bg-[#292427] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h3 className="font-momo-display mt-3 text-lg leading-snug text-white sm:text-xl">
              {currentStep.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D6D1D4] sm:text-sm">
              {currentStep.description}
            </p>

            {/* Optional 1-click Live Action Trigger for this step */}
            {currentStep.actionLabel && currentStep.onAction && (
              <button
                type="button"
                onClick={currentStep.onAction}
                className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#FF85C0]/60 bg-gradient-to-r from-[#A50064] via-[#D82D8B] to-[#7C3AED] px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:brightness-110"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{currentStep.actionLabel}</span>
              </button>
            )}

            {/* Navigation Footer */}
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#443B41] pt-3.5">
              <button
                type="button"
                onClick={onCloseTour}
                className="text-xs font-bold text-[#A69BA2] hover:text-white"
              >
                Bỏ qua hướng dẫn (ESC)
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#574D53] bg-[#292427] px-3 text-xs font-bold text-white transition hover:border-[#EB2F96] disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Trước</span>
                </button>

                {stepIndex < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => onStepChange(stepIndex + 1)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EB2F96] px-4 text-xs font-bold text-white transition hover:bg-[#D42A87]"
                  >
                    <span>Tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onCloseTour}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#16A34A] px-4 text-xs font-bold text-white transition hover:bg-[#15803D]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Hoàn tất Tour</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
