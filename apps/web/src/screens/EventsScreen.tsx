import React, { useState } from 'react'
import {
  Activity,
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
      ? 'bg-[#F1FCF3] text-[#16A34A] ring-[#C0F2CC]'
      : v === 'DENY' || v === 'SUSPICIOUS'
        ? 'bg-[#FFF1F2] text-[#E41E29] ring-[#FFC8CB]'
        : 'bg-[#FFF8EC] text-[#D19500] ring-[#FFE39C]'
  return (
    <span className={'inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase ring-1 ' + cls}>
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
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 py-8 sm:px-6">
      {/* Header Banner */}
      <div className="momo-security-bg flex flex-col justify-between gap-4 rounded-3xl p-6 text-white sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#FECCED] uppercase">
            <Activity className="h-3.5 w-3.5" /> Màn hình 03 · Trung tâm An toàn Bảo mật &amp; Audit Trail
          </div>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Dấu vết quyết định bảo mật</h1>
          <p className="mt-1 text-sm text-white/75">
            Toàn bộ lịch sử phát hiện, từ chối, phê duyệt và thực thi được ghi bất biến từ backend theo đúng chủ sở hữu.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-white/25 bg-white/12 px-4 py-2.5 text-xs font-extrabold text-white backdrop-blur-xs transition hover:bg-white/20"
        >
          <RefreshCw className="h-4 w-4" /> Làm mới nhật ký
        </button>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E4E5E7] bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#61646B]">Tổng sự kiện ghi nhận</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#18191B]">{events.length}</div>
          <div className="mt-0.5 text-[11px] text-[#797D86]">Cô lập theo chủ ví</div>
        </div>
        <div className="rounded-2xl border border-[#FFC8CB] bg-[#FFF1F2]/50 p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#C0151E]">Tấn công bị chặn (DENY)</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#E41E29]">{denyCount}</div>
          <div className="mt-0.5 text-[11px] text-[#9F1239]">0₫ tổn thất sổ cái</div>
        </div>
        <div className="rounded-2xl border border-[#FFE39C] bg-[#FFF8EC]/60 p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#B87D00]">Chờ xác nhận (REVIEW)</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#D19500]">{reviewCount}</div>
          <div className="mt-0.5 text-[11px] text-[#8F6500]">Yêu cầu phê duyệt HITL</div>
        </div>
        <div className="rounded-2xl border border-[#C0F2CC] bg-[#F1FCF3]/60 p-4 shadow-xs">
          <div className="text-xs font-semibold text-[#16A34A]">Tác vụ hợp lệ (ALLOW)</div>
          <div className="tnum mt-1 text-2xl font-extrabold text-[#16A34A]">{allowCount}</div>
          <div className="mt-0.5 text-[11px] text-[#15803D]">Đọc dữ liệu đúng quyền</div>
        </div>
      </div>

      {/* Master-Detail Audit Workspace */}
      <div className={'grid grid-cols-1 items-start gap-6 ' + (eventDetail ? 'lg:grid-cols-12' : '')}>
        <section className={'rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs ' + (eventDetail ? 'lg:col-span-7' : '')}>
          <div className="mb-4 flex flex-wrap gap-2">
            {(['ALL', 'DENY', 'REVIEW', 'ALLOW', 'OTHER'] as FilterKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={
                  'rounded-full px-3.5 py-1.5 text-xs font-bold transition ' +
                  (filter === key
                    ? 'bg-[#A50064] text-white shadow-xs'
                    : 'bg-[#F2F2F3] text-[#494B50] hover:bg-[#FEF1F9] hover:text-[#A50064]')
                }
              >
                {key === 'ALL' ? `Tất cả (${events.length})` : key === 'OTHER' ? 'Khác / Thực thi' : key}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E5E7] text-[11px] font-extrabold tracking-wider text-[#797D86] uppercase">
                  <th className="py-2.5 pr-3">Sự kiện</th>
                  <th className="py-2.5 pr-3">Mã đối tượng</th>
                  <th className="py-2.5 pr-3">Phán quyết</th>
                  <th className="py-2.5">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F3]">
                {filtered.map((e) => {
                  const clickable = e.entity_id.startsWith('action_')
                  const selected = eventDetail?.id === e.entity_id
                  return (
                    <tr
                      key={e.id}
                      className={selected ? 'bg-[#FEF1F9]' : 'hover:bg-[#FAFAFA]'}
                    >
                      <td className="py-3 pr-3">
                        {clickable ? (
                          <button
                            type="button"
                            onClick={() => onOpenEvent(e)}
                            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#A50064] hover:underline"
                          >
                            <span>{e.kind}</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-[#303236]">{e.kind}</span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-mono text-xs text-[#61646B]">
                        {e.entity_id.slice(0, 20)}
                        {e.entity_id.length > 20 ? '…' : ''}
                      </td>
                      <td className="py-3 pr-3">
                        {e.details?.decision ? (
                          <DecisionPill value={String(e.details.decision)} />
                        ) : e.details?.verdict ? (
                          <DecisionPill value={String(e.details.verdict)} />
                        ) : (
                          <span className="text-xs text-[#61646B]">
                            {e.details?.tool || 'Phê duyệt / thực thi'}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3 text-xs text-[#797D86]">
                        {new Date(e.created_at * 1000).toLocaleString('vi-VN', {
                          timeZone: 'Asia/Ho_Chi_Minh',
                        })}
                      </td>
                    </tr>
                  )
                })}
                {!filtered.length && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-xs text-[#797D86]">
                      Chưa có sự kiện phù hợp bộ lọc. Hãy chạy một tác vụ ở màn hình Trợ thủ AI Lab.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {eventDetail && (
          <section className="rounded-3xl border border-[#FECCED] bg-white p-6 shadow-md shadow-[#A50064]/8 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#A50064] uppercase">
                {eventDetail.authorization.decision === 'DENY' ? (
                  <ShieldAlert className="h-4 w-4 text-[#E41E29]" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                )}
                Chi tiết kiểm toán hành động
              </span>
              <DecisionPill value={eventDetail.authorization.decision} />
            </div>

            <div className="mt-2 font-mono text-xs font-bold text-[#61646B]">{eventDetail.id}</div>
            <p className="mt-2 text-sm font-semibold text-[#18191B]">
              {eventDetail.authorization.explanation}
            </p>

            <ul className="mt-4 space-y-2">
              {eventDetail.authorization.checks.map((c, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-[#E4E5E7] bg-[#FAFAFA] p-2.5 text-xs"
                >
                  {c.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E41E29]" />
                  )}
                  <div>
                    <div className="font-bold text-[#18191B]">{c.name}</div>
                    <div className="text-[#61646B]">{c.detail}</div>
                  </div>
                </li>
              ))}
            </ul>

            <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-3.5 text-[11px] text-[#303236]">
              {JSON.stringify({ call: eventDetail.call, result: eventDetail.result }, null, 2)}
            </pre>
          </section>
        )}
      </div>
    </div>
  )
}
