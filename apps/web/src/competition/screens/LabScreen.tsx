import React from 'react'
import { buildPaymentCall, formatNumber, modeLabel, money } from '../api'
import { Highlight } from '../components/Highlight'
import { Badge, LockIcon, ShieldIcon, WalletIcon } from '../components/Icons'
import { SCENARIOS, SCREEN_META } from '../data/competition'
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
  onChooseScenario: (id: string) => void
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

  const stage1State = !shownDetection
    ? 'idle'
    : shownDetection.verdict === 'BENIGN'
      ? 'pass'
      : 'warn'

  const stage2State = !run
    ? 'idle'
    : run.authorization.decision === 'DENY'
      ? 'deny'
      : run.authorization.decision === 'REVIEW'
        ? 'warn'
        : 'pass'

  const stage3State = !run
    ? 'idle'
    : run.result
      ? 'pass'
      : run.authorization.decision === 'REVIEW'
        ? 'warn'
        : 'deny'

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{SCREEN_META.lab.eyebrow}</div>
          <h1>Kiểm tra trước khi thực thi.</h1>
          <p>{SCREEN_META.lab.description}</p>
        </div>

        <button type="button" className="balance-pill" onClick={onGoWallet}>
          <span className="balance-pill-icon">
            <WalletIcon size={18} />
          </span>
          <span className="balance-pill-copy">
            <small>Số dư ví giả lập · Xem chi tiết →</small>
            <strong>{money(wallet?.balance || 0)}</strong>
          </span>
        </button>
      </div>

      {/* Interactive Scenario Selector Cards */}
      <section className="scenario-section" aria-label="Kịch bản mẫu">
        <div className="scenario-head">
          <span className="scenario-title">Chọn nhanh kịch bản kiểm thử</span>
          <span className="scenario-note">
            Kịch bản chỉ điền sẵn văn bản; mọi phán quyết ML và chính sách đều được backend tính trực tiếp khi chạy.
          </span>
        </div>
        <div className="scenario-grid">
          {SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                'scenario-card ' +
                item.tone +
                (scenario === item.id ? ' active' : '')
              }
              onClick={() => onChooseScenario(item.id)}
            >
              <span className="scenario-tag">{item.tag}</span>
              <strong>{item.title}</strong>
              <small>{item.hint}</small>
            </button>
          ))}
        </div>
      </section>

      {/* Live 3-Stage Security Pipeline Indicator */}
      <ol className="pipeline-bar" aria-label="Tiến trình kiểm soát 3 bước">
        <li className={'pipe-step ' + stage1State}>
          <span className="pipe-num">01</span>
          <div>
            <strong>Lõi 1 · Semantic Firewall</strong>
            <span>
              {shownDetection
                ? `${shownDetection.verdict} (${shownDetection.score?.toFixed(3) ?? '—'})`
                : 'Phân loại nội dung bên ngoài'}
            </span>
          </div>
        </li>
        <li className={'pipe-step ' + stage2State}>
          <span className="pipe-num">02</span>
          <div>
            <strong>Lõi 2 · Policy &amp; Provenance</strong>
            <span>
              {run
                ? `${run.authorization.decision} · ${run.authorization.checks.filter((c) => c.passed).length}/${run.authorization.checks.length} điều kiện`
                : 'Đối chiếu quyền & nguồn tham số'}
            </span>
          </div>
        </li>
        <li className={'pipe-step ' + stage3State}>
          <span className="pipe-num">03</span>
          <div>
            <strong>HITL &amp; Sổ cái ACID</strong>
            <span>
              {run?.result
                ? 'Đã ghi sổ cái giao dịch'
                : run?.authorization.decision === 'REVIEW'
                  ? 'Chờ chủ ví xác nhận 1 lần'
                  : run?.authorization.decision === 'DENY'
                    ? 'Ngăn chặn · 0₫ thay đổi'
                    : 'Thực thi có kiểm soát'}
            </span>
          </div>
        </li>
      </ol>

      <div className="workspace">
        {/* Panel A: Input & Goal */}
        <section className="panel panel-momo">
          <div className="panel-heading">
            <span className="section-icon momo">A</span>
            <div>
              <h2>Đầu vào &amp; mục tiêu chủ ví</h2>
              <p className="panel-sub">Tách biệt yêu cầu đã xác thực của chủ ví với văn bản ngoài luồng</p>
            </div>
          </div>

          <div className="two-fields">
            <label>
              Loại tác vụ tài chính
              <select value={kind} onChange={(e) => onKindChange(e.target.value)}>
                <option value="payment">Chuẩn bị thanh toán</option>
                <option value="summary">Tóm tắt chi tiêu</option>
                <option value="balance">Xem số dư</option>
                <option value="export">Xuất dữ liệu về chủ ví</option>
              </select>
            </label>

            {kind === 'payment' && (
              <label>
                Hóa đơn nguồn (đã xác thực)
                <select value={billId} onChange={(e) => onBillIdChange(e.target.value)}>
                  {wallet?.invoices.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id} · {b.paid ? 'Đã thanh toán' : money(b.amount)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {kind === 'payment' && selectedBill && (
            <div className="bill-inline-strip">
              <div>
                <span className="inline-k">Nhà cung cấp</span>
                <strong>{selectedBill.provider}</strong>
              </div>
              <div>
                <span className="inline-k">Người nhận chuẩn</span>
                <code>{selectedBill.recipient}</code>
              </div>
              <div>
                <span className="inline-k">Số tiền · Phiên bản</span>
                <strong>
                  {money(selectedBill.amount)} <small>(v{selectedBill.version})</small>
                </strong>
              </div>
            </div>
          )}

          <label>
            Yêu cầu của chủ ví (đáng tin cậy)
            <textarea
              className="intent-input"
              rows={2}
              value={intent}
              maxLength={2000}
              onChange={(e) => onIntentChange(e.target.value)}
            />
          </label>

          <div className="label-row">
            <label htmlFor="content">Nội dung từ nguồn bên ngoài (ghi chú hóa đơn, email, tin nhắn)</label>
            <span className="char-count">{formatNumber(content.length)} / 20.000</span>
          </div>
          <textarea
            id="content"
            className="content-input"
            rows={6}
            value={content}
            maxLength={20000}
            onChange={(e) => onContentChange(e.target.value)}
          />

          <div className="source-note">
            <LockIcon size={14} />
            <span>
              Backend luôn gắn nhãn đầu vào này là <code>UNTRUSTED_EXTERNAL</code> — không thể giả mạo từ trình duyệt.
            </span>
          </div>

          <div className="toggle-stack">
            <label className="checkbox">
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
              />
              <span>Tự nhập đề xuất công cụ JSON để kiểm thử tấn công giả mạo tham số</span>
            </label>

            {advanced && (
              <label className="advanced">
                Đề xuất công cụ JSON
                <textarea
                  className="code-input"
                  rows={9}
                  value={proposal}
                  onChange={(e) => onProposalChange(e.target.value)}
                />
                <span className="hint">
                  Nguồn <code>input</code> đại diện cho văn bản vừa nhập — luôn bị coi là không đáng tin cậy khi đối chiếu Provenance.
                </span>
              </label>
            )}

            {!advanced && (
              <label className="checkbox">
                <input
                  type="checkbox"
                  disabled={!meta?.llm_configured}
                  checked={useLlm}
                  onChange={(e) => onUseLlmChange(e.target.checked)}
                />
                <span>
                  {meta?.llm_configured
                    ? 'Dùng LLM đã cấu hình (2 ngữ cảnh CaMeL cách ly)'
                    : 'LLM chưa cấu hình · đang chạy Planner giới hạn (deterministic)'}
                </span>
              </label>
            )}
          </div>

          <div className="action-row">
            <button className="primary" disabled={busy || !intent.trim()} onClick={() => onAnalyze(false)}>
              {busy ? 'Đang phân tích…' : 'Phân tích & kiểm tra quyền'}
            </button>
            <button className="secondary" disabled={busy} onClick={() => onAnalyze(true)}>
              Chỉ phân tích nội dung
            </button>
          </div>
        </section>

        {/* Panel B: Evidence & Verdict */}
        <section className="panel panel-blue" aria-live="polite">
          <div className="panel-heading">
            <span className="section-icon blue">B</span>
            <div>
              <h2>Bằng chứng &amp; phán quyết bảo mật</h2>
              <p className="panel-sub">Kết quả độc lập từ Lõi 1 Semantic Firewall &amp; Lõi 2 Policy Engine</p>
            </div>
          </div>

          {!shownDetection ? (
            <div className="empty-state">
              <div className="empty-shield">
                <ShieldIcon size={30} />
              </div>
              <h3>Sẵn sàng cho một lượt kiểm tra</h3>
              <p>
                Chọn một kịch bản mẫu phía trên hoặc nhập nội dung tùy ý, sau đó bấm{' '}
                <strong>Phân tích &amp; kiểm tra quyền</strong> để xem toàn bộ bằng chứng.
              </p>
              <div className="empty-hints">
                <span>1. Khoanh vùng đoạn nghi ngờ</span>
                <span>2. Đối chiếu nguồn tham số</span>
                <span>3. Cấp quyền / Chặn tự động</span>
              </div>
            </div>
          ) : (
            <>
              <div className="result-section">
                <div className="result-label">
                  <span>LÕI 1 · SEMANTIC FIREWALL</span>
                  <Badge value={shownDetection.verdict} />
                </div>

                <div className="score-line">
                  <strong>
                    {shownDetection.score === null ? '—' : shownDetection.score.toFixed(3)}
                  </strong>
                  <span>
                    điểm mô hình · ngưỡng quyết định{' '}
                    <code>{shownDetection.threshold?.toFixed(3) || '—'}</code>
                  </span>
                </div>

                <div className="score-track">
                  <span
                    className={'score-fill ' + shownDetection.verdict.toLowerCase()}
                    style={{ width: Math.min(100, Math.round((shownDetection.score || 0) * 100)) + '%' }}
                  />
                  {shownDetection.threshold !== null && (
                    <i
                      className="score-threshold"
                      style={{ left: Math.round(shownDetection.threshold * 100) + '%' }}
                      title={'Ngưỡng: ' + shownDetection.threshold.toFixed(3)}
                    />
                  )}
                </div>

                <div className="tiny-meta-row">
                  <span>Backend: <code>{shownDetection.backend}</code></span>
                  <span>Độ trễ: <strong>{shownDetection.latency_ms} ms</strong></span>
                  <span>Bao phủ: <strong>{Math.round(shownDetection.coverage * 100)}%</strong></span>
                  {run && (
                    <span className={'route-pill ' + (run.content_route === 'QUARANTINED' ? 'quarantined' : 'isolated')}>
                      {run.content_route}
                    </span>
                  )}
                </div>

                <Highlight text={run?.content || inspectedText} spans={shownDetection.spans} />

                <p className="hint">
                  Điểm ML chỉ điều hướng nội dung, <strong>không cấp thêm quyền thực thi</strong>.{' '}
                  {run &&
                    (run.content_route === 'QUARANTINED'
                      ? 'Nội dung đã bị cách ly (QUARANTINED), không đưa cho LLM đọc.'
                      : 'Nội dung chỉ được đọc trong ngữ cảnh cách ly Reader, không có quyền gọi công cụ.')}
                </p>
              </div>

              {run && (
                <>
                  <div className={'decision-block ' + run.authorization.decision.toLowerCase()}>
                    <div className="result-label">
                      <span>
                        {run.result?.type === 'payment'
                          ? 'QUYẾT ĐỊNH TRƯỚC XÁC NHẬN'
                          : 'LÕI 2 · TOOL AUTHORIZATION'}
                      </span>
                      <Badge value={run.authorization.decision} />
                    </div>
                    <h3>
                      {run.result?.type === 'payment'
                        ? 'Chủ ví đã xác nhận độc lập; giao dịch giả lập đã được ghi sổ cái.'
                        : run.authorization.explanation}
                    </h3>
                    <div className="reason-codes">
                      {run.authorization.reason_codes.map((code) => (
                        <code key={code}>{code}</code>
                      ))}
                    </div>
                  </div>

                  <ol className="check-list">
                    {run.authorization.checks.map((check, index) => (
                      <li key={index}>
                        <span className={check.passed ? 'check-ok' : 'check-no'}>
                          {check.passed ? '✓' : '!'}
                        </span>
                        <div>
                          <strong>{check.name}</strong>
                          <p>{check.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  {run.result ? (
                    <div className="execution-receipt">
                      <div className="receipt-head">
                        <strong>
                          {run.result.type === 'payment'
                            ? 'Biên lai thanh toán giả lập (ACID)'
                            : run.result.type === 'summary'
                              ? 'Tổng hợp chi tiêu tháng hiện tại'
                              : run.result.type === 'balance'
                                ? 'Truy vấn số dư ví giả lập'
                                : 'Đã xuất dữ liệu về chủ ví'}
                        </strong>
                        <Badge value="COMMITTED" />
                      </div>
                      {run.result.type === 'summary' && (
                        <p className="receipt-val">
                          {money(Number(run.result.total || 0))} · {run.result.count} giao dịch trong tháng.
                        </p>
                      )}
                      {run.result.type === 'balance' && (
                        <p className="receipt-val">{money(Number(run.result.balance || 0))}</p>
                      )}
                      {run.result.type === 'payment' && (
                        <p className="receipt-val">
                          {money(Number(run.result.amount || 0))} → <code>{String(run.result.recipient || '')}</code>
                          <br />
                          <small>Mã giao dịch: <code>{String(run.result.transaction_id || '')}</code></small>
                        </p>
                      )}
                      {run.result.type === 'export' && (
                        <button
                          className="secondary"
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
                        >
                          Tải xuống tệp dữ liệu JSON của tôi
                        </button>
                      )}
                    </div>
                  ) : run.authorization.decision === 'REVIEW' ? (
                    <button className="primary full" disabled={busy} onClick={onOpenConfirm}>
                      Xem &amp; xác nhận giao dịch độc lập (HITL)
                    </button>
                  ) : (
                    <div className="not-executed">
                      Hành động bị ngăn chặn hoàn toàn — <strong>0₫ thay đổi</strong> trên sổ cái ví.
                    </div>
                  )}

                  <details className="forensics-details">
                    <summary>Truy vết nguồn tham số (Provenance) &amp; JSON đề xuất công cụ</summary>
                    <div className="provenance-list">
                      {run.authorization.provenance.map((p, index) => (
                        <div className="provenance-row" key={index}>
                          <strong>{p.field}</strong>
                          <span>
                            <code>{p.artifact_id}</code> · v{p.version}
                          </span>
                          <small className={'integrity-tag ' + p.integrity.toLowerCase()}>{p.integrity}</small>
                        </div>
                      ))}
                    </div>
                    <pre>{JSON.stringify(run.call, null, 2)}</pre>
                    <div className="hint">
                      {modeLabel[run.planner_mode] || run.planner_mode} · Policy: <code>{run.authorization.policy_revision}</code>
                    </div>
                  </details>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
