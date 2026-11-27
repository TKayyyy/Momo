import React from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Cloud,
  Cpu,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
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
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 py-8 sm:px-6">
      {/* MoMo TechDay 2026 Spotlight Banner */}
      <section className="momo-hero-bg overflow-hidden rounded-[28px] border border-[#FECCED] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#A50064] ring-1 ring-[#FECCED]">
              <Award className="h-3.5 w-3.5" />
              <span>{COMPETITION.event}</span>
              <span className="h-1 w-1 rounded-full bg-[#EB2F96]" />
              <span>Đội {COMPETITION.teamName} ({COMPETITION.teamCode})</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-[#18191B] sm:text-3xl">
              {COMPETITION.heroHeadline} · Model Card &amp; Kiến trúc AWS
            </h1>
            <p className="mt-1.5 text-sm font-bold text-[#A50064]">
              Chủ đề cuộc thi: “{COMPETITION.theme}”
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#494B50]">{COMPETITION.summary}</p>
            <div className="mt-3 text-xs font-semibold text-[#61646B]">{COMPETITION.affiliation}</div>
          </div>

          <button
            type="button"
            onClick={onTryLab}
            className="momo-btn-grad inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#A50064]/20 transition hover:-translate-y-0.5"
          >
            <Sparkles className="h-4 w-4" />
            <span>Mở Phòng kiểm thử AI</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Running Model Card (live from /api/meta) */}
      <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FEF1F9] text-[#A50064]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold tracking-wider text-[#A50064] uppercase">
                Model Card · Đọc trực tiếp từ /api/meta
              </div>
              <h2 className="text-lg font-extrabold text-[#18191B]">
                {meta?.detector.backend === 'baseline'
                  ? 'TF-IDF + Logistic Regression (Lõi 1 mặc định)'
                  : meta?.detector.backend || 'Đang tải thông tin mô hình…'}
              </h2>
            </div>
          </div>
          {meta?.detector.revision && (
            <code className="rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-bold text-[#A50064] ring-1 ring-[#FECCED]">
              {meta.detector.revision}
            </code>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-4">
            <div className="text-xs font-semibold text-[#61646B]">Tập huấn luyện (Train)</div>
            <div className="tnum mt-1 text-2xl font-extrabold text-[#18191B]">
              {meta?.detector.registry?.counts?.train ?? '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-4">
            <div className="text-xs font-semibold text-[#61646B]">Tập thẩm định (Validation)</div>
            <div className="tnum mt-1 text-2xl font-extrabold text-[#18191B]">
              {meta?.detector.registry?.counts?.validation ?? '—'}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-4">
            <div className="text-xs font-semibold text-[#61646B]">Tập kiểm thử tách biệt (Test)</div>
            <div className="tnum mt-1 text-2xl font-extrabold text-[#A50064]">
              {meta?.detector.registry?.counts?.test ?? '—'}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-[#BCE1FF] bg-[#EEF8FF] px-4 py-3 text-xs leading-relaxed text-[#145EE1]">
          Bộ dữ liệu phát triển có kiểm toán nguồn gốc (bao gồm 5.000 mẫu tiếng Việt cho nghiên cứu Transformer v3). Các chỉ số dưới đây phản ánh kết quả đo trung thực trên tập test đã tách của dự án.
        </div>
      </section>

      {/* Evaluation Metrics Table */}
      {meta?.evaluation && (
        <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#18191B]">Đánh giá thực tế trên tập Test</h2>
              <p className="text-xs text-[#61646B]">
                Độ trễ phân vị p95: <strong className="text-[#A50064]">{meta.evaluation.latency_ms.p95} ms</strong>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E5E7] text-[11px] font-extrabold tracking-wider text-[#797D86] uppercase">
                  <th className="py-2.5 pr-3">Nhóm ngôn ngữ</th>
                  <th className="py-2.5 pr-3 text-right">Số mẫu</th>
                  <th className="py-2.5 pr-3 text-right">Precision</th>
                  <th className="py-2.5 pr-3 text-right">Recall</th>
                  <th className="py-2.5 pr-3">F1 Score</th>
                  <th className="py-2.5 text-right">Chặn nhầm (FPR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F3]">
                {evalRows.map(([key, m]) => (
                  <tr key={key} className="hover:bg-[#FEF1F9]/40">
                    <td className="py-3 pr-3 font-extrabold text-[#18191B]">
                      {key === 'overall' ? 'Tổng thể (Overall)' : key.toUpperCase()}
                    </td>
                    <td className="tnum py-3 pr-3 text-right text-[#494B50]">{m.n}</td>
                    <td className="tnum py-3 pr-3 text-right font-semibold text-[#18191B]">
                      {(m.precision * 100).toFixed(1)}%
                    </td>
                    <td className="tnum py-3 pr-3 text-right font-semibold text-[#18191B]">
                      {(m.recall * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex min-w-[140px] items-center gap-2.5">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F2F2F3]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#9937E6]"
                            style={{ width: `${Math.round(m.f1 * 100)}%` }}
                          />
                        </div>
                        <span className="tnum text-xs font-extrabold text-[#A50064]">
                          {(m.f1 * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="tnum py-3 text-right font-semibold text-[#16A34A]">
                      {(m.fpr * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* AWS 3-Environment Roadmap (matches branch `infra` dev v3 -> staging v1 -> prod v0) */}
      <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF8FF] text-[#1B74F5]">
            <Cloud className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#18191B]">
              Lộ trình triển khai AWS Cloud (Terraform IaC)
            </h2>
            <p className="text-xs text-[#61646B]">
              React + Vite build ra file tĩnh lên S3 + CloudFront OAC, đồng bộ cả 3 môi trường dev / staging / prod.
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
                  ? 'border-[#A50064] bg-[#FEF1F9]/60 ring-1 ring-[#FECCED]'
                  : 'border-[#E4E5E7] bg-[#FAFAFA]')
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#A50064]">{tier.env}</span>
                <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#303236] ring-1 ring-[#E4E5E7]">
                  {tier.region}
                </span>
              </div>
              <div className="mt-2 text-lg font-extrabold text-[#18191B]">{tier.cost}</div>
              <p className="mt-2 text-xs leading-relaxed text-[#494B50]">{tier.stack}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Security Pillars + 5 Research References */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs lg:col-span-6">
          <div className="mb-4 flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#A50064]" />
            <h2 className="text-base font-extrabold text-[#18191B]">4 trụ cột kiến trúc bảo mật</h2>
          </div>
          <div className="space-y-3">
            {SECURITY_PILLARS.map((p) => (
              <div key={p.step} className="rounded-2xl border border-[#E4E5E7] bg-[#FAFAFA] p-3.5">
                <div className="flex items-center justify-between">
                  <span className={'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ' + p.chipBg}>
                    {p.tag}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#94979E]">{p.step}</span>
                </div>
                <h3 className="mt-2 text-sm font-extrabold text-[#18191B]">{p.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#61646B]">{p.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-[#E4E5E7] bg-white p-6 shadow-xs lg:col-span-6">
          <div className="mb-4 flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#1B74F5]" />
            <h2 className="text-base font-extrabold text-[#18191B]">Nền tảng nghiên cứu tham chiếu</h2>
          </div>
          <div className="divide-y divide-[#F2F2F3]">
            {RESEARCH_PAPERS.map((paper) => (
              <div key={paper.name} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={paper.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#A50064] hover:underline"
                  >
                    <span>
                      {paper.name} ({paper.year})
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <span className="font-mono text-[11px] text-[#797D86]">{paper.venue}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#494B50]">{paper.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
