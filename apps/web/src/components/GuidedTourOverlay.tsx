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
      id: 'team-project',
      tab: 'home',
      selector: '[data-tour="home-overview"]',
      badge: 'Bước 1/7 · Đội thi & Dự án',
      title: 'Đội IT Du Ký (TD26-T9B9QF) & Sứ mệnh FINTRUST AI',
      description:
        'Giới thiệu ngắn gọn về Đội IT Du Ký (ĐH CNTT ĐHQG-HCM) tham dự MoMo TechDay 2026 và kiến trúc 2 Lõi bảo vệ Trợ thủ Tài chính AI.',
      pointerLabel: 'GIỚI THIỆU ĐỘI THI & DỰ ÁN',
    },
    {
      id: 'demo-deck',
      tab: 'home',
      selector: '[data-tour="home-demo-deck"]',
      badge: 'Bước 2/7 · Chọn kịch bản 1 chạm',
      title: 'Thanh chọn 4 Kịch bản Demo Trực quan',
      description:
        'Chạm bất kỳ kịch bản nào để kiểm chứng ngay: Chiếm đoạt người nhận DEMO-9988, Giả mạo nguồn tham số, Đánh cắp sao kê hoặc Thanh toán hợp lệ.',
      pointerLabel: 'CHỌN NHANH 1 TRONG 4 KỊCH BẢN',
    },
    {
      id: 'home-live-probe',
      tab: 'home',
      selector: '[data-tour="home-live-probe"]',
      badge: 'Bước 3/7 · Demo Sống ngay Trang chủ',
      title: 'Mô phỏng Trợ thủ MoMo & Hai Lõi Bảo vệ',
      description:
        'Quan sát hội thoại Trợ thủ MoMo bên trái và luồng Lõi 1 ML + Lõi 2 Đối chiếu nguồn bên phải. Bấm nút bên dưới để chạy thử trực tiếp trên máy chủ.',
      pointerLabel: 'QUAN SÁT BẰNG CHỨNG & PHÁN QUYẾT',
      actionLabel: 'Chạy thử Kịch bản Chiếm đoạt DEMO-9988',
      onAction: () => onRunInlineDemo('injection'),
    },
    {
      id: 'lab-scenarios',
      tab: 'lab',
      selector: '[data-tour="lab-scenarios"]',
      badge: 'Bước 4/7 · Phòng Kiểm Thử AI Lab',
      title: '5 Kịch bản Tự động Chạy trong Phòng Lab',
      description:
        'Hệ thống đã mở tài khoản Sandbox (Minh · 5.000.000₫) trong Phòng Lab AI. Nhấn vào bất kỳ thẻ mẫu nào ở đây để nạp dữ liệu và chấm điểm tức thì.',
      pointerLabel: '5 KỊCH BẢN TỰ ĐỘNG CHẠY 1 CHẠM',
    },
    {
      id: 'lab-input',
      tab: 'lab',
      selector: '[data-tour="lab-input"]',
      badge: 'Bước 5/7 · Tách bạch Yêu cầu & Nguồn ngoài',
      title: 'Cột A: Hóa đơn gốc & Văn bản kiểm tra',
      description:
        'Chọn hóa đơn thật trên Ví (INV-123 v1), nhập mong muốn của chủ ví và nội dung bên ngoài để kiểm tra. Có thể mở Chế độ Kỹ thuật khi cần giả lập JSON.',
      pointerLabel: 'CHỌN HÓA ĐƠN & NỘI DUNG TẠI ĐÂY',
      actionLabel: 'Chạy Phân tích Kịch bản Tấn công ngay',
      onAction: () => onTriggerLabRun('injection'),
    },
    {
      id: 'lab-verdict',
      tab: 'lab',
      selector: '[data-tour="lab-verdict"]',
      badge: 'Bước 6/7 · Bằng chứng & Xác nhận HITL',
      title: 'Cột B: Thước đo Lõi 1, Bảng Nguồn gốc & Duyệt 1 lần',
      description:
        'Xem điểm rủi ro ML, câu lệnh bị tô hồng, bảng so sánh Người nhận đề xuất với Hóa đơn gốc, và nút xác nhận giao dịch SHA-256 khi hóa đơn hợp lệ.',
      pointerLabel: 'XEM KẾT QUẢ & XÁC NHẬN TẠI ĐÂY',
      actionLabel: 'Chạy thử Hóa đơn hợp lệ INV-123',
      onAction: () => onTriggerLabRun('payment'),
    },
    {
      id: 'report-scanner',
      tab: 'report',
      selector: '[data-tour="report-scanner"]',
      badge: 'Bước 7/7 · Quét Tin nhắn & Hệ sinh thái',
      title: 'Công cụ Quét Tin nhắn, Email & Hóa đơn',
      description:
        'Dán bất kỳ văn bản tiếng Việt, tiếng Anh hoặc chuỗi mã hóa nghi ngờ nào vào đây để Lõi 1 ML chấm điểm. Bạn có thể chuyển tiếp giữa các màn hình Ví, Nhật ký Audit và Blog qua thanh điều hướng phía trên.',
      pointerLabel: 'DÁN VĂN BẢN ĐỂ QUÉT ML NGAY',
      actionLabel: 'Quét thử mẫu tin nhắn tiêm lệnh',
      onAction: () => onTriggerScamScan(),
    },
  ]

  const currentStep = steps[Math.min(Math.max(stepIndex, 0), steps.length - 1)]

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
      {/* 1. Floating Light Mode Launcher + First-Visit Welcome Card */}
      {!open && (
        <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
          {welcomeVisible && (
            <div className="w-[335px] max-w-[calc(100vw-2.5rem)] rounded-3xl border border-[#F3C8DF] bg-white p-5 text-[#18191B] shadow-[0_20px_50px_rgba(165,0,100,0.16)]">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-[#FFF0F6] px-2.5 py-0.5 text-[11px] font-bold text-[#A50064]">
                  Hướng dẫn tương tác lần đầu
                </span>
                <button
                  type="button"
                  onClick={onDismissWelcome}
                  aria-label="Đóng lời chào"
                  className="rounded-full p-1 text-[#71717A] hover:bg-[#F8F9FB] hover:text-[#18191B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="font-momo-display mt-2.5 text-base text-[#18191B]">
                Chào mừng bạn đến với MoMo | FINTRUST
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                Xem tour khoanh vùng 7 bước để khám phá Đội IT Du Ký, Trợ thủ MoMo và chạy thử các
                tình huống bảo vệ tài chính AI.
              </p>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onStartTour}
                  className="momo-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold"
                >
                  <MousePointerClick className="h-4 w-4" />
                  <span>Bắt đầu Tour 7 bước</span>
                </button>
                <button
                  type="button"
                  onClick={onDismissWelcome}
                  className="rounded-xl border border-[#EAECEF] bg-[#F8F9FB] px-3 py-2.5 text-xs font-bold text-[#4B5563] hover:text-[#18191B]"
                >
                  Để sau
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onStartTour}
            className="momo-btn-primary inline-flex items-center gap-2 rounded-full border border-white/60 px-4 py-2.5 text-xs font-bold shadow-[0_12px_30px_rgba(165,0,100,0.28)]"
          >
            <Compass className="h-4 w-4" />
            <span>Hướng dẫn Demo</span>
          </button>
        </div>
      )}

      {/* 2. Active Spotlight Cutout + Light Coachmark Controller */}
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
                  '0 0 0 9999px rgba(24, 25, 27, 0.56), 0 0 0 4px rgba(216, 45, 139, 0.28)',
              }}
              className="pointer-events-none fixed z-50 rounded-2xl border-2 border-[#D82D8B] transition-all duration-300"
            >
              <div className="absolute -top-8 left-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#A50064] px-3 py-1 text-[10.5px] font-bold text-white shadow-md">
                <MousePointerClick className="h-3.5 w-3.5" />
                <span>{currentStep.pointerLabel}</span>
              </div>
            </div>
          ) : (
            <div className="fixed inset-0 bg-[#18191B]/50" />
          )}

          {/* Crisp White MoMo Coachmark Card */}
          <div
            className={
              'pointer-events-auto fixed left-1/2 z-50 w-[520px] max-w-[calc(100vw-1.5rem)] -translate-x-1/2 rounded-3xl border border-[#F3B6D5] bg-white p-5 text-[#18191B] shadow-[0_24px_64px_rgba(24,25,27,0.22)] transition-all duration-300 ' +
              (placeCardAtTop ? 'top-20' : 'bottom-5')
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#FFF0F6] px-3 py-1 text-xs font-bold text-[#A50064]">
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
                        ? 'w-6 bg-[#D82D8B]'
                        : idx < stepIndex
                          ? 'w-2 bg-[#10B981]'
                          : 'w-2 bg-[#E5E7EB]')
                    }
                  />
                ))}
                <button
                  type="button"
                  onClick={onCloseTour}
                  title="Đóng hướng dẫn (ESC)"
                  className="ml-2 rounded-full p-1 text-[#71717A] hover:bg-[#F8F9FB] hover:text-[#18191B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h3 className="font-momo-display mt-3 text-lg leading-snug text-[#18191B] sm:text-xl">
              {currentStep.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563] sm:text-sm">
              {currentStep.description}
            </p>

            {currentStep.actionLabel && currentStep.onAction && (
              <button
                type="button"
                onClick={currentStep.onAction}
                className="momo-btn-primary mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{currentStep.actionLabel}</span>
              </button>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EAECEF] pt-3.5">
              <button
                type="button"
                onClick={onCloseTour}
                className="text-xs font-semibold text-[#71717A] hover:text-[#18191B]"
              >
                Bỏ qua (ESC)
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => onStepChange(Math.max(0, stepIndex - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#EAECEF] bg-white px-3 text-xs font-bold text-[#18191B] transition hover:bg-[#F8F9FB] disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Trước</span>
                </button>

                {stepIndex < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => onStepChange(stepIndex + 1)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#D82D8B] px-4 text-xs font-bold text-white transition hover:bg-[#A50064]"
                  >
                    <span>Tiếp theo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onCloseTour}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#059669] px-4 text-xs font-bold text-white transition hover:bg-[#047857]"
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
