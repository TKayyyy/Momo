# Hướng dẫn Deploy môi trường `prod` — Kiến trúc `Stage 3 · Bank-Grade Enterprise HA` (`ap-southeast-1`)

Tài liệu đặc tả kiến trúc mục tiêu chuẩn ngân hàng số / ví điện tử cho môi trường **`prod` (`Stage 3`)** theo sơ đồ [`fintrust-aws-arch-stage3-enterprise.png`](fintrust-aws-arch-stage3-enterprise.png).

![Kiến trúc AWS Stage 3 — Bank-Grade Enterprise HA](fintrust-aws-arch-stage3-enterprise.png)

---

## 1. 6 nâng cấp kiến trúc cốt lõi từ `Stage 2` lên `Stage 3` (`prod`)

1. **VPC 3 tầng cô lập nghiêm ngặt (`10.10.0.0/16`, Multi-AZ `ap-southeast-1`, `0 NAT Gateway`)**:
   - **`Public Subnet` (AZ1/AZ2)**: chỉ đặt **Application Load Balancer** nhận lưu lượng từ CloudFront Prefix List kèm header `X-Origin-Verify`.
   - **`Private App Subnet` (AZ1/AZ2)**: chứa toàn bộ tầng thực thi ứng dụng gồm **ECS Fargate Auto Scaling** (Active-Active HA, `min=2`, `max=10`), **Outbox Worker** (tiến trình đọc sự kiện giao dịch bất đồng bộ), và **Amazon ElastiCache (Valkey/Redis) Multi-AZ** (lưu rate-limit toàn cục, idempotency key ngắn hạn và bộ đệm `COGNITO_JWKS`).
   - **`Isolated Data Subnet` (AZ1/AZ2)**: **chỉ chứa tầng lưu trữ dữ liệu** gồm **RDS Proxy Pool** và **Amazon Aurora PostgreSQL** (Writer + Multi-AZ Read Replica) — tuyệt đối không đặt container/worker ứng dụng hay route ra ngoài phân vùng dữ liệu tuân thủ chuẩn PCI-DSS.
2. **Tách riêng tầng ML Inference (`7a`) sang Amazon SageMaker AI**:
   - Đưa mô hình **Lõi AI Transformer v3** (DistilBERT multilingual cased huấn luyện trên 10.000 mẫu song ngữ Việt – Anh) lên **SageMaker AI Real-time Endpoint** (`ml.g5.xlarge` hoặc Graviton CPU autoscaling) kết nối nội bộ qua **AI PrivateLink** song song với **Amazon Bedrock** (`7b`) và **Bedrock Guardrails** (`7c`).
   - Cho phép auto-scale tầng suy luận ML độc lập và triển khai canary model mới mà không cần khởi động lại Control Plane thanh toán trên ECS.
3. **Luồng biên lai & cảnh báo bất đồng bộ chuẩn Transactional Outbox (`6` → `9`)**:
   - Giao dịch thanh toán được ghi đồng thời vào bảng `ledger` và bảng `outbox_events` trong cùng một transaction ACID của Aurora.
   - **Outbox Worker** nằm ở **`Private App Subnet`** đọc các bản ghi đã commit thông qua **RDS Proxy (`:5432`)**, sau đó đẩy sự kiện qua **SQS VPC Endpoint** → **Amazon SQS (KMS Encrypted + Dead-Letter Queue)** → **AWS Lambda Async Notifier** → **Amazon SNS** (gửi biên lai tức thời & cảnh báo giao dịch bất thường).
4. **Phòng thủ biên mạng & xác thực không phụ thuộc Internet (`0 NAT GW`)**:
   - **Amazon Route 53** (DNS Health Check) + **AWS Shield Advanced** (chống DDoS L3/L4) + **AWS WAF v2** (bảo vệ L7, tinh chỉnh rule riêng cho endpoint nhận văn bản ngoài) + **CloudFront + ACM TLS 1.3** + **Amazon Cognito MFA bắt buộc (`ON`)**.
   - ECS Fargate xác thực chữ ký JWT **offline trong RAM** bằng bộ khóa JWKS đồng bộ từ **AWS Secrets Manager (`8b`)** và cache trên **ElastiCache**, không mở bất kỳ kết nối HTTPS trực tiếp nào từ Private Subnet ra Cognito công cộng.
5. **Mã hóa & xoay khóa tự động chuẩn tuân thủ tài chính**:
   - **AWS KMS Customer Managed Keys (CMK)** mã hóa toàn bộ Aurora, ElastiCache, SQS, ECR, S3, Secrets Manager và CloudWatch Logs.
   - **AWS Secrets Manager Auto-Rotation** xoay mật khẩu DB định kỳ không gây gián đoạn kết nối nhờ tầng đệm **RDS Proxy**.
6. **Quan sát & Kiểm toán bảo mật toàn diện (`10`)**:
   - **Amazon CloudWatch** (Metrics + SLO Alarms) + **AWS CloudTrail** (Multi-Region Immutable Audit Trail lưu S3 Object Lock) + **Amazon GuardDuty** (phát hiện mối đe dọa runtime/VPC) + **AWS Security Hub** (chuẩn OCSF & AWS Foundational Security Best Practices).

---

## 2. Yêu cầu tiên quyết & Đồng nhất môi trường (Pre-Prod Parity)

1. **Đồng nhất kiến trúc với `staging` trước ngày Go-Live**:
   - Khi vận hành ở cấp độ `Stage 3`, môi trường `staging` dùng chung bộ module Terraform của `Stage 3` (gồm Aurora/RDS Proxy, ElastiCache, Outbox Worker, SQS, SageMaker Endpoint) với kích cỡ tối thiểu (`min_capacity = 1`, Serverless/1-instance) để kiểm thử tích hợp 1:1 trước khi promote artifact sang `prod`.
2. **Remote State Terraform tách biệt tài khoản**:
   - Lưu state trên S3 bucket riêng (Versioning + KMS CMK + Block Public Access) với khóa native `use_lockfile = true` (Terraform >= 1.10) bên trong tài khoản AWS `prod` độc lập thuộc AWS Organizations.
3. **CI/CD phê duyệt 2 lớp (Four-Eyes Principle)**:
   - Thực thi qua GitHub Actions + **AWS IAM OIDC Role** (không dùng static Access Key), bắt buộc kiểm tra `terraform plan` và phê duyệt chéo trước khi `apply`.
4. **Quản trị mô hình trên SageMaker Model Registry**:
   - Chỉ các bản đóng gói `model.tar.gz` vượt qua kiểm định provenance và ngưỡng FPR mới được gắn trạng thái `Approved` để rollout lên endpoint `prod`.

---

## 3. Thứ tự triển khai phân tầng (Layered Apply) & Kiểm định Go-Live

1. Hoàn thiện biến môi trường trong [`terraform/environments/prod/`](../terraform/environments/prod/) (`vpc_cidr = 10.10.0.0/16`, `ap-southeast-1`).
2. Triển khai tuần tự 4 tầng:
   - **Tầng 1 (Foundation & Crypto)**: KMS CMK + 3-Tier Multi-AZ VPC + PrivateLink Endpoints (`ecr`, `secretsmanager`, `sagemaker.runtime`, `bedrock-runtime`, `sqs`, `logs`).
   - **Tầng 2 (Data & Messaging)**: Aurora PostgreSQL Cluster + RDS Proxy (trong `Isolated Data Subnet`) + ElastiCache Multi-AZ + SQS/DLQ/SNS.
   - **Tầng 3 (AI & App Compute)**: SageMaker AI Endpoint (`Transformer v3`) + Bedrock Guardrail + ECS Fargate Auto Scaling + Outbox Worker (trong `Private App Subnet`).
   - **Tầng 4 (Edge & SecOps)**: Route 53 + CloudFront + WAF v2 + Shield + Cognito MFA + GuardDuty/Security Hub.
3. **Nghiệm thu Production Readiness**:
   - **Chaos / AZ Failover**: ngắt 1 Availability Zone → kiểm chứng ALB/ECS Active-Active và Aurora failover < 30 giây qua RDS Proxy không rớt giao dịch.
   - **Tách tải Control Plane & ML**: kiểm thử chịu tải xác nhận độ trễ suy luận ML trên SageMaker không ảnh hưởng thông lượng xác nhận thanh toán ACID.
   - **Tuân thủ bảo mật**: 0 cảnh báo mức `CRITICAL`/`HIGH` trên AWS Security Hub; toàn bộ kiểm thử hồi quy bảo mật của FinTrust đạt 100%.
