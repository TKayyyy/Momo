# Bộ kiểm thử tự động (`tests`)

Chứa các bài kiểm thử `pytest` cho API, bảo mật phân quyền, pipeline phát hiện và xử lý dữ liệu.

- `conftest.py`: fixture dùng chung (tạo DB tạm, app FastAPI test client).
- `test_api.py`, `test_control.py`: kiểm tra đăng nhập, CSRF, kiểm soát quyền, provenance tham số hóa đơn, approval một lần, idempotency và tranh chấp đồng thời.
- `test_content_routing.py`, `test_detection.py`, `test_providers.py`: kiểm tra định tuyến `ISOLATED_READER` / `QUARANTINED`, trạng thái `ABSTAIN` khi thiếu hoặc lỗi model, và tích hợp provider.
- `test_model_authenticity.py`, `test_thresholds.py`, `test_transformer_windows.py`: kiểm tra tính xác thực trọng số baseline, chọn ngưỡng validation và chia cửa sổ token.
- `test_data_pipeline.py`, `test_vietnamese_data.py`, `test_language_balance.py`, `test_resume_state.py`: kiểm tra pipeline dữ liệu, lọc ngôn ngữ tiếng Việt và lưu trạng thái resume huấn luyện.

## Chạy kiểm thử
```powershell
.\scripts\test.ps1
# Hoặc chạy trực tiếp:
.\.venv\Scripts\python.exe -m pytest -q
```
