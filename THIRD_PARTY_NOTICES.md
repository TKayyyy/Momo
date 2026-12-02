# Thành phần và nguồn gốc

Mã FINTRUST do dự án triển khai, giấy phép MIT trong LICENSE. Công cụ AI đã hỗ trợ viết mã và tài liệu: OpenAI Codex.

## Model và thư viện chạy thực

- Model PI neural dựa trên [Microsoft mDeBERTa-v3-base](https://huggingface.co/microsoft/mdeberta-v3-base), revision `a0484667b22365f84929a935b5e50a51f71f159d`. Giữ model card nguồn và MIT license trong gói trọng số. Trọng số FINTRUST là artifact đã fine-tune, không phải kết quả mô phỏng.
- Baseline PI và model harmful content là các pipeline TF-IDF và Logistic Regression do dự án fit; checksum nằm trong registry tương ứng.
- PyTorch, Transformers, tokenizers, safetensors, Hugging Face Hub, SentencePiece, protobuf, scikit-learn, NumPy, SciPy, joblib, threadpoolctl, Pydantic, HTTPX, python-dotenv, langid, PyArrow và filelock được dùng để nạp model, xử lý dữ liệu hoặc huấn luyện. Giấy phép của từng package giữ nguyên theo upstream. Phiên bản chạy suy luận nằm trong lockfile; dependency huấn luyện trong pyproject.toml.

## Dữ liệu và phương pháp

- Raw dữ liệu và các bản materialized lớn được cung cấp riêng, không nằm trong nhánh source này. URL, revision và hash nằm trong `datasets/manifests/` và các manifest profile. Giữ giấy phép và provenance từng dòng khi khôi phục dữ liệu; giấy phép mã FINTRUST không thay giấy phép dữ liệu.
- [Thông báo và giấy phép đã lưu](datasets/licenses/): MASSIVE, SecAI, Rikka, Nailyk và các nguồn LLMail-Inject, BIPIA, FinQA của baseline. Các nguồn có phạm vi cấp phép riêng, không xem toàn bộ dữ liệu cùng một license. FinQA benign là nhãn suy ra của FINTRUST, không phải nhãn bảo mật của tác giả nguồn.
- V7 chỉ lấy nhóm `over-defense` TRAIN do tác giả [PIGuard](https://github.com/leolee99/PIGuard) cung cấp và các dòng Nailyk đủ điều kiện. [Source lock PIGuard](datasets/external/v7-piguard/source.lock.json) giữ revision, URL và checksum. Không tải mã paper để chạy như mô hình FINTRUST và không tuyên bố tái lập MOF.
- Nailyk chứa bản dịch và dữ liệu synthetic upstream. Bản v7 không tự sinh text mới. Việc giữ metadata nguồn không xác nhận nhãn là đúng hoặc đã được người kiểm duyệt độc lập rà.
- Dữ liệu VISafe và các dòng nguồn NVIDIA chưa xác minh điều kiện không nằm trong bản phân phối. Model không được tuyên bố đã được tác giả dataset hoặc paper chứng nhận.
