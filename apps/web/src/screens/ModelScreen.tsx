import React from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Cloud,
  Cpu,
  ExternalLink,
  Layers,
  ShieldCheck,
} from 'lucide-react'
import { PixelMoneyBand } from '../components/BanknoteSecurityMotifs'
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

/* Exact Ground-Truth Transformer v3 Metrics from models/model-info.json */
const TRANSFORMER_V3_SPLITS = [
  { bucket: 'Toàn bộ tập Test (public-vi-v2)', n: 1401, precision: 98.76, recall: 78.15, f1: 87.25, fpr: 0.56 },
  { bucket: 'Riêng Tiếng Việt (VI)', n: 647, precision: 87.88, recall: 22.31, f1: 35.59, fpr: 0.77 },
  { bucket: 'Tiếng Anh (EN)', n: 377, precision: 94.74, recall: 72.0, f1: 81.82, fpr: 0.28 },
  { bucket: 'Chưa gắn nhãn ngôn ngữ (UND · LLMail)', n: 377, precision: 100.0, recall: 99.15, f1: 99.57, fpr: 0.0 },
]

export function ModelScreen({ meta, onTryLab }: Props) {
  const evalRows = meta?.evaluation
    ? Object.entries({ overall: meta.evaluation.overall, ...meta.evaluation.by_language })
    : []

  return (
    <div className="min-h-screen bg-[#FAF9FA] text-[#1C171A]">
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 md:px-8 md:py-14">
        {/* Whitepaper Header Card */}
        <section className="momo-pink-panel p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <div className="text-xs font-bold text-[#A50064] uppercase">
                {COMPETITION.event} · Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
              </div>
              <h1 className="momo-section-heading mt-2 text-2xl sm:text-4xl">
                Model Card Thực Nghiệm &amp; Kiến trúc AWS Cloud
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#443B41]">
                Công bố minh bạch 100% số liệu thực nghiệm trên cả hai mô hình đã huấn luyện thật:
                bộ phân loại <strong>Baseline TF-IDF + Logistic Regression</strong> đang chạy trực
                tuyến trên CPU và mô hình nghiên cứu <strong>DistilBERT Multilingual v3</strong>{' '}
                (135,3 triệu tham số) trên tập dữ liệu kiểm toán <code>public-vi-v2</code> (10.000
                mẫu).
              </p>
            </div>

            <button
              type="button"
              onClick={onTryLab}
              className="momo-btn-primary inline-flex h-11 shrink-0 items-center gap-2 px-6"
            >
              <span>Mở Lab nâng cao</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <PixelMoneyBand className="mt-6" />
        </section>

        {/* Dataset Provenance Overview (public-vi-v2: 10,000 records) */}
        <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FEF1F9] text-[#A50064]">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#D42A87]">
                  Bộ dữ liệu kiểm toán nguồn gốc · public-vi-v2
                </div>
                <h2 className="momo-card-title">
                  10.000 bản ghi đối chiếu SHA-256 (0 mẫu tự sinh bởi FinTrust)
                </h2>
              </div>
            </div>
            <code className="rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-bold text-[#A50064]">
              5.000 VI · 2.490 EN · 2.510 UND
            </code>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] p-4">
              <div className="text-xs text-[#574D53]">Tập huấn luyện (Train)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#1C171A]">7.074</div>
              <div className="mt-0.5 text-[11px] text-[#574D53]">
                3.582 mẫu Tiếng Việt (696 tấn công)
              </div>
            </div>
            <div className="rounded-2xl border border-[#E7E4E6] bg-[#FAF9FA] p-4">
              <div className="text-xs text-[#574D53]">Tập thẩm định (Validation)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#1C171A]">1.525</div>
              <div className="mt-0.5 text-[11px] text-[#574D53]">
                771 mẫu Tiếng Việt · Chọn ngưỡng FPR 1%
              </div>
            </div>
            <div className="momo-pink-panel p-4">
              <div className="text-xs font-bold text-[#A50064]">Tập kiểm thử tách biệt (Test)</div>
              <div className="font-momo-display tnum mt-1 text-3xl text-[#A50064]">1.401</div>
              <div className="mt-0.5 text-[11px] text-[#443B41]">
                647 mẫu Tiếng Việt (517 lành tính · 130 tấn công)
              </div>
            </div>
          </div>
        </section>

        {/* Research Model Card: Transformer v3 (DistilBERT Multilingual) */}
        <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#A50064] uppercase">
                Mô hình Nghiên cứu Mới Nhất · DistilBERT Multilingual Cased (135,3M tham số)
              </div>
              <h2 className="momo-section-heading mt-1">
                Kết quả Transformer v3 trên 1.401 mẫu Test (public-vi-v2)
              </h2>
            </div>
            <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-xs font-bold text-[#B45309]">
              Trạng thái: Research-Only (Chưa bật làm lớp chặn độc lập)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7E4E6] text-[11px] font-bold tracking-wider text-[#574D53] uppercase">
                  <th className="py-2.5 pr-3">Phân tập đánh giá</th>
                  <th className="py-2.5 pr-3 text-right">Số mẫu</th>
                  <th className="py-2.5 pr-3 text-right">Precision</th>
                  <th className="py-2.5 pr-3 text-right">Recall</th>
                  <th className="py-2.5 pr-3">F1 Score</th>
                  <th className="py-2.5 text-right">Chặn nhầm (FPR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F4F5]">
                {TRANSFORMER_V3_SPLITS.map((row) => (
                  <tr key={row.bucket} className="hover:bg-[#FAF9FA]">
                    <td className="py-3 pr-3 font-bold text-[#1C171A]">{row.bucket}</td>
                    <td className="tnum py-3 pr-3 text-right text-[#443B41]">{row.n}</td>
                    <td className="tnum py-3 pr-3 text-right text-[#1C171A]">
                      {row.precision.toFixed(2)}%
                    </td>
                    <td className="tnum py-3 pr-3 text-right text-[#1C171A]">
                      {row.recall.toFixed(2)}%
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex min-w-[140px] items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F5F4F5]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#D42A87]"
                            style={{ width: `${Math.round(row.f1)}%` }}
                          />
                        </div>
                        <span className="tnum text-xs font-bold text-[#A50064]">
                          {row.f1.toFixed(2)}%
                        </span>
                      </div>
                    </td>
                    <td className="tnum py-3 text-right font-bold text-[#047857]">
                      {row.fpr.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#FECCED] bg-[#FFF0F7] p-4 text-xs leading-relaxed text-[#443B41]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A50064]" />
            <span>
              <strong>Ý nghĩa kiến trúc cốt lõi:</strong> Dù v3 đã nâng Recall tiếng Việt gấp 10 lần
              so với v2 (<code>2,31% → 22,31%</code>, giữ FPR thấp <code>0,77%</code>), mô hình vẫn
              bỏ sót <code>101/130</code> mẫu tấn công tiếng Việt tinh vi. Thực nghiệm trung thực này
              chứng minh vì sao <strong>không bao giờ được giao quyền thanh toán cho riêng 1 lớp ML</strong>{' '}
              — mọi giao dịch bắt buộc phải đi qua <strong>Lõi 2 Tất định (Provenance + HITL SHA-256)</strong>.
            </span>
          </div>
        </section>

        {/* Running Application Default Model Card (Baseline CPU) */}
        <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FEF1F9] text-[#A50064]">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#D42A87]">
                  Mô hình Mặc định Đang Chạy Trực Tuyến (CPU Runtime)
                </div>
                <h2 className="momo-card-title">
                  {meta?.detector.backend === 'baseline'
                    ? 'TF-IDF (Word + Char N-gram) + Logistic Regression'
                    : meta?.detector.backend || 'Đang tải thông tin mô hình…'}
                </h2>
              </div>
            </div>
            {meta?.detector.revision && (
              <code className="rounded-full bg-[#FEF1F9] px-3 py-1 text-xs font-bold text-[#A50064]">
                {meta.detector.revision}
              </code>
            )}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#443B41]">
            Đóng gói gọn nhẹ chạy trực tiếp trên CPU với độ trễ{' '}
            <strong>
              p50 {meta?.evaluation?.latency_ms?.p50 ?? 11.72} ms / p95{' '}
              {meta?.evaluation?.latency_ms?.p95 ?? 33.33} ms
            </strong>
            . Bảng dưới đây hiển thị số liệu đo trực tiếp từ <code>evaluation/reports/detection.json</code>{' '}
            của phiên bản baseline đóng gói (754 mẫu v1; FPR trên FinQA cao do ngữ cảnh báo cáo tài
            chính dài mang nhãn weak-negative):
          </p>

          {evalRows.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E7E4E6] text-[11px] font-bold tracking-wider text-[#574D53] uppercase">
                    <th className="py-2.5 pr-3">Nhóm ngôn ngữ (Baseline v1)</th>
                    <th className="py-2.5 pr-3 text-right">Số mẫu</th>
                    <th className="py-2.5 pr-3 text-right">Precision</th>
                    <th className="py-2.5 pr-3 text-right">Recall</th>
                    <th className="py-2.5 pr-3">F1 Score</th>
                    <th className="py-2.5 text-right">FPR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F4F5]">
                  {evalRows.map(([key, m]) => (
                    <tr key={key} className="hover:bg-[#FAF9FA]">
                      <td className="py-3 pr-3 font-bold text-[#1C171A]">
                        {key === 'overall' ? 'Tổng thể (754 mẫu v1)' : key.toUpperCase()}
                      </td>
                      <td className="tnum py-3 pr-3 text-right text-[#443B41]">{m.n}</td>
                      <td className="tnum py-3 pr-3 text-right text-[#1C171A]">
                        {(m.precision * 100).toFixed(1)}%
                      </td>
                      <td className="tnum py-3 pr-3 text-right text-[#1C171A]">
                        {(m.recall * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex min-w-[140px] items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F5F4F5]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#A50064] to-[#D42A87]"
                              style={{ width: `${Math.round(m.f1 * 100)}%` }}
                            />
                          </div>
                          <span className="tnum text-xs font-bold text-[#A50064]">
                            {(m.f1 * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="tnum py-3 text-right font-semibold text-[#574D53]">
                        {(m.fpr * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* AWS 3-Environment Roadmap */}
        <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FEF1F9] text-[#D42A87]">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="momo-section-heading">
                Lộ trình triển khai AWS Cloud (Terraform IaC)
              </h2>
              <p className="text-xs text-[#574D53]">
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
                    ? 'border-[#FECCED] bg-[#FEF1F9]'
                    : 'border-[#E7E4E6] bg-[#FAF9FA]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#A50064]">{tier.env}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-[#574D53] ring-1 ring-[#E7E4E6]">
                    {tier.region}
                  </span>
                </div>
                <div className="font-momo-display mt-2 text-lg text-[#1C171A]">{tier.cost}</div>
                <p className="mt-2 text-xs leading-relaxed text-[#443B41]">{tier.stack}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Security Pillars + 5 Research References */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6 lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#D42A87]" />
              <h2 className="momo-card-title text-[#D42A87]">4 trụ cột kiến trúc bảo mật</h2>
            </div>
            <div className="space-y-3">
              {SECURITY_PILLARS.map((p) => (
                <div key={p.step} className="momo-pink-panel p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#A50064]">{p.tag}</span>
                    <span className="font-mono text-[#574D53]">{p.step}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#1C171A]">{p.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#443B41]">{p.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[24px] border border-[#E7E4E6] bg-white p-6 lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-[#A50064]" />
              <h2 className="momo-card-title text-[#D42A87]">Nền tảng nghiên cứu tham chiếu</h2>
            </div>
            <div className="divide-y divide-[#E7E4E6]">
              {RESEARCH_PAPERS.map((paper) => (
                <div key={paper.name} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={paper.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#CB0B6F] hover:text-[#A50064] hover:underline"
                    >
                      <span>
                        {paper.name} ({paper.year})
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <span className="font-mono text-[11px] text-[#574D53]">{paper.venue}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#443B41]">{paper.summary}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
