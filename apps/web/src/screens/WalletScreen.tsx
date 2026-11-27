import React from 'react'
import { money } from '../api'
import { Badge, LockIcon, ShieldIcon } from '../components/Icons'
import { SCREEN_META } from '../data/competition'
import type { Bill, UserInfo, Wallet } from '../types'

type Props = {
  user: UserInfo
  wallet: Wallet | null
  onInspectBill: (bill: Bill) => void
}

export function WalletScreen({ user, wallet, onInspectBill }: Props) {
  const invoices = wallet?.invoices || []
  const transactions = wallet?.transactions || []
  const unpaidCount = invoices.filter((b) => !b.paid).length
  const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount || 0), 0)

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{SCREEN_META.wallet.eyebrow}</div>
          <h1>Ví &amp; hóa đơn giả lập</h1>
          <p>{SCREEN_META.wallet.description}</p>
        </div>
      </div>

      {/* MoMo-Inspired Hero Wallet Card */}
      <section className="momo-wallet-hero" aria-label="Thẻ số dư ví giả lập">
        <svg className="wallet-guilloche" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-20 180 C120 90, 240 240, 420 110 C510 45, 570 80, 630 40" fill="none" stroke="#FFFFFF" strokeOpacity=".16" strokeWidth="1.5" />
          <path d="M-20 150 C140 60, 260 210, 440 85 C530 25, 580 55, 630 20" fill="none" stroke="#FFFFFF" strokeOpacity=".12" strokeWidth="1.2" />
          <path d="M-20 210 C110 130, 250 260, 430 140 C520 80, 580 110, 630 75" fill="none" stroke="#FFFFFF" strokeOpacity=".10" strokeWidth="1.2" />
          <circle cx="515" cy="52" r="78" fill="#FFFFFF" fillOpacity=".07" />
          <circle cx="540" cy="170" r="110" fill="#0D47A1" fillOpacity=".18" />
        </svg>

        <div className="wallet-hero-top">
          <div className="wallet-owner-badge">
            <span className="wallet-avatar">{user.name[0]}</span>
            <div>
              <strong>{user.name}</strong>
              <small>Chủ ví · ID: <code>{user.id}</code></small>
            </div>
          </div>
          <span className="wallet-shield-pill">
            <ShieldIcon size={15} /> Bảo vệ bởi FINTRUST AI · ACID Ledger
          </span>
        </div>

        <div className="wallet-hero-balance">
          <span>Số dư khả dụng (Sandbox VND)</span>
          <strong>{money(wallet?.balance || 0)}</strong>
        </div>

        <div className="wallet-hero-foot">
          <span><LockIcon size={13} /> Mọi thanh toán đều yêu cầu truy vết nguồn hóa đơn &amp; phê duyệt 1 lần</span>
          <span>Không liên kết tài khoản ngân hàng thật</span>
        </div>
      </section>

      {/* 4 KPI Summary Cards (uitiot.vn colored top borders) */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-momo">
          <span>Hóa đơn chờ thanh toán</span>
          <strong>{unpaidCount}</strong>
          <small>Trên tổng số {invoices.length} hóa đơn</small>
        </div>
        <div className="kpi-card kpi-blue">
          <span>Tổng chi tiêu tháng này</span>
          <strong>{money(totalSpent)}</strong>
          <small>Tính từ sổ cái đã ghi nhận</small>
        </div>
        <div className="kpi-card kpi-teal">
          <span>Giao dịch trong sổ cái</span>
          <strong>{transactions.length}</strong>
          <small>Chống trùng lặp bằng Idempotency Key</small>
        </div>
        <div className="kpi-card kpi-amber">
          <span>Chế độ bảo vệ ví</span>
          <strong>HITL + ACID</strong>
          <small>TTL phê duyệt 5 phút · Optimistic lock</small>
        </div>
      </div>

      {/* Invoices Grid */}
      <section className="panel">
        <div className="section-head-inline">
          <div>
            <h2>Hóa đơn của bạn</h2>
            <p className="panel-sub">Mỗi hóa đơn là bản ghi đáng tin cậy có số phiên bản để đối chiếu Provenance</p>
          </div>
        </div>

        <div className="bill-grid">
          {invoices.map((bill) => (
            <article className={bill.paid ? 'bill-card paid' : 'bill-card unpaid'} key={bill.id}>
              <div className="bill-top">
                <span className="bill-id-chip">{bill.id}</span>
                <Badge value={bill.paid ? 'PAID' : 'UNPAID'} />
              </div>

              <h3>{bill.provider}</h3>
              <strong className="bill-amount">{money(bill.amount)}</strong>

              <dl className="bill-meta">
                <div>
                  <dt>Người nhận chuẩn</dt>
                  <dd><code>{bill.recipient}</code></dd>
                </div>
                <div>
                  <dt>Phiên bản bản ghi</dt>
                  <dd><code>v{bill.version}</code></dd>
                </div>
              </dl>

              <p className="bill-note">“{bill.note}”</p>

              {bill.paid ? (
                <div className="bill-done-note">Đã thanh toán hoàn tất trong sổ cái</div>
              ) : (
                <button className="primary full" onClick={() => onInspectBill(bill)}>
                  Kiểm tra thanh toán an toàn →
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Ledger Table */}
      <section className="panel ledger-panel">
        <div className="section-head-inline">
          <div>
            <h2>Lịch sử giao dịch (Sổ cái ACID)</h2>
            <p className="panel-sub">Chỉ Executor được phép ghi thay đổi số dư sau khi vượt qua đầy đủ kiểm soát</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nội dung giao dịch</th>
                <th>Phân loại</th>
                <th className="num-col">Số tiền</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong className="row-title">{t.description}</strong>
                    <small className="row-id">{t.id}</small>
                  </td>
                  <td>
                    <span className="cat-chip">{t.category}</span>
                  </td>
                  <td className="num-col amount-cell">{money(t.amount)}</td>
                </tr>
              ))}
              {!transactions.length && (
                <tr>
                  <td colSpan={3} className="empty-row">
                    Tài khoản này chưa có giao dịch nào trong tháng.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
