# Đóng gói Container Lambda (`docker`)

Chứa Dockerfile và entrypoint dành riêng cho triển khai serverless trên AWS Lambda (ARM64 container image).

- `Dockerfile.lambda`: đóng gói mã nguồn Python, mô hình `baseline.joblib`, cấu hình `configs/` và adapter `mangum` trên nền `public.ecr.aws/lambda/python:3.12-arm64`.
- `lambda_handler.py`: điểm vào cho hai hàm Lambda (`api` qua Mangum/FastAPI và `db_init` để khởi tạo hoặc đặt lại dữ liệu sandbox PostgreSQL).

Đối với chạy cục bộ bằng Docker Compose (app và PostgreSQL), dùng `Dockerfile` và `compose.yaml` ở thư mục gốc.
