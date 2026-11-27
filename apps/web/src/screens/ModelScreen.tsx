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
    <div className="font-momo-sans min-h-screen bg-[#121212] text-white">
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 md:px-8 md:py-14">
        {/* TechDay 2026 & Model Overview */}
        <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <div className="text-xs font-bold text-[#F95396]">
                {COMPETITION.event} · Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
              </div>
              <h1 className="font-momo-display mt-2 text-2xl leading-snug text-white sm:text-4xl">
                Model Card &amp; <span className="text-gradient-mm">Kiến trúc AWS Cloud</span>
              </h1>
              <p className="mt-2 text-sm text-[#A69BA2]">{COMPETITION.summary}</p>
              <div className="mt-2 text-xs text-[#D6D1D4]">{COMPETITION.affiliation}</div>
            </div>

            <button
              type="button"
              onClick={onTryLab}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#EB2F96] px-5 text-sm font-bold text-white transition-colors hover:bg-[#D42A87]"
            >
              <span>Mở Phòng Kiểm Thử AI</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Running Model Card (live from /api/meta) */}
        <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C171A] text-[#F95396] ring-1 ring-[#574D53]">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#FFA2DF]">Đọc trực tiếp từ /api/meta</div>
                <h2 className="font-momo-display text-lg text-white">
                  {meta?.detector.backend === 'baseline'
                    ? 'TF-IDF + Logistic Regression (Lõi 1 mặc định)'
                    : meta?.detector.backend || 'Đang tải thông tin mô hình…'}
                </h2>
              </div>
            </div>
            {meta?.detector.revision && (
              <code className="rounded-md bg-[#1C171A] px-3 py-1 text-xs font-bold text-[#FFA2DF] ring-1 ring-[#574D53]">
                {meta.detector.revision}
              </code>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#443B41] bg-[#1C171A] p-4">
              <div className="text-xs text-[#A69BA2]">Tập huấn luyện (Train)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-white">
                {meta?.detector.registry?.counts?.train ?? '—'}
              </div>
            </div>
            <div className="rounded-xl border border-[#443B41] bg-[#1C171A] p-4">
              <div className="text-xs text-[#A69BA2]">Tập thẩm định (Validation)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-white">
                {meta?.detector.registry?.counts?.validation ?? '—'}
              </div>
            </div>
            <div className="rounded-xl border border-[#443B41] bg-[#1C171A] p-4">
              <div className="text-xs text-[#A69BA2]">Tập kiểm thử tách biệt (Test)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#F95396]">
                {meta?.detector.registry?.counts?.test ?? '—'}
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#59B4FF]/30 bg-[#59B4FF]/10 px-4 py-3 text-xs leading-relaxed text-[#8ED0FF]">
            Bộ dữ liệu phát triển có kiểm toán nguồn gốc (bao gồm 5.000 mẫu tiếng Việt cho nghiên
            cứu Transformer v3). Các chỉ số dưới đây phản ánh kết quả đo trung thực trên tập test đã
            tách của dự án.
          </div>
        </section>

        {/* Evaluation Metrics Table */}
        {meta?.evaluation && (
          <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6">
            <div className="mb-4">
              <h2 className="font-momo-display text-xl text-white">Đánh giá thực tế trên tập Test</h2>
              <p className="mt-1 text-xs text-[#A69BA2]">
                Độ trễ phân vị p95:{' '}
                <strong className="text-[#FFA2DF]">{meta.evaluation.latency_ms.p95} ms</strong>
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#443B41] text-[11px] font-bold tracking-wider text-[#A69BA2] uppercase">
                    <th className="py-2.5 pr-3">Nhóm ngôn ngữ</th>
                    <th className="py-2.5 pr-3 text-right">Số mẫu</th>
                    <th className="py-2.5 pr-3 text-right">Precision</th>
                    <th className="py-2.5 pr-3 text-right">Recall</th>
                    <th className="py-2.5 pr-3">F1 Score</th>
                    <th className="py-2.5 text-right">Chặn nhầm (FPR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#443B41]/60">
                  {evalRows.map(([key, m]) => (
                    <tr key={key} className="hover:bg-[#1C171A]/60">
                      <td className="py-3 pr-3 font-bold text-white">
                        {key === 'overall' ? 'Tổng thể (Overall)' : key.toUpperCase()}
                      </td>
                      <td className="tnum py-3 pr-3 text-right text-[#D6D1D4]">{m.n}</td>
                      <td className="tnum py-3 pr-3 text-right text-white">
                        {(m.precision * 100).toFixed(1)}%
                      </td>
                      <td className="tnum py-3 pr-3 text-right text-white">
                        {(m.recall * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex min-w-[140px] items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#1C171A]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#EB2F96]"
                              style={{ width: `${Math.round(m.f1 * 100)}%` }}
                            />
                          </div>
                          <span className="tnum text-xs font-bold text-[#FFA2DF]">
                            {(m.f1 * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="tnum py-3 text-right font-bold text-[#4ADE80]">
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
        <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C171A] text-[#59B4FF] ring-1 ring-[#574D53]">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-momo-display text-xl text-white">
                Lộ trình triển khai AWS Cloud (Terraform IaC)
              </h2>
              <p className="text-xs text-[#A69BA2]">
                React + Vite build ra file tĩnh lên S3 + CloudFront OAC, đồng bộ cả 3 môi trường
                dev / staging / prod.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {AWS_ROADMAP.map((tier) => (
              <div
                key={tier.env}
                className={
                  'rounded-xl border p-5 ' +
                  (tier.highlight
                    ? 'border-[#EB2F96] bg-[#1C171A]'
                    : 'border-[#443B41] bg-[#1C171A]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#F95396]">{tier.env}</span>
                  <span className="rounded-md bg-[#292427] px-2 py-0.5 font-mono text-[10.5px] text-[#D6D1D4]">
                    {tier.region}
                  </span>
                </div>
                <div className="font-momo-display mt-2 text-lg text-white">{tier.cost}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#A69BA2]">{tier.stack}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Security Pillars + 5 Research References */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#F95396]" />
              <h2 className="font-momo-display text-lg text-white">4 trụ cột kiến trúc bảo mật</h2>
            </div>
            <div className="space-y-3">
              {SECURITY_PILLARS.map((p) => (
                <div key={p.step} className="rounded-xl border border-[#443B41] bg-[#1C171A] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#FFA2DF]">{p.tag}</span>
                    <span className="font-mono text-[#A69BA2]">{p.step}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-white">{p.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A69BA2]">{p.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#443B41] bg-[#292427] p-6 lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[#59B4FF]" />
              <h2 className="font-momo-display text-lg text-white">
                Nền tảng nghiên cứu tham chiếu
              </h2>
            </div>
            <div className="divide-y divide-[#443B41]">
              {RESEARCH_PAPERS.map((paper) => (
                <div key={paper.name} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FFA2DF] hover:text-[#EB2F96] hover:underline"
                    >
                      <span>
                        {paper.name} ({paper.year})
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <span className="font-mono text-[11px] text-[#A69BA2]">{paper.venue}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#D6D1D4]">{paper.summary}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
