import React from 'react'
import { COMPETITION } from '../data/competition'
import { GatewayGraph } from '../components/GatewayGraph'
import { BrandMark, LockIcon, SparkIcon } from '../components/Icons'

type Props = {
  username: string
  password: string
  busy: boolean
  error: string
  onUsernameChange: (v: string) => void
  onPasswordChange: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
}

export function LoginScreen({
  username,
  password,
  busy,
  error,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
}: Props) {
  function quickPick(acct: 'demo' | 'linh') {
    onUsernameChange(acct)
    onPasswordChange('FinTrustDemo!2026')
  }

  return (
    <div className="login-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <BrandMark />
            <div className="brand-copy">
              <span className="brand-name">
                FINTRUST<span className="brand-ai"> AI</span>
              </span>
              <span className="brand-sub">Financial Agent Security Gateway</span>
            </div>
          </div>
          <div className="competition-chip">
            <SparkIcon size={14} />
            <span>
              <strong>{COMPETITION.event}</strong> · Đội {COMPETITION.teamName} ({COMPETITION.teamCode})
            </span>
          </div>
        </div>
      </header>

      <main className="login-hero">
        <div className="container login-grid">
          <section className="login-story">
            <div className="eyebrow-pill">
              <span>{COMPETITION.event.toUpperCase()}</span>
              <span className="dot-sep" />
              <span>{COMPETITION.theme}</span>
            </div>

            <h1>
              Hiểu nội dung.
              <br />
              <span className="accent-text">Kiểm soát hành động.</span>
            </h1>

            <p className="hero-lead">{COMPETITION.summary}</p>

            <div className="login-pillars-strip">
              <span className="pill-tag pill-momo">Lõi 1 · ML tự train (10.000 mẫu VI/EN)</span>
              <span className="pill-tag pill-blue">CaMeL · Hai ngữ cảnh cách ly</span>
              <span className="pill-tag pill-teal">Lõi 2 · Provenance &amp; HITL ACID</span>
            </div>

            <GatewayGraph />
          </section>

          <section className="login-card-col">
            <div className="login-card">
              <div className="eyebrow">CỔNG TRẢI NGHIỆM SANDBOX</div>
              <h2>Đăng nhập môi trường thử</h2>
              <p className="muted-lead">
                Kiểm thử trực tiếp kịch bản thanh toán hợp lệ và tấn công Indirect Prompt Injection trên ví giả lập.
              </p>

              <div className="quick-accounts">
                <span className="quick-label">Chọn nhanh tài khoản chấm thi:</span>
                <div className="quick-row">
                  <button
                    type="button"
                    className={username === 'demo' ? 'quick-chip active' : 'quick-chip'}
                    onClick={() => quickPick('demo')}
                  >
                    <strong>demo</strong>
                    <span>Minh · 2 hóa đơn</span>
                  </button>
                  <button
                    type="button"
                    className={username === 'linh' ? 'quick-chip active' : 'quick-chip'}
                    onClick={() => quickPick('linh')}
                  >
                    <strong>linh</strong>
                    <span>Linh · cô lập dữ liệu</span>
                  </button>
                </div>
              </div>

              <form onSubmit={onSubmit}>
                <label>
                  Tài khoản
                  <input
                    autoComplete="username"
                    value={username}
                    onChange={(e) => onUsernameChange(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Mật khẩu
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    required
                  />
                </label>

                {error && (
                  <div className="error" role="alert">
                    {error}
                  </div>
                )}

                <button className="primary full" disabled={busy}>
                  {busy ? 'Đang xác thực phiên…' : 'Vào phòng kiểm thử bảo mật'}
                </button>
              </form>

              <div className="demo-credentials">
                <div>
                  Tài khoản: <code>demo</code> hoặc <code>linh</code> · Mật khẩu mặc định:{' '}
                  <code>FinTrustDemo!2026</code>
                </div>
                <div className="sandbox-disclaimer">
                  <LockIcon size={13} /> Toàn bộ số dư, hóa đơn và giao dịch trong ứng dụng đều là dữ liệu sandbox giả lập.
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
