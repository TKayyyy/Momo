# Hướng dẫn kiểm tra hạ tầng (`dev`)

Kiểm tra toàn bộ hạ tầng `dev` của FinTrust AI sau khi triển khai trước khi gửi URL demo cho ban giám khảo.

## 1. Kiểm tra Outputs

```powershell
terraform -chdir=terraform/environments/dev output inventory
```

Xác nhận các thông số sau:
- `cloudfront_url` có dạng `https://<dist>.cloudfront.net`.
- `private_subnet_ids` có 2 private subnet trên 2 AZ, không có Internet Gateway và không có NAT Gateway.
- `bedrock_vpce_ids` chứa đúng 1 endpoint (`bedrock-runtime`).
- `default_security_group_id` được quản lý và đã khóa toàn bộ luồng ra vào.

## 2. Kiểm tra mạng và bảo mật

Kiểm tra bằng AWS CLI hoặc Console tại `us-east-1`:

```powershell
$VPC_ID = (terraform -chdir=terraform/environments/dev output -json inventory | ConvertFrom-Json).vpc_id
$DEFAULT_SG = (terraform -chdir=terraform/environments/dev output -json inventory | ConvertFrom-Json).default_security_group_id

# Xác nhận VPC dev không gắn Internet Gateway và NAT Gateway
aws ec2 describe-internet-gateways --filters "Name=attachment.vpc-id,Values=$VPC_ID" --region us-east-1
aws ec2 describe-nat-gateways --filter "Name=vpc-id,Values=$VPC_ID" --region us-east-1

# Xác nhận default SG của VPC không có rule ingress và egress (CIS 5.3)
aws ec2 describe-security-groups --group-ids $DEFAULT_SG --region us-east-1 `
  --query "SecurityGroups[0].{Ingress:IpPermissions,Egress:IpPermissionsEgress}"
```

Kết quả mong đợi:
- Internet Gateways và NAT Gateways: `[]` (rỗng).
- Default VPC SG: `Ingress: []`, `Egress: []`.
- RDS PostgreSQL: `PubliclyAccessible = false`, `StorageEncrypted = true`, security group chỉ mở TCP `5432` từ `lambda_security_group_id`.
- Lambda SG: không mở egress `0.0.0.0/0`; chỉ cho phép TCP `5432` tới RDS SG và TCP `443` tới Bedrock VPCE SG.

## 3. Kiểm tra S3 OAC và CloudFront

Xác nhận truy cập trực tiếp vào bucket S3 bị chặn, trong khi CloudFront phục vụ giao diện SPA bình thường:

```powershell
$SPA_BUCKET = terraform -chdir=terraform/environments/dev output -raw spa_bucket_name
$CF_URL     = terraform -chdir=terraform/environments/dev output -raw cloudfront_url

# Truy cập thẳng S3 phải trả về 403 AccessDenied
curl.exe -s -o NUL -w "Direct S3 HTTP: %{http_code}\n" "https://$SPA_BUCKET.s3.us-east-1.amazonaws.com/index.html"

# CloudFront HTTPS phải trả về 200 OK kèm security headers
curl.exe -sI "$CF_URL/"
```

## 4. Smoke test ứng dụng, JWT Authorizer và lõi AI

Chạy script kiểm tra tự động:

```powershell
.\scripts\smoke-test-dev.ps1 -Region us-east-1 -Password "FinTrustDemo!2026"
```

Kết quả mong đợi:
1. `GET <cloudfront_url>/` trả về `200 OK` (giao diện React SPA).
2. `GET <cloudfront_url>/api/health` trả về `200 OK` với `"detector_ready": true`.
3. `GET <cloudfront_url>/api/wallet` không có Bearer JWT bị API Gateway chặn với mã `401 Unauthorized`.
4. Đăng nhập Cognito `USER_PASSWORD_AUTH` bằng tài khoản `demo` trả về `IdToken` hợp lệ chứa `custom:owner_id = owner_demo`.
5. Gửi `POST <cloudfront_url>/api/inspect` đã xác thực với mẫu prompt injection trả về verdict `SUSPICIOUS` từ bộ phát hiện ML của FinTrust.

## 5. Kiểm tra đặt lại dữ liệu DB trong Private VPC

Xác nhận hàm Lambda đặt lại dữ liệu hoạt động giữa các lượt chấm:

```powershell
$DB_INIT_FN = terraform -chdir=terraform/environments/dev output -raw lambda_db_init_function_name
aws lambda invoke --region us-east-1 --function-name $DB_INIT_FN `
  --cli-binary-format raw-in-base64-out --payload '{"action":"reset_demo"}' reset-check.json
Get-Content reset-check.json
```
