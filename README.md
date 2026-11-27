# FinTrust AI — Infrastructure & Deployment (`infra` branch)

Nhánh **`infra`** là nhánh độc lập (orphan branch) **chỉ chứa Infrastructure as Code (Terraform), cấu hình đóng gói container, script triển khai và tài liệu hướng dẫn deploy** — hoàn toàn tách biệt khỏi mã nguồn ứng dụng (nằm trên nhánh `main`).

> **Nguyên tắc kiến trúc xuyên suốt**: Hạ tầng AWS bảo vệ biên mạng, định danh, dữ liệu ACID và gọi Amazon Bedrock/Guardrails làm lớp phòng thủ bổ trợ (`GENSEC04-BP02`), **không thay thế Lõi AI tự huấn luyện (`src/fintrust/detection/`, `baseline.joblib`, `Transformer v3`)** ở nhánh `main`.

---

## Ánh xạ môi trường → Kiến trúc AWS

| Môi trường | Kiến trúc | Region khuyến nghị | Mô tả chính | Ước tính chi phí | Trạng thái | Tài liệu |
|---|---|---|---|---|---|---|
| **`dev`** *(Focus chính)* | **`v3` Ultra-Lean Serverless** | `us-east-1` | CloudFront + S3 (OAC) + Cognito + HTTP API v2 (JWT Authorizer + Throttling) + **Lambda Container ARM64** + **RDS PostgreSQL `db.t4g.micro` Private** + **1 Bedrock VPCE** + CloudWatch/CloudTrail/Budgets | **~\$4.5–\$6** *(Free Tier RDS)* hoặc **~\$11.5–\$13** / 15 ngày | **Sẵn sàng deploy ngay** | [deploy-dev-v3.md](docs/deploy-dev-v3.md) · [Sơ đồ v3](docs/fintrust-aws-arch-v3-ultralight.png) |
| **`staging`** | **`v1` Zero-Trust PrivateLink** | `us-east-1` / `ap-southeast-1` | Thêm AWS WAF v2 (`Count` cho `/api/run`), ALB, **ECS Fargate Private Multi-AZ** (`0 cold-start`), RDS Multi-AZ, Secrets Manager, 5 VPC Interface Endpoints (không NAT GW) | ~\$42–\$64 / 15 ngày | Khung Terraform + Hướng dẫn | [deploy-staging-v1.md](docs/deploy-staging-v1.md) · [Sơ đồ v1](docs/fintrust-aws-arch-v1-production.png) |
| **`prod`** | **`v0` Enterprise Fintech HA** | `ap-southeast-1` | 3-Tier Multi-AZ VPC, Route 53 + Shield Adv. + WAF, ECS Auto-Scaling + **ElastiCache Multi-AZ**, **RDS Proxy + Aurora PostgreSQL**, **SageMaker AI (Transformer v3)**, Outbox → SQS/DLQ → Lambda → SNS, KMS CMK + GuardDuty + Security Hub | Bank-Grade Enterprise | Khung Terraform + Hướng dẫn | [deploy-prod-v0.md](docs/deploy-prod-v0.md) · [Sơ đồ v0](docs/fintrust-aws-arch-v0-enterprise.png) |

---

## Cấu trúc thư mục nhánh `infra`

```text
.
├── README.md
├── docs/
│   ├── deploy-dev-v3.md                   # ⭐ Hướng dẫn deploy DEV (v3) chi tiết từ A–Z
│   ├── app-integration-checklist.md       # 5 chỉnh sửa nhỏ trên nhánh `main` để khớp với v3
│   ├── deploy-staging-v1.md               # Hướng dẫn nâng cấp & deploy STAGING (v1)
│   ├── deploy-prod-v0.md                  # Hướng dẫn kiến trúc & deploy PROD (v0)
│   ├── fintrust-aws-arch-v3-ultralight.{drawio,png}
│   ├── fintrust-aws-arch-v1-production.{drawio,png}
│   └── fintrust-aws-arch-v0-enterprise.{drawio,png}
├── docker/
│   ├── Dockerfile.lambda                  # ARM64 AWS Lambda Container Image cho dev (v3)
│   └── lambda_handler.py                  # Adapter mỏng Mangum (API) + DB Init / Demo Reset
├── scripts/
│   ├── deploy-dev.ps1                     # Triển khai dev (v3) tự động end-to-end (6 pha)
│   ├── build-and-push-dev.ps1             # Export snapshot từ `main`, build ARM64 → ECR & SPA → S3
│   ├── seed-cognito-users.ps1             # Tạo user Cognito `demo` & `linh` (CONFIRMED)
│   ├── smoke-test-dev.ps1                 # Kiểm thử CloudFront + /api/health + JWT + /api/inspect
│   └── destroy-dev.ps1                    # Xóa sạch toàn bộ tài nguyên dev sau 11/12/2026
└── terraform/
    ├── README.md                          # Hướng dẫn chuẩn Terraform (-chdir, fmt, validate, plan/apply)
    ├── tests/
    │   └── README.md                      # Checklist kiểm định Zero-Trust & smoke test cho dev (v3)
    ├── modules/                           # 11 Reusable Resource & Infrastructure Modules
    │   ├── network/                       # Bọc terraform-aws-modules/vpc/aws (v6.5.1): v3/v1/v0
    │   ├── vpc-endpoints/                 # PrivateLink Interface & Gateway VPC Endpoints
    │   ├── security/                      # Default SG lockdown (default-sg.tf) + SGs + IAM Least Privilege
    │   ├── registry/                      # ECR Repository (IMMUTABLE + scan_on_push + lifecycle)
    │   ├── database/                      # RDS PostgreSQL 16 Private + KMS + TLS force_ssl
    │   ├── auth/                          # Cognito User Pool + SPA Client + custom:owner_id
    │   ├── ai/                            # Bedrock Guardrails (PROMPT_ATTACK HIGH + PII anonymize)
    │   ├── api-gateway/                   # HTTP API v2 + Native Cognito JWT Authorizer + Throttling
    │   ├── edge/                          # S3 Private (OAC) + CloudFront (/* SPA, /api/* Backend)
    │   ├── serverless-compute/            # ARM64 Lambda Container (API + DB Init) & Route wiring
    │   └── observability/                 # CloudTrail Management Trail + AWS Budgets ($5/$10/$15)
    └── environments/                      # Thin Composition Layer (KHÔNG chứa raw resource rời)
        ├── dev/                           # ⭐ Composition v3 Ultra-Lean Serverless (main.tf chỉ ghép 11 module)
        ├── staging/                       # Khung Composition v1 Zero-Trust PrivateLink
        └── prod/                          # Khung Composition v0 Enterprise Fintech
```

---

## Bắt đầu nhanh với `dev` (`v3`)

1. Đọc kỹ [docs/deploy-dev-v3.md](docs/deploy-dev-v3.md) và cài 3 CLI bắt buộc (`aws`, `terraform`, `docker`).
2. Sao chép cấu hình mẫu:
   ```powershell
   Copy-Item terraform\environments\dev\terraform.tfvars.example terraform\environments\dev\terraform.tfvars
   ```
   *(Điền `budget_alert_emails` để nhận cảnh báo ngân sách \$5 / \$10 / \$15).*
3. Chạy deploy trọn gói:
   ```powershell
   .\scripts\deploy-dev.ps1 -ImageTag v0.1.0 -DemoPassword "FinTrustDemo!2026"
   ```
4. Sau ngày chung kết **11/12/2026**, xóa toàn bộ hạ tầng để đưa chi phí về \$0:
   ```powershell
   .\scripts\destroy-dev.ps1
   ```
