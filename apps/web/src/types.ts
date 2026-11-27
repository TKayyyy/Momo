export type TabKey =
  | 'home'
  | 'brief'
  | 'assistant'
  | 'finance'
  | 'report'
  | 'threats'
  | 'blog'
  | 'faq'
  | 'lab'
  | 'wallet'
  | 'events'
  | 'model'
  | 'about'
  | 'policy'

export type UserInfo = {
  id: string
  name: string
}

export type Bill = {
  id: string
  provider: string
  recipient: string
  amount: number
  currency: string
  version: number
  note: string
  paid: boolean
}

export type TransactionRow = {
  id: string
  owner_id?: string
  action_id?: string | null
  invoice_id?: string | null
  recipient?: string | null
  amount: number
  category: string
  description: string
  created_at?: number
}

export type Wallet = {
  balance: number
  currency: string
  invoices: Bill[]
  transactions: TransactionRow[]
}

export type Reference = {
  artifact_id: string
  field: string
  version: number
}

export type Call = {
  tool: string
  arguments: Record<string, unknown>
  references: Record<string, Reference>
}

export type EvidenceSpan = {
  start: number
  end: number
  text: string
  kind: string
}

export type Inspection = {
  verdict: string
  score: number | null
  threshold: number | null
  model_revision: string
  backend: string
  analysis_status: string
  coverage: number
  latency_ms: number
  spans: EvidenceSpan[]
  warnings: string[]
}

export type PolicyCheck = {
  name: string
  passed: boolean
  detail: string
}

export type ProvenanceRow = {
  field: string
  artifact_id: string
  version: number
  integrity: string
}

export type Authorization = {
  decision: string
  explanation: string
  reason_codes: string[]
  action_digest: string
  policy_revision: string
  checks: PolicyCheck[]
  provenance: ProvenanceRow[]
}

export type RunResult = {
  type: string
  total?: number
  count?: number
  balance?: number
  amount?: number
  recipient?: string
  transaction_id?: string
  destination?: string
  transactions?: TransactionRow[]
  [key: string]: unknown
}

export type Run = {
  action_id: string
  task_id: string
  call: Call
  authorization: Authorization
  detection: Inspection
  content: string
  content_route: string
  planner_mode: string
  result: RunResult | null
  artifact: unknown
}

export type AuditEvent = {
  id: string
  owner_id: string
  kind: string
  entity_id: string
  details: Record<string, any>
  created_at: number
}

export type ActionDetail = {
  id: string
  task: Record<string, any>
  call: Call
  authorization: Authorization
  result: RunResult | null
}

export type EvalBucket = {
  n: number
  precision: number
  recall: number
  f1: number
  fpr: number
}

export type MetaInfo = {
  version: string
  policy_revision: string
  detector: {
    ready: boolean
    backend: string
    revision: string
    registry: {
      counts?: {
        train?: number
        validation?: number
        test?: number
      }
      [key: string]: unknown
    } | null
  }
  llm_configured: boolean
  default_planner: string
  evaluation: {
    overall: EvalBucket
    by_language: Record<string, EvalBucket>
    latency_ms: { p95: number; [key: string]: number }
  } | null
  notice: string
}
