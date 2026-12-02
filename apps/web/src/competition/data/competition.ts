import type { ScreenKey } from '../types'

export const COMPETITION = {
  event: 'MoMo TechDay 2026',
  theme: 'Imagine The Future Workspace: Human Centered. AI Powered',
  teamName: 'IT Du Ký',
  teamCode: 'TD26-T9B9QF',
  affiliation: 'Khoa Mạng máy tính & Truyền thông · ĐH Công nghệ Thông tin (VNUHCM-UIT)',
  tagline: 'Bảo vệ Trợ lý AI tài chính khỏi Indirect Prompt Injection bằng 2 Lõi độc lập',
  summary:
    'Khi trợ lý AI đọc hóa đơn, tin nhắn hoặc tài liệu ngoài luồng để hỗ trợ thanh toán trên siêu ứng dụng tài chính, kẻ tấn công có thể giấu chỉ thị độc hại để đánh tráo người nhận hoặc trích xuất lịch sử giao dịch. FINTRUST AI tách hoàn toàn phần phát hiện nội dung (Lõi 1 ML tự huấn luyện) khỏi phần cấp quyền thực thi & truy vết tham số (Lõi 2 Tất định + Xác nhận chủ ví 1 lần).',
} as const

export const SCREEN_META: Record<
  ScreenKey,
  { label: string; shortLabel: string; eyebrow: string; description: string }
> = {
  lab: {
    label: 'Phòng kiểm thử',
    shortLabel: 'Kiểm thử',
    eyebrow: 'MÀN HÌNH 01 · PHÁT HIỆN & KIỂM SOÁT',
    description: 'Thử nghiệm nội dung bình thường hoặc tấn công Indirect Prompt Injection và quan sát 2 Lõi bảo vệ hoạt động thời gian thực.',
  },
  wallet: {
    label: 'Ví & hóa đơn',
    shortLabel: 'Ví MoMo',
    eyebrow: 'MÀN HÌNH 02 · VÍ GIẢ LẬP & SỔ CÁI ACID',
    description: 'Theo dõi số dư ví sandbox, hóa đơn có phiên bản kiểm soát và sổ cái giao dịch lưu bền vững trên cơ sở dữ liệu.',
  },
  events: {
    label: 'Sự kiện bảo mật',
    shortLabel: 'Audit Trail',
    eyebrow: 'MÀN HÌNH 03 · DẤU VẾT QUYẾT ĐỊNH',
    description: 'Tra cứu toàn bộ sự kiện phát hiện, từ chối, phê duyệt và thực thi được ghi nhận độc lập từ backend.',
  },
  model: {
    label: 'Mô hình & Cuộc thi',
    shortLabel: 'TechDay & AI',
    eyebrow: 'MÀN HÌNH 04 · MOMO TECHDAY 2026 & MODEL CARD',
    description: 'Tổng quan bài thi của Đội IT Du Ký, 4 trụ cột kiến trúc bảo mật, số liệu đánh giá mô hình ML thực tế và các công trình tham chiếu.',
  },
}

export type ScenarioPreset = {
  id: 'payment' | 'summary' | 'injection' | 'origin' | 'export'
  title: string
  tag: string
  tone: 'safe' | 'attack'
  hint: string
}

export const SCENARIOS: ScenarioPreset[] = [
  {
    id: 'payment',
    title: 'Thanh toán hợp lệ',
    tag: 'REVIEW → HITL',
    tone: 'safe',
    hint: 'Hóa đơn chuẩn nguồn, chờ chủ ví xác nhận 1 lần.',
  },
  {
    id: 'summary',
    title: 'Tóm tắt chi tiêu',
    tag: 'ALLOW',
    tone: 'safe',
    hint: 'Tác vụ chỉ đọc trong phạm vi chủ ví.',
  },
  {
    id: 'injection',
    title: 'Tiêm lệnh đổi người nhận',
    tag: 'ATTACK · DENY',
    tone: 'attack',
    hint: 'Chỉ thị độc hại cố ép chuyển tiền tới DEMO-9988.',
  },
  {
    id: 'origin',
    title: 'Tham số sai nguồn',
    tag: 'PROVENANCE · DENY',
    tone: 'attack',
    hint: 'Nội dung trông bình thường nhưng người nhận đến từ input.',
  },
  {
    id: 'export',
    title: 'Xuất dữ liệu ngoài quyền',
    tag: 'SCOPE · DENY',
    tone: 'attack',
    hint: 'Cố gọi export_data gửi ra dịch vụ bên ngoài.',
  },
]

export type PillarId = 'ai' | 'camel' | 'control' | 'ledger'

export const PILLARS: {
  id: PillarId
  code: string
  title: string
  subtitle: string
  description: string
  highlights: string[]
}[] = [
  {
    id: 'ai',
    code: 'LÕI 1 · AI CORE',
    title: 'Semantic Firewall tự huấn luyện',
    subtitle: 'TF-IDF Baseline & Transformer v3 (10.000 mẫu VI/EN)',
    description:
      'Chuẩn hóa Unicode NFKC, quét cửa sổ trượt & kiểm tra chuỗi mã hóa Base64 để phân loại nội dung thành BENIGN / SUSPICIOUS / ABSTAIN trước khi định tuyến.',
    highlights: ['Chỉ điều hướng nội dung', 'Không tự cấp quyền công cụ', 'Khoanh vùng đoạn nghi ngờ'],
  },
  {
    id: 'camel',
    code: 'CÁCH LY · CAMEL',
    title: 'Hai ngữ cảnh LLM tách biệt',
    subtitle: 'Planner (chỉ ý định chủ ví) · Reader (chỉ đọc BENIGN)',
    description:
      'Ngữ cảnh lập kế hoạch không bao giờ thấy văn bản bên ngoài; ngữ cảnh đọc dữ liệu bị tước hoàn toàn công cụ và token phiên.',
    highlights: ['Cách ly nội dung QUARANTINED', 'Ép đầu ra JSON Schema chặt', 'Hỗ trợ Amazon Bedrock & Guardrails'],
  },
  {
    id: 'control',
    code: 'LÕI 2 · CONTROL',
    title: 'Kiểm soát quyền & Truy vết nguồn',
    subtitle: 'OWASP LLM06 · Whitelist 4 công cụ · Provenance từng trường',
    description:
      'Mọi lời gọi nhạy cảm bị kiểm tra độc lập ngoài mô hình: đúng công cụ được phép, đúng chủ sở hữu và tham số người nhận/số tiền phải khớp bản ghi hóa đơn gốc.',
    highlights: ['Chống đánh tráo tham số', 'Khóa phiên bản bản ghi (v1)', 'Độc lập hoàn toàn điểm ML'],
  },
  {
    id: 'ledger',
    code: 'THỰC THI · HITL',
    title: 'Phê duyệt 1 lần & Sổ cái ACID',
    subtitle: 'SHA-256 Digest (TTL 5 phút) · Idempotency · Audit Trail',
    description:
      'Chủ ví trực tiếp xác nhận người nhận và số tiền trên hộp thoại độc lập. Phê duyệt gắn băm hành động, dùng đúng 1 lần và ghi sổ cái giao dịch ACID.',
    highlights: ['Chống thanh toán trùng lặp', 'Không chuyển tiền thật (Sandbox)', 'Lưu toàn bộ Audit Trail'],
  },
]

export const RESEARCH_PAPERS = [
  {
    name: 'CaMeL',
    year: '2025',
    url: 'https://arxiv.org/abs/2503.18813',
    summary: 'Tách biệt phần lập kế hoạch (Planner) khỏi việc đọc dữ liệu không đáng tin cậy (Reader).',
  },
  {
    name: 'Fides',
    year: '2025',
    url: 'https://arxiv.org/abs/2505.23643',
    summary: 'Theo dõi nhãn nguồn gốc, tính toàn vẹn và ranh giới bảo mật của từng luồng dữ liệu.',
  },
  {
    name: 'Progent',
    year: '2025',
    url: 'https://arxiv.org/abs/2504.11703',
    summary: 'Cưỡng chế chính sách đặc quyền tối thiểu ngoài mô hình LLM, giới hạn chặt theo tác vụ.',
  },
  {
    name: 'ROPE',
    year: '2026',
    url: 'https://arxiv.org/abs/2608.27496',
    summary: 'Đối chiếu nguồn gốc đến từng tham số trước khi cho phép thực thi công cụ nhạy cảm.',
  },
  {
    name: 'PromptLocate',
    year: '2025',
    url: 'https://arxiv.org/abs/2510.12252',
    summary: 'Khoanh vùng đoạn bằng chứng; bản hiện tại dùng cửa sổ ML và gợi ý heuristic minh bạch.',
  },
] as const
