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
    <div className="min-h-screen bg-[#F8F9FB] text-[#18191B]">
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <h1 className="font-momo-display text-2xl text-[#18191B] sm:text-3xl">
              Nhật ký <span className="text-[#A50064]">Kiểm toán An toàn</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Toàn bộ lịch sử phát hiện, từ chối, phê duyệt và thực thi được ghi bất biến theo từng
              chủ sở hữu ví.
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#F3C8DF] bg-[#FFF5FA] px-4 text-xs font-bold text-[#A50064] transition-colors hover:bg-[#FCE7F3]"
          >
            <RefreshCw className="h-4 w-4" /> Làm mới nhật ký
          </button>
        </div>

        {/* 4 Clean KPI Stat Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#6B7280]">Tổng sự kiện ghi nhận</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#18191B]">
              {events.length}
            </div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">Cô lập theo chủ ví</div>
          </div>
          <div className="rounded-2xl border border-[#FECDD3] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#BE123C]">Tấn công bị chặn (DENY)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#BE123C]">{denyCount}</div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">0₫ tổn thất sổ cái</div>
          </div>
          <div className="rounded-2xl border border-[#FDE68A] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#B45309]">Chờ xác nhận (REVIEW)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#B45309]">{reviewCount}</div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">Yêu cầu phê duyệt HITL</div>
          </div>
          <div className="rounded-2xl border border-[#A7F3D0] bg-white p-4 shadow-2xs">
            <div className="text-xs text-[#047857]">Tác vụ hợp lệ (ALLOW)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#047857]">{allowCount}</div>
            <div className="mt-0.5 text-[11px] text-[#71717A]">Đọc dữ liệu đúng quyền</div>
          </div>
        </div>

        {/* Master-Detail Audit Workspace */}
        <div className={'grid grid-cols-1 items-start gap-6 ' + (eventDetail ? 'lg:grid-cols-12' : '')}>
          <section
            className={
              'rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs ' +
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
                      ? 'bg-[#D82D8B] text-white'
                      : 'bg-[#F8F9FB] text-[#4B5563] hover:text-[#18191B]')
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
                  <tr className="border-b border-[#EAECEF] text-[11px] font-bold tracking-wider text-[#71717A] uppercase">
                    <th className="py-2.5 pr-3">Sự kiện</th>
                    <th className="py-2.5 pr-3">Mã đối tượng</th>
                    <th className="py-2.5 pr-3">Phán quyết</th>
                    <th className="py-2.5">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {filtered.map((e) => {
                    const clickable = e.entity_id.startsWith('action_')
                    const selected = eventDetail?.id === e.entity_id
                    return (
                      <tr
                        key={e.id}
                        className={selected ? 'bg-[#FFF5FA]' : 'hover:bg-[#FAFBFD]'}
                      >
                        <td className="py-3 pr-3">
                          {clickable ? (
                            <button
                              type="button"
                              onClick={() => onOpenEvent(e)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#A50064] hover:underline"
                            >
                              <span>{e.kind}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-[#18191B]">{e.kind}</span>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs text-[#6B7280]">
                          {e.entity_id.slice(0, 20)}
                          {e.entity_id.length > 20 ? '…' : ''}
                        </td>
                        <td className="py-3 pr-3">
                          {e.details?.decision ? (
                            <DecisionPill value={String(e.details.decision)} />
                          ) : e.details?.verdict ? (
                            <DecisionPill value={String(e.details.verdict)} />
                          ) : (
                            <span className="text-xs text-[#6B7280]">
                              {e.details?.tool || 'Phê duyệt / thực thi'}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-3 text-xs text-[#6B7280]">
                          {new Date(e.created_at * 1000).toLocaleString('vi-VN', {
                            timeZone: 'Asia/Ho_Chi_Minh',
                          })}
                        </td>
                      </tr>
                    )
                  })}
                  {!filtered.length && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-[#71717A]">
                        Chưa có sự kiện phù hợp bộ lọc. Hãy chạy một tác vụ ở Phòng Lab AI.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {eventDetail && (
            <section className="rounded-3xl border border-[#F3B6D5] bg-white p-6 shadow-sm lg:col-span-5">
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

              <div className="mt-2 font-mono text-xs text-[#71717A]">{eventDetail.id}</div>
              <p className="mt-2 text-sm font-bold text-[#18191B]">
                {eventDetail.authorization.explanation}
              </p>

              <ul className="mt-4 space-y-2">
                {eventDetail.authorization.checks.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-3 text-xs"
                  >
                    {c.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                    )}
                    <div>
                      <div className="font-bold text-[#18191B]">{c.name}</div>
                      <div className="text-[#4B5563]">{c.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-3.5 text-[11px] text-[#18191B]">
                {JSON.stringify({ call: eventDetail.call, result: eventDetail.result }, null, 2)}
              </pre>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
