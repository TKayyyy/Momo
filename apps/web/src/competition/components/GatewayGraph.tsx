import React, { useState } from 'react'
import type { PillarId } from '../data/competition'

const DETAILS: Record<PillarId, string> = {
  ai: 'Lõi 1 ML tự train (10.000 mẫu VI/EN) phân loại BENIGN / SUSPICIOUS / ABSTAIN trước khi định tuyến.',
  camel: 'CaMeL tách Planner (chỉ thấy yêu cầu chủ ví) khỏi Reader (chỉ đọc dữ liệu BENIGN, không công cụ).',
  control: 'Lõi 2 Tất định kiểm tra whitelist 4 công cụ & đối chiếu nguồn gốc từng tham số hóa đơn (ROPE/Progent).',
  ledger: 'Chủ ví xác nhận 1 lần qua băm SHA-256 (TTL 5 phút) trước khi ghi sổ cái ACID & Audit Trail.',
}

export function GatewayGraph({ onSelect }: { onSelect?: (id: PillarId) => void }) {
  const [active, setActive] = useState<PillarId | null>(null)

  const bind = (id: PillarId) => ({
    onMouseEnter: () => setActive(id),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(id),
    onBlur: () => setActive(null),
    onClick: () => onSelect?.(id),
  })

  return (
    <div className="gateway-graph-wrap">
      <svg
        className="graph"
        data-hl={active || undefined}
        viewBox="0 0 560 440"
        role="img"
        aria-label="Sơ đồ 4 trụ cột bảo vệ của FinTrust AI Security Gateway"
      >
        <g className="graph-links">
          <line className="l-ai" x1="120" y1="88" x2="280" y2="220" />
          <line className="l-camel" x1="440" y1="88" x2="280" y2="220" />
          <line className="l-control" x1="120" y1="352" x2="280" y2="220" />
          <line className="l-ledger" x1="440" y1="352" x2="280" y2="220" />
          <line className="l-ai l-camel" x1="212" y1="88" x2="348" y2="88" strokeDasharray="4 4" />
          <line className="l-control l-ledger" x1="212" y1="352" x2="348" y2="352" strokeDasharray="4 4" />
        </g>

        {/* Central Gateway Hub */}
        <g className="graph-hub">
          <circle className="hub-ring" cx="280" cy="220" r="64" />
          <circle className="hub-core" cx="280" cy="220" r="50" />
          <text x="280" y="214" textAnchor="middle" className="hub-title">FINTRUST</text>
          <text x="280" y="233" textAnchor="middle" className="hub-sub">SECURITY GATEWAY</text>
        </g>

        {/* Node 1: AI Core (MoMo Magenta) */}
        <g className="node-float" style={{ '--i': 0 } as React.CSSProperties}>
          <g className="graph-node node-ai" tabIndex={0} role="button" {...bind('ai')}>
            <rect x="26" y="48" width="188" height="82" rx="12" />
            <circle className="badge-ripple" cx="120" cy="48" r="24" />
            <circle className="badge-dot" cx="120" cy="48" r="24" />
            <svg x="106" y="34" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3 4.5 6.2v5.6c0 4.9 3.2 8.7 7.5 10.2 4.3-1.5 7.5-5.3 7.5-10.2V6.2L12 3Z" />
              <path className="sig" d="m9.2 12.2 2 2 3.8-4.2" />
            </svg>
            <text x="120" y="92" textAnchor="middle" className="node-title">Lõi 1 · Semantic ML</text>
            <text x="120" y="112" textAnchor="middle" className="node-sub">10.000 mẫu VI / EN</text>
          </g>
        </g>

        {/* Node 2: CaMeL Isolation (UIT Deep Blue) */}
        <g className="node-float" style={{ '--i': 1 } as React.CSSProperties}>
          <g className="graph-node node-camel" tabIndex={0} role="button" {...bind('camel')}>
            <rect x="346" y="48" width="188" height="82" rx="12" />
            <circle className="badge-ripple" cx="440" cy="48" r="24" />
            <circle className="badge-dot" cx="440" cy="48" r="24" />
            <svg x="426" y="34" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3.5" y="5" width="7" height="14" rx="2" />
              <rect x="13.5" y="5" width="7" height="14" rx="2" />
              <path className="sig" d="M10.5 12h3" />
            </svg>
            <text x="440" y="92" textAnchor="middle" className="node-title">CaMeL Isolation</text>
            <text x="440" y="112" textAnchor="middle" className="node-sub">Planner &amp; Reader tách biệt</text>
          </g>
        </g>

        {/* Node 3: Deterministic Control (Teal) */}
        <g className="node-float" style={{ '--i': 2 } as React.CSSProperties}>
          <g className="graph-node node-control" tabIndex={0} role="button" {...bind('control')}>
            <rect x="26" y="312" width="188" height="82" rx="12" />
            <circle className="badge-ripple" cx="120" cy="312" r="24" />
            <circle className="badge-dot" cx="120" cy="312" r="24" />
            <svg x="106" y="298" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="11" width="14" height="10" rx="2.5" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <text x="120" y="356" textAnchor="middle" className="node-title">Lõi 2 · Provenance</text>
            <text x="120" y="376" textAnchor="middle" className="node-sub">Whitelist &amp; nguồn tham số</text>
          </g>
        </g>

        {/* Node 4: HITL + ACID Ledger (Amber) */}
        <g className="node-float" style={{ '--i': 3 } as React.CSSProperties}>
          <g className="graph-node node-ledger" tabIndex={0} role="button" {...bind('ledger')}>
            <rect x="346" y="312" width="188" height="82" rx="12" />
            <circle className="badge-ripple" cx="440" cy="312" r="24" />
            <circle className="badge-dot" cx="440" cy="312" r="24" />
            <svg x="426" y="298" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" />
              <circle cx="16.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
            </svg>
            <text x="440" y="356" textAnchor="middle" className="node-title">HITL &amp; Sổ cái ACID</text>
            <text x="440" y="376" textAnchor="middle" className="node-sub">SHA-256 1 lần · Idempotent</text>
          </g>
        </g>
      </svg>

      <div className="graph-caption" aria-live="polite">
        <span className="graph-caption-dot" />
        <span>{active ? DETAILS[active] : 'Di chuột vào từng khối trụ cột để xem cơ chế phòng thủ đa lớp của FinTrust AI.'}</span>
      </div>
    </div>
  )
}
