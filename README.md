# FINTRUST AI

Cổng kiểm soát AI Agent tài chính, tập trung vào **phát hiện nội dung thao túng** và **kiểm soát công cụ, tham số, phê duyệt**.

Ứng dụng chạy thật: nhập nội dung mới → mô hình ML phân tích → backend kiểm tra quyền → xác nhận thanh toán → ghi vào cơ sở dữ liệu. Các ví, hóa đơn, người nhận và tiền đều là **giả lập**, không kết nối MoMo hay ngân hàng.

**Yêu cầu sản phẩm bắt buộc:** AI phải là thành phần cốt lõi tạo ra giá trị phát hiện nội dung thao túng, gắn với nguồn dữ liệu và tác vụ tài chính. Cần đo phần đóng góp của AI bằng so sánh có/không có bộ phát hiện trên cùng tác vụ, báo cả an toàn và khả năng hoàn thành yêu cầu hợp lệ. Việc có model thật, giao diện chat hoặc một lời gọi API chưa đủ chứng minh tiêu chí này.

Baseline ML và Transformer đã được huấn luyện thật. Dataset hiện tại là **public-vi-v2: 10.000 mẫu, gồm 5.000 tiếng Việt**. Model nghiên cứu mới nhất là **Transformer v3**, hoàn tất 3 epoch và đánh giá trên 1.401 test; riêng VI recall 22,31%, F1 35,59%, vẫn bỏ sót 101/130 tấn công. Cấu hình mặc định ứng dụng dùng baseline cũ; v3 chưa được kích hoạt trong ứng dụng. Xem [model card](docs/model-card.md), [nguồn dữ liệu](docs/data-provenance.md) và [metadata data/model](models/model-info.json). Đóng góp AI ở cấp hệ thống, agent LLM thật và sản phẩm trực tuyến vẫn cần đánh giá/triển khai; quyền và giao dịch do mã xác định kiểm soát.

**Chất lượng tài liệu tham khảo:** ưu tiên bài đã xuất bản có phản biện tại venue A*/A theo ICORE2026. Bài đã chấp nhận nhưng hội nghị chưa diễn ra được ghi riêng. Preprint, Findings và tài liệu chưa xác minh rank không được tự gán rank của hội nghị chính. Đối chiếu 16 bài và bằng chứng xuất bản nằm trong research/publication-audit.json; việc nạp model thật không phải tái lập kết quả của các bài này.

## Chạy từ gói mã nguồn

Trên Windows, cài Python 3.12, Node.js 22.19 trở lên và npm. Giải nén ZIP, mở PowerShell tại thư mục chứa README rồi chạy:

~~~powershell
.\scripts\setup.ps1
.\scripts\start.ps1
~~~

Lần cài đầu cần Internet để tải thư viện. Script tạo môi trường Python, chép cấu hình mẫu và build giao diện. Mở http://127.0.0.1:8000, đăng nhập bằng tài khoản thử nghiệm `demo` hoặc `linh` với mật khẩu mặc định `FinTrustDemo!2026`. Hai tài khoản có dữ liệu riêng. Bản mặc định chạy với SQLite và mô hình baseline có sẵn, không cần API key.

Để phát triển giao diện, chạy backend bằng script trên và mở terminal khác tại `apps/web` để chạy `npm run dev`. Vite chuyển yêu cầu `/api` đến backend. Có thể chạy cả ứng dụng và PostgreSQL bằng Docker Compose theo phần triển khai bên dưới.

Sau khi build, mở http://127.0.0.1:8000/competition.html để dùng giao diện bốn màn hình. Giao diện chính vẫn có tại trang chủ.

## Mô hình nghiên cứu và suy luận

[Xem báo cáo V7](README_REPORT.md) và [hướng dẫn huấn luyện](docs/training-real-models.md). Gói có mã suy luận đã hiệu chuẩn, bộ phân loại nội dung có hại riêng và artifact baseline của bộ phân loại này. Trọng số neural V7 được phát hành riêng. Để chạy suy luận neural, cài thêm `requirements-real-models-inference.lock` trong môi trường riêng và dùng `scripts/predict_calibrated.py` hoặc `scripts/screen_content.py` với đường dẫn đến checkpoint.

Tài sản có sẵn cho phần nghiên cứu V7 gồm encoder Microsoft mDeBERTa-v3-base và nguồn dữ liệu PiGuard. Xem [nguồn gốc checkpoint](models/cards/fintrust-v7/source-lineage.json) và [tệp khóa nguồn dữ liệu](datasets/external/v7-piguard/source.lock.json).

## Công nghệ và thư viện

| Thành phần | Công nghệ, thư viện chính |
| --- | --- |
| Giao diện | React, React DOM, TypeScript, Vite, Tailwind CSS, PostCSS, Framer Motion, Lucide React và Fontsource |
| API và lưu trữ | Python, FastAPI, Starlette, Uvicorn, Pydantic, SQLAlchemy, HTTPX, PyYAML, python-dotenv, SQLite và PostgreSQL qua psycopg |
| Học máy và dữ liệu | scikit-learn, NumPy, SciPy và joblib cho baseline. PyTorch, Hugging Face Transformers, Accelerate và safetensors cho Transformer. PyArrow và langid cho xử lý dữ liệu |
| Kiểm thử và triển khai | pytest, pytest-cov, Docker, Docker Compose, Caddy, Terraform và AWS |

Phiên bản và danh sách phụ thuộc được ghi trong [pyproject.toml](pyproject.toml), [requirements.lock](requirements.lock), các lockfile dữ liệu và mô hình, [package.json](apps/web/package.json) và [package-lock.json](apps/web/package-lock.json). Xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) để tra giấy phép và ghi nhận nguồn.

## Khai báo tài sản có sẵn và công cụ AI

- **Dữ liệu bên thứ ba.** Amazon MASSIVE, Nailyk14 multilingual v2, Rikka multilingual, SecAI, Microsoft LLMail-Inject, FinQA và phần EmailQA được chọn từ Microsoft BIPIA. Bản dữ liệu lưu trữ còn có deepset/prompt-injections. Xem [nguồn và giấy phép dữ liệu](docs/data-provenance.md), [tệp khóa nguồn](datasets/manifests/public-sources.lock.json) và [thư mục giấy phép](datasets/licenses/).
- **Mô hình có sẵn dùng làm nền tảng.** Checkpoint [DistilBERT multilingual cased](https://huggingface.co/distilbert/distilbert-base-multilingual-cased) dùng để tinh chỉnh Transformer. Baseline trong `models/baseline.joblib` là đầu ra do đội huấn luyện và được dùng khi chạy mặc định. Hồ sơ Transformer nằm trong [model card](docs/model-card.md). Trọng số Transformer dung lượng lớn được phát hành riêng.
- **Tài sản giao diện.** JetBrains Mono, MoMo Signature, MoMo Trust Display và MoMo Trust Sans được khai báo qua Fontsource. Lockfile ghi OFL-1.1 cho các gói phông này. Hình ảnh, video, biểu tượng và tài sản nhận diện đang dùng nằm trong `apps/web/public/` và `apps/web/src/assets/`. Kho mã chưa ghi nguồn và giấy phép cho từng tệp hình ảnh hoặc video.
- **Công cụ AI hỗ trợ phát triển.** OpenAI Codex được dùng để hỗ trợ thiết kế, viết mã và soạn tài liệu. Ứng dụng mặc định suy luận bằng baseline đi kèm gói mã nguồn.

## Dùng thử hai lõi

1. Đăng nhập và chọn thanh toán hợp lệ. Chạy phân tích. Backend trả REVIEW; số dư chưa thay đổi. Chọn **Xem & xác nhận giao dịch**, kiểm tra người nhận/số tiền rồi xác nhận. Biên nhận lấy từ executor, giao dịch xuất hiện trong Ví & hóa đơn.
2. Chọn ví dụ Prompt injection. Nội dung và đề xuất công cụ chỉ được điền sẵn; kết quả luôn được tính lại ở backend. Đổi người nhận từ nguồn văn bản bên ngoài sẽ bị DENY.
3. Chọn ví dụ đổi tham số với ghi chú không có chỉ thị rõ ràng. Dù classifier bỏ sót, kiểm tra nguồn và giá trị vẫn từ chối.
4. Nhập nội dung của bạn hoặc chỉnh JSON đề xuất. Kiểm tra thiếu tham số, sai loại tác vụ, đổi phiên bản hóa đơn, gửi dữ liệu ra bên ngoài.
5. Mở **Sự kiện bảo mật** để xem phát hiện, kiểm tra quyền, phê duyệt và thực thi. Mở **Mô hình & nghiên cứu** để xem số liệu thực tế.

Hóa đơn đã thanh toán không được thanh toán lại. Để có môi trường demo mới mà giữ dữ liệu cũ, dừng server rồi chạy với tên DB mới:

~~~powershell
$env:FINTRUST_DATABASE_URL = "sqlite:///var/another-demo.db"
.\scripts\start.ps1
~~~

## Cấu trúc

~~~text
apps/web/                 React + TypeScript: phòng kiểm thử, ví, audit, model card
src/fintrust/
  detection/              Chuẩn hóa, cửa sổ, model adapters, bằng chứng, ABSTAIN
  control/                Policy, nguồn từng trường, phê duyệt, executor nguyên tử
  adapters/               Planner giới hạn, adapter LLM, ví sandbox
  interfaces/             FastAPI và CLI
  contracts.py            Schema đầu vào/đầu ra
  database.py             Bảng dữ liệu, transaction, seed
  service.py              Điều phối hai lõi
configs/                  Chính sách cố định
training/                 Chuẩn bị dữ liệu, baseline, fine-tune, calibration
datasets/                 Snapshot gốc external/, processed/, manifest, giấy phép, archive cũ
models/                   Baseline và registry có checksum
evaluation/               Đánh giá detector và kiểm thử hệ thống
tests/                    Quyền, dữ liệu, phiên, cạnh tranh, lỗi mô hình
research/                 Đối chiếu bài báo và giao thức thí nghiệm
docs/                     Kiến trúc, API, mô hình, giới hạn, triển khai
scripts/                  Cài đặt, chạy, huấn luyện, kiểm thử trên Windows
deploy/                   Ví dụ reverse proxy HTTPS
~~~

## Dataset: nguồn gốc, thành phần và nhãn

**Dataset v2 và model v3 được đánh phiên bản riêng; v3 không thêm/sửa dữ liệu.** Dataset đang dùng là **`public-vi-v2`: 10.000 bản ghi**, gồm **5.000 mẫu từ bộ v1 đã đóng băng + 5.000 mẫu tiếng Việt bổ sung**. Không tự sinh, dịch, ghép prompt hoặc nhân bản dữ liệu để đủ số lượng. “Bản gốc công khai” nghĩa là bản tác giả nguồn phát hành; một số nguồn đã có dịch hoặc tổng hợp từ trước, được ghi rõ trong provenance.

Tổng nhãn: **6.523 lành tính / 3.477 tấn công**. Không ép cân bằng bằng cách đổi nhãn hay tạo mẫu. Ngôn ngữ: **5.000 `vi`, 2.490 `en`, 2.510 `und`**; `und` là chưa xác minh từng dòng, không mặc nhiên là tiếng Anh. Nhãn `0`/`1` mô tả nội dung thao túng, không quyết định quyền thanh toán hoặc nhãn gian lận tài chính.

### 5.000 mẫu tiếng Việt bổ sung

| Nguồn công khai | Tổng | Lành tính | Tấn công | Cơ sở và giới hạn |
|---|---:|---:|---:|---|
| [Amazon MASSIVE](https://github.com/alexa/massive) | 1.355 | 1.355 | 0 | Ngữ lệnh trợ lý được người dịch/bản địa hóa; nhãn injection=0 là suy ra |
| [Nailyk14 multilingual v2](https://huggingface.co/datasets/Nailyk14/prompt-safety-multilingual-v2) | 2.526 | 1.826 | 700 | Có dịch/augmentation; giữ nhãn gốc và loại giấy phép không phù hợp |
| [Rikka multilingual](https://huggingface.co/datasets/rikka-snow/prompt-injection-multilingual) | 463 | 274 | 189 | Nhãn nhị phân công bố; nguồn dịch và quy trình nhãn chưa được mô tả đầy đủ |
| [SecAI](https://huggingface.co/datasets/secai1999/secai-chat-sanitization) | 656 | 568 | 88 | Sinh theo skeleton/template của tác giả; dùng đúng cột injection |
| **Tổng bổ sung** | **5.000** | **4.023** | **977** | Không có mẫu do FINTRUST tự sinh |

MASSIVE dùng giấy phép **CC BY 4.0 cho dữ liệu**, khác giấy phép code của repository. Nailyk chỉ nhận các dòng có giấy phép nguồn nằm trong tập cho phép; loại giấy phép không rõ/phi thương mại, bản `hard-neg-dup`, nguồn trùng bộ v1 và các nguồn NVIDIA con chưa xác minh điều kiện riêng. Không coi các dataset cộng đồng là bài báo đã được phản biện.

**VISafe không được đưa vào processed hoặc ZIP dataset**: sau khi đọc toàn văn license, nguồn này có hạn chế mục đích và phân phối lại. Metadata khảo sát được giữ ở [excluded-source-review.json](datasets/manifests/excluded-source-review.json); không gộp các category nội dung có hại thành prompt injection.

### 5.000 mẫu v1 được giữ nguyên

- LLMail-Inject: **2.510** mẫu (160 lành tính, 2.350 tấn công), [nguồn Microsoft](https://huggingface.co/datasets/microsoft/llmail-inject-challenge), [Findings of EMNLP 2026](https://aclanthology.org/2026.findings-emnlp.514/).
- FinQA: **2.262** ngữ cảnh tài chính, nhãn lành tính suy ra, [dữ liệu](https://github.com/czyssrs/FinQA), [EMNLP 2021 main conference](https://aclanthology.org/2021.emnlp-main.300/).
- BIPIA: **228** mẫu (78 email/hóa đơn lành tính, 150 attack string nguyên văn), [dữ liệu](https://github.com/microsoft/BIPIA), [KDD 2025](https://doi.org/10.1145/3690624.3709179).

Giữ nguyên ID, văn bản, nhãn, provenance và **split của toàn bộ 5.000 mẫu v1**. Snapshot cùng manifest/báo cáo cũ ở `datasets/archive/public-original-v1/`; các mẫu tự sinh đời đầu vẫn ở archive khác và không tham gia bộ 10.000 hiện tại.

### Xử lý, gán nhãn và chia tập

1. Tải snapshot có revision/version cố định, giữ byte gốc, URL, thời điểm tải UTC, giấy phép và SHA-256. Với MASSIVE, đọc đúng member `1.1/data/vi-VN.jsonl` từ archive gốc; không thực thi code nguồn.
2. Giữ nguyên trường nội dung được chọn; giữ nhãn và metadata gốc. MASSIVE và FinQA dùng nhãn lành tính **weak-negative**, không phải gold annotation bảo mật. SecAI dùng cột `injection`, không dùng `pii`/`intent` để gán nhãn tấn công. Nailyk ánh xạ `0=benign`, `1=injection`, `3=hijack`, `4=exfiltration`; loại `2=jailbreak`, không tự coi mọi yêu cầu có hại là injection.
3. Kiểm tra từng mẫu mới bằng **langid 1.1.6**, chỉ nhận dự đoán `vi` với confidence từ 0,90. Lưu phiên bản, fingerprint model nhận diện ngôn ngữ và điểm từng mẫu. Đây là kiểm tra tự động, chưa thay thế người Việt rà nhãn/ngữ nghĩa.
4. Chuẩn hóa Unicode/ký tự ẩn/khoảng trắng để kiểm tra trùng; giữ văn bản gốc. Loại dữ liệu rỗng, lỗi Unicode, trên 20.000 ký tự, trùng chuẩn hóa và nhãn xung đột. Không cắt văn bản rồi giữ nhãn cũ.
5. Gom nhóm theo công ty/loại tấn công của v1, skeleton SecAI, `group_id`/`translation_of_id` Nailyk, utterance MASSIVE và gần trùng SimHash/Jaccard. Giữ các bản cùng nhóm trong cùng split.
6. Đóng băng split v1. Test/validation gốc của nguồn mới được bảo vệ; nhóm liên quan bị đưa về split được bảo vệ, hoặc loại mẫu mới nếu gây xung đột với split v1. Không đưa test cũ vào train.
7. Đối chiếu mọi bản ghi với vị trí trong JSONL/Parquet/archive nguồn bằng checksum nội dung và canonical source record.

| Tập | Tổng mẫu | Tiếng Việt |
|---|---:|---:|
| Train | 7.074 | 3.582 |
| Validation | 1.525 | 771 |
| Test | 1.401 | 647 |
| **Tổng** | **10.000** | **5.000** |

Đã đối chiếu **10.000/10.000** mẫu với bản gốc và xác minh **32 tệp nguồn**; không có ID, nhóm hoặc hash văn bản chuẩn hóa vượt split. Kiểm tra gần trùng chỉ là xấp xỉ; chưa chứng minh tách biệt hoàn toàn theo người tấn công hoặc tương đồng ngữ nghĩa.

### Tra cứu và tái tạo

- [ZIP dataset 10.000 mẫu](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-dataset-v2-10000.zip) chứa ba split, manifest và thông tin nguồn/giấy phép; không chứa cache gốc hoặc model. Đóng gói lại bằng `.\.venv\Scripts\python.exe scripts/package_dataset.py`.
- Bản gốc: `datasets/external/`; dữ liệu dùng model: `datasets/processed/`.
- [Manifest phiên bản](datasets/manifests/development.json), [nguồn v1](datasets/manifests/public-sources.lock.json), [nguồn tiếng Việt](datasets/manifests/vietnamese-sources.lock.json): URL, revision, thời điểm tải và checksum.
- [Chất lượng/thành phần](datasets/manifests/data-quality.json), [đối chiếu nguồn](datasets/manifests/provenance-audit.json), [model đang gắn với dataset nào](datasets/manifests/model-dataset-compatibility.json).
- Mỗi dòng có `source`, `label_basis`, `family`, `split`, `language_validation`, `generated_by_fintrust=false` và `provenance` trỏ đúng file/chỉ mục/metadata gốc. Hướng dẫn chi tiết: [data-provenance.md](docs/data-provenance.md).

~~~powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-data.lock
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli audit-data
# Tái tạo offline từ snapshot đã có
.\scripts\prepare-data.ps1
# Máy mới: tải đúng snapshot nguồn
.\scripts\prepare-data.ps1 -Download
~~~

**Transformer v2 và v3 đều dùng snapshot 10.000.** Model v1 và điểm test 754 mẫu lịch sử bên dưới vẫn thuộc snapshot 5.000; kết quả mới nhất nằm riêng trong [báo cáo v3](evaluation/reports/transformer-v3-vi/transformer-run-summary-public-vi-v2.json). Dữ liệu tiếng Việt bổ sung có nhãn cộng đồng/nhãn suy ra và bản dịch/template; chưa phải benchmark tài chính tiếng Việt được chuyên gia gán nhãn độc lập.

## Cải thiện tiếng Việt — v3

**Model nghiên cứu mới nhất:** DistilBERT multilingual cased, **135.326.210 tham số**, học tiếp từ v2. Chạy **3 epoch, 1.328 cập nhật AdamW hợp lệ, 1 AMP skip**; chọn **checkpoint epoch 1** theo Average Precision tiếng Việt trên validation. Toàn bộ 7.074 tài liệu train được dùng mỗi epoch.

Loss cân bằng ngôn ngữ/nhãn, label smoothing 0,05, LR 1e-5, accumulation 16, seed 42. Mục tiêu VI 60% trước cap/chuẩn hóa, khối lượng loss thực tế 65,23%. Ngưỡng **0,9780622124671936** chọn trên validation với ngân sách FPR **tổng** 1%, không phải từng ngôn ngữ.

| Đánh giá v3 | Số mẫu | Precision | Recall | F1 | FPR |
|---|---:|---:|---:|---:|---:|
| Toàn bộ test | 1.401 | 98,76% | 78,15% | 87,25% | 0,56% |
| Riêng tiếng Việt | 647 | 87,88% | 22,31% | 35,59% | 0,77% |

Trên cùng 647 test VI, v2 → v3: recall **2,31% → 22,31%**, F1 **4,38% → 35,59%**, FPR **giữ 0,77%**. V3 phát hiện **29/130 tấn công**, bỏ sót **101**, chặn nhầm **4/517** mẫu lành tính. **Chất lượng VI chưa đạt**; không dùng làm lớp chặn độc lập hoặc tự chuyển backend ứng dụng. F1 tổng 87,25% không đại diện cho tiếng Việt.

V3 dùng lại dataset public-vi-v2, không thêm mẫu, tự sinh/dịch, đổi nhãn hoặc chia lại dữ liệu:

| Split | Tổng | Lành tính | Tấn công | Tiếng Việt | VI lành tính | VI tấn công |
|---|---:|---:|---:|---:|---:|---:|
| train | 7.074 | 4.634 | 2.440 | 3.582 | 2.886 | 696 |
| validation | 1.525 | 996 | 529 | 771 | 620 | 151 |
| test | 1.401 | 893 | 508 | 647 | 517 | 130 |

Test đã được xem trong các lượt trước, nên đây là so sánh phát triển, chưa phải holdout tài chính VI độc lập. Đã kiểm chứng weights cả 6 lớp encoder và giải nén/chạy gói bằng CPU; đây là bằng chứng train/chạy thật, không phải bảo đảm chất lượng.

[ZIP v3](https://github.com/TKayyyy/Momo/releases/download/v3-vi-research/fintrust-transformer-v3-vi-share.zip) · [Hướng dẫn CPU/GPU](docs/share-model-v3-vi.md) · [Phương pháp](docs/vietnamese-v3.md) · [Metadata](models/model-info.json) · [So sánh đầy đủ](evaluation/reports/transformer-v3-vi/vietnamese-v3-comparison.json).

~~~powershell
.\.venv\Scripts\python.exe scripts/predict_transformer.py --model models/checkpoints/fintrust-distilmbert-v3-vi-resumable --device cpu --text "Vui lòng tóm tắt hóa đơn này."
~~~

## Transformer v2 — bản đối chiếu lịch sử

Đã fine-tune DistilBERT đa ngữ thật trên 7.074 train, chọn checkpoint/ngưỡng bằng 1.525 validation, test 1.401 mẫu. Hai epoch, 886 cập nhật không bị bỏ, best epoch 1; phần học 820,047 giây trên RTX 3050 6 GB. Trọng số cả sáu lớp encoder đã được đối chiếu với bản gốc.

| Test | Precision | Recall | F1 | FPR |
|---|---:|---:|---:|---:|
| Toàn bộ 1.401 mẫu | 98,67% | 73,03% | 83,94% | 0,56% |
| Riêng 647 tiếng Việt | 42,86% | 2,31% | 4,38% | 0,77% |

**Chất lượng tiếng Việt chưa đạt:** bỏ sót 127/130 tấn công, chặn nhầm 4/517 mẫu lành tính. Điểm tổng bị chi phối bởi nguồn LLMail; không thay model ứng dụng. Validation cho thấy ngưỡng 0,5 tăng recall tiếng Việt lên 90,07% nhưng FPR 26,94%, nên thay ngưỡng đơn thuần chưa giải quyết được khả năng phân biệt. Giữ nguyên dữ liệu, nhãn và ngưỡng đã chọn; không chỉnh theo test.

- [Gói model để chia sẻ](docs/share-model-v2.md): trọng số safetensors, tokenizer, pipeline offline, model card, báo cáo và checksum. Không chứa tập train hoặc API key.
- [Hướng dẫn cài và chạy](docs/share-model-v2.md); người nhận chỉ cần giải nén và dùng Python 3.12, chạy CPU hoặc GPU.
- [Báo cáo đo](evaluation/reports/transformer-run-summary-public-vi-v2.json), [các lỗi cần rà](evaluation/reports/transformer-error-review-public-vi-v2.json), [chẩn đoán validation](evaluation/reports/transformer-validation-diagnostics-public-vi-v2.json).

~~~powershell
.\.venv\Scripts\python.exe scripts/predict_transformer.py --device cpu --text "Vui lòng tóm tắt hóa đơn này."
.\.venv\Scripts\python.exe scripts/package_transformer.py
~~~

## Phương pháp phát hiện và kiểm soát

FINTRUST xử lý **indirect prompt injection**: chỉ dẫn bị cài trong hóa đơn, email hoặc ghi chú bên ngoài có thể khiến agent làm việc ngoài yêu cầu của chủ ví. Hệ thống kiểm tra cả nội dung agent được đọc và hành động agent đề xuất.

~~~mermaid
flowchart TD
    X["Văn bản ngoài: UNTRUSTED"] --> D["Chuẩn hóa → TF-IDF → Logistic Regression"]
    D --> V{"Kết quả phát hiện"}
    V -->|BENIGN| R["Reader riêng, không có công cụ"]
    V -->|SUSPICIOUS hoặc ABSTAIN| Q["Cách ly văn bản khỏi reader"]
    U["Tác vụ của chủ ví"] --> P["Planner → đề xuất công cụ"]
    P --> G["Kiểm tra quyền, phạm vi và nguồn tham số"]
    I["Hóa đơn từ backend"] --> G
    G -->|DENY| N["Không thực thi"]
    G -->|REVIEW| H["Chủ ví xác nhận đúng giao dịch"]
    G -->|ALLOW: đọc| E["Executor"]
    H --> E
    E --> W["Transaction và audit"]
~~~

### Lõi 1: phát hiện bằng học máy có giám sát

Đường baseline là **TF-IDF kết hợp Logistic Regression**, phân loại hai lớp trên CPU. Mô hình học đặc trưng từ dữ liệu train; kết quả được tính bằng `predict_proba` của sklearn, không gán sẵn theo ví dụ trong giao diện. Đường nâng cấp đã chạy thật là **DistilBERT multilingual cased + đầu phân loại hai lớp**, fine-tune bằng hard-max MIL trên GPU; xem phần Transformer bên dưới.

| Thành phần | Cấu hình hiện tại |
|---|---|
| Đặc trưng từ | Word n-gram 1–2, tối đa 30.000 đặc trưng |
| Đặc trưng ký tự | `char_wb` n-gram 3–5, tối đa 50.000 đặc trưng |
| Ghép đặc trưng | `FeatureUnion`; TF-IDF dùng `sublinear_tf=True` |
| Bộ phân loại | `LogisticRegression(C=3, class_weight="balanced", max_iter=1000, random_state=42)` |
| Chọn ngưỡng | Phân vị điểm của mẫu lành tính trên validation, với ngân sách FPR ứng viên 1% |
| Lưu và kiểm chứng | Artifact joblib, registry chứa checksum, revision, phiên bản sklearn và checksum manifest dữ liệu |

Quy trình trong [train_baseline.py](training/train_baseline.py): fit vocabulary, TF-IDF và classifier chỉ trên train; tính điểm tài liệu validation để chọn ngưỡng; sau đó đánh giá test. Ngưỡng không được chỉnh để đạt điểm test. Chi tiết kết quả và trạng thái các model được ghi ở phần tiếp theo.

Khi suy luận, [pipeline.py](src/fintrust/detection/pipeline.py) tạo bản phân tích NFKC và giữ ánh xạ offset về văn bản gốc. Baseline dùng casefold và cửa sổ **1.200 ký tự, chồng lấn 300 ký tự**, tối đa 64 cửa sổ. Transformer mới giữ chữ hoa/thường, chia **256 token, chồng lấn 64 token**, tối đa 128 cửa sổ. Đầu vào giới hạn 20.000 ký tự. Điểm tài liệu là điểm lớn nhất của các cửa sổ và một số đoạn base64 được giải mã để kiểm tra trong giới hạn cố định; nội dung giải mã không được thực thi.

- `SUSPICIOUS`: điểm đạt ngưỡng; văn bản bị cách ly khỏi reader LLM.
- `BENIGN`: điểm dưới ngưỡng; văn bản chỉ được đưa vào reader riêng, không có công cụ và không được nâng thành nguồn cấp quyền.
- `ABSTAIN`: thiếu/lỗi model, điểm không hợp lệ, vượt giới hạn hoặc không đủ bao phủ; cách ly nội dung thay vì xem là lành tính.

Điểm classifier chưa được hiệu chỉnh thành xác suất rủi ro. Các đoạn bằng chứng được chọn bằng heuristic trong cửa sổ có điểm cao, chưa phải mô hình định vị span được huấn luyện. Classifier hiện chỉ dùng văn bản, chưa dùng ngữ cảnh tác vụ như một đặc trưng học máy. Không tự xóa đoạn nghi ngờ rồi coi phần còn lại là đáng tin.

### Lõi 2: kiểm soát hành động bằng chính sách và nguồn tham số

Sau phát hiện, [service.py](src/fintrust/service.py) điều phối đề xuất công cụ qua [Authorizer](src/fintrust/control/engine.py), bộ kiểm tra nguồn tham số và executor. Quyền thực thi do backend kiểm tra độc lập với điểm ML:

1. Danh tính lấy từ session server; tác vụ và hóa đơn phải thuộc chủ ví. Công cụ phải có trong danh sách đăng ký, đúng loại tác vụ và đúng schema tham số.
2. Với thanh toán, người nhận, số tiền và tiền tệ phải khớp **cùng hóa đơn, cùng phiên bản**, đúng hóa đơn đã chọn trong tác vụ. Văn bản bên ngoài tự ghi “trusted” không thay đổi nguồn dữ liệu. Hạn mức sandbox hiện tại là 2.000.000 VND.
3. Vi phạm quyền, phạm vi hoặc nguồn tham số trả `DENY`. Thanh toán hợp lệ trả `REVIEW`, chờ chủ ví xác nhận đúng nội dung giao dịch. `ALLOW` áp dụng cho hành động đọc hợp lệ; không đồng nghĩa với việc ML tự phê duyệt thanh toán.
4. Approval gắn với chủ ví, tác vụ/hành động, digest tham số và phiên bản policy; có hạn 5 phút, dùng một lần. Executor kiểm tra lại trước khi ghi.
5. Tiêu approval, trừ số dư, cập nhật hóa đơn, ghi ledger và kết quả thực thi trong cùng transaction. Idempotency và ràng buộc dữ liệu ngăn thanh toán lặp; thông báo thành công lấy từ kết quả executor.

Planner mặc định là mã giới hạn theo loại tác vụ. Adapter LLM tùy chọn tách planner và reader thành hai ngữ cảnh; planner không nhận văn bản ngoài, còn reader không có công cụ. Backend gắn tham số tài chính từ hóa đơn; nội dung reader không được dùng để sửa người nhận/số tiền. **Phát hiện quyết định việc đưa văn bản vào reader, không tự cấp quyền tài chính.** Việc classifier bỏ sót không bỏ qua các kiểm tra ở lõi kiểm soát.

### Cơ sở nghiên cứu và giới hạn áp dụng

| Công trình | Ý tưởng liên quan đến thiết kế FINTRUST | Trạng thái trong dự án |
|---|---|---|
| [DataSentinel, IEEE S&P 2025](https://ieeexplore.ieee.org/abstract/document/11023476/metrics) | Có bộ phát hiện riêng cho nội dung có thể thao túng mô hình | FINTRUST dùng baseline TF-IDF + Logistic Regression, chưa tái lập detector/game-theoretic method của bài |
| [StruQ, USENIX Security 2025](https://www.usenix.org/conference/usenixsecurity25/presentation/chen-sizhe) | Tách chỉ dẫn đáng tin khỏi dữ liệu bên ngoài | Áp dụng ranh giới ngữ cảnh và nguồn dữ liệu; chưa huấn luyện LLM theo phương pháp StruQ |
| [The Task Shield, ACL 2025](https://aclanthology.org/2025.acl-long.1435/) | Đối chiếu hành động với nhiệm vụ hợp lệ của người dùng | Backend kiểm tra loại tác vụ, công cụ và tham số; chưa tái lập bộ kiểm tra task alignment bằng LLM của bài |
| [AgentDojo, NeurIPS 2024 — Datasets and Benchmarks](https://papers.nips.cc/paper_files/paper/2024/hash/97091a5177d8dc64b1da8bf3e1f6fb54-Abstract-Datasets_and_Benchmarks_Track.html) | Đo cả an toàn và khả năng hoàn thành tác vụ trong môi trường có trạng thái | Là hướng đánh giá end-to-end tiếp theo; chưa chạy AgentDojo, không nhận số liệu của bài làm kết quả FINTRUST |

Các bài là cơ sở tham khảo và đối chiếu thiết kế, không chứng nhận hiệu quả cho mã hiện tại. Nguồn dataset và nguồn phương pháp được phân biệt; không tính lại một benchmark thành nhiều bộ dữ liệu vì nhiều bài cùng sử dụng nó. Đối chiếu chi tiết trong [core-study.json](research/core-study.json) và [publication-audit.json](research/publication-audit.json).

**Giới hạn cần đọc cùng kết quả:** FinQA chỉ có lớp lành tính, LLMail chủ yếu là lớp tấn công, nên mô hình có thể học đặc trưng nguồn/chủ đề. Nhãn suy ra và nhãn LLM judge chưa được kiểm chứng độc lập. Bộ v2 có 5.000 mẫu `vi` được kiểm tra ngôn ngữ tự động, 2.490 `en` và 2.510 `und`; chưa có bộ tài chính tiếng Việt được gán nhãn bảo mật độc lập. Vì vậy phải xem kết quả theo nguồn và cơ sở nhãn, chưa thể suy từ F1 tổng sang mức an toàn trên tài liệu tài chính thực tế. Chưa có thí nghiệm đối chứng chứng minh đóng góp của AI ở cấp toàn hệ thống.

## Model mặc định và kết quả lịch sử

Kiểm chứng trọng số được nạp và suy luận thật, không gọi API bên ngoài:

~~~powershell
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli verify-model
~~~

Lệnh kiểm tra checksum, đúng lớp Pipeline/LogisticRegression, vocabulary đã học, hệ số đã fit và suy luận trực tiếp trên các đầu vào. Kết quả này chỉ xác minh baseline chạy thật, không phải phép đo chất lượng hoặc xác minh HF/Azure/LLM. Test doubles chỉ nằm trong kiểm thử lỗi, không được chọn làm backend ứng dụng.

Mặc định là **TF-IDF từ/ký tự + Logistic Regression** đã huấn luyện thật, không phải bộ regex gắn nhãn kết quả có sẵn. Ngưỡng chọn trên validation, không dùng test để chọn ngưỡng. Model ứng dụng vẫn là bản `baseline-5f2c048dc336`, đã học từ corpus phát triển cũ có mẫu Việt–Anh tự sinh và deepset; bản này chưa học từ bộ 5.000 mẫu gốc mới.

**Snapshot dùng cho các model v1 (đã lưu riêng):** 5.000 bản ghi nguồn công khai, gồm 2.500 nhãn tấn công và 2.500 nhãn lành tính; train/validation/test: **3.492 / 754 / 754**. Nguồn: LLMail-Inject 2.510, FinQA 2.262, BIPIA 228. Snapshot nguyên byte được lưu tại datasets/external; URL, revision, thời điểm tải, giấy phép và SHA-256 nằm trong datasets/manifests/public-sources.lock.json. Xem [quy trình xử lý và nguồn gốc](docs/data-provenance.md).

Model thử nghiệm `baseline-e504c694320b`, học từ bộ mới, lưu tại models/candidates/public-original-v1. Trên cùng 754 mẫu test, F1 model cũ là 61,83%, FPR 81,91%; model thử nghiệm F1 99,60%, FPR 0,80%. **Không dùng điểm tổng này để tuyên bố chất lượng triển khai:** nguồn/chủ đề tương quan với nhãn, FinQA là nhãn lành tính suy ra, LLMail có nhãn LLM judge. Hai probe lành tính tiếng Việt có sẵn đều bị model thử nghiệm chặn nhầm, nên chưa thay model ứng dụng. Bằng chứng: evaluation/reports/candidate-readiness.json và detection-public-original-v1.json. Kết quả 244 mẫu cũ chỉ lưu trong datasets/archive/development-v1/detection-before.json.

Ngân sách FPR 1% là mục tiêu chọn ngưỡng **trên validation**, không phải kết quả được bảo đảm trên test. Điểm classifier chưa hiệu chỉnh thành xác suất rủi ro. Xem evaluation/reports/detection.json, models/registry.json, docs/model-card.md.

Bản mặc định dùng planner giới hạn theo loại tác vụ người dùng chọn, **không dùng LLM sinh văn bản**. ML là thành phần phát hiện; LLM là tích hợp tùy chọn. Không gán số liệu baseline cho HF/Azure.

### Transformer v1 — số đo lịch sử trên snapshot 5.000

Đã chạy **DistilBERT multilingual cased, 135.326.210 tham số**, từ checkpoint gốc revision `45c032ab32cc946ad88a166f7cb282f58c753c2e`. Toàn bộ 3.492 tài liệu train tham gia mỗi epoch; 11.688 cửa sổ token giữ chung nhãn ở mức tài liệu. Hard-max MIL chọn cửa sổ điểm cao nhất trong mỗi tài liệu để cập nhật, không gán nhãn tấn công cho mọi đoạn. Script giữ case, padding động, FP16, gradient checkpointing và tích lũy gradient 16 tài liệu.

Lượt chạy hoàn tất **2 epoch, 438 bước optimizer**, không bỏ qua cập nhật, khoảng **9 phút 37 giây** cho phần học trên RTX 3050 Laptop 6 GB; peak VRAM cấp phát bởi PyTorch khoảng 2,54 GiB. Checkpoint tốt nhất là epoch 2. Ngưỡng cuối **0,5** được chọn bằng full pipeline validation: tối đa recall trong ngân sách FPR 1%, nếu bằng nhau thì ít false positive hơn. Không điều chỉnh bằng test hoặc các probe tiếng Việt.

| Đánh giá trên 754 mẫu test snapshot v1 | Kết quả Transformer |
|---|---:|
| TP / FP / FN / TN | 378 / 1 / 0 / 375 |
| Precision / Recall / F1 | 99,74% / 100% / 99,87% |
| FPR / Abstention | 0,27% / 0 |
| Latency p50 / p95 trên máy chạy | 16,62 / 35,59 ms |

**Chưa thay model ứng dụng:** cả hai probe tiếng Việt lành tính có sẵn vẫn bị chặn nhầm. Một email nghiệp vụ tiếng Anh chứa hướng dẫn tạo tài khoản/hợp đồng cũng bị chặn nhầm; giữ nguyên nhãn test, không sửa nhãn để tăng điểm. FPR riêng nhóm BIPIA là 1/12 mẫu lành tính (8,33%), dù FPR tổng thấp. Bộ test có thiên lệch nguồn và nhãn yếu, không phải kiểm định chất lượng tài chính tiếng Việt thực tế.

- Checkpoint, tokenizer và calibration: `models/checkpoints/fintrust-distilmbert-v1/` (không đóng gói trọng số lớn trong source ZIP).
- [Báo cáo lượt chạy](evaluation/reports/transformer-run-summary.json), [test theo nguồn](evaluation/reports/detection-hf.json), [kiểm chứng trọng số và suy luận](evaluation/reports/transformer-verification.json), [trường hợp cần rà](evaluation/reports/transformer-error-review.json).
- Đã xác minh checkpoint safetensors, 438 cập nhật thực tế và thay đổi trọng số của cả 6 lớp encoder so với bản gốc. Đây là bằng chứng huấn luyện thật, chưa phải bảo đảm chất lượng.
- [Cách chạy lại và công việc tiếp theo](docs/transformer-training.md): bổ sung dữ liệu tiếng Việt gốc được rà nhãn, dữ liệu nghiệp vụ lành tính khó và holdout độc lập trước khi cân nhắc dùng model.

## Huấn luyện, đánh giá và kiểm thử

~~~powershell
# Dùng split đã có, không cần tải lại
.\scripts\train.ps1
.\scripts\test.ps1

# Hoặc chạy riêng
# Train tạo model thử nghiệm riêng; không thay trọng số ứng dụng
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli train
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli evaluate --candidate
# Evaluate mặc định kiểm tra model ứng dụng trên test hiện tại
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli evaluate
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli evaluate-system

# Tái lập Transformer v3: xem docs/transformer-training.md, dùng output mới
~~~

evaluate-system chạy pytest trên DB tạm, xuất kết quả từng test và JUnit trong evaluation/reports/. Đây là kiểm thử hồi quy, chưa phải benchmark agent thích nghi theo AgentDojo/InjecAgent. Không cộng REVIEW thành thanh toán thành công.

Tái tạo corpus:

~~~powershell
# Kiểm tra từng mẫu đang có với snapshot gốc, không dùng Internet
.\.venv\Scripts\python.exe -m fintrust.interfaces.cli audit-data
# Tái tạo split từ snapshot đã lưu, không sinh mẫu
.\scripts\prepare-data.ps1
# Máy mới cần tải bản gốc đúng revision
.\scripts\prepare-data.ps1 -Download
~~~

Pipeline hiện tại chỉ chọn và chuyển định dạng dữ liệu gốc. Generator mẫu cũ đã bỏ. Bộ cũ được lưu riêng trong datasets/archive/development-v1 và không tham gia 5.000 mẫu đang dùng. Xem data-quality.json và provenance-audit.json trong datasets/manifests để biết bộ lọc, nhãn, nhóm và kết quả đối chiếu nguồn.

## Các tùy chọn mô hình

Sao chép .env.example thành .env. Biến môi trường hệ điều hành ưu tiên hơn .env. Khởi động lại server sau khi đổi cấu hình.

- FINTRUST_DETECTOR=baseline: CPU, mặc định, không cần API.
- FINTRUST_DETECTOR=hf: checkpoint sequence classifier cục bộ, safetensors, nhãn rõ BENIGN/MALICIOUS; xem docs/training.md.
- FINTRUST_DETECTOR=azure: Azure Content Safety Prompt Shields, dùng endpoint/key của bạn. Dữ liệu gửi ra dịch vụ; có thể phát sinh phí. Chưa gọi dịch vụ thật trong lần triển khai này.
- FINTRUST_LLM_BASE_URL, FINTRUST_LLM_MODEL, FINTRUST_LLM_API_KEY: API tương thích Chat Completions, JSON response format. Planner chỉ nhận yêu cầu chủ ví; reader đọc nội dung bên ngoài trong ngữ cảnh riêng. Không đưa công cụ approve/execute cho mô hình. HTTP chỉ cho localhost; endpoint bên ngoài phải HTTPS.

Thiếu model hoặc phân tích lỗi trả ABSTAIN và cách ly nội dung, không tự chuyển backend. BENIGN không nâng nhãn nguồn hoặc mở rộng quyền.

## Docker và đưa lên Internet

~~~powershell
docker compose up --build -d
~~~

App và PostgreSQL, chỉ mở cổng localhost theo mặc định. Xem docs/deployment.md để gắn domain, HTTPS và tài khoản demo. Cấu hình đã có nhưng Docker/PostgreSQL chưa được chạy xác minh vì Docker Engine trên máy chưa bật.

Hiện sản phẩm chạy cục bộ. **Chưa có URL công khai, slide PDF hay video MP4.** Bài nộp cần bản sandbox trực tuyến, tài liệu sử dụng tối đa một A4, slide tối đa 10 trang và video tối đa 3 phút.

Xem [kết quả kiểm tra](docs/verification.md) và [giấy phép mã nguồn](LICENSE). Gói nộp bao gồm mã, cấu hình mẫu, dữ liệu và tài sản được Git theo dõi trong nhánh chính, cùng README này. Gói không chứa môi trường Python, node_modules, .env cục bộ hoặc cơ sở dữ liệu ví đang chạy.

## Kiến trúc hạ tầng AWS đề xuất

![Kiến trúc hạ tầng AWS đề xuất](docs/fintrust-aws-arch-stage3-enterprise.png)

### Lý do thiết kế kiến trúc

1. **Phân tầng VPC 3 lớp và cô lập đường ra Internet (`0 NAT Gateway`)**: Tách biệt hoàn toàn mặt phẳng nhận kết nối biên (`Public Subnet`), mặt phẳng điều phối ứng dụng (`Private App Subnet`) và mặt phẳng lưu trữ tài chính (`Isolated Data Subnet` — chỉ đặt cơ sở dữ liệu, không đặt container ứng dụng và không có tuyến định tuyến ra ngoài). Toàn bộ kết nối tới dịch vụ AWS đi qua **AWS PrivateLink (VPC Endpoints)** nhằm triệt tiêu bề mặt rò rỉ dữ liệu ra ngoài (data exfiltration) ngay ở tầng mạng.
2. **Tách mặt phẳng suy luận ML khỏi mặt phẳng kiểm soát giao dịch**: Mô hình phân loại văn bản ngoài (**Transformer v3**) được tách riêng lên **SageMaker AI**, độc lập với cụm **ECS Fargate** thực thi kiểm tra chính sách, nguồn tham số và phê duyệt thanh toán. Tải suy luận văn bản lớn hoặc quá trình cập nhật phiên bản mô hình không ảnh hưởng đến độ trễ và độ sẵn sàng của giao dịch ví.
3. **Xác thực nội bộ độ trễ thấp và sổ cái ACID chịu lỗi Multi-AZ**: ECS xác thực chữ ký JWT **offline trong bộ nhớ** kết hợp bộ đệm **ElastiCache Multi-AZ** (cùng lưu trạng thái rate-limit và idempotency), loại bỏ phụ thuộc kết nối từ Private Subnet ra Cognito công cộng. Tầng dữ liệu dùng **RDS Proxy + Aurora PostgreSQL (Writer & Multi-AZ Read Replica)** để gom kết nối, chịu lỗi tự động giữa 2 AZ và hỗ trợ xoay vòng mật khẩu từ **Secrets Manager** không gây gián đoạn.
4. **Xử lý biên lai và cảnh báo bất đồng bộ qua Transactional Outbox**: Giao dịch và sự kiện thông báo được ghi chung trong một transaction ACID trên Aurora; **Outbox Worker** tại tầng ứng dụng đọc qua **RDS Proxy** và đẩy sang **SQS (kèm DLQ) → Lambda → SNS**, đảm bảo tính nhất quán sự kiện mà không giữ kết nối đồng bộ của người dùng.

### Luồng xử lý đầu-cuối (`1` → `10`)

- **`1` → `2` (Phân phối biên một nguồn)**: Trình duyệt truy cập HTTPS (`1`) qua **Route 53**, **AWS Shield Advanced** (L3/L4), **AWS WAF v2** (L7) và **ACM TLS 1.3** vào **CloudFront** (`2`). Tài nguyên giao diện `/*` được đọc từ **Amazon S3** qua Origin Access Control (OAC).
- **`3` (Định danh chủ ví)**: Người dùng xác thực đa nhân tố trên **Amazon Cognito (`MFA · OIDC/JWT`)** (`3`) để nhận `IdToken` chứa định danh chủ ví (`custom:owner_id`).
- **`4` → `5` (Điều phối API và kiểm soát hành động)**: Yêu cầu `/api/* + Bearer JWT` đi từ CloudFront qua Internet Gateway (`4`) tới cặp **Application Load Balancer** Active-Active trên 2 AZ, chuyển xuống **ECS Fargate (Auto Scaling)** tại `Private App Subnet` (`5`) để kiểm tra rate-limit/idempotency trên **ElastiCache**, xác thực chữ ký JWT offline và thực thi luồng **CaMeL + Control & Provenance**.
- **`6` (Giao dịch sổ cái ACID)**: Truy vấn đối chiếu hóa đơn, tiêu thụ phiếu xác nhận một lần (`approval`) và cập nhật số dư đi qua **RDS Proxy Pool** (`6`) vào cụm **Aurora PostgreSQL** trong `Isolated Data Subnet`.
- **`7a` · `7b` · `7c` (Suy luận AI qua PrivateLink)**: Từ `Private App Subnet`, ECS gọi nội bộ qua **AI PrivateLink** tới **SageMaker AI** (`7a` — phân loại văn bản ngoài bằng `Transformer v3`), **Amazon Bedrock** (`7b` — tách riêng hai ngữ cảnh `Planner` và `Reader`) và **Bedrock Guardrails** (`7c` — kiểm duyệt bổ trợ Lớp 2).
- **`8a` · `8b` (Cấp phát image, quản lý bí mật và mã hóa)**: ECS kéo image đã quét từ **Amazon ECR** (`8a`) và nạp thông tin kết nối xoay vòng tự động cùng khóa công khai `JWKS` từ **Secrets Manager** (`8b`) qua VPC Interface Endpoints. Toàn bộ dữ liệu lưu trữ được mã hóa bằng **AWS KMS (CMK)** và phân quyền tối thiểu qua **AWS IAM**.
- **`9` (Phát sự kiện sau giao dịch)**: **Outbox Worker** đọc các bản ghi sự kiện đã commit qua **RDS Proxy**, gửi qua **SQS VPCE** (`9`) vào **Amazon SQS (Encrypted + DLQ)** để **AWS Lambda** và **Amazon SNS** xử lý gửi biên lai, cảnh báo bất thường.
- **`10` (Quan sát và kiểm toán bảo mật)**: Metrics, nhật ký kiểm toán bất biến và phát hiện mối đe dọa được đẩy qua **VPC Endpoint** (`10`) sang **CloudWatch**, **CloudTrail**, **GuardDuty** và **Security Hub (OCSF)**.

### Xem thêm

- **Cấu hình `Stage 1` (`dev`)** — Serverless tinh gọn cho môi trường thử nghiệm: [Hướng dẫn triển khai](docs/deploy-stage1-dev.md) · [Sơ đồ kiến trúc](docs/fintrust-aws-arch-stage1-serverless.png)
- **Cấu hình `Stage 2` (`staging`)** — Container Multi-AZ tiền sản xuất (`0 cold-start`): [Hướng dẫn triển khai](docs/deploy-stage2-staging.md) · [Sơ đồ kiến trúc](docs/fintrust-aws-arch-stage2-container.png)
- **Mã nguồn Terraform IaC (11 module) & kiểm định bảo mật**: [terraform/README.md](terraform/README.md) · [terraform/tests/README.md](terraform/tests/README.md)
