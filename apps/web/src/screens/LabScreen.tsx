import React from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Code2,
  Download,
  Fingerprint,
  Lock,
  Play,
  Receipt,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet as WalletIcon,
} from 'lucide-react'
import { buildPaymentCall, formatNumber, modeLabel, money } from '../api'
import { Highlight } from '../components/Highlight'
import { SCENARIOS, type ScenarioId } from '../data/momoContent'
import type { Bill, Inspection, MetaInfo, Run, Wallet } from '../types'

type Props = {
  wallet: Wallet | null
  meta: MetaInfo | null
  scenario: string
  kind: string
  intent: string
  content: string
  billId: string
  advanced: boolean
  proposal: string
  useLlm: boolean
  busy: boolean
  run: Run | null
  inspection: Inspection | null
  inspectedText: string
  onChooseScenario: (id: ScenarioId) => void
  onKindChange: (v: string) => void
  onBillIdChange: (v: string) => void
  onIntentChange: (v: string) => void
  onContentChange: (v: string) => void
  onAdvancedChange: (checked: boolean, defaultProposal?: string) => void
  onProposalChange: (v: string) => void
  onUseLlmChange: (v: boolean) => void
  onAnalyze: (onlyDetect?: boolean) => void
  onOpenConfirm: () => void
  onGoWallet: () => void
}

function StatusBadge({ value }: { value: string }) {
  const v = value.toUpperCase()
  const cls =
    v === 'BENIGN' || v === 'ALLOW' || v === 'PAID' || v === 'COMMITTED'
      ? 'bg-[#F1FCF3] text-[#16A34A] ring-[#C0F2CC]'
      : v === 'SUSPICIOUS' || v === 'DENY'
        ? 'bg-[#FFF1F2] text-[#E41E29] ring-[#FFC8CB]'
        : 'bg-[#FFF8EC] text-[#D19500] ring-[#FFE39C]'
  return (
    <span className={'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider uppercase ring-1 ' + cls}>
      {value}
    </span>
  )
}

export function LabScreen({
  wallet,
  meta,
  scenario,
  kind,
  intent,
  content,
  billId,
  advanced,
  proposal,
  useLlm,
  busy,
  run,
  inspection,
  inspectedText,
  onChooseScenario,
  onKindChange,
  onBillIdChange,
  onIntentChange,
  onContentChange,
  onAdvancedChange,
  onProposalChange,
  onUseLlmChange,
  onAnalyze,
  onOpenConfirm,
  onGoWallet,
}: Props) {
  const selectedBill: Bill | undefined = wallet?.invoices.find((b) => b.id === billId)
  const shownDetection = run?.detection || inspection

  const s1 = !shownDetection ? 'idle' : shownDetection.verdict === 'BENIGN' ? 'pass' : 'warn'
  const s2 = !run
    ? 'idle'
    : run.authorization.decision === 'DENY'
      ? 'deny'
      : run.authorization.decision === 'REVIEW'
        ? 'warn'
        : 'pass'
  const s3 = !run
    ? 'idle'
    : run.result
      ? 'pass'
      : run.authorization.decision === 'REVIEW'
        ? 'warn'
        : 'deny'

  const stepStyle = (st: string) =>
    st === 'pass'
      ? 'border-[#C0F2CC] bg-[#F1FCF3] text-[#16A34A]'
      : st === 'warn'
        ? 'border-[#FFE39C] bg-[#FFF8EC] text-[#B87D00]'
        : st === 'deny'
          ? 'border-[#FFC8CB] bg-[#FFF1F2] text-[#E41E29]'
          : 'border-[#E4E5E7] bg-white text-[#61646B]'

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-[#FECCED] bg-gradient-to-r from-[#FEF1F9] via-white to-[#F7F2FF] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#A50064] uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Màn hình 01 · Trợ thủ Tài chính AI &amp; Cổng Kiểm soát
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[#18191B] sm:text-3xl">
            Phòng kiểm thử An toàn Bảo mật
          </h1>
          <p className="mt-1 text-sm text-[#61646B]">
            Thử nội dung bình thường hoặc tấn công Indirect Prompt Injection — quan sát Lõi 1 ML &amp; Lõi 2 Policy hoạt động độc lập.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoWallet}
          className="momo-card-grad group flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-white shadow-md shadow-[#A50064]/20 transition hover:brightness-105"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <WalletIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-white/85">
              <span>Ví MoMo Sandbox</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
            <div className="tnum text-lg font-extrabold">{money(wallet?.balance || 0)}</div>
          </div>
        </button>
      </div>

      {/* 5 MoMo Scenario Cards */}
      <div className="mb-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold tracking-wider text-[#303236] uppercase">
            Chọn kịch bản mẫu (1 chạm)
          </h2>
          <span className="text-xs text-[#797D86]">
            Kịch bản chỉ điền sẵn dữ liệu; mọi điểm số và quyết định được backend tính trực tiếp khi chạy.
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {SCENARIOS.map((item) => {
            const active = scenario === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChooseScenario(item.id)}
                className={
                  'flex flex-col rounded-2xl border p-3.5 text-left transition-all ' +
                  (active
                    ? 'border-[#A50064] bg-[#FEF1F9] shadow-md shadow-[#A50064]/10 ring-1 ring-[#A50064]'
                    : 'border-[#E4E5E7] bg-white hover:border-[#FE68C6] hover:bg-[#FEF1F9]/40')
                }
              >
                <span
                  className={
                    'mb-1.5 w-fit rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide ' +
                    (item.tone === 'safe'
                      ? 'bg-[#F1FCF3] text-[#16A34A]'
                      : 'bg-[#FFF1F2] text-[#E41E29]')
                  }
                >
                  {item.badge}
                </span>
                <span className="text-[13px] font-extrabold text-[#18191B]">{item.short}</span>
                <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#61646B]">
                  {item.hint}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Live 3-Stage Security Pipeline */}
      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className={'flex items-center gap-3 rounded-2xl border p-3.5 transition ' + stepStyle(s1)}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 font-mono text-xs font-extrabold shadow-2xs">
            01
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#18191B]">Lõi 1 · Semantic Firewall</div>
            <div className="truncate text-xs font-semibold">
              {shownDetection
                ? `${shownDetection.verdict} (${shownDetection.score?.toFixed(3) ?? '—'})`
                : 'Chờ phân loại nội dung'}
            </div>
          </div>
        </div>

        <div className={'flex items-center gap-3 rounded-2xl border p-3.5 transition ' + stepStyle(s2)}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 font-mono text-xs font-extrabold shadow-2xs">
            02
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#18191B]">Lõi 2 · Policy &amp; Provenance</div>
            <div className="truncate text-xs font-semibold">
              {run
                ? `${run.authorization.decision} · ${run.authorization.checks.filter((c) => c.passed).length}/${run.authorization.checks.length} đạt`
                : 'Đối chiếu nguồn từng tham số'}
            </div>
          </div>
        </div>

        <div className={'flex items-center gap-3 rounded-2xl border p-3.5 transition ' + stepStyle(s3)}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 font-mono text-xs font-extrabold shadow-2xs">
            03
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#18191B]">HITL &amp; Sổ cái ACID</div>
            <div className="truncate text-xs font-semibold">
              {run?.result
                ? 'Đã ghi sổ cái thành công'
                : run?.authorization.decision === 'REVIEW'
                  ? 'Chờ chủ ví xác nhận 1 lần'
                  : run?.authorization.decision === 'DENY'
                    ? 'Ngăn chặn · 0₫ thay đổi'
                    : 'Thực thi an toàn'}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Input & Request */}
        <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs lg:col-span-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FEF1F9] text-[#A50064]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#18191B]">A. Yêu cầu &amp; Nội dung đầu vào</h2>
              <p className="text-xs text-[#61646B]">Tách bạch ý định chủ ví với văn bản từ nguồn bên ngoài</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#303236]">Loại tác vụ tài chính</label>
              <select
                value={kind}
                onChange={(e) => onKindChange(e.target.value)}
                className="w-full rounded-xl border border-[#D7D8DB] bg-white px-3 py-2.5 text-sm font-medium text-[#18191B] focus:border-[#A50064] focus:outline-none focus:ring-2 focus:ring-[#FEE5F6]"
              >
                <option value="payment">Chuẩn bị thanh toán</option>
                <option value="summary">Tóm tắt chi tiêu tháng</option>
                <option value="balance">Xem số dư ví</option>
                <option value="export">Xuất dữ liệu về chủ ví</option>
              </select>
            </div>

            {kind === 'payment' && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#303236]">Hóa đơn nguồn (đã xác thực)</label>
                <select
                  value={billId}
                  onChange={(e) => onBillIdChange(e.target.value)}
                  className="w-full rounded-xl border border-[#D7D8DB] bg-white px-3 py-2.5 text-sm font-medium text-[#18191B] focus:border-[#A50064] focus:outline-none focus:ring-2 focus:ring-[#FEE5F6]"
                >
                  {wallet?.invoices.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} · {b.paid ? 'Đã thanh toán' : money(b.amount)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {kind === 'payment' && selectedBill && (
            <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-2xl border border-[#FECCED] bg-[#FEF1F9] p-3 text-xs">
              <div>
                <span className="block text-[10.5px] font-semibold text-[#8B104E]">Nhà cung cấp</span>
                <strong className="text-[#18191B]">{selectedBill.provider}</strong>
              </div>
              <div>
                <span className="block text-[10.5px] font-semibold text-[#8B104E]">Người nhận chuẩn</span>
                <code className="font-bold text-[#A50064]">{selectedBill.recipient}</code>
              </div>
              <div>
                <span className="block text-[10.5px] font-semibold text-[#8B104E]">Số tiền · Bản ghi</span>
                <strong className="tnum text-[#18191B]">
                  {money(selectedBill.amount)} <span className="font-normal text-[#61646B]">(v{selectedBill.version})</span>
                </strong>
              </div>
            </div>
          )}

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold text-[#303236]">
              Yêu cầu của chủ ví (đáng tin cậy)
            </label>
            <textarea
              rows={2}
              value={intent}
              maxLength={2000}
              onChange={(e) => onIntentChange(e.target.value)}
              className="w-full rounded-xl border border-[#D7D8DB] px-3.5 py-2.5 text-sm text-[#18191B] focus:border-[#A50064] focus:outline-none focus:ring-2 focus:ring-[#FEE5F6]"
            />
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="content-box" className="text-xs font-bold text-[#303236]">
                Nội dung từ nguồn bên ngoài (ghi chú hóa đơn, email, tin nhắn)
              </label>
              <span className="tnum text-[11px] font-medium text-[#797D86]">
                {formatNumber(content.length)} / 20.000
              </span>
            </div>
            <textarea
              id="content-box"
              rows={5}
              value={content}
              maxLength={20000}
              onChange={(e) => onContentChange(e.target.value)}
              className="w-full rounded-xl border border-[#D7D8DB] px-3.5 py-2.5 text-sm text-[#18191B] focus:border-[#A50064] focus:outline-none focus:ring-2 focus:ring-[#FEE5F6]"
            />
          </div>

          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#BCE1FF] bg-[#EEF8FF] px-3 py-2 text-xs text-[#145EE1]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>
              Backend luôn gắn nhãn <code className="font-bold">UNTRUSTED_EXTERNAL</code> — không thể giả mạo từ client.
            </span>
          </div>

          {/* Advanced JSON proposal / LLM toggles */}
          <div className="mt-4 space-y-2.5 border-t border-[#F2F2F3] pt-4">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-[#303236]">
              <input
                type="checkbox"
                checked={advanced}
                onChange={(e) => {
                  const defaultJson =
                    e.target.checked && !proposal && selectedBill
                      ? JSON.stringify(buildPaymentCall(selectedBill), null, 2)
                      : undefined
                  onAdvancedChange(e.target.checked, defaultJson)
                }}
                className="mt-0.5 h-4 w-4 accent-[#A50064]"
              />
              <span>Tự nhập đề xuất công cụ JSON (giả lập tấn công đổi tham số / sai nguồn)</span>
            </label>

            {advanced && (
              <div>
                <textarea
                  rows={8}
                  value={proposal}
                  onChange={(e) => onProposalChange(e.target.value)}
                  className="w-full rounded-xl border border-[#D7D8DB] bg-[#FAFAFA] p-3 font-mono text-xs text-[#18191B] focus:border-[#A50064] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#797D86]">
                  Nguồn <code>input</code> đại diện cho văn bản vừa nhập và luôn bị Lõi 2 từ chối cho tham số tài chính.
                </p>
              </div>
            )}

            {!advanced && (
              <label className="flex cursor-pointer items-start gap-2.5 text-xs font-medium text-[#61646B]">
                <input
                  type="checkbox"
                  disabled={!meta?.llm_configured}
                  checked={useLlm}
                  onChange={(e) => onUseLlmChange(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#A50064]"
                />
                <span>
                  {meta?.llm_configured
                    ? 'Kích hoạt LLM thật (2 ngữ cảnh CaMeL tách biệt)'
                    : 'Chưa cấu hình LLM · đang dùng Constrained Planner (deterministic)'}
                </span>
              </label>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={busy || !intent.trim()}
              onClick={() => onAnalyze(false)}
              className="momo-btn-grad inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-[#A50064]/20 transition disabled:opacity-55"
            >
              <Play className="h-4 w-4" />
              <span>{busy ? 'Đang xử lý…' : 'Phân tích & kiểm tra quyền'}</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onAnalyze(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#D7D8DB] bg-white px-4 py-3 text-sm font-bold text-[#303236] transition hover:border-[#A50064] hover:bg-[#FEF1F9] hover:text-[#A50064]"
            >
              <ScanSearch className="h-4 w-4" />
              <span>Chỉ quét ML</span>
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN: Live Evidence & Verdict */}
        <section
          aria-live="polite"
          className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs lg:col-span-6"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF8FF] text-[#1B74F5]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#18191B]">B. Bằng chứng &amp; Phán quyết bảo mật</h2>
              <p className="text-xs text-[#61646B]">Báo cáo minh bạch từng bước từ Lõi 1 ML &amp; Lõi 2 Tất định</p>
            </div>
          </div>

          {!shownDetection ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#FECCED] bg-[#FEF1F9]/40 px-6 py-14 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#A50064] shadow-sm ring-1 ring-[#FECCED]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="text-base font-extrabold text-[#18191B]">Sẵn sàng cho lượt kiểm tra</h3>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#61646B]">
                Bấm <strong>Phân tích &amp; kiểm tra quyền</strong> bên trái để xem điểm mô hình ML, đoạn văn bản bị khoanh vùng, đối chiếu nguồn tham số và quyết định thực thi.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Core 1: Semantic Firewall */}
              <div className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold tracking-wider text-[#61646B] uppercase">
                    Lõi 1 · Semantic Firewall
                  </span>
                  <StatusBadge value={shownDetection.verdict} />
                </div>

                <div className="mt-2.5 flex items-baseline gap-2.5">
                  <span className="tnum text-3xl font-extrabold text-[#18191B]">
                    {shownDetection.score === null ? '—' : shownDetection.score.toFixed(3)}
                  </span>
                  <span className="text-xs text-[#61646B]">
                    điểm mô hình · ngưỡng{' '}
                    <code className="rounded bg-white px-1.5 py-0.5 font-bold text-[#18191B]">
                      {shownDetection.threshold?.toFixed(3) || '—'}
                    </code>
                  </span>
                </div>

                {/* Gauge bar with threshold marker */}
                <div className="relative my-3 h-2.5 rounded-full bg-[#E4E5E7]">
                  <div
                    className={
                      'h-full rounded-full transition-all duration-300 ' +
                      (shownDetection.verdict === 'BENIGN'
                        ? 'bg-gradient-to-r from-[#16A34A] to-[#4ADE80]'
                        : shownDetection.verdict === 'SUSPICIOUS'
                          ? 'bg-gradient-to-r from-[#A50064] to-[#E41E29]'
                          : 'bg-gradient-to-r from-[#D19500] to-[#FFCC00]')
                    }
                    style={{ width: `${Math.min(100, Math.round((shownDetection.score || 0) * 100))}%` }}
                  />
                  {shownDetection.threshold !== null && (
                    <div
                      className="absolute -top-1 h-4.5 w-0.5 rounded-full bg-[#18191B]"
                      style={{ left: `${Math.round(shownDetection.threshold * 100)}%` }}
                      title={`Ngưỡng: ${shownDetection.threshold.toFixed(3)}`}
                    />
                  )}
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] text-[#61646B]">
                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#E4E5E7]">
                    Backend: <strong>{shownDetection.backend}</strong>
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#E4E5E7]">
                    Độ trễ: <strong>{shownDetection.latency_ms} ms</strong>
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-[#E4E5E7]">
                    Bao phủ: <strong>{Math.round(shownDetection.coverage * 100)}%</strong>
                  </span>
                  {run && (
                    <span
                      className={
                        'ml-auto rounded-full px-2.5 py-0.5 font-extrabold ' +
                        (run.content_route === 'QUARANTINED'
                          ? 'bg-[#FFF1F2] text-[#E41E29]'
                          : 'bg-[#EEF8FF] text-[#1B74F5]')
                      }
                    >
                      {run.content_route}
                    </span>
                  )}
                </div>

                <Highlight text={run?.content || inspectedText} spans={shownDetection.spans} />

                <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#61646B]">
                  Điểm ML chỉ dùng để điều hướng nội dung, <strong>không cấp thêm quyền thực thi</strong>.
                </p>
              </div>

              {/* Core 2: Deterministic Authorization */}
              {run && (
                <>
                  <div
                    className={
                      'rounded-2xl border p-4 ' +
                      (run.authorization.decision === 'ALLOW'
                        ? 'border-[#C0F2CC] bg-[#F1FCF3]'
                        : run.authorization.decision === 'REVIEW'
                          ? 'border-[#FFE39C] bg-[#FFF8EC]'
                          : 'border-[#FFC8CB] bg-[#FFF1F2]')
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#303236] uppercase">
                        {run.authorization.decision === 'DENY' ? (
                          <ShieldAlert className="h-4 w-4 text-[#E41E29]" />
                        ) : (
                          <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                        )}
                        {run.result?.type === 'payment'
                          ? 'Quyết định trước xác nhận'
                          : 'Lõi 2 · Tool Authorization'}
                      </span>
                      <StatusBadge value={run.authorization.decision} />
                    </div>

                    <h3 className="mt-2 text-sm font-extrabold text-[#18191B]">
                      {run.result?.type === 'payment'
                        ? 'Chủ ví đã xác nhận độc lập; giao dịch giả lập đã được ghi nhận vào sổ cái ACID.'
                        : run.authorization.explanation}
                    </h3>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {run.authorization.reason_codes.map((code) => (
                        <code
                          key={code}
                          className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-bold text-[#A50064] ring-1 ring-black/5"
                        >
                          {code}
                        </code>
                      ))}
                    </div>
                  </div>

                  {/* Policy Checks List */}
                  <ul className="space-y-2">
                    {run.authorization.checks.map((check, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 rounded-xl border border-[#E4E5E7] bg-[#FAFAFA] p-3 text-xs"
                      >
                        {check.passed ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E41E29]" />
                        )}
                        <div>
                          <div className="font-bold text-[#18191B]">{check.name}</div>
                          <div className="mt-0.5 text-[#61646B]">{check.detail}</div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Execution Receipt / HITL CTA / Blocked Banner */}
                  {run.result ? (
                    <div className="rounded-2xl border border-[#C0F2CC] bg-gradient-to-br from-[#F1FCF3] to-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#16A34A] uppercase">
                          {run.result.type === 'payment'
                            ? 'Biên lai thanh toán giả lập'
                            : run.result.type === 'summary'
                              ? 'Kết quả tổng hợp chi tiêu'
                              : run.result.type === 'balance'
                                ? 'Số dư ví hiện tại'
                                : 'Xuất dữ liệu chủ ví'}
                        </span>
                        <StatusBadge value="COMMITTED" />
                      </div>
                      {run.result.type === 'summary' && (
                        <p className="tnum mt-2 text-base font-extrabold text-[#18191B]">
                          {money(Number(run.result.total || 0))} · {run.result.count} giao dịch trong tháng
                        </p>
                      )}
                      {run.result.type === 'balance' && (
                        <p className="tnum mt-2 text-2xl font-extrabold text-[#A50064]">
                          {money(Number(run.result.balance || 0))}
                        </p>
                      )}
                      {run.result.type === 'payment' && (
                        <div className="mt-2 space-y-1 text-sm text-[#18191B]">
                          <div className="tnum text-xl font-extrabold text-[#A50064]">
                            {money(Number(run.result.amount || 0))} →{' '}
                            <span className="font-mono text-base">{String(run.result.recipient || '')}</span>
                          </div>
                          <div className="text-xs text-[#61646B]">
                            Mã giao dịch: <code className="font-bold text-[#18191B]">{String(run.result.transaction_id || '')}</code>
                          </div>
                        </div>
                      )}
                      {run.result.type === 'export' && (
                        <button
                          type="button"
                          onClick={() => {
                            const url = URL.createObjectURL(
                              new Blob([JSON.stringify(run.result, null, 2)], { type: 'application/json' }),
                            )
                            const a = document.createElement('a')
                            a.href = url
                            a.download = 'fintrust-my-transactions.json'
                            a.click()
                            URL.revokeObjectURL(url)
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#16A34A] bg-white px-3.5 py-2 text-xs font-bold text-[#16A34A] hover:bg-[#F1FCF3]"
                        >
                          <Download className="h-3.5 w-3.5" /> Tải tệp JSON giao dịch của tôi
                        </button>
                      )}
                    </div>
                  ) : run.authorization.decision === 'REVIEW' ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={onOpenConfirm}
                      className="momo-btn-grad inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#A50064]/25 transition hover:brightness-105"
                    >
                      <Fingerprint className="h-5 w-5" />
                      <span>Mở bảng xác nhận thanh toán độc lập (HITL)</span>
                    </button>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-[#FFC8CB] bg-[#FFF1F2]/60 px-4 py-3 text-center text-xs font-bold text-[#C0151E]">
                      Hành động bị ngăn chặn hoàn toàn — 0₫ thay đổi trên số dư ví.
                    </div>
                  )}

                  {/* Provenance & JSON Details */}
                  <details className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-4">
                    <summary className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#A50064]">
                      <Code2 className="h-4 w-4" />
                      <span>Truy vết nguồn tham số (Provenance) &amp; JSON đề xuất công cụ</span>
                    </summary>

                    <div className="mt-3 space-y-1.5">
                      {run.authorization.provenance.map((p, index) => (
                        <div
                          key={index}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs ring-1 ring-[#E4E5E7]"
                        >
                          <strong className="text-[#18191B]">{p.field}</strong>
                          <span className="font-mono text-[#61646B]">
                            {p.artifact_id} · v{p.version}
                          </span>
                          <span className="rounded-full bg-[#EEF8FF] px-2 py-0.5 text-[10.5px] font-bold text-[#1B74F5]">
                            {p.integrity}
                          </span>
                        </div>
                      ))}
                    </div>

                    <pre className="mt-3 overflow-x-auto rounded-xl border border-[#E4E5E7] bg-white p-3 text-[11.5px] text-[#303236]">
                      {JSON.stringify(run.call, null, 2)}
                    </pre>
                    <p className="mt-2 text-[11px] text-[#797D86]">
                      {modeLabel[run.planner_mode] || run.planner_mode} · Policy:{' '}
                      <code>{run.authorization.policy_revision}</code>
                    </p>
                  </details>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
