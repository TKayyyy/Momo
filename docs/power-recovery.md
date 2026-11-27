# Chạy v3 khi có nguy cơ mất điện

Worker được chạy bởi Windows Task Scheduler, tác vụ `FINTRUST-Vietnamese-v3-Resume`, độc lập với cây tiến trình Codex. Có thể tiếp tục dùng máy hoặc đóng Codex. Nếu máy tắt hoàn toàn, phải có điện, bật máy và đăng nhập lại tài khoản Windows hiện tại; tác vụ đăng nhập sẽ tự gọi `scripts/continue-vietnamese.ps1`.

Lượt đang chạy: `models/checkpoints/fintrust-distilmbert-v3-vi-resumable/`. Cứ 25 lần cập nhật optimizer sẽ lưu model, AdamW, scheduler, FP16 scaler, trạng thái RNG, epoch/vị trí và lịch sử. Việc lưu diễn ra tại ranh giới cập nhật để không mất gradient đang tích lũy. Giữ hai thế hệ snapshot, có SHA-256, fsync và đổi tên nguyên tử; khi bản mới hỏng sẽ thử bản trước. Không tải trọng số hoặc thực thi mã ngoài lúc khôi phục.

Đã kiểm thử khôi phục optimizer/RNG cho cùng bước cập nhật tiếp theo trên CPU và thử ngắt tiến trình thật rồi nạp lại snapshot CUDA ở update 50, vị trí 800. Đây là kiểm thử gián đoạn tiến trình; không khẳng định đã thử cắt nguồn vật lý. Tùy thời điểm tắt máy, những bước sau lần lưu hoàn tất gần nhất có thể phải chạy lại.

Theo dõi:

~~~powershell
Get-Content .\var\vietnamese-training\job.json
Get-Content .\models\checkpoints\fintrust-distilmbert-v3-vi-resumable\fintrust-progress.json
Get-Content .\var\vietnamese-training\worker.log -Tail 15
~~~

Worker tự thực hiện: huấn luyện → calibration validation → test → kiểm chứng trọng số → so sánh v2/v3 → đóng ZIP → giải nén/kiểm tra SHA và suy luận CPU. Lỗi được thử lại tối đa ba lần trong mỗi lần chạy; nếu không khắc phục được sẽ ghi `stage=failed` để xem log. Kết quả không được tự gán là đã cải thiện: báo cáo ghi đúng số đo và trường `improved`.

- Trạng thái: `var/vietnamese-training/job.json`.
- Snapshot: thư mục `resume/` bên trong checkpoint; chỉ dùng khôi phục cục bộ, không đóng gói để chia sẻ.
- Báo cáo cuối: `evaluation/reports/transformer-v3-vi/`.
- ZIP sau khi hoàn tất: `deliverables/fintrust-transformer-v3-vi-share.zip`.

Tác vụ đăng nhập tự gỡ sau khi hoàn tất và xác minh ZIP. Có thể chạy tiếp thủ công nếu cần:

~~~powershell
.\scripts\continue-vietnamese.ps1
~~~

Muốn dừng job và ngăn tự chạy lại, dùng các lệnh sau với đúng tên tác vụ của dự án:

~~~powershell
Stop-ScheduledTask -TaskName FINTRUST-Vietnamese-v3-Resume
Disable-ScheduledTask -TaskName FINTRUST-Vietnamese-v3-Resume
~~~

Máy không thể huấn luyện khi đã tắt hoặc hết pin. Việc khôi phục không cần tài khoản cloud, API key, quyền quản trị hoặc mật khẩu được lưu trong dự án.
