import React from 'react'
import { ArrowRight, BookOpen, Cloud, Cpu, ExternalLink, ShieldCheck } from 'lucide-react'
import {
  AWS_ROADMAP,
  COMPETITION,
  RESEARCH_PAPERS,
  SECURITY_PILLARS,
} from '../data/momoContent'
import type { MetaInfo } from '../types'

type Props = {
  meta: MetaInfo | null
  onTryLab: () => void
}

export function ModelScreen({ meta, onTryLab }: Props) {
  const evalRows = meta?.evaluation
    ? Object.entries({ overall: meta.evaluation.overall, ...meta.evaluation.by_language })
    : []

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#18191B]">
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 md:px-8 md:py-14">
        {/* Whitepaper Header Card */}
        <section className="rounded-3xl border border-[#F3D5E6] bg-gradient-to-br from-[#FFF4F9] via-white to-white p-7 shadow-2xs sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <div className="text-xs font-bold text-[#D82D8B]">
                {COMPETITION.event} · Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
              </div>
              <h1 className="font-momo-display mt-2 text-2xl leading-snug text-[#18191B] sm:text-4xl">
                Model Card &amp; <span className="text-[#A50064]">Kiến trúc AWS Cloud</span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">{COMPETITION.summary}</p>
              <div className="mt-2 text-xs font-semibold text-[#6B7280]">
                {COMPETITION.affiliation}
              </div>
            </div>

            <button
              type="button"
              onClick={onTryLab}
              className="momo-btn-primary inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-6 text-sm font-bold"
            >
              <span>Mở Phòng Lab AI</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Running Model Card */}
        <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#A50064]">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#D82D8B]">Thông số mô hình đang chạy</div>
                <h2 className="font-momo-display text-lg text-[#18191B]">
                  {meta?.detector.backend === 'baseline'
                    ? 'TF-IDF + Logistic Regression (Lõi 1 mặc định)'
                    : meta?.detector.backend || 'Đang tải thông tin mô hình…'}
                </h2>
              </div>
            </div>
            {meta?.detector.revision && (
              <code className="rounded-full bg-[#FFF0F6] px-3 py-1 text-xs font-bold text-[#A50064]">
                {meta.detector.revision}
              </code>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-4">
              <div className="text-xs text-[#6B7280]">Tập huấn luyện (Train)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#18191B]">
                {meta?.detector.registry?.counts?.train ?? '—'}
              </div>
            </div>
            <div className="rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-4">
              <div className="text-xs text-[#6B7280]">Tập thẩm định (Validation)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#18191B]">
                {meta?.detector.registry?.counts?.validation ?? '—'}
              </div>
            </div>
            <div className="rounded-2xl border border-[#F3D5E6] bg-[#FFF5FA] p-4">
              <div className="text-xs text-[#A50064]">Tập kiểm thử tách biệt (Test)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#A50064]">
                {meta?.detector.registry?.counts?.test ?? '—'}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#BFDBFE] bg-[#F0F7FF] px-4 py-3 text-xs leading-relaxed text-[#1E40AF]">
            Bộ dữ liệu phát triển có kiểm toán nguồn gốc (bao gồm 5.000 mẫu tiếng Việt cho nghiên
            cứu Transformer v3). Các chỉ số dưới đây phản ánh kết quả đo trung thực trên tập test đã
            tách của dự án.
          </div>
        </section>

        {/* Evaluation Metrics Table */}
        {meta?.evaluation && (
          <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs">
            <div className="mb-4">
              <h2 className="font-momo-display text-xl text-[#18191B]">
                Đánh giá thực tế trên tập Test
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Độ trễ phân vị p95:{' '}
                <strong className="text-[#A50064]">{meta.evaluation.latency_ms.p95} ms</strong>
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAECEF] text-[11px] font-bold tracking-wider text-[#71717A] uppercase">
                    <th className="py-2.5 pr-3">Nhóm ngôn ngữ</th>
                    <th className="py-2.5 pr-3 text-right">Số mẫu</th>
                    <th className="py-2.5 pr-3 text-right">Precision</th>
                    <th className="py-2.5 pr-3 text-right">Recall</th>
                    <th className="py-2.5 pr-3">F1 Score</th>
                    <th className="py-2.5 text-right">Chặn nhầm (FPR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {evalRows.map(([key, m]) => (
                    <tr key={key} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 pr-3 font-bold text-[#18191B]">
                        {key === 'overall' ? 'Tổng thể (Overall)' : key.toUpperCase()}
                      </td>
                      <td className="tnum py-3 pr-3 text-right text-[#4B5563]">{m.n}</td>
                      <td className="tnum py-3 pr-3 text-right text-[#18191B]">
                        {(m.precision * 100).toFixed(1)}%
                      </td>
                      <td className="tnum py-3 pr-3 text-right text-[#18191B]">
                        {(m.recall * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex min-w-[140px] items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F3F4F6]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#D82D8B]"
                              style={{ width: `${Math.round(m.f1 * 100)}%` }}
                            />
                          </div>
                          <span className="tnum text-xs font-bold text-[#A50064]">
                            {(m.f1 * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="tnum py-3 text-right font-bold text-[#047857]">
                        {(m.fpr * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* AWS 3-Environment Roadmap */}
        <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0F7FF] text-[#1D4ED8]">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-momo-display text-xl text-[#18191B]">
                Lộ trình triển khai AWS Cloud (Terraform IaC)
              </h2>
              <p className="text-xs text-[#6B7280]">
                React + Vite đóng gói tĩnh lên S3 + CloudFront OAC, đồng bộ cả 3 môi trường dev /
                staging / prod.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {AWS_ROADMAP.map((tier) => (
              <div
                key={tier.env}
                className={
                  'rounded-2xl border p-5 ' +
                  (tier.highlight
                    ? 'border-[#F3B6D5] bg-[#FFF5FA]'
                    : 'border-[#EAECEF] bg-[#F8F9FB]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#A50064]">{tier.env}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-[#4B5563] ring-1 ring-[#EAECEF]">
                    {tier.region}
                  </span>
                </div>
                <div className="font-momo-display mt-2 text-lg text-[#18191B]">{tier.cost}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">{tier.stack}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Security Pillars + 5 Research References */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#D82D8B]" />
              <h2 className="font-momo-display text-lg text-[#18191B]">
                4 trụ cột kiến trúc bảo mật
              </h2>
            </div>
            <div className="space-y-3">
              {SECURITY_PILLARS.map((p) => (
                <div
                  key={p.step}
                  className="rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#A50064]">{p.tag}</span>
                    <span className="font-mono text-[#71717A]">{p.step}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#18191B]">{p.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{p.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[#EAECEF] bg-white p-6 shadow-2xs lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
              <h2 className="font-momo-display text-lg text-[#18191B]">
                Nền tảng nghiên cứu tham chiếu
              </h2>
            </div>
            <div className="divide-y divide-[#EAECEF]">
              {RESEARCH_PAPERS.map((paper) => (
                <div key={paper.name} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A50064] hover:text-[#D82D8B] hover:underline"
                    >
                      <span>
                        {paper.name} ({paper.year})
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <span className="font-mono text-[11px] text-[#71717A]">{paper.venue}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{paper.summary}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
