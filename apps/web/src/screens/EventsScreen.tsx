import React, { useState } from 'react'
import { Badge } from '../components/Icons'
import { SCREEN_META } from '../data/competition'
import type { ActionDetail, AuditEvent } from '../types'

type Props = {
  events: AuditEvent[]
  eventDetail: ActionDetail | null
  onRefresh: () => void
  onOpenEvent: (event: AuditEvent) => void
}

type FilterKey = 'ALL' | 'DENY' | 'REVIEW' | 'ALLOW' | 'OTHER'

export function EventsScreen({ events, eventDetail, onRefresh, onOpenEvent }: Props) {
  const [filter, setFilter] = useState<FilterKey>('ALL')

  const denyCount = events.filter((e) => e.details?.decision === 'DENY').length
  const reviewCount = events.filter((e) => e.details?.decision === 'REVIEW').length
  const allowCount = events.filter((e) => e.details?.decision === 'ALLOW').length

  const filtered = events.filter((e) => {
    if (filter === 'ALL') return true
    const d = e.details?.decision
    if (filter === 'OTHER') return !d
    return d === filter
  })

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{SCREEN_META.events.eyebrow}</div>
          <h1>Dấu vết quyết định bảo mật</h1>
          <p>{SCREEN_META.events.description}</p>
        </div>
        <button className="secondary" onClick={onRefresh}>
          Làm mới dữ liệu
        </button>
      </div>

      {/* Audit Summary KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-blue">
          <span>Tổng sự kiện ghi nhận</span>
          <strong>{events.length}</strong>
          <small>Cô lập theo tài khoản hiện tại</small>
        </div>
        <div className="kpi-card kpi-momo">
          <span>Hành động bị chặn (DENY)</span>
          <strong>{denyCount}</strong>
          <small>Ngăn chặn trước tầng thực thi</small>
        </div>
        <div className="kpi-card kpi-amber">
          <span>Yêu cầu xác nhận (REVIEW)</span>
          <strong>{reviewCount}</strong>
          <small>Chờ phê duyệt chủ ví 1 lần</small>
        </div>
        <div className="kpi-card kpi-teal">
          <span>Tác vụ hợp lệ (ALLOW)</span>
          <strong>{allowCount}</strong>
          <small>Đọc dữ liệu trong phạm vi cho phép</small>
        </div>
      </div>

      <div className={eventDetail ? 'events-layout split' : 'events-layout'}>
        <section className="panel">
          <div className="filter-bar">
            {(['ALL', 'DENY', 'REVIEW', 'ALLOW', 'OTHER'] as FilterKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={filter === key ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setFilter(key)}
              >
                {key === 'ALL'
                  ? `Tất cả (${events.length})`
                  : key === 'OTHER'
                    ? 'Khác / Thực thi'
                    : key}
              </button>
            ))}
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sự kiện</th>
                  <th>Đối tượng</th>
                  <th>Phán quyết / Thông tin</th>
                  <th>Thời gian (GMT+7)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => {
                  const clickable = e.entity_id.startsWith('action_')
                  const selected = eventDetail?.id === e.entity_id
                  return (
                    <tr key={e.id} className={selected ? 'selected-row' : undefined}>
                      <td>
                        {clickable ? (
                          <button className="event-button" onClick={() => onOpenEvent(e)}>
                            {e.kind} →
                          </button>
                        ) : (
                          <span className="event-plain">{e.kind}</span>
                        )}
                      </td>
                      <td>
                        <code>{e.entity_id.slice(0, 22)}{e.entity_id.length > 22 ? '…' : ''}</code>
                      </td>
                      <td>
                        {e.details?.decision ? (
                          <Badge value={String(e.details.decision)} />
                        ) : e.details?.verdict ? (
                          <Badge value={String(e.details.verdict)} />
                        ) : (
                          <span className="event-meta-text">
                            {e.details?.tool || 'Phê duyệt / thực thi độc lập'}
                          </span>
                        )}
                      </td>
                      <td className="time-cell">
                        {new Date(e.created_at * 1000).toLocaleString('vi-VN', {
                          timeZone: 'Asia/Ho_Chi_Minh',
                        })}
                      </td>
                    </tr>
                  )
                })}
                {!filtered.length && (
                  <tr>
                    <td colSpan={4} className="empty-row">
                      Chưa có sự kiện phù hợp bộ lọc. Hãy chạy một tác vụ ở màn hình Phòng kiểm thử.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {eventDetail && (
          <section className="panel panel-momo detail-panel">
            <div className="result-label">
              <span>CHI TIẾT HÀNH ĐỘNG</span>
              <Badge value={eventDetail.authorization.decision} />
            </div>
            <h2>
              <code>{eventDetail.id}</code>
            </h2>
            <p className="detail-exp">{eventDetail.authorization.explanation}</p>

            <ol className="check-list compact">
              {eventDetail.authorization.checks.map((c, idx) => (
                <li key={idx}>
                  <span className={c.passed ? 'check-ok' : 'check-no'}>{c.passed ? '✓' : '!'}</span>
                  <div>
                    <strong>{c.name}</strong>
                    <p>{c.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <details open className="forensics-details">
              <summary>Dữ liệu JSON lời gọi &amp; kết quả</summary>
              <pre>
                {JSON.stringify(
                  { call: eventDetail.call, result: eventDetail.result },
                  null,
                  2,
                )}
              </pre>
            </details>
          </section>
        )}
      </div>
    </>
  )
}
