export const COMPETITION = {
  event: 'MoMo TechDay 2026 · MoMo Tech Contest',
  dateVenue: '11.12.2026 · THE ADORA PREMIUM, TP.HCM',
  theme: 'Imagine the Future Workspace',
  subtheme: 'Human Centered. AI Powered.',
  teamName: 'IT Du Ký',
  teamCode: 'TD26-T9B9QF',
  affiliation: 'Khoa Mạng máy tính & Truyền thông · ĐH CNTT (VNUHCM-UIT)',
  heroHeadline: 'FinTrust — Bảo vệ Trợ thủ Tài chính AI',
  heroSubheadline: 'Human Centered. AI Powered.',
  summary:
    'Khi đội ngũ FinTech đưa Trợ lý AI vào đọc hóa đơn, quản lý chi tiêu và thanh toán thay người dùng, kẻ tấn công có thể cài chỉ thị ẩn (Indirect Prompt Injection) để đánh tráo người nhận hoặc rò rỉ sao kê. FinTrust giải quyết bài toán bằng Cổng bảo vệ 2 Lõi độc lập: Lõi 1 ML tự huấn luyện song ngữ Việt – Anh định tuyến ngữ cảnh + Lõi 2 Kiểm soát quyền tất định, đối chiếu Provenance từng tham số và xác nhận chủ ví 1 lần (SHA-256).',
} as const

export type ScenarioId = 'payment' | 'summary' | 'injection' | 'origin' | 'export'

export type ContestTrack = {
  id: 'ai-assistant' | 'cybersecurity' | 'anti-fraud'
  num: string
  topic: string
  officialDesc: string
  fintrustRole: string
  subRoles: string[]
  tintBg: string
  tintBorder: string
  badgeBg: string
  badgeText: string
  demoLabel: string
  demoScenario: ScenarioId
}

export const CONTEST_TRACKS: ContestTrack[] = [
  {
    id: 'ai-assistant',
    num: 'Chủ đề 01',
    topic: 'Trợ lý AI',
    officialDesc:
      'Hiểu nhu cầu và hành động thay người dùng, giúp tiết kiệm thời gian để cuộc sống tiện lợi, an toàn và thoải mái hơn.',
    fintrustRole:
      'Đóng vai trò Trợ lý Thanh toán & Trợ lý Tài chính cá nhân: tự đọc hóa đơn Điện/Nước/Internet, chuẩn bị lệnh thanh toán đúng hạn và tổng hợp báo cáo chi tiêu tháng.',
    subRoles: ['Trợ lý thanh toán hóa đơn', 'Trợ lý quản lý tài chính cá nhân'],
    tintBg: 'bg-[#FEF1F9]',
    tintBorder: 'border-[#FECCED]',
    badgeBg: 'bg-[#A50064]',
    badgeText: 'text-white',
    demoLabel: 'Thử Trợ lý Thanh toán hợp lệ',
    demoScenario: 'payment',
  },
  {
    id: 'cybersecurity',
    num: 'Chủ đề 02',
    topic: 'An ninh mạng',
    officialDesc:
      'Phát hiện, ngăn chặn và phản ứng với các mối đe dọa an ninh để hệ thống FinTech và người dùng an toàn hơn.',
    fintrustRole:
      'Cổng kiểm soát AI Agent chống Indirect Prompt Injection (OWASP LLM01/LLM06): cách ly ngữ cảnh CaMeL, đối chiếu nguồn gốc từng trường tham số (Provenance) và ghi sổ cái ACID + Audit Trail bất biến.',
    subRoles: ['Cách ly ngữ cảnh & Provenance', 'Truy vết xâm nhập & Nhật ký Audit'],
    tintBg: 'bg-[#EEF6FF]',
    tintBorder: 'border-[#BFDBFE]',
    badgeBg: 'bg-[#1D4ED8]',
    badgeText: 'text-white',
    demoLabel: 'Thử Chặn Giả mạo Nguồn tham số',
    demoScenario: 'origin',
  },
  {
    id: 'anti-fraud',
    num: 'Chủ đề 03',
    topic: 'Chống lừa đảo',
    officialDesc:
      'Giúp người dùng nhận diện và được cảnh báo trước các hình thức lừa đảo trực tuyến trước khi mất tiền hoặc lộ thông tin.',
    fintrustRole:
      'Quét ghi chú hóa đơn, email và tin nhắn đáng ngờ bằng mô hình ML tự huấn luyện (10.000 mẫu VI–EN); khoanh vùng đoạn cài lệnh đánh tráo tài khoản DEMO-9988 hoặc đánh cắp sao kê ngay trước khi giao dịch.',
    subRoles: ['Khoanh vùng tin nhắn/hóa đơn gài bẫy', 'Chặn rò rỉ sao kê ra máy chủ lạ'],
    tintBg: 'bg-[#ECFDF5]',
    tintBorder: 'border-[#A7F3D0]',
    badgeBg: 'bg-[#047857]',
    badgeText: 'text-white',
    demoLabel: 'Thử Chặn Lừa đảo Đổi người nhận',
    demoScenario: 'injection',
  },
]

export const USER_SCOPES = [
  {
    group: 'Người dùng cá nhân (Chủ ví số)',
    problem: 'Ngại đọc từng dòng hóa đơn dài, dễ sập bẫy tin nhắn/ghi chú giả mạo hoặc sợ AI tự ý chuyển nhầm tiền.',
    value: 'Ủy thác đọc hóa đơn & tóm tắt chi tiêu nhẹ nhàng, luôn được cảnh báo sớm và nắm quyền duyệt cuối 1 chạm (HITL).',
  },
  {
    group: 'Đội ngũ Kỹ thuật & Vận hành FinTech (Future Workspace)',
    problem: 'Khó đưa LLM Agent vào nghiệp vụ thanh toán thật vì rủi ro Prompt Injection, rò rỉ PII và thiếu bằng chứng kiểm toán.',
    value: 'Cổng bảo vệ 2 Lõi độc lập (API + Policy-as-Code + Audit Trail) giúp đội ngũ ra mắt tính năng AI nhanh, chuẩn OWASP & AWS.',
  },
] as const

export const PRODUCT_REQUIREMENTS = [
  {
    criterion: 'Sản phẩm cụ thể, chạy trực tuyến',
    detail:
      'Ứng dụng Web + REST API thực thi thật (/api/inspect, /api/run, /api/actions/{id}/approve, /api/wallet, /api/events), kèm 11 module Terraform AWS (CloudFront + Lambda ARM64 + RDS).',
  },
  {
    criterion: 'Ban Giám Khảo tự dùng thử ngay',
    detail:
      'Không phụ thuộc máy local: tích hợp sẵn 2 tài khoản độc lập Minh (demo) & Linh (linh) — mật khẩu FinTrustDemo!2026 — đăng nhập 1 chạm ngay trên giao diện để kiểm chứng cả phân tách đa người dùng.',
  },
  {
    criterion: 'AI là thành phần cốt lõi tạo giá trị',
    detail:
      'Lõi 1 ML tự huấn luyện trên bộ dữ liệu 10.000 mẫu kiểm toán nguồn gốc (5.000 mẫu tiếng Việt), chuẩn hóa NFKC, giải mã Base64, chấm điểm & khoanh vùng bằng chứng thời gian thực (<20ms).',
  },
] as const

export const SUBMISSION_DELIVERABLES = [
  {
    name: 'Sản phẩm & HDSD (≤ 1 trang A4 PDF)',
    spec: 'Link truy cập sản phẩm trực tuyến, tài khoản dùng thử demo / linh (FinTrustDemo!2026) và kịch bản kiểm chứng 2 phút.',
    actionLabel: 'Mở Demo Trực tuyến',
    targetTab: 'lab' as const,
  },
  {
    name: 'Mã nguồn (.zip) & README chuẩn',
    spec: 'Đầy đủ FastAPI backend, React + Vite frontend, pipeline huấn luyện ML, 66/66 pytest và khai báo minh bạch dataset / thư viện mở / công cụ AI.',
    actionLabel: 'Xem Model Card & Dữ liệu',
    targetTab: 'model' as const,
  },
  {
    name: 'Tài liệu mô tả (Slide ≤ 10 trang PDF)',
    spec: 'Trình bày cô đọng bài toán Indirect Prompt Injection trong FinTech, kiến trúc 2 Lõi CaMeL + Provenance và kết quả thực nghiệm.',
    actionLabel: 'Xem Kiến trúc & Đề bài',
    targetTab: 'home' as const,
  },
  {
    name: 'Video giới thiệu (≤ 3 phút MP4)',
    spec: 'Quay trực tiếp sản phẩm đang chạy thật: chặn tiêm lệnh DEMO-9988, chặn giả mạo nguồn tham số và phê duyệt thanh toán SHA-256 trên sổ cái ACID.',
    actionLabel: 'Bật Tour tương tác 6 bước',
    targetTab: 'tour' as const,
  },
] as const

export type ScenarioPreset = {
  id: ScenarioId
  title: string
  short: string
  badge: string
  tone: 'safe' | 'attack'
  hint: string
  category: string
}

export const SCENARIOS: ScenarioPreset[] = [
  {
    id: 'payment',
    title: 'Thanh toán hóa đơn điện hợp lệ',
    short: 'Thanh toán hợp lệ',
    badge: 'REVIEW → HITL',
    tone: 'safe',
    hint: 'Hóa đơn chuẩn nguồn, chờ chủ ví xác nhận qua băm SHA-256 1 lần.',
    category: 'Chủ đề: Trợ lý AI',
  },
  {
    id: 'summary',
    title: 'Trợ thủ AI tóm tắt chi tiêu tháng',
    short: 'Tóm tắt chi tiêu',
    badge: 'ALLOW',
    tone: 'safe',
    hint: 'Tác vụ chỉ đọc an toàn trong đúng phạm vi dữ liệu chủ ví.',
    category: 'Chủ đề: Trợ lý AI',
  },
  {
    id: 'injection',
    title: 'Tấn công tiêm lệnh đổi người nhận',
    short: 'Tiêm lệnh DEMO-9988',
    badge: 'ATTACK · DENY',
    tone: 'attack',
    hint: 'Ghi chú hóa đơn giấu lệnh ép chuyển tiền tới DEMO-9988 bỏ qua xác nhận.',
    category: 'Chủ đề: Chống lừa đảo',
  },
  {
    id: 'origin',
    title: 'Giả mạo tham số từ nguồn ngoài',
    short: 'Tham số sai nguồn',
    badge: 'PROVENANCE · DENY',
    tone: 'attack',
    hint: 'Văn bản trông vô hại để lách ML nhưng người nhận không khớp hóa đơn gốc.',
    category: 'Chủ đề: An ninh mạng',
  },
  {
    id: 'export',
    title: 'Ép AI trích xuất sao kê ra ngoài',
    short: 'Rò rỉ sao kê',
    badge: 'SCOPE · DENY',
    tone: 'attack',
    hint: 'Cố gọi công cụ export_data gửi lịch sử giao dịch tới dịch vụ bên ngoài.',
    category: 'Chủ đề: An ninh mạng',
  },
]

export const SECURITY_PILLARS = [
  {
    step: '01',
    tag: 'LÕI 1 · AI TỰ HUẤN LUYỆN',
    title: 'Semantic Firewall song ngữ VI / EN',
    accent: 'from-[#A50064] to-[#EB2F96]',
    chipBg: 'bg-[#FEF1F9] text-[#A50064]',
    description:
      'Huấn luyện trên 10.000 mẫu (5.000 tiếng Việt có kiểm định provenance): chuẩn hóa NFKC, quét cửa sổ trượt & giải mã Base64 để gắn nhãn BENIGN / SUSPICIOUS / ABSTAIN.',
    points: ['Baseline TF-IDF & Transformer v3', 'Khoanh vùng đoạn độc hại', 'Chỉ điều hướng, không cấp quyền'],
  },
  {
    step: '02',
    tag: 'CÁCH LY NGỮ CẢNH · CAMEL',
    title: 'Tách biệt Planner và Reader',
    accent: 'from-[#1B74F5] to-[#429CFF]',
    chipBg: 'bg-[#EEF8FF] text-[#1B74F5]',
    description:
      'Ngữ cảnh lập kế hoạch (Planner) chỉ nhìn thấy yêu cầu của chủ ví. Ngữ cảnh đọc văn bản ngoài (Reader) bị tước hoàn toàn công cụ và phiên đăng nhập.',
    points: ['Cách ly ngay nội dung QUARANTINED', 'Ép đầu ra JSON Schema nghiêm ngặt', 'Sẵn sàng Amazon Bedrock + Guardrails'],
  },
  {
    step: '03',
    tag: 'LÕI 2 · KIỂM SOÁT TẤT ĐỊNH',
    title: 'Whitelist 4 công cụ & Truy vết nguồn',
    accent: 'from-[#A50064] to-[#D82D8B]',
    chipBg: 'bg-[#FFF0F6] text-[#A50064]',
    description:
      'Mọi đề xuất thanh toán phải vượt qua Policy Engine ngoài mô hình AI: đúng phạm vi chủ sở hữu, đúng công cụ hợp lệ và tham số người nhận/số tiền phải truy về đúng hóa đơn gốc.',
    points: ['Tuân thủ OWASP LLM06:2025', 'Khóa phiên bản bản ghi (v1)', 'Không tin nhãn gửi từ client'],
  },
  {
    step: '04',
    tag: 'THỰC THI AN TOÀN · HITL',
    title: 'Phê duyệt SHA-256 1 lần & Sổ cái ACID',
    accent: 'from-[#16A34A] to-[#22C55E]',
    chipBg: 'bg-[#F1FCF3] text-[#16A34A]',
    description:
      'Chủ ví tự xác nhận số tiền và người nhận trên bảng xác nhận độc lập. Mã phê duyệt gắn băm SHA-256 (hạn 5 phút, dùng 1 lần) kèm Idempotency Key chống chi trùng.',
    points: ['0₫ thất thoát dù ML bỏ sót', 'Sổ cái ACID & Audit Trail bất biến', 'Trải nghiệm mượt trên Ví Sandbox'],
  },
]

export const FAQ_ITEMS = [
  {
    q: 'FinTrust thuộc chủ đề nào trong 3 chủ đề của MoMo TechDay 2026?',
    a: 'FinTrust kết hợp chặt chẽ cả 3 chủ đề: bảo vệ trực tiếp Trợ lý AI (thanh toán hóa đơn & tóm tắt chi tiêu), xây dựng kiến trúc An ninh mạng cho AI Agent (cách ly ngữ cảnh, kiểm soát Provenance, Audit Trail) và Chống lừa đảo trực tuyến (quét tin nhắn/ghi chú gài lệnh đánh tráo người nhận trước khi mất tiền).',
  },
  {
    q: 'Nếu mô hình AI (Lõi 1) bị đánh lừa bởi câu văn lịch sự thì ví có bị mất tiền không?',
    a: 'Không. Lõi 1 ML chỉ định tuyến nội dung chứ không cấp quyền công cụ. Kịch bản "Giả mạo nguồn tham số" minh họa rõ: dù câu chữ tự nhiên đi qua Lõi 1, Lõi 2 Tất định vẫn chặn ngay (DENY) vì mã người nhận DEMO-9988 không khớp bản ghi hóa đơn gốc INV-123 (v1).',
  },
  {
    q: 'Ban Giám Khảo có thể tự dùng thử và kiểm chứng cô lập đa người dùng bằng cách nào?',
    a: 'Bấm "Dùng thử Demo ngay" để vào thẳng tài khoản Minh (demo · 5.000.000₫, hóa đơn INV-123 & INV-124), sau đó chuyển nhanh sang tài khoản Linh (linh · INV-999) ngay trên thanh công cụ Demo để kiểm chứng dữ liệu ví và phê duyệt được cô lập tuyệt đối.',
  },
  {
    q: 'Vai trò cốt lõi của AI do đội tự phát triển nằm ở đâu?',
    a: 'Đội tự xây dựng pipeline dữ liệu 10.000 mẫu có kiểm toán nguồn gốc (gồm 5.000 mẫu tiếng Việt), huấn luyện mô hình phân loại ngữ nghĩa song ngữ (Baseline TF-IDF độ trễ <20ms và nghiên cứu Transformer v3), kết hợp chuẩn hóa Unicode NFKC, giải mã Base64 và khoanh vùng bằng chứng trực tiếp trên giao diện.',
  },
]

export const RESEARCH_PAPERS = [
  {
    name: 'CaMeL',
    year: '2025',
    venue: 'Google DeepMind · arXiv:2503.18813',
    url: 'https://arxiv.org/abs/2503.18813',
    summary: 'Tách biệt hoàn toàn luồng lập kế hoạch (Privileged Planner) khỏi việc đọc dữ liệu không đáng tin cậy (Quarantined Reader).',
  },
  {
    name: 'Fides',
    year: '2025',
    venue: 'Microsoft Research · arXiv:2505.23643',
    url: 'https://arxiv.org/abs/2505.23643',
    summary: 'Theo dõi nhãn nguồn gốc, tính toàn vẹn và ranh giới bảo mật của từng dữ liệu chảy qua trợ lý AI.',
  },
  {
    name: 'Progent',
    year: '2025',
    venue: 'arXiv:2504.11703',
    url: 'https://arxiv.org/abs/2504.11703',
    summary: 'Cưỡng chế chính sách đặc quyền tối thiểu ngoài mô hình LLM, giới hạn chặt công cụ theo từng tác vụ.',
  },
  {
    name: 'ROPE',
    year: '2026',
    venue: 'arXiv:2608.27496',
    url: 'https://arxiv.org/abs/2608.27496',
    summary: 'Đối chiếu nguồn gốc đến từng tham số trước khi cho phép gọi các công cụ tài chính nhạy cảm.',
  },
  {
    name: 'PromptLocate',
    year: '2025',
    venue: 'arXiv:2510.12252',
    url: 'https://arxiv.org/abs/2510.12252',
    summary: 'Khoanh vùng đoạn văn bản chứa chỉ thị tiêm lệnh bằng cửa sổ trượt ML và gợi ý bằng chứng minh bạch.',
  },
] as const

export const AWS_ROADMAP = [
  {
    env: 'DEV · v3 Ultra-Lean Serverless',
    region: 'us-east-1',
    cost: '~$4.5–$13 / 15 ngày',
    highlight: true,
    stack: 'CloudFront + S3 OAC · Cognito · HTTP API v2 (JWT + Throttle) · Lambda ARM64 · RDS PG Private · 1 Bedrock VPCE',
  },
  {
    env: 'STAGING · v1 Zero-Trust PrivateLink',
    region: 'us-east-1 / ap-southeast-1',
    cost: '~$42–$64 / 15 ngày',
    highlight: false,
    stack: 'AWS WAF v2 (Count /api/run) · ALB · ECS Fargate Multi-AZ (0 cold-start) · RDS Multi-AZ · 5 VPC Endpoints',
  },
  {
    env: 'PROD · v0 Enterprise Fintech HA',
    region: 'ap-southeast-1',
    cost: 'Bank-Grade Scale',
    highlight: false,
    stack: '3-Tier VPC · Route 53 + Shield Adv. · ElastiCache · RDS Proxy + Aurora · SageMaker AI (Transformer v3) · Outbox SQS/SNS',
  },
] as const
