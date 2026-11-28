import React, { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import type { ActionDetail, AuditEvent } from '../types'

type Props = {
  events: AuditEvent[]
  eventDetail: ActionDetail | null
  onRefresh: () => void
  onOpenEvent: (event: AuditEvent) => void
}

type FilterKey = 'ALL' | 'DENY' | 'REVIEW' | 'ALLOW' | 'OTHER'

function DecisionPill({ value }: { value: string }) {
  const v = value.toUpperCase()
  const cls =
    v === 'ALLOW' || v === 'BENIGN'
      ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
      : v === 'DENY' || v === 'SUSPICIOUS'
        ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
        : 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
  return (
    <span
      className={
        'inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase ' + cls
      }
    >
      {value}
    </span>
  )
}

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
    <div className="min-h-screen bg-[#FAF9FA] text-[#1C171A]">
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* Header */}
        <div className="momo-pink-panel flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="momo-section-heading">Nhật ký Kiểm toán An toàn</h1>
            <p className="mt-1.5 text-sm text-[#443B41]">
              Toàn bộ lịch sử phát hiện, từ chối, phê duyệt và thực thi được ghi bất biến theo từng
              chủ sở hữu ví.
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="momo-btn-outline inline-flex h-10 shrink-0 items-center gap-2 px-4"
          >
            <RefreshCw className="h-4 w-4" /> Làm mới nhật ký
          </button>
        </div>

        {/* 4 Clean KPI Stat Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="momo-card p-4">
            <div className="text-xs text-[#574D53]">Tổng sự kiện ghi nhận</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#1C171A]">
              {events.length}
            </div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">Cô lập theo chủ ví</div>
          </div>
          <div className="rounded-2xl border border-[#FECDD3] bg-white p-4">
            <div className="text-xs text-[#BE123C]">Tấn công bị chặn (DENY)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#BE123C]">{denyCount}</div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">0₫ tổn thất sổ cái</div>
          </div>
          <div className="rounded-2xl border border-[#FDE68A] bg-white p-4">
            <div className="text-xs text-[#B45309]">Chờ xác nhận (REVIEW)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#B45309]">{reviewCount}</div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">Yêu cầu phê duyệt HITL</div>
          </div>
          <div className="rounded-2xl border border-[#A7F3D0] bg-white p-4">
            <div className="text-xs text-[#047857]">Tác vụ hợp lệ (ALLOW)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#047857]">{allowCount}</div>
            <div className="mt-0.5 text-[11px] text-[#796B73]">Đọc dữ liệu đúng quyền</div>
          </div>
        </div>

        {/* Master-Detail Audit Workspace */}
        <div className={'grid grid-cols-1 items-start gap-6 ' + (eventDetail ? 'lg:grid-cols-12' : '')}>
          <section
            className={
              'rounded-[24px] border border-[#E7E4E6] bg-white p-6 ' +
              (eventDetail ? 'lg:col-span-7' : '')
            }
          >
            <div className="mb-4 flex flex-wrap gap-2">
              {(['ALL', 'DENY', 'REVIEW', 'ALLOW', 'OTHER'] as FilterKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={
                    'rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ' +
                    (filter === key
                      ? 'bg-[#D42A87] text-white'
                      : 'bg-[#FAF9FA] text-[#574D53] ring-1 ring-[#E7E4E6] hover:text-[#A50064]')
                  }
                >
                  {key === 'ALL'
                    ? `Tất cả (${events.length})`
                    : key === 'OTHER'
                      ? 'Khác / Thực thi'
                      : key}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E7E4E6] text-[11px] font-bold tracking-wider text-[#796B73] uppercase">
                    <th className="py-2.5 pr-3">Sự kiện</th>
                    <th className="py-2.5 pr-3">Mã đối tượng</th>
                    <th className="py-2.5 pr-3">Phán quyết</th>
                    <th className="py-2.5">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F4F5]">
                  {filtered.map((e) => {
                    const clickable = e.entity_id.startsWith('action_')
                    const selected = eventDetail?.id === e.entity_id
                    return (
                      <tr
                        key={e.id}
                        className={selected ? 'bg-[#FEF1F9]' : 'hover:bg-[#FAF9FA]'}
                      >
                        <td className="py-3 pr-3">
                          {clickable ? (
                            <button
                              type="button"
                              onClick={() => onOpenEvent(e)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#CB0B6F] hover:underline"
                            >
                              <span>{e.kind}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-[#1C171A]">{e.kind}</span>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs text-[#796B73]">
                          {e.entity_id.slice(0, 20)}
                          {e.entity_id.length > 20 ? '…' : ''}
                        </td>
                        <td className="py-3 pr-3">
                          {e.details?.decision ? (
                            <DecisionPill value={String(e.details.decision)} />
                          ) : e.details?.verdict ? (
                            <DecisionPill value={String(e.details.verdict)} />
                          ) : (
                            <span className="text-xs text-[#796B73]">
                              {e.details?.tool || 'Phê duyệt / thực thi'}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-3 text-xs text-[#796B73]">
                          {new Date(e.created_at * 1000).toLocaleString('vi-VN', {
                            timeZone: 'Asia/Ho_Chi_Minh',
                          })}
                        </td>
                      </tr>
                    )
                  })}
                  {!filtered.length && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-[#796B73]">
                        Chưa có sự kiện phù hợp bộ lọc. Hãy chạy một tác vụ ở Phòng Lab AI.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {eventDetail && (
            <section className="rounded-[24px] border border-[#D42A87] bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A50064]">
                  {eventDetail.authorization.decision === 'DENY' ? (
                    <ShieldAlert className="h-4 w-4 text-[#BE123C]" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-[#047857]" />
                  )}
                  Chi tiết kiểm toán hành động
                </span>
                <DecisionPill value={eventDetail.authorization.decision} />
              </div>

              <div className="mt-2 font-mono text-xs text-[#796B73]">{eventDetail.id}</div>
              <p className="mt-2 text-sm font-bold text-[#1C171A]">
                {eventDetail.authorization.explanation}
              </p>

              <ul className="mt-4 space-y-2">
                {eventDetail.authorization.checks.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] p-3 text-xs"
                  >
                    {c.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                    )}
                    <div>
                      <div className="font-bold text-[#1C171A]">{c.name}</div>
                      <div className="text-[#574D53]">{c.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] p-3.5 text-[11px] text-[#1C171A]">
                {JSON.stringify({ call: eventDetail.call, result: eventDetail.result }, null, 2)}
              </pre>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
