# Script vận hành và tiện ích (`scripts`)

Tập hợp script PowerShell và Python phục vụ cài đặt, chạy cục bộ, huấn luyện, đóng gói và triển khai.

## Cài đặt, chạy và kiểm thử cục bộ
- `setup.ps1`: tạo `.venv`, cài dependency Python, tạo `.env` và build `apps/web`.
- `start.ps1`: khởi chạy FastAPI server phục vụ ứng dụng tại `127.0.0.1:8000`.
- `test.ps1`: chạy bộ kiểm thử `pytest`.
- `prepare-data.ps1`, `train.ps1`, `finetune.ps1`, `continue-vietnamese.ps1`: chuẩn bị dữ liệu và huấn luyện mô hình.

## Suy luận và đóng gói
- `predict_calibrated.py`, `screen_content.py`: chạy suy luận hiệu chuẩn với checkpoint FINTRUST V7 hoặc kiểm tra nội dung.
- `predict_transformer.py`: chạy suy luận với checkpoint Transformer v2/v3.
- `package.py`, `package_dataset.py`, `package_transformer.py`, `verify_model_package.py`, `audit_publication_metadata.py`: đóng gói và kiểm tra checksum gói phân phối.

## Triển khai AWS (`dev`)
- `build-and-push-dev.ps1`: build image Lambda ARM64 và đẩy lên Amazon ECR.
- `deploy-dev.ps1`, `destroy-dev.ps1`, `seed-cognito-users.ps1`, `smoke-test-dev.ps1`: triển khai, tạo tài khoản demo trên Cognito, kiểm tra smoke test và dọn tài nguyên `dev`.
