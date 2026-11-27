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
      ? 'bg-[#4ADE80]/15 text-[#4ADE80] ring-[#4ADE80]/30'
      : v === 'DENY' || v === 'SUSPICIOUS'
        ? 'bg-[#EB2F96]/20 text-[#FFA2DF] ring-[#EB2F96]/45'
        : 'bg-[#FBBF24]/15 text-[#FCD34D] ring-[#FBBF24]/35'
  return (
    <span
      className={
        'inline-flex rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase ring-1 ' + cls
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
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 md:px-8 md:py-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#443B41] bg-[#292427] p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-momo-display text-2xl text-white sm:text-3xl">
              Nhật ký <span className="text-gradient-mm">Audit Trail</span> bảo mật
            </h1>
            <p className="mt-1.5 text-sm text-[#A69BA2]">
              Toàn bộ lịch sử phát hiện, từ chối, phê duyệt và thực thi được ghi bất biến từ
              backend theo đúng chủ sở hữu.
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#574D53] bg-[#1C171A] px-4 text-xs font-bold text-white transition-colors hover:border-[#EB2F96] hover:bg-[#292427]"
          >
            <RefreshCw className="h-4 w-4 text-[#EB2F96]" /> Làm mới nhật ký
          </button>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#443B41] bg-[#292427] p-4">
            <div className="text-xs text-[#A69BA2]">Tổng sự kiện ghi nhận</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-white">{events.length}</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">Cô lập theo chủ ví</div>
          </div>
          <div className="rounded-xl border border-[#EB2F96]/40 bg-[#292427] p-4">
            <div className="text-xs text-[#FFA2DF]">Tấn công bị chặn (DENY)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#F95396]">{denyCount}</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">0₫ tổn thất sổ cái</div>
          </div>
          <div className="rounded-xl border border-[#FBBF24]/30 bg-[#292427] p-4">
            <div className="text-xs text-[#FCD34D]">Chờ xác nhận (REVIEW)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#FBBF24]">{reviewCount}</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">Yêu cầu phê duyệt HITL</div>
          </div>
          <div className="rounded-xl border border-[#4ADE80]/30 bg-[#292427] p-4">
            <div className="text-xs text-[#4ADE80]">Tác vụ hợp lệ (ALLOW)</div>
            <div className="font-momo-display tnum mt-1 text-2xl text-[#4ADE80]">{allowCount}</div>
            <div className="mt-0.5 text-[11px] text-[#A69BA2]">Đọc dữ liệu đúng quyền</div>
          </div>
        </div>

        {/* Master-Detail Audit Workspace */}
        <div className={'grid grid-cols-1 items-start gap-6 ' + (eventDetail ? 'lg:grid-cols-12' : '')}>
          <section
            className={
              'rounded-2xl border border-[#443B41] bg-[#292427] p-6 ' +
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
                    'rounded-md px-3 py-1.5 text-xs font-bold transition-colors ' +
                    (filter === key
                      ? 'bg-[#EB2F96] text-white'
                      : 'bg-[#1C171A] text-[#A69BA2] hover:text-white')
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
                  <tr className="border-b border-[#443B41] text-[11px] font-bold tracking-wider text-[#A69BA2] uppercase">
                    <th className="py-2.5 pr-3">Sự kiện</th>
                    <th className="py-2.5 pr-3">Mã đối tượng</th>
                    <th className="py-2.5 pr-3">Phán quyết</th>
                    <th className="py-2.5">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#443B41]/60">
                  {filtered.map((e) => {
                    const clickable = e.entity_id.startsWith('action_')
                    const selected = eventDetail?.id === e.entity_id
                    return (
                      <tr
                        key={e.id}
                        className={selected ? 'bg-[#EB2F96]/15' : 'hover:bg-[#1C171A]/70'}
                      >
                        <td className="py-3 pr-3">
                          {clickable ? (
                            <button
                              type="button"
                              onClick={() => onOpenEvent(e)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#FFA2DF] hover:underline"
                            >
                              <span>{e.kind}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-white">{e.kind}</span>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs text-[#A69BA2]">
                          {e.entity_id.slice(0, 20)}
                          {e.entity_id.length > 20 ? '…' : ''}
                        </td>
                        <td className="py-3 pr-3">
                          {e.details?.decision ? (
                            <DecisionPill value={String(e.details.decision)} />
                          ) : e.details?.verdict ? (
                            <DecisionPill value={String(e.details.verdict)} />
                          ) : (
                            <span className="text-xs text-[#A69BA2]">
                              {e.details?.tool || 'Phê duyệt / thực thi'}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-3 text-xs text-[#A69BA2]">
                          {new Date(e.created_at * 1000).toLocaleString('vi-VN', {
                            timeZone: 'Asia/Ho_Chi_Minh',
                          })}
                        </td>
                      </tr>
                    )
                  })}
                  {!filtered.length && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-[#A69BA2]">
                        Chưa có sự kiện phù hợp bộ lọc. Hãy chạy một tác vụ ở Phòng Kiểm Thử AI Lab.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {eventDetail && (
            <section className="rounded-2xl border border-[#EB2F96]/45 bg-[#292427] p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFA2DF]">
                  {eventDetail.authorization.decision === 'DENY' ? (
                    <ShieldAlert className="h-4 w-4 text-[#F95396]" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-[#4ADE80]" />
                  )}
                  Chi tiết kiểm toán hành động
                </span>
                <DecisionPill value={eventDetail.authorization.decision} />
              </div>

              <div className="mt-2 font-mono text-xs text-[#A69BA2]">{eventDetail.id}</div>
              <p className="mt-2 text-sm font-semibold text-white">
                {eventDetail.authorization.explanation}
              </p>

              <ul className="mt-4 space-y-2">
                {eventDetail.authorization.checks.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-xl border border-[#443B41] bg-[#1C171A] p-3 text-xs"
                  >
                    {c.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F95396]" />
                    )}
                    <div>
                      <div className="font-bold text-white">{c.name}</div>
                      <div className="text-[#A69BA2]">{c.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <pre className="mt-4 max-h-72 overflow-auto rounded-xl border border-[#443B41] bg-[#121212] p-3.5 text-[11px] text-[#D6D1D4]">
                {JSON.stringify({ call: eventDetail.call, result: eventDetail.result }, null, 2)}
              </pre>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
