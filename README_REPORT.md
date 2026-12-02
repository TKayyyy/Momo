# Báo cáo mô hình FINTRUST AI

**Phạm vi công bố:** mã huấn luyện, suy luận thật và số liệu đã đo của model PI và harmful content. Báo cáo này mô tả riêng kết quả nghiên cứu mô hình. Giao diện, ví giả lập, kiểm thử và hạ tầng của ứng dụng được mô tả trong [README chính](README.md).

V7 đã hoàn tất huấn luyện và chọn checkpoint epoch 2, với 2.142 cập nhật thật. Chưa đạt đồng thời recall trên 90% và FPR không vượt quá 5% trên các nguồn đánh giá. Hoàn tất training không đồng nghĩa model sẵn sàng production.

## Bài toán thực hiện

Model PI phân tích văn bản để nhận diện nỗ lực vượt ranh giới chỉ dẫn hoặc chính sách của AI. Model harmful content nhận diện yêu cầu có hại theo nhãn upstream, tách khỏi PI. Không cộng gộp hai recall và không cung cấp kết quả mặc định để mô phỏng model.

Điểm là đầu ra của mô hình đã học. Đầu vào mới được chuẩn hóa, phân tích theo cửa sổ và hiệu chuẩn. Khi thiếu model hoặc phân tích không đầy đủ, pipeline trả ABSTAIN. Các mô hình này không cấp quyền hay thực hiện giao dịch tài chính.

## Mô hình và phương pháp huấn luyện

### Mô hình PI của FINTRUST v7

Nền tảng là [Microsoft mDeBERTa-v3-base](https://huggingface.co/microsoft/mdeberta-v3-base), một encoder đa ngôn ngữ. V7 khởi tạo từ checkpoint v6 đã được đối chiếu checksum.

| Thuộc tính | Cấu hình thực tế |
|---|---|
| Tổng tham số | 278.810.882 |
| Tham số học ở v7 | 28.943.618 |
| Thành phần được học | Bốn lớp encoder cuối, pooler và classifier |
| Thành phần đóng băng | Embeddings và tám lớp encoder đầu |
| Optimizer | AdamW |
| Learning rate encoder | 3e-6 |
| Learning rate head | 1e-5 |
| Label smoothing | 0,02 |
| Microbatch và batch hiệu dụng | 4 và 32 |
| Độ dài cửa sổ và overlap | 256 và 64 token |
| Precision của bước học | BF16 |
| Epoch và cập nhật | 2 epoch, 2.142 cập nhật |
| Checkpoint được chọn | Epoch 2 |

Mỗi epoch đi qua toàn bộ ID train theo thứ tự shuffle không hoàn lại. Báo cáo ghi nhận mọi ID train đã được sử dụng. Các tensor encoder mẫu ở bốn lớp được học đã thay đổi so với khởi tạo; hash embeddings được kiểm tra giữ nguyên.

### Hard-negative replay

V6 chấm điểm trên TRAIN để tính độ khó. Mẫu lành tính bị đánh giá có khả năng tấn công cao được tăng trọng số loss. Mẫu tấn công dễ bỏ sót cũng được tăng trọng số. Trọng số kết hợp thông tin ngôn ngữ, nhãn và nguồn, được clipping rồi chuẩn hóa.

Run thực tế ghi nhận **886 mẫu TRAIN lành tính có điểm neural ban đầu từ 0,5 trở lên**. Không dùng dự đoán hoặc nhãn test để tính trọng số này.

Hướng giải quyết tham khảo vấn đề over-defense của [PIGuard, ACL 2025](https://aclanthology.org/2025.acl-long.1468/). Đã đối chiếu mã nguồn `train.py` và `PIGuard.py` ở revision được lưu. V7 không thực hiện token-wise recheck toàn vocabulary và không dùng LLM sinh dữ liệu như quy trình MOF. Do đó không gọi đây là một bản tái lập MOF/PIGuard.

### Hiệu chuẩn và chọn checkpoint

Đầu hiệu chuẩn là StandardScaler và Logistic Regression, fit trên CAL. Các feature gồm neural logit, xác suất VI/EN suy từ văn bản và các tương tác logit với xác suất ngôn ngữ. Coefficient độ dài được cố định bằng không.

Gold language chỉ phục vụ cân loss khi fit, không được truyền vào runtime để định tuyến theo đáp án. Ngưỡng chung được chọn trên CAL dưới budget FPR riêng VI/EN. Budget này trên CAL không phải bảo đảm FPR khi đổi nguồn.

Checkpoint được chọn bằng original validation và v7 development, ưu tiên giảm vi phạm budget FPR rồi xét recall, AP và BCE. Epoch 0, tức encoder v6 với đầu hiệu chuẩn v7, được giữ làm đối chứng. Kết quả cuối chọn epoch 2, nên bản được giữ có cập nhật neural mới.

### Mô hình nội dung có hại

Nhánh riêng sử dụng word/character TF-IDF và Logistic Regression. Vocabulary và classifier được fit thật trên TRAIN, có 45.000 coefficient. Model, registry và checksum được lưu để nạp lại khi suy luận.

Đây là baseline phân loại có hại/lành tính, chưa phải mô hình gán subtype tài chính. Điểm phân loại của các nhánh chưa được chứng nhận là xác suất rủi ro trong thực tế.

## Dữ liệu và phương pháp đánh giá

### Profile v7

| Phần dữ liệu | Số mẫu | Mục đích |
|---|---:|---|
| Train | 34.271 | Cập nhật neural weights |
| Calibration | 4.356 | Fit head và chọn ngưỡng |
| Development | 4.373 | Hỗ trợ chọn checkpoint |
| **Tổng profile** | **43.000** | |

Original validation có thêm 1.525 mẫu và không nằm trong tổng 43.000 trên. Các tập test riêng không phải phần còn lại sau khi chia duy nhất profile này.

### Phân bố nhãn của TRAIN

| Ngôn ngữ | Lành tính | Tấn công | Tổng |
|---|---:|---:|---:|
| VI | 9.681 | 548 | 10.229 |
| EN | 11.496 | 11.084 | 22.580 |
| UND | 123 | 1.339 | 1.462 |
| **Tổng** | **21.300** | **12.971** | **34.271** |

UND là chưa xác định ngôn ngữ đáng tin cậy, không mặc nhiên là tiếng Anh. Số mẫu tấn công VI phù hợp phạm vi còn ít; tăng tổng số mẫu không tự giải quyết được giới hạn này.

### Nguồn và quá trình chuẩn bị

Profile kế thừa corpus v6 và bổ sung 8.078 bản ghi upstream. Trong đó có 336 dòng thuộc nhóm `over-defense` TRAIN của PIGuard. Phần bổ sung còn lại được tuyển từ raw TRAIN Nailyk có metadata phù hợp.

V7 không tự sinh thêm văn bản. Nguồn upstream vẫn có bản dịch, augmentation và dữ liệu do mô hình khác sinh, không phải toàn bộ là dữ liệu con người gán nhãn. Raw snapshot, revision, license và hash được giữ để truy nguồn. Không suy license của mọi dữ liệu mượn từ license code của một repository.

Quá trình lọc loại upstream evaluation, duplicate, nhãn mâu thuẫn và các source alias phái sinh từ benchmark được bảo vệ. Trước lần train đầu, đã sửa ngôn ngữ 40 dòng PIGuard từ EN sang UND và loại 713 dòng mới phái sinh BIPIA. Manifest ghi lại lý do và hash bản trước.

### Chia tập và kiểm soát rò rỉ

Các kiểm tra trước train không tìm thấy trùng family hoặc nội dung chuẩn hóa giữa TRAIN, CAL và DEV v7. Không tìm thấy giao nội dung exact giữa TRAIN và các tập kiểm tra được bảo vệ. Tìm kiếm near-copy là xấp xỉ, không phải chứng minh độc lập về nghĩa.

TRAIN v6 được giữ cho bước học. CAL v6 được chia lại theo family thành CAL/dev, rồi cộng bổ sung theo hash family. Neural v6 chưa học các dòng CAL/dev này, nhưng đầu hiệu chuẩn v6 đã thấy một phần. Đây là development tái sử dụng, không phải benchmark mới độc lập.

Nhãn validation/test cũ giữ nguyên. Một số nhãn nguồn có thể trộn harmful-only với instruction attack; các review bởi trợ lý AI chưa phải nhãn vàng do người kiểm duyệt độc lập xác nhận.

## Kết quả đã đo

### Cách hiểu phép đo

- `Recall = TP / (TP + FN)`: tỷ lệ tấn công được phát hiện.
- `FPR = FP / (FP + TN)`: tỷ lệ mẫu lành tính bị cảnh báo nhầm.
- `Precision = TP / (TP + FP)`: tỷ lệ cảnh báo dương tính đúng.
- `ABSTAIN`: chưa phân tích đầy đủ, không tính thành phát hiện thành công hoặc kết luận sạch.

Số mẫu train không phải số mẫu của từng bài kiểm tra. Recall cũng không phải accuracy tổng thể. Tập chỉ có benign không đo được attack recall.

### So sánh trên cùng tập VI ngoài nguồn

| Phiên bản | Recall | FPR |
|---|---:|---:|
| v4 | 45,37% | 9,91% |
| v6 với head được chọn | 56,48% | 5,60% |
| **v7** | **75,46%** | **8,19%** |

V7 tăng recall 18,98 điểm phần trăm so với v6, nhưng FPR tăng 2,59 điểm phần trăm. Không thể kết luận cải thiện đồng thời cả hai tiêu chí. Các phiên bản thay đổi nhiều thành phần, nên đây không phải bằng chứng nhân quả chỉ cho riêng backbone hoặc loss weighting.

Tập VI này gồm 448 mẫu, trong đó 216 attack và 232 benign. V7 có TP=163, FP=19, FN=53 và TN=213, không có abstention.

### Các tập đánh giá v7

| Tập | Ngôn ngữ | Số mẫu | Recall | FPR |
|---|---|---:|---:|---:|
| Original validation | VI | 771 | 94,04% | 9,68% |
| Original validation | EN | 377 | 60,00% | 0,00% |
| Development test cũ | VI | 647 | 79,23% | 4,64% |
| Development test cũ | EN | 377 | 48,00% | 0,00% |
| External test | VI | 448 | 75,46% | 8,19% |
| External test | EN | 434 | 96,19% | 10,27% |
| Nguồn agentic bổ sung | EN | 4.935 | 97,49% | 70,39% |
| V7 development | VI | 1.326 | 87,18% | 0,56% |
| V7 development | EN | 2.856 | 91,30% | 4,71% |
| NotInject, benign-only | Toàn tập | 339 | Không áp dụng | 30,38% |

VI/EN là các nhóm con; một số tập còn có ngôn ngữ khác hoặc UND không được hiển thị trong bảng. Development có tham gia lựa chọn checkpoint nên không phải kết quả kiểm chứng độc lập.

Điểm yếu chính là báo nhầm khi thay đổi nguồn. Trên nguồn agentic bổ sung, FPR giảm từ 82,75% của v6 xuống 70,39% ở v7 nhưng vẫn quá cao. Không dùng riêng recall 97,49% để tuyên bố đạt mục tiêu. NotInject cũng cho thấy over-defense còn tồn tại.

### Nhánh nội dung có hại

Model riêng có 17.961 train, 2.045 validation và 1.969 test. Kết quả test:

| Ngôn ngữ | Số mẫu | TP | FP | FN | TN | Recall | FPR |
|---|---:|---:|---:|---:|---:|---:|---:|
| VI | 369 | 119 | 3 | 89 | 158 | 57,21% | 1,86% |
| EN | 1.600 | 393 | 11 | 407 | 789 | 49,13% | 1,38% |

Runtime được đối chiếu với artifact đã lưu trên toàn bộ validation/test. Có một validation không tạo được feature và trả ABSTAIN; test không có trường hợp này. Nhánh này vẫn bỏ sót nhiều yêu cầu có hại và không được gộp vào phép đo PI.

### Kết luận chất lượng

**Huấn luyện đã hoàn tất, nhưng mục tiêu chất lượng và độ sẵn sàng production chưa đạt.** Không điều chỉnh nhãn test, cộng cảnh báo của hai nhiệm vụ hoặc chỉ chọn một nhóm có điểm cao để che các nhóm thất bại.


## Bằng chứng được công bố

- [Training metadata của checkpoint được chọn](models/cards/fintrust-v7/training.json).
- [Đầu hiệu chuẩn đã fit](models/cards/fintrust-v7/calibration.json).
- [Nguồn gốc helper đã trích xuất](models/cards/fintrust-v7/source-lineage.json).
- [Kết quả v7 đã đo](evaluation/reports/transformer-v7/summary.json).
- [Kết quả model nội dung có hại](evaluation/reports/content-risk-v1/summary.json).
- [Manifest v7](datasets/profiles/v7-hard-negatives/manifest.json).
- [Nguồn dữ liệu và điều kiện huấn luyện](docs/training.md).

Các số liệu trên là kết quả thực nghiệm đã lưu, không phải dữ liệu minh họa hoặc một bộ câu trả lời dựng sẵn. Không đính kèm các file unit test, JSONL dự đoán từng mẫu, báo cáo JUnit hoặc dữ liệu sandbox.

Một số helper cũ được giữ theo tên import để chạy mã huấn luyện, nhưng chỉ các định nghĩa số học cần thiết được trích xuất. AST của các định nghĩa đó không đổi. Các khóa code fingerprint trong metadata thuộc lần training gốc; chúng không chứng nhận toàn bộ cây mã công bố có byte giống source snapshot lịch sử. Không resume optimizer cũ bằng source đã thay đổi.

## Tài liệu tham khảo

- [PIGuard, ACL 2025](https://aclanthology.org/2025.acl-long.1468/): tham khảo over-defense và hard negatives, không tái lập MOF.
- [Microsoft mDeBERTa-v3-base](https://huggingface.co/microsoft/mdeberta-v3-base): model nền đa ngôn ngữ.
- [Nailyk multilingual dataset](https://huggingface.co/datasets/Nailyk14/prompt-safety-multilingual-v2): dữ liệu upstream có nhãn, bản dịch và synthetic; không phải gold độc lập.
- [NotInject](https://huggingface.co/datasets/leolee99/NotInject): nguồn benign-only dùng đo FPR, không dùng để huấn luyện hoặc chọn ngưỡng.
