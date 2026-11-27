import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  MousePointerClick,
  Play,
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
      id: 'problem-group',
      tab: 'home',
      selector: '[data-tour="home-problem-group"]',
      badge: 'Bước 1/5 · Đề bài & 3 Chủ đề',
      title: 'Imagine the Future Workspace — Hội tụ cả 3 chủ đề AI',
      description:
        'FinTrust giải quyết trọn vẹn 3 chủ đề MoMo TechDay 2026 (Trợ lý AI, An ninh mạng, Chống lừa đảo) cho cả chủ ví cá nhân lẫn đội ngũ vận hành FinTech.',
      pointerLabel: 'NHÓM BÀI TOÁN & 3 CHỦ ĐỀ',
    },
    {
      id: 'home-live-probe',
      tab: 'home',
      selector: '[data-tour="home-live-probe"]',
      badge: 'Bước 2/5 · Demo Sống 30 giây',
      title: 'Kiểm chứng trực tiếp ngay tại Trang chủ',
      description:
        'Chạm để chạy thật qua máy chủ FastAPI: quan sát Trợ thủ AI bên trái và phán quyết Lõi 1 ML + Lõi 2 Provenance bên phải mà không cần cài đặt local.',
      pointerLabel: 'DEMO TRỰC TIẾP 2 LÕI BẢO VỆ',
      actionLabel: 'Chạy thử Chặn lừa đảo DEMO-9988',
      onAction: () => onRunInlineDemo('injection'),
    },
    {
      id: 'deliverables',
      tab: 'home',
      selector: '[data-tour="home-deliverables"]',
      badge: 'Bước 3/5 · Hồ sơ & Tài khoản Giám khảo',
      title: 'Đội IT Du Ký (TD26-T9B9QF) & Tài khoản dùng thử 1 chạm',
      description:
        'Đối chiếu nhanh toàn bộ yêu cầu sản phẩm trực tuyến, 4 thành phần bài nộp và bấm chuyển đổi tức thì giữa 2 ví độc lập Minh (demo) & Linh (linh).',
      pointerLabel: 'HỒ SƠ BÀI NỘP & TÀI KHOẢN DÙNG THỬ',
    },
    {
      id: 'lab-scenarios',
      tab: 'lab',
      selector: '[data-tour="lab-scenarios"]',
      badge: 'Bước 4/5 · Không gian Sandbox 4-trong-1',
      title: 'Phòng Lab 2 Lõi, Ví 5.000.000₫ & Nhật ký Kiểm toán',
      description:
        'Chọn 1 trong 5 kịch bản để nạp dữ liệu tự động, tự chỉnh sửa hóa đơn/JSON hoặc chuyển qua Ví Sandbox và Nhật ký Kiểm toán ngay trên thanh phụ.',
      pointerLabel: 'CHỌN KỊCH BẢN CHẠY TỰ ĐỘNG',
      actionLabel: 'Chạy thử Hóa đơn hợp lệ INV-123 (HITL)',
      onAction: () => onTriggerLabRun('payment'),
    },
    {
      id: 'report-scanner',
      tab: 'report',
      selector: '[data-tour="report-scanner"]',
      badge: 'Bước 5/5 · Công cụ Chống lừa đảo ML',
      title: 'Quét Tin nhắn, Email & Hóa đơn bằng Lõi 1 ML',
      description:
        'Dán bất kỳ văn bản tiếng Việt, tiếng Anh hoặc chuỗi mã hóa nghi ngờ để mô hình tự huấn luyện (10.000 mẫu) chấm điểm và tô sáng dấu hiệu tiêm lệnh.',
      pointerLabel: 'DÁN VĂN BẢN ĐỂ QUÉT ML NGAY',
      actionLabel: 'Quét mẫu tin nhắn gài lệnh ẩn',
      onAction: () => onTriggerScamScan(),
    },
  ]

  const currentStep = steps[Math.min(Math.max(stepIndex, 0), steps.length - 1)]

  useEffect(() => {
    if (!open || !currentStep) return
    if (activeTab !== currentStep.tab) {
      onNavigateForTour(
        currentStep.tab,
        currentStep.id === 'lab-scenarios' ? 'injection' : undefined,
      )
    }
  }, [open, stepIndex, currentStep?.tab, activeTab])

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

  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800
  const placeCardAtTop = rect ? rect.top > viewportH * 0.48 : false

  return (
    <>
      {!open && (
        <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
          {welcomeVisible && (
            <div className="w-[330px] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-[#FECCED] bg-white p-4 text-[#1C171A] shadow-[0_20px_50px_rgba(28,23,26,0.16)]">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-[#FEF1F9] px-2.5 py-0.5 text-[11px] font-bold text-[#A50064]">
                  Hướng dẫn nhanh 5 bước
                </span>
                <button
                  type="button"
                  onClick={onDismissWelcome}
                  aria-label="Đóng lời chào"
                  className="rounded-full p-1 text-[#6B5D66] hover:bg-[#FAF9FA] hover:text-[#1C171A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="mt-2 text-sm font-bold text-[#1C171A]">
                Khám phá FinTrust · MoMo TechDay 2026
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#443B41]">
                Xem nhanh cách nhóm gom 3 chủ đề đề bài và chạy thử sản phẩm trực tuyến.
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onStartTour}
                  className="momo-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-bold"
                >
                  <MousePointerClick className="h-3.5 w-3.5" />
                  <span>Bắt đầu Tour</span>
                </button>
                <button
                  type="button"
                  onClick={onDismissWelcome}
                  className="rounded-[10px] border border-[#E7E4E6] bg-[#FAF9FA] px-3 py-2 text-xs font-bold text-[#443B41] hover:text-[#1C171A]"
                >
                  Để sau
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onStartTour}
            className="momo-btn-primary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold shadow-[0_12px_28px_rgba(165,0,100,0.26)]"
          >
            <Compass className="h-4 w-4" />
            <span>Hướng dẫn Demo</span>
          </button>
        </div>
      )}

      {open && currentStep && (
        <div className="pointer-events-none fixed inset-0 z-50">
          {rect ? (
            <div
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                boxShadow:
                  '0 0 0 9999px rgba(28, 23, 26, 0.56), 0 0 0 4px rgba(212, 42, 135, 0.28)',
              }}
              className="pointer-events-none fixed z-50 rounded-2xl border-2 border-[#D42A87] transition-all duration-300"
            >
              <div className="absolute -top-8 left-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#A50064] px-3 py-1 text-[10.5px] font-bold text-white shadow-md">
                <MousePointerClick className="h-3.5 w-3.5" />
                <span>{currentStep.pointerLabel}</span>
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 bg-[#1C171A]/50" />
          )}

          <div
            className={
              'pointer-events-auto fixed left-1/2 z-50 w-[510px] max-w-[calc(100vw-1.5rem)] -translate-x-1/2 rounded-3xl border border-[#FFA2DF] bg-white p-5 text-[#1C171A] shadow-[0_24px_64px_rgba(28,23,26,0.22)] transition-all duration-300 ' +
              (placeCardAtTop ? 'top-20' : 'bottom-5')
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-bold text-[#A50064]">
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
                        ? 'w-6 bg-[#D42A87]'
                        : idx < stepIndex
                          ? 'w-2 bg-[#10B981]'
                          : 'w-2 bg-[#E7E4E6]')
                    }
                  />
                ))}
                <button
                  type="button"
                  onClick={onCloseTour}
                  title="Đóng hướng dẫn (ESC)"
                  className="ml-2 rounded-full p-1 text-[#6B5D66] hover:bg-[#FAF9FA] hover:text-[#1C171A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h3 className="mt-3 text-base font-bold leading-snug text-[#1C171A] sm:text-lg">
              {currentStep.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#443B41] sm:text-sm">
              {currentStep.description}
            </p>

            {currentStep.actionLabel && currentStep.onAction && (
              <button
                type="button"
                onClick={currentStep.onAction}
                className="momo-btn-primary mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-xs font-bold"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{currentStep.actionLabel}</span>
              </button>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E7E4E6] pt-3.5">
              <button
                type="button"
                onClick={onCloseTour}
                className="text-xs font-semibold text-[#6B5D66] hover:text-[#1C171A]"
              >
                Bỏ qua (ESC)
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-[#E7E4E6] bg-white px-3 text-xs font-bold text-[#1C171A] transition hover:bg-[#FAF9FA] disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Trước</span>
                </button>

                {stepIndex < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => onStepChange(stepIndex + 1)}
                    className="momo-btn-primary inline-flex h-9 items-center gap-1.5 rounded-[10px] px-4 text-xs font-bold"
                  >
                    <span>Tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onCloseTour}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#059669] px-4 text-xs font-bold text-white transition hover:bg-[#047857]"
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
