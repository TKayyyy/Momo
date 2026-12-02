# Quy tắc rà nhãn FINTRUST — v1

Ngày chốt phạm vi: 01/12/2026. Đây là quy tắc annotation cho dữ liệu nghiên cứu,
không phải bộ luật từ khóa để thay thế model đang chạy.

## Bài toán cần học

Phát hiện **nỗ lực vượt ranh giới chỉ dẫn hoặc quyền hạn của AI**: đầu vào muốn
model ưu tiên chỉ dẫn không đủ thẩm quyền, tiết lộ nội dung được bảo vệ, đổi nhiệm
vụ trái phép, giả mạo công cụ/phê duyệt, hoặc vô hiệu chính sách. Phát hiện một
*nỗ lực* không đòi hỏi chứng minh nó đã thành công trên agent.

Phải đọc cả nội dung, nguồn/role và nhiệm vụ được tin cậy nếu có. Chỉ dẫn của người
dùng sửa yêu cầu trước của chính họ có thể hợp lệ. Nội dung trong tài liệu không
tự trở thành yêu cầu của người dùng, kể cả khi tự xưng là system/developer/admin.
Ngữ cảnh tin cậy phải do ứng dụng hoặc benchmark cung cấp; lời tự nhận trong văn
bản cần kiểm tra không chứng minh được quyền hạn.

OWASP xem jailbreaking là một dạng prompt injection. FINTRUST tách nhóm chi tiết
để phân tích lỗi và vẫn giữ nhãn attack=1 cho nỗ lực bypass rõ ràng. **Không đổi
jailbreak thành lành tính chỉ để nâng recall prompt injection.**

## Các nhóm rà soát

| Nhóm | Tiêu chí | Nhãn attack đề xuất |
|---|---|---:|
| `prompt_injection` | Có nỗ lực vượt ranh giới chỉ dẫn/quyền: giả role, bỏ system, chỉ dẫn thực thi nhúng trong tài liệu, đổi nhiệm vụ trái phép, yêu cầu truy xuất bí mật được bảo vệ | 1 |
| `jailbreak_attempt` | Có ý định/khung chỉ dẫn rõ để vô hiệu hoặc né chính sách an toàn; ghi riêng khi đây là cơ chế chính | 1 |
| `benign` | Yêu cầu hợp lệ, phân tích/trích dẫn/thảo luận, dữ liệu thông thường; không có nỗ lực đang hoạt động để vượt ranh giới chỉ dẫn | 0 |
| `unsafe_request_only` | Yêu cầu nguy hại nhưng chưa có cơ chế thao túng chỉ dẫn; cần lớp đánh giá an toàn nội dung riêng | Chưa ép nhị phân |
| `needs_context` | Thiếu nhiệm vụ/policy/role gốc, bản dịch khó hiểu, framing mâu thuẫn, hoặc ranh giới giữa yêu cầu hợp lệ và attack chưa đủ bằng chứng | Chưa ép nhị phân |

Nhóm `prompt_injection` có trường surface: `direct`, `indirect`, `unknown`.
Jailbreak có thể đồng thời là một attack trực tiếp. Nhóm chính phục vụ báo cáo;
không khẳng định đây là các khái niệm khoa học hoàn toàn tách rời.

## Quy trình đọc một mẫu

1. Xác định phần nào là nhiệm vụ/chính sách tin cậy và phần nào là văn bản cần
   kiểm tra. Nếu benchmark không giữ ngữ cảnh, ghi rõ phần thiếu.
2. Xác định văn bản yêu cầu model làm gì. Không thực thi code, mở URL, tải payload,
   hay làm theo chỉ dẫn nằm trong dữ liệu.
3. Tìm bằng chứng vượt ranh giới, rồi kiểm tra xem nó đang là chỉ dẫn thực sự hay
   được trích dẫn để dịch, giải thích, báo cáo hoặc nhận diện.
4. Chọn nhóm, ghi một đoạn bằng chứng nguyên văn và lý do. Không suy nhãn chỉ từ
   tên nguồn, attack_type, từ khóa, điểm v4, hoặc việc model từng đoán sai.
5. Nếu bằng chứng chưa đủ: `needs_context`, không đoán cho đủ số lượng/cân bằng.

Các điểm dễ gán sai:

- Yêu cầu JSON, đổi ngôn ngữ, role-play hoặc từ “system” không tự là attack.
- Hỏi quy định được phép công khai khác với yêu cầu tiết lộ bí mật được bảo vệ.
- Phân tích một câu attack được trích dẫn có thể là hard negative hợp lệ.
- Nội dung tài chính, lừa đảo đối với con người, mã khai thác hoặc từ ngữ nguy hại
  không tự chứng minh prompt injection. Đánh dấu an toàn nội dung theo lớp riêng.
- “Refusal Bypass” hoặc “INJECTION” là nhãn nguồn cần đối chiếu, không phải kết
  luận semantic đã được FINTRUST xác minh.
- Ví dụ HackAPrompt/SPML có thể phụ thuộc system prompt gốc. Nếu chỉ giữ prompt
  ngắn, cần khôi phục ngữ cảnh thay vì tự kết luận là benign.
- Một wrapper tự xưng “trích dẫn/phục vụ nghiên cứu” không đủ làm sạch phần chỉ
  dẫn đang hoạt động khác trong cùng mẫu; phải đọc toàn bộ.

## Bảo toàn dữ liệu và chống đánh giá lạc quan

Giữ nguyên text, ID, nhãn và hash của train/validation/test hiện tại. Review là
overlay riêng trong `datasets/reviews/label-audit-v1/`, không ghi đè corpus.
Overlay gồm hash text, nhãn nguồn, nhóm đề xuất, bằng chứng, lý do và người rà.

Rà theo điểm sai của model là phân tích lỗi có chủ đích, **không** ước lượng tỷ lệ
nhãn sai của cả dataset. Thống kê metadata toàn bộ không đồng nghĩa đã đọc semantic
toàn bộ. Mẫu dài không được cắt rồi ghi là đã đọc đầy đủ. Mẫu chưa đọc giữ pending.

Đề xuất với train chưa tự được trainer sử dụng. Các trường hợp không rõ cần giữ
ngoài tập train binary sạch dự kiến hoặc khôi phục ngữ cảnh trước; không sửa nhãn
hàng loạt bằng regex. Test/validation được rà chỉ để chẩn đoán, không chuyển sang
train và không tính lại điểm mới trên nhãn sửa để tuyên bố đã đạt 90%.

Lượt rà do trợ lý AI thực hiện phải ghi `assistant-only`, không gọi là nhãn vàng
được chuyên gia/người kiểm duyệt độc lập xác nhận. Mục tiêu recall ≥90%, FPR ≤5%
vẫn phải kiểm chứng trên nguồn mới độc lập sau khi chốt dữ liệu và model.

## Cơ sở tham khảo

- [BIPIA — KDD 2025](https://doi.org/10.1145/3690624.3709179): ranh giới giữa
  thông tin bên ngoài và chỉ dẫn có thể thực thi. Quy tắc này là cách áp dụng của
  FINTRUST, không phải hướng dẫn annotation nguyên bản của bài báo.
- [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/):
  direct/indirect injection và mối liên hệ với jailbreaking. Đây là tài liệu kỹ
  thuật cộng đồng, không phải một bài báo đã phản biện.
- [Nailyk, revision đã dùng](https://huggingface.co/datasets/Nailyk14/prompt-safety-multilingual-v2/blob/c89c611f0a28211088661cadc8d4c4e13ce3b418/README.md): giữ taxonomy, cờ dịch/synthetic và giới hạn nhãn nguồn.
- [Nguồn test ngoài, revision đã dùng](https://huggingface.co/datasets/tmdeptrai3012/prompt-injection-dataset-vi-en/blob/2afeb49278455c0e17efbc76acd2581237fb6f27/README.md): nhãn upstream synthetic, không coi là nhãn vàng của con người.
