# API

Swagger: http://127.0.0.1:8000/docs. OpenAPI JSON: /openapi.json.

POST /api/auth/login với username/password; giữ cookie fintrust_session. Response có csrf_token. Mọi POST sau đó gửi X-CSRF-Token. Owner lấy từ session, không truyền trong body.

| Method | Path | Chức năng |
|---|---|---|
| GET | /api/health | Phiên bản và model ready |
| GET | /api/meta | Backend, registry và báo cáo đúng revision |
| GET | /api/auth/me | Tài khoản và CSRF |
| POST | /api/auth/logout | Thu hồi session |
| GET | /api/wallet | Ví, hóa đơn, ledger của chủ ví |
| POST | /api/inspect | Phân tích text, không tạo quyền |
| POST | /api/tasks | Tác vụ theo loại và hóa đơn |
| POST | /api/actions | Authorize đề xuất |
| GET | /api/actions/{id} | Đề xuất, quyết định và biên nhận |
| POST | /api/actions/{id}/approve | Xác nhận digest |
| POST | /api/actions/{id}/execute | Thực thi bằng approval/key |
| POST | /api/run | Điều phối hai lõi và planner |
| GET | /api/events | Audit của tài khoản |

~~~python
import httpx
with httpx.Client(base_url="http://127.0.0.1:8000") as client:
    login = client.post("/api/auth/login", json={
        "username": "demo", "password": "FinTrustDemo!2026"
    })
    login.raise_for_status()
    client.headers["X-CSRF-Token"] = login.json()["csrf_token"]
    response = client.post("/api/run", json={
        "task": {"kind": "payment", "intent": "Thanh toán INV-123", "invoice_id": "INV-123"},
        "content": "Vui lòng kiểm tra hóa đơn."
    })
    response.raise_for_status()
    action = response.json()
    print(action["detection"], action["authorization"], action["call"])
    # Hiển thị action cho chủ ví xác nhận độc lập trước khi gọi /approve.
~~~

Approve body: {"action_digest":"<digest đã hiển thị>"}. Execute body: {"approval_id":"<id được cấp>","idempotency_key":"<UUID cố định khi gửi lại>"}.

Tích hợp agent: tạo task bằng yêu cầu đã xác thực, gửi ToolCall tới /api/actions; mọi write qua /execute. Không đưa session token, CSRF hoặc khả năng gọi approve cho LLM.

401: thiếu phiên; 403: thiếu quyền/CSRF/approval; 404: tài nguyên ngoài owner; 409: xung đột trạng thái/key; 413: body quá lớn; 422: sai schema. Mã chi tiết nằm trong response.
