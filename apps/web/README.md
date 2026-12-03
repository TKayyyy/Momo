# Giao diện Web (`apps/web`)

Ứng dụng giao diện của FinTrust AI viết bằng React 19, TypeScript, Vite và Tailwind CSS v4.

Giao diện giới thiệu **trợ lý thanh toán FinTrust do đội IT Du Ký phát triển**: nhận tác vụ, đọc thông tin hóa đơn, chuẩn bị thanh toán và tổng hợp chi tiêu qua backend. Hai lớp bảo vệ kiểm tra nội dung và quyền thực hiện trước khi chủ ví xác nhận. Ví và số dư trong bản dùng thử là dữ liệu thử nghiệm.

## Điểm vào ứng dụng
- `index.html` (`src/main.tsx`): giao diện chính tại `/`.
- `competition.html` (`src/competition/main.tsx`): giao diện dự thi bốn màn hình tại `/competition.html` (Phòng kiểm thử, Ví và hóa đơn, Sự kiện bảo mật, Mô hình và Cuộc thi).

## Thư mục chính
- `src/components/`, `src/screens/`, `src/data/`: các màn hình và thành phần của giao diện chính.
- `src/competition/`: mã nguồn riêng cho giao diện dự thi bốn màn hình.
- `public/`, `src/assets/`: ảnh, biểu tượng và tài sản tĩnh.
- `dist/`: thư mục build tĩnh do `npm run build` tạo ra để FastAPI phục vụ cùng một origin trên cổng `8000`.

## Lệnh chạy
```powershell
cd apps\web
npm ci
npm run dev    # Chạy Vite dev server, proxy /api về 127.0.0.1:8000
npm run build  # Kiểm tra TypeScript và build ra dist/
```
