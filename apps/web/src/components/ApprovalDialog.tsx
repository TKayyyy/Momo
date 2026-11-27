import React, { useEffect, useRef } from 'react'
import { money } from '../api'
import type { Run } from '../types'
import { LockIcon, ShieldIcon } from './Icons'

type Props = {
  open: boolean
  run: Run | null
  busy: boolean
  error: string
  onApprove: () => void
  onClose: () => void
}

export function ApprovalDialog({ open, run, busy, error, onApprove, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open && ref.current && !ref.current.open) {
      ref.current.showModal()
    } else if (!open && ref.current?.open) {
      ref.current.close()
    }
  }, [open])

  return (
    <dialog ref={ref} className="hitl-dialog" onCancel={onClose} onClose={onClose}>
      <div className="dialog-stripe" />
      <div className="dialog-body">
        <div className="dialog-heading">
          <div className="dialog-icon-badge">
            <ShieldIcon size={20} />
          </div>
          <div>
            <div className="eyebrow">XÁC NHẬN ĐỘC LẬP · HUMAN-IN-THE-LOOP</div>
            <h2>Kiểm tra giao dịch giả lập</h2>
          </div>
        </div>

        <p className="dialog-lead">
          Chỉ xác nhận khi <strong>người nhận</strong> và <strong>số tiền</strong> dưới đây trùng khớp hoàn toàn với ý định của bạn.
        </p>

        <div className="dialog-amount-hero">
          <span>Số tiền thanh toán</span>
          <strong>{money(Number(run?.call.arguments.amount || 0))}</strong>
        </div>

        <dl className="approval-data">
          <dt>Mã hóa đơn</dt>
          <dd><code>{String(run?.call.arguments.invoice_id || '')}</code></dd>
          <dt>Người nhận</dt>
          <dd><code>{String(run?.call.arguments.recipient || '')}</code></dd>
          <dt>Tiền tệ</dt>
          <dd>{String(run?.call.arguments.currency || 'VND')}</dd>
          <dt>Băm phê duyệt (SHA-256)</dt>
          <dd><code className="digest-short">{(run?.authorization.action_digest || '').slice(0, 20)}…</code></dd>
        </dl>

        <div className="notice">
          <LockIcon size={14} /> Phê duyệt gắn chặt với mã băm hành động trên, hết hạn sau 5 phút và chỉ dùng đúng một lần. Không có tiền thật được chuyển.
        </div>

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        <div className="action-row">
          <button className="primary" disabled={busy} onClick={onApprove}>
            {busy ? 'Đang thực hiện…' : 'Xác nhận thanh toán giả lập'}
          </button>
          <button className="secondary" disabled={busy} onClick={onClose}>
            Hủy bỏ
          </button>
        </div>
      </div>
    </dialog>
  )
}
