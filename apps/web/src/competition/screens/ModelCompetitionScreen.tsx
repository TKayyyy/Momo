import React from 'react'
import { GatewayGraph } from '../components/GatewayGraph'
import { SparkIcon } from '../components/Icons'
import { COMPETITION, PILLARS, RESEARCH_PAPERS, SCREEN_META } from '../data/competition'
import type { MetaInfo } from '../types'

type Props = {
  meta: MetaInfo | null
  onTryLab: () => void
}

export function ModelCompetitionScreen({ meta, onTryLab }: Props) {
  const evalRows = meta?.evaluation
    ? Object.entries({ overall: meta.evaluation.overall, ...meta.evaluation.by_language })
    : []

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{SCREEN_META.model.eyebrow}</div>
          <h1>Mô hình AI &amp; bài thi MoMo TechDay 2026</h1>
          <p>{SCREEN_META.model.description}</p>
        </div>
      </div>

      {/* MoMo TechDay 2026 Showcase Hero (uitiot.vn radial editorial style) */}
      <section className="competition-hero">
        <div className="competition-grid">
          <div>
            <div className="eyebrow-pill">
              <SparkIcon size={13} />
              <span>{COMPETITION.event.toUpperCase()}</span>
              <span className="dot-sep" />
              <span>ĐỘI {COMPETITION.teamName.toUpperCase()} ({COMPETITION.teamCode})</span>
            </div>

            <h2 className="comp-title">{COMPETITION.tagline}</h2>
            <p className="comp-theme">Chủ đề cuộc thi: “{COMPETITION.theme}”</p>
            <p className="comp-desc">{COMPETITION.summary}</p>

            <div className="comp-meta-grid">
              <div>
                <span>Đơn vị</span>
                <strong>{COMPETITION.affiliation}</strong>
              </div>
              <div>
                <span>Kiến trúc AWS đề xuất</span>
                <strong>Stage 1 · Serverless → Stage 2 · Container → Stage 3 · Enterprise</strong>
              </div>
            </div>

            <div className="actions">
              <button className="primary" onClick={onTryLab}>
                Trải nghiệm ngay trong Phòng kiểm thử →
              </button>
            </div>
          </div>

          <GatewayGraph />
        </div>
      </section>

      {/* 4 Architecture Pillar Cards (uitiot.vn 4px top border + soft mat tints) */}
      <section className="pillars-block">
        <div className="section-head">
          <h2>Bốn trụ cột bảo vệ của FINTRUST AI</h2>
          <p>
            AI chấm nội dung bên ngoài. Backend kiểm tra quyền, nguồn tham số và xác nhận của chủ ví trước khi ghi giao dịch vào ví giả lập.
          </p>
        </div>

        <div className="pillar-list">
          {PILLARS.map((pillar) => (
            <article className={'pillar-card pillar-' + pillar.id} key={pillar.id}>
              <div className="pillar-mat">
                <span className="pillar-code">{pillar.code}</span>
                <h3>{pillar.title}</h3>
                <p className="pillar-sub">{pillar.subtitle}</p>
              </div>
              <p className="pillar-desc">{pillar.description}</p>
              <ul className="pillar-bullets">
                {pillar.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Running Model Card (live from /api/meta) */}
      <section className="panel panel-momo">
        <div className="section-head-inline">
          <div>
            <div className="eyebrow">MÔ HÌNH ĐANG CHẠY · DỮ LIỆU TỪ BACKEND</div>
            <h2>
              {meta?.detector.backend === 'baseline'
                ? 'TF-IDF + Logistic Regression (Lõi 1 mặc định)'
                : meta?.detector.backend || 'Đang tải thông tin mô hình…'}
            </h2>
          </div>
          {meta?.detector.revision && <code className="rev-pill">{meta.detector.revision}</code>}
        </div>

        <div className="model-facts">
          <div>
            <span>Tập huấn luyện (Train)</span>
            <strong>{meta?.detector.registry?.counts?.train ?? '—'}</strong>
          </div>
          <div>
            <span>Tập thẩm định (Validation)</span>
            <strong>{meta?.detector.registry?.counts?.validation ?? '—'}</strong>
          </div>
          <div>
            <span>Tập kiểm thử tách biệt (Test)</span>
            <strong>{meta?.detector.registry?.counts?.test ?? '—'}</strong>
          </div>
        </div>

        <div className="notice">
          FINTRUST V7 là mô hình nghiên cứu mới nhất, chạy riêng với checkpoint neural.{' '}
          <a href="https://github.com/TKayyyy/Momo/blob/main/README_REPORT.md">Đọc báo cáo V7</a>.
          Các chỉ số dưới
          đây phản ánh kết quả đo thực tế trên tập test của dự án, không thay thế cho kiểm định trên dữ liệu ngân hàng thực.
        </div>
      </section>

      {/* Evaluation Metrics Table */}
      {meta?.evaluation && (
        <section className="panel panel-blue ledger-panel">
          <div className="section-head-inline">
            <div>
              <h2>Kết quả đánh giá trên tập Test đã tách</h2>
              <p className="panel-sub">
                Độ trễ phân vị p95 trên máy đánh giá: <strong>{meta.evaluation.latency_ms.p95} ms</strong>
              </p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nhóm đánh giá</th>
                  <th className="num-col">Số mẫu</th>
                  <th className="num-col">Precision</th>
                  <th className="num-col">Recall</th>
                  <th>F1 Score</th>
                  <th className="num-col">Tỉ lệ chặn nhầm (FPR)</th>
                </tr>
              </thead>
              <tbody>
                {evalRows.map(([key, m]) => (
                  <tr key={key}>
                    <td>
                      <strong className="row-title">{key === 'overall' ? 'Tổng thể (Overall)' : key.toUpperCase()}</strong>
                    </td>
                    <td className="num-col">{m.n}</td>
                    <td className="num-col">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="num-col">{(m.recall * 100).toFixed(1)}%</td>
                    <td>
                      <div className="f1-cell">
                        <span className="f1-bar">
                          <i style={{ width: Math.round(m.f1 * 100) + '%' }} />
                        </span>
                        <strong>{(m.f1 * 100).toFixed(1)}%</strong>
                      </div>
                    </td>
                    <td className="num-col">{(m.fpr * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Research References (uitiot.vn editorial list) */}
      <section className="panel ledger-panel">
        <div className="section-head-inline">
          <div>
            <h2>Nền tảng nghiên cứu tham chiếu</h2>
            <p className="panel-sub">Các công trình học thuật định hình kiến trúc phòng thủ đa lớp của FINTRUST AI</p>
          </div>
        </div>

        <div className="research-list">
          {RESEARCH_PAPERS.map((paper) => (
            <div className="research-row" key={paper.name}>
              <a href={paper.url} target="_blank" rel="noreferrer">
                {paper.name} <small>({paper.year})</small>
              </a>
              <span>{paper.summary}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
