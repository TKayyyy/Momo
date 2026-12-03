# Mã nguồn lõi (`src/fintrust`)

Mã nguồn backend của FinTrust AI, tổ chức theo hai lớp phát hiện nội dung và kiểm soát thực thi.

**Trợ lý thanh toán FinTrust do đội IT Du Ký phát triển** sử dụng bộ lập đề xuất trong `adapters/agent.py`, được `service.py` điều phối qua `POST /api/run`. Bản mặc định lập đề xuất theo loại tác vụ; có thể cấu hình LLM với hai ngữ cảnh độc lập. Trợ lý không có quyền tự phê duyệt hoặc tự thực thi thanh toán.

- `interfaces/`: `api.py` (FastAPI REST endpoints, session cookie, CSRF, giới hạn body, CORS, security headers) và `cli.py` (lệnh `serve`, `verify-model`, `train`, `evaluate`, `evaluate-system`, `audit-data`).
- `service.py`: điều phối luồng xử lý chính giữa pipeline phát hiện, planner, kiểm soát quyền và executor.
- `contracts.py`: schema Pydantic v2 (`StrictModel`) cho đầu vào, đầu ra, tham số công cụ và kết quả thẩm định.
- `database.py`: định nghĩa bảng SQLAlchemy (`wallets`, `invoices`, `tasks`, `artifacts`, `actions`, `approvals`, `executions`, `ledger`, `audit_events`, `sessions`), transaction và seed dữ liệu sandbox.
- `detection/`: tiền xử lý NFKC, cắt cửa sổ trượt, định vị bằng chứng gợi ý, hiệu chuẩn, fusion và các adapter (`baseline`, `hf`, `azure`).
- `control/`: `Authorizer` (`engine.py`), nạp chính sách (`policy.py`), đối chiếu nguồn tham số (`parameter_guard.py`, `provenance.py`), phiếu phê duyệt một lần (`approvals.py`) và thực thi nguyên tử (`execution.py`).
- `adapters/`: planner giới hạn theo loại tác vụ, `LLMAgent` tách hai ngữ cảnh Planner và Reader (`agent.py`) và ví sandbox (`sandbox_wallet.py`).
- `audit.py`, `settings.py`, `verification.py`: ghi audit log, cấu hình biến môi trường và kiểm chứng model.
