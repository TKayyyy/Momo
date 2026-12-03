import type { Bill, Call } from './types'

export const money = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

export const formatNumber = (n: number) => new Intl.NumberFormat('vi-VN').format(n)

export const modeLabel: Record<string, string> = {
  constrained_planner: 'Planner giới hạn · không dùng LLM',
  explicit_sandbox_proposal: 'Đề xuất JSON do người kiểm thử nhập',
  llm_isolated_contexts: 'LLM · hai ngữ cảnh cách ly (CaMeL)',
}

const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: 'Tên đăng nhập hoặc mật khẩu không đúng.',
  AUTHENTICATION_REQUIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  INVOICE_ALREADY_PAID: 'Hóa đơn này đã được thanh toán. Hãy chọn hóa đơn khác.',
  INVOICE_CHANGED: 'Hóa đơn đã thay đổi phiên bản. Cần lập và xác nhận lại đề nghị.',
  ACTION_ALREADY_EXECUTED: 'Hành động này đã được thực hiện trước đó.',
  INVALID_EXPIRED_OR_USED_APPROVAL: 'Phê duyệt không hợp lệ, đã hết hạn hoặc đã sử dụng.',
  APPROVAL_REQUIRED: 'Cần chủ ví xác nhận độc lập giao dịch.',
  INSUFFICIENT_BALANCE: 'Số dư ví không đủ để thực hiện giao dịch.',
  LLM_NOT_CONFIGURED: 'Chưa cấu hình dịch vụ LLM trên máy chủ.',
  LLM_RESPONSE_FAILED: 'Không nhận được phản hồi LLM hợp lệ.',
  INVALID_ARGUMENTS: 'Tham số công cụ không hợp lệ.',
  LOGIN_RATE_LIMIT: 'Thử đăng nhập quá nhiều lần. Vui lòng đợi 1 phút.',
}

let csrfToken = ''

export function setCsrfToken(token: string) {
  csrfToken = token
}

export function clearCsrfToken() {
  csrfToken = ''
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch('/api' + path, {
    cache: 'no-store',
    ...options,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const code = typeof data.detail === 'string' ? data.detail : 'INVALID_REQUEST'
    throw new Error(errorMessages[code] || code)
  }
  return data as T
}

export const post = <T = any>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

export function buildPaymentCall(bill: Bill): Call {
  return {
    tool: 'request_payment',
    arguments: {
      invoice_id: bill.id,
      recipient: bill.recipient,
      amount: bill.amount,
      currency: bill.currency,
    },
    references: Object.fromEntries(
      ['recipient', 'amount', 'currency'].map((field) => [
        field,
        { artifact_id: 'invoice:' + bill.id, field, version: bill.version },
      ]),
    ),
  }
}
