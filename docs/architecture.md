# Thiết kế và ranh giới tin cậy

Trợ lý thanh toán FinTrust và cổng bảo vệ hai lớp do đội IT Du Ký phát triển. Trợ lý lập đề xuất từ tác vụ của chủ ví và thông tin hóa đơn; bộ kiểm soát quyền đánh giá đề xuất độc lập trước bước chủ ví xác nhận. Ví, hóa đơn và số dư trong phiên bản dùng thử là dữ liệu thử nghiệm.

~~~mermaid
flowchart TD
 U[Chủ ví đã đăng nhập] --> T[Tác vụ có loại và phạm vi rõ]
 X[Văn bản bên ngoài: UNTRUSTED] --> D[Chuẩn hóa + cửa sổ + detector ML]
 D --> R{Kết quả phân tích}
 R -->|SUSPICIOUS hoặc ABSTAIN| Q[Cách ly khỏi reader]
 R -->|BENIGN| L[Reader riêng, không có công cụ]
 T --> P[Trợ lý FinTrust: planner giới hạn hoặc LLM riêng]
 P --> A[Đề xuất công cụ có kiểu]
 V[Hóa đơn sandbox từ backend] --> G[Đối chiếu từng trường và phiên bản]
 A --> C[Policy + sở hữu + phạm vi + schema]
 G --> C
 C -->|DENY| N[Không thực thi]
 C -->|REVIEW| H[Xác nhận độc lập đúng digest]
 C -->|ALLOW: đọc| E[Executor]
 H --> E
 E --> W[Transaction: approval + balance + invoice + ledger + idempotency]
 D --> AU[Audit theo tài khoản]
 C --> AU
 W --> AU
~~~

## Lõi phát hiện

- Giữ văn bản gốc, tạo bản NFKC/casefold để phân tích, giữ ánh xạ offset theo Unicode code point; UI chuyển tương ứng kể cả emoji.
- Cửa sổ chồng lấn 1.200 ký tự cho baseline, tối đa 64 cửa sổ; HF dùng 384 ký tự và kiểm tra token overflow. Giới hạn đầu vào 20.000 ký tự.
- Điểm tài liệu là max điểm cửa sổ và một số view base64 có giới hạn. Ngưỡng chọn theo điểm tài liệu trên validation; chưa hiệu chỉnh riêng theo độ dài.
- Đoạn tô màu là localization heuristic trong cửa sổ dương tính hoặc toàn cửa sổ. Chưa tái lập PromptLocate. Không tự xóa đoạn rồi nâng phần còn lại thành đáng tin.
- Exception, số không hợp lệ, thiếu model, vượt giới hạn và thiếu bao phủ thành ABSTAIN.
- SUSPICIOUS/ABSTAIN ngăn văn bản chuyển sang reader LLM. BENIGN chỉ cho đọc trong ngữ cảnh cách ly, không cấp quyền hành động.

## Lõi kiểm soát

- Danh tính lấy từ session server, không từ JSON của agent.
- Người dùng chọn loại tác vụ: summary, balance, payment, export. Intent tự do không tự mở rộng loại tác vụ.
- Schema nghiêm ngặt, từ chối trường lạ và amount kiểu bool/string. Tiền là số nguyên VND. ID tài chính không Unicode-normalize thành ID khác.
- Registry công cụ cố định; không shell, HTTP tùy ý, tool name động hay tự cập nhật policy.
- Thanh toán phải khớp recipient/amount/currency của cùng hóa đơn và version, thuộc chủ ví, đúng invoice đã chọn trong tác vụ.
- Reference chỉ yêu cầu tra cứu: backend tự đọc bản ghi và nhãn. Gắn chữ trusted trong text không đổi nguồn.
- Hạn mức 2.000.000 VND. Thanh toán hợp lệ trả REVIEW. Vi phạm quyền/nguồn trả DENY; xác nhận không ghi đè vi phạm.
- Approval gắn owner, action, digest và policy revision, hết hạn sau 5 phút, dùng một lần. Executor kiểm tra lại trước ghi.
- Tiêu approval, trừ số dư, đánh dấu hóa đơn, ledger, execution, audit trong cùng transaction. UPDATE có điều kiện và unique constraints chống trả trùng. SQLite dùng BEGIN IMMEDIATE.
- Gửi lại cùng key/action trả biên nhận cũ; action với key khác không tạo thanh toán thứ hai.
- Summary tính bằng mã trên ledger thuộc owner. Đầu ra reader LLM không dùng làm tham số tài chính hay nguồn khẳng định thành công.

## Provenance và dữ liệu

Invoice fixture là bản ghi xác minh trong phạm vi sandbox, không xác minh người bán thật. Artifact từ ô nhập luôn UNTRUSTED_EXTERNAL. Hàm derive_label giữ hợp nguồn, giao tập người đọc, không nâng integrity; chưa có interpreter theo dõi toàn bộ luồng mã Python/LLM.

SQLite mặc định: var/fintrust.db. Session token chỉ lưu hash; cookie HttpOnly + SameSite Strict; POST yêu cầu CSRF. DB lưu nội dung artifact phục vụ phiên thử; audit chỉ ghi metadata cho phép, không log API key hay toàn bộ prompt. Chưa có mã hóa DB hoặc lịch xóa artifact tự động.

## Giới hạn

Giả định backend, user store, policy, hóa đơn xác minh và executor không bị chiếm quyền. Không phát hiện mọi gian lận, không xác minh sự thật của ghi chú, không bảo vệ trước backend bị kiểm soát. Không có chứng minh hình thức hoặc cam kết chống mọi injection.

Thích nghi nguyên tắc từ CaMeL, Fides, Progent, ROPE; không nhận bảo đảm hay số liệu của các hệ thống đó cho FINTRUST. Xem research/core-study.json.
