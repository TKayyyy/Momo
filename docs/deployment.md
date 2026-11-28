# Triển khai trực tuyến

Đã kiểm tra Python/SQLite và build React trên Windows. Docker Engine chưa chạy nên chưa xác minh container/PostgreSQL. Dockerfile, compose, Caddyfile là cấu hình cần kiểm tra tiếp.

1. Chuẩn bị máy chủ Linux có Docker Compose, domain, cổng 80/443; giữ DB trong mạng nội bộ.
2. Build app; chạy một app worker và PostgreSQL. Giữ baseline/manifest đã đánh giá. Mật khẩu DB cần mã hóa đúng URI nếu chứa ký tự đặc biệt.
3. Caddy reverse proxy HTTPS trỏ app:8000, cùng mạng Docker. Publish cổng Caddy; không expose DB/app trực tiếp.
4. FINTRUST_ALLOWED_ORIGINS phải đúng origin HTTPS của domain; FINTRUST_SECURE_COOKIES=true.
5. Đặt FINTRUST_DEMO_PASSWORD trước khởi tạo DB đầu tiên. Đổi env sau đó không đổi password đã hash. Tài khoản dùng thử chỉ chứa dữ liệu giả lập.
6. Kiểm tra từ máy khác: đăng nhập, model ready, attack DENY, payment REVIEW trước xác nhận, ledger một lần ghi, hai user tách dữ liệu.
7. Bài nộp phải ghi URL công khai và tài khoản dùng được. Localhost không đáp ứng yêu cầu trực tuyến.

Nhiều instance cần migration DB có version thực, khóa seed, rate limiter dùng chung, giám sát, lịch lưu/xóa dữ liệu, bí mật, sao lưu và kiểm thử cạnh tranh trên DB đích. Bản hiện tại hỗ trợ một instance sandbox; schema_version là phiên bản mã, chưa phải Alembic migration.

Không tạo deployment, DNS hay tài khoản đám mây trong lần xây dựng cục bộ.
