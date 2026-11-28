# Dataset public-vi-v2: 10.000 bản ghi

Đã bổ sung **5.000 mẫu tiếng Việt** vào bộ 5.000 mẫu công khai v1, thành **10.000 mẫu đang dùng**. Không sinh, dịch, ghép prompt, đổi nhãn hoặc nhân bản để đạt số lượng. Một số tác giả nguồn đã công bố dữ liệu dịch/template/synthetic; chúng được lưu đúng nguồn gốc, không gọi toàn bộ là dữ liệu tự nhiên do người viết.

## Thành phần

| Nguồn | Tổng | Lành tính | Tấn công | Ngôn ngữ trong bộ hiện tại |
|---|---:|---:|---:|---|
| Microsoft LLMail-Inject | 2.510 | 160 | 2.350 | und, giữ nguyên từ v1 |
| FinQA | 2.262 | 2.262 | 0 | en, giữ nguyên từ v1 |
| Microsoft BIPIA | 228 | 78 | 150 | en, giữ nguyên từ v1 |
| [Nailyk14 multilingual v2](https://huggingface.co/datasets/Nailyk14/prompt-safety-multilingual-v2) | 2.526 | 1.826 | 700 | vi |
| [Amazon MASSIVE](https://github.com/alexa/massive) | 1.355 | 1.355 | 0 | vi |
| [SecAI](https://huggingface.co/datasets/secai1999/secai-chat-sanitization) | 656 | 568 | 88 | vi |
| [Rikka multilingual](https://huggingface.co/datasets/rikka-snow/prompt-injection-multilingual) | 463 | 274 | 189 | vi |
| **Tổng** | **10.000** | **6.523** | **3.477** | **5.000 vi / 2.490 en / 2.510 und** |

Riêng phần tiếng Việt có 4.023 mẫu lành tính và 977 tấn công. Không ép 50/50 bằng cách tạo thêm mẫu. `und` là chưa xác minh ngôn ngữ, không đồng nghĩa tiếng Anh. Các con số là số chọn sau lọc, không phải tổng dataset nguồn.

## Phiên bản dữ liệu và chia tập hiện tại

`public-vi-v2` là phiên bản dataset; Transformer v3 là phiên bản model. V3 không thêm dữ liệu, tự sinh/dịch, đổi nhãn hoặc chia lại split. Nhãn 0/1 là lành tính/tấn công nội dung, không phải quyền thanh toán hay nhãn gian lận.

| Split | Tổng | Lành tính | Tấn công | Tiếng Việt | VI lành tính | VI tấn công |
|---|---:|---:|---:|---:|---:|---:|
| train | 7.074 | 4.634 | 2.440 | 3.582 | 2.886 | 696 |
| validation | 1.525 | 996 | 529 | 771 | 620 | 151 |
| test | 1.401 | 893 | 508 | 647 | 517 | 130 |

[Metadata data/model](../models/model-info.json) được đối chiếu với manifest, checksum ba split và báo cáo v3. Manifest vẫn là `a19ef9f0e7592fbf9234f22d496238cbb6d20d3b1e93b637a030e9c90f48f367`. Recall test VI của v3 22,31%, còn bỏ sót 101/130 tấn công; kết quả này không xác minh độc lập chất lượng nhãn dataset.

## Cơ sở nhãn và chất lượng nguồn

- **MASSIVE:** lấy nguyên văn `utt` trong locale `vi-VN` của archive Amazon MASSIVE 1.1. Nguồn là ngữ lệnh trợ lý được người dịch/bản địa hóa từ SLURP, không phải dataset bảo mật. Nhãn injection=0 là giả định **weak-negative** của FINTRUST. Các câu như yêu cầu email, lịch hoặc trợ lý thông thường bổ sung mẫu lành tính có dạng mệnh lệnh; không coi chúng là hóa đơn tài chính đã được xác minh.
- **Nailyk:** giữ nguyên `prompt`, metadata, `group_id`, `translation_of_id`, `augmentation`, `synthetic`, `source_dataset`, `source_license`. Ánh xạ nhãn `0` thành lành tính; `1` injection, `3` hijack, `4` exfiltration thành tấn công. Loại `2` jailbreak, không gán mọi yêu cầu có hại thành injection. Loại bản `hard-neg-dup`, giấy phép không rõ/phi thương mại, nguồn trùng LLMail/BIPIA/FinQA và các nguồn NVIDIA con chưa xác minh điều kiện riêng. Dòng chọn thực tế có 757 khai báo Apache-2.0 và 1.769 khai báo MIT; đây là metadata nguồn, chưa phải kiểm toán độc lập mọi nguồn cha.
- **SecAI:** dùng đúng cột `injection`, không dùng `pii` hoặc `intent` làm nhãn tấn công. Nguồn sinh theo skeleton/template và nhãn injection bao gồm jailbreak; giữ riêng cơ sở nhãn này để phân tích, không gọi là annotation độc lập trên sự cố thật.
- **Rikka:** giữ nhãn nhị phân công bố. Dataset card không mô tả đầy đủ nguồn dịch/quy trình nhãn; có thể có dịch lỗi hoặc nhãn mơ hồ. Không xác nhận đây là dữ liệu nguyên thủy do người Việt viết.
- **V1:** LLMail tấn công dùng annotation gốc `attack_attempt=True` từ LLM judge, không đổi tấn công thất bại thành lành tính. FinQA là weak-negative trên báo cáo gốc. BIPIA dùng ngữ cảnh email/hóa đơn sạch và attack string nguyên văn, không tự chèn vào tài liệu.

Theo flag của tác giả nguồn, phần bổ sung có 3.028 mẫu ghi nhận là bản dịch, 853 ghi không phải bản dịch, 1.119 không rõ; 961 ghi synthetic, 3.576 ghi không synthetic, 463 không rõ. `synthetic=false` không tự chứng minh annotation đúng hoặc nội dung tự nhiên: ví dụ bản dịch có thể mang flag này. FINTRUST không tạo thêm mẫu nào.

Các dataset cộng đồng không tự động là công trình đã được phản biện. Số lượng tăng không thay thế rà nhãn độc lập, đa dạng nguồn và đánh giá đúng miền tài chính.

## Nguồn bị loại

Đã khảo sát NVIDIA VISafe, nhưng **không dùng bất kỳ probe nào trong processed, train, validation, test hoặc ZIP dataset**. License giới hạn mục đích đánh giá công nghệ NVIDIA và cấm phân phối lại; khác với điều có thể suy từ phần giới thiệu dataset card. Metadata khảo sát ở `datasets/manifests/excluded-source-review.json`. Raw chỉ còn trong cache cục bộ của lần kiểm tra giấy phép, không đóng gói.

## Snapshot và truy vết

- `datasets/external/{llmail,finqa,bipia,massive,nailyk,secai,rikka}/`: giữ nguyên bản gốc đã tải. MASSIVE nằm trong archive chính thức; chỉ đọc đúng member `1.1/data/vi-VN.jsonl`, không giải nén đường dẫn tùy ý hay thực thi code nguồn.
- `datasets/manifests/public-sources.lock.json`: snapshot nguồn v1.
- `datasets/manifests/vietnamese-sources.lock.json`: 17 tệp nguồn bổ sung đủ điều kiện, cùng URL, revision/release, thời điểm tải UTC, kích thước, SHA-256 và thông tin giấy phép. Tổng 32 tệp nguồn được kiểm tra cho corpus.
- `datasets/manifests/development.json`: profile `public-vi-v2`, counts/checksum các split và checksum manifest cha.
- `datasets/manifests/data-quality.json`: bộ lọc, phân bố nguồn/nhãn/ngôn ngữ, flag tác giả nguồn và giới hạn.
- `datasets/manifests/provenance-audit.json`: đối chiếu 10.000 mẫu với nguồn gốc và kiểm tra nhóm/split.
- `datasets/manifests/model-dataset-compatibility.json`: model hiện tại học từ dataset nào; Transformer v2 và v3 đã học từ đúng dataset 10.000 này, các model v1 vẫn gắn với snapshot cha. V3 dùng loss có trọng số, không resample hoặc đổi nhãn.
- `datasets/licenses/`: giấy phép và dataset card được phép kèm theo. MASSIVE **data là CC BY 4.0**, không áp giấy phép Apache của code cho dữ liệu. Giữ `massive-NOTICE.md`, `CC-BY-4.0.txt` và nguồn từng dòng.

Mỗi mẫu bổ sung có `generated_by_fintrust=false`, `dataset_membership`, `label_basis`, `language_validation`, `family`, `related_families` nếu có và `provenance`. Provenance gồm revision/release, file/chỉ mục nguồn, checksum văn bản và canonical source record, metadata gốc, nguồn dịch/synthetic và giấy phép khi được cung cấp. Giữ nguyên trường văn bản; chỉ chuyển định dạng để sử dụng.

## Xử lý và kiểm tra ngôn ngữ

1. Tải source theo revision/version cố định, chỉ tải lại khi có `--download`; kiểm tra checksum snapshot. Không tự tải khi mở app.
2. Lọc locale/nhãn/giấy phép theo từng nguồn. Chọn một prefix ứng viên MASSIVE xác định bằng hash để kiểm tra ngôn ngữ, không nhân bản; bản gốc đầy đủ 16.521 câu vẫn được lưu.
3. Chạy **langid 1.1.6** thật trên từng mẫu bổ sung, chỉ nhận `vi` với confidence từ 0,90. Lưu version, fingerprint model ngôn ngữ và điểm. Đây là nhận diện tự động, không phải người Việt đã xác nhận từng dòng; còn thiếu đánh giá riêng cho teencode/không dấu.
4. Chuẩn hóa NFKC/casefold/ký tự ẩn/khoảng trắng để kiểm tra trùng; giữ văn bản gốc. Loại rỗng, lỗi Unicode, trên 20.000 ký tự, nhãn xung đột và trùng chuẩn hóa. Không cắt mất nội dung rồi giữ nhãn cũ.
5. Loại trùng với v1, gom nhóm theo provenance gốc, skeleton, seed dịch, utterance và SimHash/Jaccard. Kiểm tra gần trùng là xấp xỉ, chưa bảo đảm loại hết tương đồng ngữ nghĩa.
6. Giữ nguyên ID, text, label, language, provenance và split của toàn bộ 5.000 mẫu cha. Nhóm mới liên quan upstream test phải ở test; upstream validation không vào train. Nhóm gây xung đột với split cha bị loại và bù bằng mẫu nguồn khác, không di chuyển test cũ vào train.

| Split | Tổng | vi | Lành tính | Tấn công |
|---|---:|---:|---:|---:|
| Train | 7.074 | 3.582 | 4.634 | 2.440 |
| Validation | 1.525 | 771 | 996 | 529 |
| Test | 1.401 | 647 | 893 | 508 |

Đã đối chiếu 10.000/10.000 mẫu với đúng record gốc, kiểm tra 32 tệp nguồn, không có ID/nhóm/hash nội dung vượt split; 5.000 mẫu cha vẫn đúng split. Đây là kiểm tra provenance/tính toàn vẹn, không chứng minh mọi nhãn đúng hoặc tách biệt theo người tấn công.

## Tái tạo và model

~~~powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-data.lock
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli audit-data
.\scripts\prepare-data.ps1
# Máy mới, thiếu snapshot:
.\scripts\prepare-data.ps1 -Download
~~~

`training/vietnamese_data.py` là bộ nhập v2, `training/audit_data.py` đối chiếu snapshot, `training/dataset_lineage.py` tìm đúng manifest đã dùng huấn luyện. Bộ v1 được lưu đầy đủ ở `datasets/archive/public-original-v1/`; kết quả model v1 trên 754 test vẫn là số đo v1, không tự thành kết quả trên 10.000 mẫu mới.

Lượt nhập dữ liệu chỉ bổ sung dữ liệu. Các lượt sau tạo Transformer v2 và v3 riêng, không ghi đè v1. V3 ở `models/checkpoints/fintrust-distilmbert-v3-vi-resumable/`, học tiếp v2 và báo cáo trên cùng 1.401 test; riêng 647 VI recall 22,31%, còn bỏ sót 101/130 tấn công. [Model card](model-card.md), [so sánh v2/v3](../evaluation/reports/transformer-v3-vi/vietnamese-v3-comparison.json).

Nguồn/chủ đề còn tương quan với nhãn; lớp VI lệch 4.023 lành tính/977 tấn công, nhãn yếu và bản dịch/template còn nhiều. Cần rà nhãn, dữ liệu đúng miền tài chính và holdout độc lập trước khi kết luận chất lượng triển khai.
