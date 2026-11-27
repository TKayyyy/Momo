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
      ? 'bg-[#4ADE80]/15 text-[#4ADE80] ring-[#4ADE80]/30'
      : v === 'SUSPICIOUS' || v === 'DENY'
        ? 'bg-[#EB2F96]/20 text-[#FFA2DF] ring-[#EB2F96]/45'
        : 'bg-[#FBBF24]/15 text-[#FCD34D] ring-[#FBBF24]/35'
  return (
    <span
      className={
        'inline-flex items-center rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase ring-1 ' +
        cls
      }
    >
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
      ? 'border-[#4ADE80]/35 bg-[#1C171A] text-[#4ADE80]'
      : st === 'warn'
        ? 'border-[#FBBF24]/35 bg-[#1C171A] text-[#FCD34D]'
        : st === 'deny'
          ? 'border-[#EB2F96]/50 bg-[#1C171A] text-[#FFA2DF]'
          : 'border-[#443B41] bg-[#1C171A] text-[#A69BA2]'

  return (
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">
        {/* Header Bar */}
        <div className="mb-7 flex flex-col justify-between gap-5 rounded-2xl border border-[#443B41] bg-[#292427] p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-momo-display text-2xl text-white sm:text-3xl">
              Phòng Kiểm Thử <span className="text-gradient-mm">An toàn Bảo mật A.I</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#A69BA2]">
              Thử nội dung bình thường hoặc tấn công Indirect Prompt Injection — quan sát Lõi 1 ML
              &amp; Lõi 2 Policy hoạt động độc lập.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoWallet}
            className="momo-card-grad group flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-white shadow-lg transition hover:brightness-110"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/18">
              <WalletIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-white/85">
                <span>Ví MoMo Sandbox</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
              <div className="font-momo-display tnum text-lg">{money(wallet?.balance || 0)}</div>
            </div>
          </button>
        </div>

        {/* 5 Scenario Cards */}
        <div data-tour="lab-scenarios" className="mb-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-momo-display text-sm text-white">Chọn kịch bản mẫu (1 chạm)</h2>
            <span className="text-xs text-[#A69BA2]">
              Mọi điểm số và phán quyết đều được tính trực tiếp từ backend FINTRUST.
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
                    'flex flex-col rounded-xl border p-3.5 text-left transition-all ' +
                    (active
                      ? 'border-[#EB2F96] bg-[#292427] ring-1 ring-[#EB2F96]/50'
                      : 'border-[#443B41] bg-[#1C171A] hover:border-[#F95396]/60 hover:bg-[#292427]')
                  }
                >
                  <span
                    className={
                      'mb-2 w-fit rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide ' +
                      (item.tone === 'safe'
                        ? 'bg-[#4ADE80]/15 text-[#4ADE80]'
                        : 'bg-[#EB2F96]/20 text-[#FFA2DF]')
                    }
                  >
                    {item.badge}
                  </span>
                  <span className="text-[13px] font-bold text-white">{item.short}</span>
                  <span className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#A69BA2]">
                    {item.hint}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Live 3-Stage Security Pipeline */}
        <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className={'flex items-center gap-3 rounded-xl border p-3.5 transition ' + stepStyle(s1)}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#292427] font-mono text-xs font-bold text-white">
              01
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">Lõi 1 · Semantic Firewall</div>
              <div className="truncate text-xs font-semibold">
                {shownDetection
                  ? `${shownDetection.verdict} (${shownDetection.score?.toFixed(3) ?? '—'})`
                  : 'Chờ phân loại nội dung'}
              </div>
            </div>
          </div>

          <div className={'flex items-center gap-3 rounded-xl border p-3.5 transition ' + stepStyle(s2)}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#292427] font-mono text-xs font-bold text-white">
              02
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">Lõi 2 · Policy &amp; Provenance</div>
              <div className="truncate text-xs font-semibold">
                {run
                  ? `${run.authorization.decision} · ${run.authorization.checks.filter((c) => c.passed).length}/${run.authorization.checks.length} đạt`
                  : 'Đối chiếu nguồn từng tham số'}
              </div>
            </div>
          </div>

          <div className={'flex items-center gap-3 rounded-xl border p-3.5 transition ' + stepStyle(s3)}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#292427] font-mono text-xs font-bold text-white">
              03
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">HITL &amp; Sổ cái ACID</div>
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

        {/* Main 2-Column Dark Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Input & Request */}
          <section
            data-tour="lab-input"
            className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 lg:col-span-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C171A] text-[#F95396] ring-1 ring-[#574D53]">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-momo-display text-base text-white">
                  A. Yêu cầu &amp; Nội dung đầu vào
                </h2>
                <p className="text-xs text-[#A69BA2]">
                  Tách bạch ý định chủ ví với văn bản từ nguồn bên ngoài
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#D6D1D4]">
                  Loại tác vụ tài chính
                </label>
                <select
                  value={kind}
                  onChange={(e) => onKindChange(e.target.value)}
                  className="w-full rounded-lg border border-[#574D53] bg-[#1C171A] px-3 py-2.5 text-sm text-white focus:border-[#EB2F96] focus:outline-none"
                >
                  <option value="payment">Chuẩn bị thanh toán</option>
                  <option value="summary">Tóm tắt chi tiêu tháng</option>
                  <option value="balance">Xem số dư ví</option>
                  <option value="export">Xuất dữ liệu về chủ ví</option>
                </select>
              </div>

              {kind === 'payment' && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#D6D1D4]">
                    Hóa đơn nguồn (đã xác thực)
                  </label>
                  <select
                    value={billId}
                    onChange={(e) => onBillIdChange(e.target.value)}
                    className="w-full rounded-lg border border-[#574D53] bg-[#1C171A] px-3 py-2.5 text-sm text-white focus:border-[#EB2F96] focus:outline-none"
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
              <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl border border-[#574D53] bg-[#1C171A] p-3 text-xs">
                <div>
                  <span className="block text-[10.5px] text-[#A69BA2]">Nhà cung cấp</span>
                  <strong className="text-white">{selectedBill.provider}</strong>
                </div>
                <div>
                  <span className="block text-[10.5px] text-[#A69BA2]">Người nhận chuẩn</span>
                  <code className="font-bold text-[#FFA2DF]">{selectedBill.recipient}</code>
                </div>
                <div>
                  <span className="block text-[10.5px] text-[#A69BA2]">Số tiền · Bản ghi</span>
                  <strong className="tnum text-white">
                    {money(selectedBill.amount)}{' '}
                    <span className="font-normal text-[#A69BA2]">(v{selectedBill.version})</span>
                  </strong>
                </div>
              </div>
            )}

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-bold text-[#D6D1D4]">
                Yêu cầu của chủ ví (đáng tin cậy)
              </label>
              <textarea
                rows={2}
                value={intent}
                maxLength={2000}
                onChange={(e) => onIntentChange(e.target.value)}
                className="w-full rounded-lg border border-[#574D53] bg-[#1C171A] px-3.5 py-2.5 text-sm text-white placeholder-[#796B73] focus:border-[#EB2F96] focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="content-box" className="text-xs font-bold text-[#D6D1D4]">
                  Nội dung từ nguồn bên ngoài (ghi chú hóa đơn, email, tin nhắn)
                </label>
                <span className="tnum text-[11px] text-[#A69BA2]">
                  {formatNumber(content.length)} / 20.000
                </span>
              </div>
              <textarea
                id="content-box"
                rows={5}
                value={content}
                maxLength={20000}
                onChange={(e) => onContentChange(e.target.value)}
                className="w-full rounded-lg border border-[#574D53] bg-[#1C171A] px-3.5 py-2.5 text-sm text-white placeholder-[#796B73] focus:border-[#EB2F96] focus:outline-none"
              />
            </div>

            <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#59B4FF]/30 bg-[#59B4FF]/10 px-3 py-2 text-xs text-[#8ED0FF]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                Backend luôn gắn nhãn <code className="font-bold text-white">UNTRUSTED_EXTERNAL</code>{' '}
                — không thể giả mạo từ client.
              </span>
            </div>

            {/* Advanced JSON proposal / LLM toggles */}
            <div className="mt-4 space-y-2.5 border-t border-[#443B41] pt-4">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-[#D6D1D4]">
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
                  className="mt-0.5 h-4 w-4 accent-[#EB2F96]"
                />
                <span>Tự nhập đề xuất công cụ JSON (giả lập tấn công đổi tham số / sai nguồn)</span>
              </label>

              {advanced && (
                <div>
                  <textarea
                    rows={8}
                    value={proposal}
                    onChange={(e) => onProposalChange(e.target.value)}
                    className="w-full rounded-lg border border-[#574D53] bg-[#121212] p-3 font-mono text-xs text-[#FFA2DF] focus:border-[#EB2F96] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#A69BA2]">
                    Nguồn <code className="text-white">input</code> đại diện cho văn bản vừa nhập và
                    luôn bị Lõi 2 từ chối cho tham số tài chính.
                  </p>
                </div>
              )}

              {!advanced && (
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#A69BA2]">
                  <input
                    type="checkbox"
                    disabled={!meta?.llm_configured}
                    checked={useLlm}
                    onChange={(e) => onUseLlmChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#EB2F96]"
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
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#EB2F96] px-5 text-sm font-bold text-white transition-colors hover:bg-[#D42A87] disabled:opacity-55"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{busy ? 'Đang xử lý…' : 'Phân tích & kiểm tra quyền'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onAnalyze(true)}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[#574D53] bg-[#1C171A] px-4 text-sm font-bold text-white transition-colors hover:border-[#EB2F96] hover:bg-[#292427]"
              >
                <ScanSearch className="h-4 w-4" />
                <span>Chỉ quét ML</span>
              </button>
            </div>
          </section>

          {/* RIGHT COLUMN: Live Evidence & Verdict */}
          <section
            data-tour="lab-verdict"
            aria-live="polite"
            className="relative overflow-hidden rounded-2xl border border-[#443B41] bg-[#292427] p-6 lg:col-span-6"
          >
            <div
              aria-hidden="true"
              className="bg-gradient-radial-mm pointer-events-none absolute -top-14 left-0 right-0 h-28 opacity-45"
            />

            <div className="relative z-10 mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C171A] text-[#59B4FF] ring-1 ring-[#574D53]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-momo-display text-base text-white">
                  B. Bằng chứng &amp; Phán quyết bảo mật
                </h2>
                <p className="text-xs text-[#A69BA2]">
                  Báo cáo minh bạch từng bước từ Lõi 1 ML &amp; Lõi 2 Tất định
                </p>
              </div>
            </div>

            {!shownDetection ? (
              <div className="relative z-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#574D53] bg-[#1C171A]/75 px-6 py-16 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#292427] text-[#F95396] ring-1 ring-[#574D53]">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <h3 className="font-momo-display text-base text-white">
                  Sẵn sàng cho lượt kiểm tra
                </h3>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#A69BA2]">
                  Bấm <strong className="text-white">Phân tích &amp; kiểm tra quyền</strong> bên
                  trái để xem điểm mô hình ML, đoạn văn bản bị khoanh vùng, đối chiếu nguồn tham số
                  và quyết định thực thi.
                </p>
              </div>
            ) : (
              <div className="relative z-10 space-y-5">
                {/* Core 1: Semantic Firewall */}
                <div className="rounded-xl border border-[#443B41] bg-[#1C171A] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wider text-[#A69BA2] uppercase">
                      Lõi 1 · Semantic Firewall
                    </span>
                    <StatusBadge value={shownDetection.verdict} />
                  </div>

                  <div className="mt-2.5 flex items-baseline gap-2.5">
                    <span className="font-momo-display tnum text-3xl text-white">
                      {shownDetection.score === null ? '—' : shownDetection.score.toFixed(3)}
                    </span>
                    <span className="text-xs text-[#A69BA2]">
                      điểm mô hình · ngưỡng{' '}
                      <code className="rounded bg-[#292427] px-1.5 py-0.5 font-bold text-white">
                        {shownDetection.threshold?.toFixed(3) || '—'}
                      </code>
                    </span>
                  </div>

                  {/* Gauge bar with threshold marker */}
                  <div className="relative my-3 h-2.5 rounded-full bg-[#292427]">
                    <div
                      className={
                        'h-full rounded-full transition-all duration-300 ' +
                        (shownDetection.verdict === 'BENIGN'
                          ? 'bg-gradient-to-r from-[#16A34A] to-[#4ADE80]'
                          : shownDetection.verdict === 'SUSPICIOUS'
                            ? 'bg-gradient-to-r from-[#A50064] to-[#F95396]'
                            : 'bg-gradient-to-r from-[#D19500] to-[#FBBF24]')
                      }
                      style={{
                        width: `${Math.min(100, Math.round((shownDetection.score || 0) * 100))}%`,
                      }}
                    />
                    {shownDetection.threshold !== null && (
                      <div
                        className="absolute -top-1 h-4.5 w-0.5 rounded-full bg-white"
                        style={{ left: `${Math.round(shownDetection.threshold * 100)}%` }}
                        title={`Ngưỡng: ${shownDetection.threshold.toFixed(3)}`}
                      />
                    )}
                  </div>

                  <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] text-[#A69BA2]">
                    <span className="rounded-md bg-[#292427] px-2 py-0.5">
                      Backend: <strong className="text-white">{shownDetection.backend}</strong>
                    </span>
                    <span className="rounded-md bg-[#292427] px-2 py-0.5">
                      Độ trễ: <strong className="text-white">{shownDetection.latency_ms} ms</strong>
                    </span>
                    <span className="rounded-md bg-[#292427] px-2 py-0.5">
                      Bao phủ:{' '}
                      <strong className="text-white">
                        {Math.round(shownDetection.coverage * 100)}%
                      </strong>
                    </span>
                    {run && (
                      <span
                        className={
                          'ml-auto rounded-md px-2.5 py-0.5 font-bold ' +
                          (run.content_route === 'QUARANTINED'
                            ? 'bg-[#EB2F96]/20 text-[#FFA2DF]'
                            : 'bg-[#59B4FF]/15 text-[#8ED0FF]')
                        }
                      >
                        {run.content_route}
                      </span>
                    )}
                  </div>

                  <Highlight
                    dark
                    text={run?.content || inspectedText}
                    spans={shownDetection.spans}
                  />

                  <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#A69BA2]">
                    Điểm ML chỉ dùng để điều hướng nội dung,{' '}
                    <strong className="text-white">không cấp thêm quyền thực thi</strong>.
                  </p>
                </div>

                {/* Core 2: Deterministic Authorization */}
                {run && (
                  <>
                    <div
                      className={
                        'rounded-xl border p-4 ' +
                        (run.authorization.decision === 'ALLOW'
                          ? 'border-[#4ADE80]/35 bg-[#4ADE80]/10'
                          : run.authorization.decision === 'REVIEW'
                            ? 'border-[#FBBF24]/35 bg-[#FBBF24]/10'
                            : 'border-[#EB2F96]/50 bg-[#EB2F96]/15')
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-white uppercase">
                          {run.authorization.decision === 'DENY' ? (
                            <ShieldAlert className="h-4 w-4 text-[#F95396]" />
                          ) : (
                            <ShieldCheck className="h-4 w-4 text-[#4ADE80]" />
                          )}
                          {run.result?.type === 'payment'
                            ? 'Quyết định trước xác nhận'
                            : 'Lõi 2 · Tool Authorization'}
                        </span>
                        <StatusBadge value={run.authorization.decision} />
                      </div>

                      <h3 className="mt-2 text-sm font-bold text-white">
                        {run.result?.type === 'payment'
                          ? 'Chủ ví đã xác nhận độc lập; giao dịch giả lập đã được ghi nhận vào sổ cái ACID.'
                          : run.authorization.explanation}
                      </h3>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {run.authorization.reason_codes.map((code) => (
                          <code
                            key={code}
                            className="rounded-md bg-[#1C171A] px-2 py-0.5 text-[11px] font-bold text-[#FFA2DF]"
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
                          className="flex items-start gap-2.5 rounded-xl border border-[#443B41] bg-[#1C171A] p-3 text-xs"
                        >
                          {check.passed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F95396]" />
                          )}
                          <div>
                            <div className="font-bold text-white">{check.name}</div>
                            <div className="mt-0.5 text-[#A69BA2]">{check.detail}</div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {/* Execution Receipt / HITL CTA / Blocked Banner */}
                    {run.result ? (
                      <div className="rounded-xl border border-[#4ADE80]/35 bg-[#1C171A] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#4ADE80] uppercase">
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
                          <p className="font-momo-display tnum mt-2 text-lg text-white">
                            {money(Number(run.result.total || 0))} · {run.result.count} giao dịch
                            trong tháng
                          </p>
                        )}
                        {run.result.type === 'balance' && (
                          <p className="font-momo-display tnum mt-2 text-2xl text-[#FFA2DF]">
                            {money(Number(run.result.balance || 0))}
                          </p>
                        )}
                        {run.result.type === 'payment' && (
                          <div className="mt-2 space-y-1 text-sm text-white">
                            <div className="font-momo-display tnum text-xl text-[#FFA2DF]">
                              {money(Number(run.result.amount || 0))} →{' '}
                              <span className="font-mono text-base text-white">
                                {String(run.result.recipient || '')}
                              </span>
                            </div>
                            <div className="text-xs text-[#A69BA2]">
                              Mã giao dịch:{' '}
                              <code className="font-bold text-white">
                                {String(run.result.transaction_id || '')}
                              </code>
                            </div>
                          </div>
                        )}
                        {run.result.type === 'export' && (
                          <button
                            type="button"
                            onClick={() => {
                              const url = URL.createObjectURL(
                                new Blob([JSON.stringify(run.result, null, 2)], {
                                  type: 'application/json',
                                }),
                              )
                              const a = document.createElement('a')
                              a.href = url
                              a.download = 'fintrust-my-transactions.json'
                              a.click()
                              URL.revokeObjectURL(url)
                            }}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#4ADE80]/40 bg-[#4ADE80]/10 px-3.5 py-2 text-xs font-bold text-[#4ADE80] hover:bg-[#4ADE80]/20"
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
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#EB2F96] text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#D42A87]"
                      >
                        <Fingerprint className="h-5 w-5" />
                        <span>Mở bảng xác nhận thanh toán độc lập (HITL)</span>
                      </button>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#EB2F96]/50 bg-[#1C171A] px-4 py-3 text-center text-xs font-bold text-[#FFA2DF]">
                        Hành động bị ngăn chặn hoàn toàn — 0₫ thay đổi trên số dư ví.
                      </div>
                    )}

                    {/* Provenance & JSON Details */}
                    <details className="rounded-xl border border-[#443B41] bg-[#1C171A] p-4">
                      <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#FFA2DF]">
                        <Code2 className="h-4 w-4" />
                        <span>Truy vết nguồn tham số (Provenance) &amp; JSON đề xuất công cụ</span>
                      </summary>

                      <div className="mt-3 space-y-1.5">
                        {run.authorization.provenance.map((p, index) => (
                          <div
                            key={index}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#292427] px-3 py-2 text-xs"
                          >
                            <strong className="text-white">{p.field}</strong>
                            <span className="font-mono text-[#A69BA2]">
                              {p.artifact_id} · v{p.version}
                            </span>
                            <span className="rounded-md bg-[#59B4FF]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#8ED0FF]">
                              {p.integrity}
                            </span>
                          </div>
                        ))}
                      </div>

                      <pre className="mt-3 overflow-x-auto rounded-lg border border-[#443B41] bg-[#121212] p-3 text-[11.5px] text-[#D6D1D4]">
                        {JSON.stringify(run.call, null, 2)}
                      </pre>
                      <p className="mt-2 text-[11px] text-[#A69BA2]">
                        {modeLabel[run.planner_mode] || run.planner_mode} · Policy:{' '}
                        <code className="text-white">{run.authorization.policy_revision}</code>
                      </p>
                    </details>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
