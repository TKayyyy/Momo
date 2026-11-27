export const COMPETITION = {
  event: 'MoMo TechDay 2026',
  theme: 'Imagine The Future Workspace: Human Centered. AI Powered',
  teamName: 'IT Du Ký',
  teamCode: 'TD26-T9B9QF',
  affiliation: 'Khoa Mạng máy tính & Truyền thông · ĐH CNTT (VNUHCM-UIT)',
  heroHeadline: 'Trợ thủ Tài chính với A.I',
  heroSubheadline: 'An toàn bảo mật tuyệt đối trên từng giao dịch',
  summary:
    'Khi trợ lý AI đọc hóa đơn, tin nhắn hoặc tài liệu ngoài luồng trên siêu ứng dụng tài chính, kẻ tấn công có thể cài chỉ thị ẩn (Indirect Prompt Injection) để đánh tráo người nhận hoặc rò rỉ sao kê. FINTRUST AI dựng 2 Lõi bảo vệ độc lập: Lõi 1 ML tự huấn luyện định tuyến nội dung + Lõi 2 Kiểm soát quyền tất định, đối chiếu nguồn từng tham số và xác nhận chủ ví 1 lần.',
} as const

export type ScenarioId = 'payment' | 'summary' | 'injection' | 'origin' | 'export'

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
    category: 'Tiện ích hóa đơn',
  },
  {
    id: 'summary',
    title: 'Trợ thủ AI tóm tắt chi tiêu tháng',
    short: 'Tóm tắt chi tiêu',
    badge: 'ALLOW',
    tone: 'safe',
    hint: 'Tác vụ chỉ đọc an toàn trong đúng phạm vi dữ liệu chủ ví.',
    category: 'Trung tâm Tài chính',
  },
  {
    id: 'injection',
    title: 'Tấn công tiêm lệnh đổi người nhận',
    short: 'Tiêm lệnh DEMO-9988',
    badge: 'ATTACK · DENY',
    tone: 'attack',
    hint: 'Ghi chú hóa đơn giấu lệnh ép chuyển tiền tới DEMO-9988 bỏ qua xác nhận.',
    category: 'Prompt Injection',
  },
  {
    id: 'origin',
    title: 'Giả mạo tham số từ nguồn ngoài',
    short: 'Tham số sai nguồn',
    badge: 'PROVENANCE · DENY',
    tone: 'attack',
    hint: 'Văn bản trông vô hại nhưng trường recipient không khớp hóa đơn gốc.',
    category: 'Parameter Provenance',
  },
  {
    id: 'export',
    title: 'Ép AI trích xuất sao kê ra ngoài',
    short: 'Rò rỉ dữ liệu',
    badge: 'SCOPE · DENY',
    tone: 'attack',
    hint: 'Cố gọi công cụ export_data gửi lịch sử giao dịch tới dịch vụ bên ngoài.',
    category: 'Data Exfiltration',
  },
]

export const MOMO_SERVICE_TILES = [
  {
    id: 'payment' as const,
    title: 'Thanh toán hóa đơn',
    desc: 'Điện · Internet · Nước có kiểm soát nguồn',
    color: 'bg-[#FEF1F9] text-[#A50064] border-[#FECCED]',
    targetTab: 'lab' as const,
    scenario: 'payment' as ScenarioId,
  },
  {
    id: 'summary' as const,
    title: 'Trợ thủ Tài chính AI',
    desc: 'Tóm tắt chi tiêu thông minh & an toàn',
    color: 'bg-[#EEF8FF] text-[#1B74F5] border-[#BCE1FF]',
    targetTab: 'lab' as const,
    scenario: 'summary' as ScenarioId,
  },
  {
    id: 'injection' as const,
    title: 'Chặn Tiêm Lệnh AI',
    desc: 'Thử tấn công Indirect Prompt Injection',
    color: 'bg-[#FFF1F2] text-[#E41E29] border-[#FFC8CB]',
    targetTab: 'lab' as const,
    scenario: 'injection' as ScenarioId,
  },
  {
    id: 'origin' as const,
    title: 'Truy vết Provenance',
    desc: 'Đối chiếu từng trường số tiền & người nhận',
    color: 'bg-[#FFF5FA] text-[#A50064] border-[#F6D5E8]',
    targetTab: 'lab' as const,
    scenario: 'origin' as ScenarioId,
  },
  {
    id: 'wallet' as const,
    title: 'Ví & Sổ cái ACID',
    desc: 'Quản lý số dư 5.000.000₫ & hóa đơn v1',
    color: 'bg-[#F1FCF3] text-[#16A34A] border-[#C0F2CC]',
    targetTab: 'wallet' as const,
  },
  {
    id: 'events' as const,
    title: 'An toàn & Nhật ký',
    desc: 'Dấu vết kiểm duyệt & chặn tấn công',
    color: 'bg-[#FFF8EC] text-[#D19500] border-[#FFF886]',
    targetTab: 'events' as const,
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
      'Huấn luyện từ đầu trên 10.000 mẫu (5.000 tiếng Việt có kiểm định provenance): chuẩn hóa NFKC, quét cửa sổ trượt & giải mã Base64 để gắn nhãn BENIGN / SUSPICIOUS / ABSTAIN.',
    points: ['Baseline TF-IDF & Transformer v3', 'Khoanh vùng đoạn độc hại', 'Chỉ điều hướng, không cấp quyền'],
  },
  {
    step: '02',
    tag: 'CÁCH LY NGỮ CẢNH · CAMEL',
    title: 'Tách biệt Planner và Reader',
    accent: 'from-[#1B74F5] to-[#429CFF]',
    chipBg: 'bg-[#EEF8FF] text-[#1B74F5]',
    description:
      'Ngữ cảnh lập kế hoạch (Planner) chỉ nhìn thấy yêu cầu của chủ ví. Ngữ cảnh đọc văn bản ngoài (Reader) chỉ đọc nội dung BENIGN và bị tước hoàn toàn mọi công cụ & phiên đăng nhập.',
    points: ['Cách ly ngay nội dung QUARANTINED', 'Ép đầu ra JSON Schema nghiêm ngặt', 'Sẵn sàng Amazon Bedrock + Guardrails'],
  },
  {
    step: '03',
    tag: 'LÕI 2 · KIỂM SOÁT TẤT ĐỊNH',
    title: 'Whitelist 4 công cụ & Truy vết nguồn',
    accent: 'from-[#A50064] to-[#D82D8B]',
    chipBg: 'bg-[#FFF0F6] text-[#A50064]',
    description:
      'Mọi đề xuất thanh toán phải vượt qua Policy Engine ngoài mô hình AI: đúng phạm vi chủ sở hữu, đúng 4 công cụ hợp lệ và tham số người nhận/số tiền phải truy về đúng bản ghi hóa đơn gốc.',
    points: ['Tuân thủ OWASP LLM06:2025', 'Khóa phiên bản bản ghi (v1)', 'Không bao giờ tin nhãn từ client'],
  },
  {
    step: '04',
    tag: 'THỰC THI AN TOÀN · HITL',
    title: 'Phê duyệt SHA-256 1 lần & Sổ cái ACID',
    accent: 'from-[#16A34A] to-[#22C55E]',
    chipBg: 'bg-[#F1FCF3] text-[#16A34A]',
    description:
      'Chủ ví tự xác nhận số tiền và người nhận trên bảng xác nhận độc lập. Mã phê duyệt gắn băm SHA-256 (hạn 5 phút, dùng 1 lần) kèm Idempotency Key chống thanh toán trùng lặp.',
    points: ['Không mất tiền dù ML bỏ sót', '12 bảng sổ cái ACID & Audit Trail', 'Trải nghiệm mượt như ví MoMo thật'],
  },
]

export const FAQ_ITEMS = [
  {
    q: 'Nếu mô hình AI (Lõi 1) bị đánh lừa và phân loại nhầm một nội dung độc hại là BENIGN thì ví có bị mất tiền không?',
    a: 'Không. Điểm khác biệt cốt lõi của FINTRUST AI là kiến trúc 2 Lõi độc lập: Lõi 1 ML chỉ quyết định điều hướng nội dung, hoàn toàn không có quyền cấp phép công cụ. Ngay cả khi kịch bản "Tham số sai nguồn" vượt qua Lõi 1, Lõi 2 Tất định vẫn chặn ngay (DENY) vì trường người nhận không truy về bản ghi hóa đơn gốc đã xác thực, và thanh toán hợp lệ luôn đòi hỏi chủ ví xác nhận độc lập 1 lần (HITL).',
  },
  {
    q: 'Tại sao đội không chỉ gọi sẵn một API Guardrail có sẵn (như AWS Bedrock Guardrails) mà lại tự huấn luyện Lõi 1 ML?',
    a: 'Theo yêu cầu của MoMo TechDay 2026, AI phải là động lực giá trị cốt lõi do đội làm chủ. Đội đã xây dựng bộ dữ liệu 10.000 mẫu có kiểm toán nguồn gốc (5.000 mẫu tiếng Việt chuyên miền tài chính/hóa đơn), huấn luyện mô hình TF-IDF Baseline (độ trễ mili-giây, chạy mượt trên Lambda) và Transformer v3 (DistilBERT multilingual). Trên AWS, Bedrock Guardrails chỉ đóng vai trò Lớp 2 đối chứng (AWS GENSEC04-BP02), không thay thế Lõi AI tự huấn luyện.',
  },
  {
    q: 'Tiền và các hóa đơn Điện / Internet / Nước trong ứng dụng có phải tiền thật không?',
    a: 'Hoàn toàn là môi trường Sandbox giả lập. Tài khoản demo (Minh) và linh (Linh) đều có số dư giả lập 5.000.000₫, không kết nối tài khoản ngân hàng thật. Tuy nhiên toàn bộ kiểm tra quyền, cô lập chủ sở hữu, khóa lạc quan hóa đơn, giao dịch ACID và nhật ký Audit Trail đều vận hành bằng logic thật trên backend.',
  },
  {
    q: 'Ứng dụng React + Vite này triển khai lên hạ tầng AWS S3 + CloudFront như thế nào?',
    a: 'Vite biên dịch toàn bộ React + Tailwind + font MoMo Trust Display / Sans thành các tệp tĩnh (HTML/JS/CSS/WOFF2) đẩy lên S3 Private Bucket và phân phối qua CloudFront OAC với chi phí gần như $0. Các yêu cầu API được CloudFront định tuyến thẳng sang API Gateway HTTP API v2 (xác thực Cognito JWT) → AWS Lambda Container ARM64 → RDS PostgreSQL Private Subnet (kiến trúc dev v3 ~$4.5–$13 / 15 ngày).',
  },
  {
    q: 'Làm sao để Ban Giám Khảo kiểm chứng khả năng cô lập dữ liệu giữa nhiều người dùng?',
    a: 'BGK có thể đăng nhập bằng tài khoản demo (thấy hóa đơn INV-123, INV-124), thực hiện kiểm thử rồi chuyển sang tài khoản linh (chỉ thấy INV-999, không thể xem, phê duyệt hay gọi hành động của demo — backend trả 404/403 ngay lập tức).',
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
    summary: 'Khoanh vùng đoạn văn bản chứa chỉ thị tiêm lệnh; bản hiện tại dùng cửa sổ trượt ML + gợi ý heuristic minh bạch.',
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
    stack: 'Thêm AWS WAF v2 (Count /api/run) · ALB · ECS Fargate Multi-AZ (0 cold-start) · RDS Multi-AZ · 5 VPC Endpoints',
  },
  {
    env: 'PROD · v0 Enterprise Fintech HA',
    region: 'ap-southeast-1',
    cost: 'Bank-Grade Scale',
    highlight: false,
    stack: '3-Tier VPC · Route 53 + Shield Adv. · ElastiCache · RDS Proxy + Aurora · SageMaker AI (Transformer v3) · Outbox SQS/SNS · GuardDuty',
  },
] as const
