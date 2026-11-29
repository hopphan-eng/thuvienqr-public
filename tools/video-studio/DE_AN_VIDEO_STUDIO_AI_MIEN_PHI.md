# ĐỀ ÁN TỔNG THỂ: VIDEO STUDIO AI MIỄN PHÍ – PHANHOP EDU

- **Phạm vi:** Định hướng phát triển `tools/video-studio/` thành **Trợ lý AI sáng tạo video đa mục đích**, ưu tiên tiếng Việt, miễn phí làm chế độ mặc định.
- **Ngày lập đề án & kiểm tra tài liệu:** 29/11/2026.
- **Trạng thái:** Đề án khảo sát và kiến trúc (chưa sửa mã nguồn, chưa cài thư viện, chưa kết nối dịch vụ trả phí).

---

## 1. Tóm tắt hiện trạng Video Studio (`tools/video-studio/`)

Qua kiểm tra trực tiếp toàn bộ mã nguồn (`config.mjs`, `defaultScripts.mjs`, `renderVideo.mjs`, `server.mjs`, `tts.py`, `Dockerfile`, `.dockerignore`, `.env.example`, `package.json`, `storage/*`, `tests/storageAndTtl.check.mjs`, `ui/*`) và kết quả các giai đoạn G9.1, G9.2, G9.3, hiện trạng được phân loại minh bạch thành 4 nhóm:

### 1.1. Chức năng đã có và đã kiểm thử thực tế
- **Giao diện tiếng Việt 7 bước (G9.3):** Trang chủ **Video Studio – PhanHop Edu** với 4 nhóm khởi đầu (*Video hướng dẫn*, *Video từ hình ảnh*, *Video bài giảng*, *Video giới thiệu*), hiển thị rõ 2 chế độ (*Miễn phí* mặc định và *Nâng cao* ghi rõ *Chưa khả dụng*), danh sách dự án đã lưu, hướng dẫn nhanh và quy trình 7 bước không thuật ngữ kỹ thuật. Đã kiểm thử thực tế trên Desktop (1440×900) và Mobile (390×844), 0 lỗi JavaScript console.
- **Quản lý dự án & cảnh:** Tạo/sửa/lưu tự động/mở lại/xóa dự án; thêm/xóa/đổi thứ tự cảnh (`Lên`/`Xuống`); giới hạn an toàn số cảnh (tối đa 15 cảnh/dự án) và thời lượng (tối đa 300 giây).
- **Tải hình ảnh & video cho từng cảnh:** Hỗ trợ `.png`, `.jpg`, `.jpeg`, `.webp`, `.mp4`, `.webm`; xem trước trực tiếp; tự tạo trang chữ 1080p nếu cảnh chưa có ảnh/video.
- **Giọng đọc tiếng Việt (`tts.py` dùng `edge-tts`) + bộ nhớ đệm TTS:** Chọn giọng Nữ (`vi-VN-HoaiMyNeural`) / Nam (`vi-VN-NamMinhNeural`), chỉnh tốc độ, cache theo SHA-256 trong `workspace/tts-cache/`. Đã kiểm thử thực tế (tạo file 6.05 giây và nghe thử); đồng thời đã ghi nhận thực tế dịch vụ `edge-tts` đôi khi trả lỗi mạng tạm thời `502` và cần thử lại.
- **Phụ đề tiếng Việt:** Tự chia câu thành bản nháp `.srt` & `.ass`, chỉnh sửa trực tiếp trên bảng và chèn cứng (`burn`) vào video MP4.
- **Bộ dựng và xuất MP4 Full HD (`renderVideo.mjs`):** Dùng `FFmpeg`/`FFprobe` xuất MP4 1920×1080, 30 FPS, 16:9, H.264/AAC, hỗ trợ 4 mẫu màu trình bày, hiệu ứng mờ dịu / phóng to nhẹ (`zoompan`), trộn nhạc nền hợp pháp, hàng đợi render tối đa 1 tiến trình đồng thời. Đã xuất thực tế video MP4 21 giây trên Windows.
- **Lưu trữ cục bộ & kiểm soát dung lượng/TTL (G9.2):** `LocalStorageAdapter`, chống path traversal & ghi đè chéo dự án, bỏ qua ghi trùng SHA-256, stream HTTP Byte Range, giới hạn dung lượng tệp/dự án/người dùng và cơ chế TTL 14 ngày mặc định `dry-run`. Đã kiểm thử tự động `6/6` bài test (`npm --prefix tools/video-studio test`).

### 1.2. Chức năng đã có mã nguồn nhưng chưa kiểm thử thực tế đầy đủ
- **Quay màn hình (`getDisplayMedia`) và thu âm micro (`getUserMedia`):** Mã nguồn đầy đủ (ghi/tạm dừng/tiếp tục/dừng & lưu), nhưng trình duyệt tự động không thể tương tác hộp thoại chọn cửa sổ màn hình/micro của hệ điều hành — cần người dùng kiểm thử tay trên Chrome/Edge.
- **Lưu trữ trực tuyến Cloudflare R2 (`R2StorageAdapter`):** Đã viết đầy đủ bằng `@aws-sdk/client-s3` và `@aws-sdk/s3-request-presigner` (private bucket, multipart ≥ 10 MB, signed URL, timeout) và đã kiểm thử qua **mock S3Client**, nhưng **chưa kiểm thử trên tài khoản Cloudflare R2 thật**.
- **Đóng gói Linux Docker (`Dockerfile`):** Đã chuẩn hóa cấu hình font `Noto Sans`/`DejaVu Sans`, hệ thống `ffmpeg`/`python3`/`edge-tts` và user không quyền root `studio`, nhưng **chưa build/chạy container thật** do máy Windows hiện tại chưa cài Docker.

### 1.3. Chức năng mới chỉ được đề xuất / hiển thị giới thiệu
- **Chế độ nâng cao:** Mới có khung giới thiệu trên giao diện Trang chủ, ghi rõ *Chưa khả dụng / Sẽ được bổ sung*, không có nút giả, chưa kết nối bất kỳ API trả phí nào.
- **Định danh người dùng (`resolveRequestAuthContext`):** Mới có điểm chờ kiến trúc, chưa có đăng nhập/phân quyền.

### 1.4. Chức năng hoàn toàn chưa có (trọng tâm của Đề án này)
- **Bộ não AI phân tích ý tưởng tự nhiên ("Bạn muốn tạo video gì?")** để tự viết kịch bản, chia cảnh, đề xuất hình ảnh/chuyển động/lời thoại.
- **Tìm kiếm & ghép tư liệu hình ảnh/video/nhạc nền miễn phí tự động** theo nội dung từng cảnh.
- **Tạo hình ảnh AI cục bộ/mã nguồn mở** và **tạo chuyển động hoạt họa nâng cao** (motion graphics, biểu đồ, nhân vật/chữ động) không cần API trả phí.
- **Giọng đọc tiếng Việt mã nguồn mở chạy offline hoàn toàn** (thay thế hoặc dự phòng an toàn pháp lý cho `edge-tts`).
- **Tạo phụ đề tự động đồng bộ chính xác từng câu bằng nhận dạng giọng nói** (Speech-to-Text) cho video có sẵn hoặc bản thu âm micro.
- **Thư viện nhu cầu đa lĩnh vực** (hiện mới có 5 mẫu sản phẩm giáo dục cố định trong `defaultScripts.mjs`).

---

## 2. Định hướng sản phẩm và giá trị khác biệt

### 2.1. Định vị sản phẩm
Chuyển đổi Video Studio từ *"công cụ dựng video theo mẫu từng bước"* sang:
> **Trợ lý AI sáng tạo video đa mục đích – ưu tiên tiếng Việt – Miễn phí là mặc định.**
> Người dùng chỉ cần nói hoặc gõ *"Bạn muốn tạo video gì?"*, AI tự lên ý tưởng, viết kịch bản, chia cảnh, gợi ý/tìm hình ảnh, tạo lời đọc, tạo phụ đề và dựng thành video MP4 hoàn chỉnh — đồng thời vẫn giữ toàn quyền sửa từng cảnh dễ dàng.

### 2.2. Đối tượng sử dụng
1. **Giáo viên & học sinh:** Bài giảng điện tử, minh họa kiến thức, thuyết trình, dự án học tập.
2. **Nhà trường & cơ sở giáo dục:** Giới thiệu trường, hoạt động ngoại khóa, hướng dẫn phần mềm.
3. **Cá nhân & gia đình:** Video kỷ niệm, du lịch, chúc mừng, chia sẻ cuộc sống.
4. **Người kinh doanh & doanh nghiệp nhỏ:** Giới thiệu sản phẩm, hướng dẫn khách hàng, quảng cáo ngắn.
5. **Người sáng tạo nội dung:** Video ngắn dọc/ngang, kể chuyện, tổng hợp kiến thức.
6. **Người làm truyền thông & đào tạo:** Đào tạo nội bộ, truyền thông sự kiện, báo cáo trực quan.

### 2.3. Giá trị khác biệt & 10 nguyên tắc bất biến
- **Khác biệt cốt lõi:** Phần lớn công cụ AI video trên thị trường khóa sau paywall/credits, giao diện tiếng Anh và khó dùng với người phổ thông. Video Studio – PhanHop Edu giải quyết bằng **100% tiếng Việt, miễn phí mặc định, không đòi API key cho chức năng cơ bản**, kết hợp **AI mã nguồn mở + tư liệu hợp pháp miễn phí + bộ dựng đồ họa chuyển động (FFmpeg/HTML-Canvas)** để người dùng tạo được video hoàn chỉnh với **0 đồng chi phí API**.
- **Cam kết 10 nguyên tắc:** Không tự gọi API trả phí; không tự đăng ký thuê bao; không để PhanHop Edu gánh chi phí API thay người dùng; nếu mở rộng AI cao cấp trả phí sẽ dùng mô hình **BYOK / người dùng tự kết nối và thanh toán trực tiếp với nhà cung cấp**; minh bạch giới hạn tài nguyên, không quảng cáo "miễn phí vô hạn".

---

## 3. Bảng đánh giá các công nghệ AI và công nghệ thay thế (A–H)

> **Quy ước độ tin cậy:**
> - **[Đã xác minh – 29/11/2026]:** Đã kiểm tra từ tài liệu chính thức / kho mã nguồn (Ollama, Hugging Face, GitHub, Cloudflare, Pexels, Pixabay, Remotion, Google AI Studio, Microsoft).
> - **[Giả thuyết cần thử nghiệm]:** Cần đo tốc độ và chất lượng tiếng Việt thực tế trên máy phổ thông / VPS trước khi đưa vào bản chính thức.

| Nhóm | Công nghệ / Mô hình | Miễn phí thật? | Giấy phép & Thương mại | Cần GPU? RAM/VRAM | Chạy máy phổ thông / Linux? | Cần Internet / Giới hạn | Chi phí vận hành | Chất lượng TV & Đầu ra | Mức độ phù hợp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A/B. Viết kịch bản & chia cảnh (Local)** | **Ollama + Qwen2.5 (7B / 1.5B)** *[Đã xác minh]* | Có (100% cục bộ) | **Apache 2.0** (trừ bản 3B/72B dùng Qwen License). Thương mại: **Có**. | Không bắt buộc GPU. 1.5B: 4 GB RAM; 7B: 8–12 GB RAM (hoặc 8 GB VRAM để mượt). | Máy phổ thông (RAM ≥ 8 GB) chạy được bản 1.5B–7B; Linux: Rất tốt. | **Offline 100%**. Không giới hạn lượt. | 0đ trên máy cá nhân; nếu chạy Online cần VPS nhiều RAM/GPU. | Tiếng Việt rất tốt ở bản 7B; bản 1.5B cần kiểm thử JSON *[Giả thuyết]*. | **Rất cao** (cho bản cài máy tính / Hybrid). |
| **A. Viết kịch bản (Cloud Free Tier)** | **Gemini API Free Tier** *[Đã xác minh]* | Miễn phí hạn mức thử nghiệm | Điều khoản Google AI Studio; không đảm bảo hạn mức lớn miễn phí cho SaaS nhiều người dùng. | Không (chạy cloud) | Chạy mọi thiết bị qua backend | Có Internet. Giới hạn RPM/TPM/RPD theo project (vd. 5–15 RPM, ~500 RPD tùy model). | 0đ trong hạn mức nhỏ; **không thể chia sẻ 1 key miễn phí cho hàng nghìn user**. | Tiếng Việt xuất sắc. | **Trung bình** (chỉ phù hợp chế độ người dùng tự gắn khóa BYOK hoặc dùng thử cá nhân). |
| **A. Phân tích prompt dự phòng** | **Bộ tạo kịch bản theo luật + mẫu linh hoạt (Rule-based + Template Engine)** | Có (100%) | Mã nguồn tự viết. Thương mại: **Có**. | Không (CPU tối thiểu, < 50 MB RAM) | Mọi máy & Linux | Offline 100%, không giới hạn. | ~0đ | Tiếng Việt chuẩn, ổn định nhưng kém sáng tạo hơn LLM. | **Rất cao** (làm lớp dự phòng luôn chạy được khi không có AI). |
| **C. Tạo ảnh từ văn bản (Open)** | **FLUX.1-schnell** *[Đã xác minh]* | Có (tự chạy) | **Apache 2.0**. Thương mại: **Có** (lưu ý: `FLUX.1-dev` KHÔNG cho thương mại). | **Cần GPU mạnh**: FP16 ~24 GB VRAM; FP8/NF4 ~12 GB; GGUF Q4 ~7–9 GB VRAM. | **Không chạy nổi** trên laptop văn phòng không có GPU rời. Linux GPU: Tốt. | Offline nếu tự host. | **Rất cao nếu chạy Online** (thuê GPU cloud tốn hàng trăm USD/tháng). | Ảnh rất đẹp; chữ tiếng Việt trên ảnh còn hạn chế *[Giả thuyết]*. | **Thấp cho Online miễn phí**; **Trung bình** cho máy PC có GPU rời / BYOK. |
| **C. Tạo ảnh (Open nhẹ hơn)** | **SDXL / SDXL Turbo** *[Đã xác minh]* | Có (tự chạy) | CreativeML Open RAIL++-M (thương mại có điều kiện). | Cần GPU ~6–8 GB VRAM (chạy CPU rất chậm, vài phút/ảnh). | Khó cho máy phổ thông không GPU. | Offline. | Cao nếu host Online. | Ảnh khá; kém FLUX về bố cục & chữ. | **Thấp** (không nên ưu tiên làm nền tảng mặc định). |
| **D. Tạo video AI (Open)** | **Wan2.1 (1.3B / 14B)** *[Đã xác minh]* | Có (tự chạy) | **Apache 2.0**. Thương mại: **Có**. | **Rất nặng GPU**: 1.3B cần ≥ 8–10 GB VRAM (480p); 14B cần 40–80 GB VRAM (720p). | **Không thể chạy** trên máy phổ thông. Chỉ chạy máy trạm/cloud GPU. | Offline nếu tự host. | **Cực cao** nếu cung cấp miễn phí online. | Chuyển động đẹp nhưng clip ngắn (3–5s), tốn thời gian render *[Giả thuyết]*. | **Không khả thi cho chế độ miễn phí mặc định**; chỉ làm tùy chọn nâng cao/BYOK. |
| **D. Tạo video AI (Open)** | **LTX-Video / LTX-2.x** *[Đã xác minh]* | Có (tự chạy) | Community License (miễn phí thương mại dưới ngưỡng doanh thu ~10M USD/năm). | Chính thức ≥ 32 GB VRAM (bản nén/offload 12–16 GB VRAM, chậm). | Không chạy được trên máy phổ thông. | Offline nếu tự host. | Cực cao nếu host online. | Tạo đồng bộ hình + tiếng tốt nhưng phần cứng quá nặng. | **Không khả thi cho miễn phí mặc định**. |
| **E. Giọng đọc tiếng Việt (Đang dùng)** | **`edge-tts`** *[Đã xác minh]* | Miễn phí nhưng **không chính thức** | Wrapper nguồn mở, nhưng gọi dịch vụ Edge Read Aloud dân dụng của Microsoft — **không có giấy phép thương mại/phân phối lại**, rủi ro bị chặn hoặc lỗi 502. | Không (CPU nhẹ) | Mọi máy & Linux | Cần Internet. Không SLA. | 0đ | Tiếng Việt rất tự nhiên (Hoài My, Nam Minh). | **Chỉ nên giữ làm tùy chọn cá nhân/thử nghiệm**, bắt buộc có phương án thay thế hợp pháp. |
| **E. Giọng đọc tiếng Việt (Offline Open)** | **Piper TTS (`vi_VN`)** *[Đã xác minh]* | Có (100% offline) | Engine: **MIT**. *Lưu ý quan trọng:* phải kiểm tra `MODEL_CARD` từng giọng `vi_VN` (như `vais1000`, `vivos`) để đảm bảo giấy phép dữ liệu cho phép thương mại. | **Không cần GPU**. CPU phổ thông chạy nhanh hơn thời gian thực, RAM ~200–500 MB. | Rất tốt trên mọi máy & VPS Linux CPU. | **Offline 100%**, không giới hạn. | Rất thấp (chạy chung VPS CPU). | Rõ chữ nhưng ít truyền cảm hơn giọng neural cloud *[Giả thuyết cần thử nghiệm]*. | **Rất cao** (trụ cột giọng đọc miễn phí hợp pháp, ổn định). |
| **F. Phụ đề tự động (STT)** | **`faster-whisper`** *[Đã xác minh]* | Có (100% offline) | **MIT License**. Thương mại: **Có**. | **Không bắt buộc GPU** (dùng CTranslate2 chạy tốt trên CPU với model `small`/`base`, RAM ~1–2 GB). | Tốt trên máy phổ thông & VPS Linux CPU. | Offline 100%, không giới hạn. | Thấp (chạy chung VPS CPU). | Nhận dạng tiếng Việt rất chính xác ở bản `small`/`medium` *[Giả thuyết cần đo tốc độ CPU]*. | **Rất cao** (đồng bộ phụ đề chuẩn từng câu cho thu âm/video có sẵn). |
| **G. Kho tư liệu ảnh/video/nhạc miễn phí** | **Pexels API & Pixabay API** *[Đã xác minh]* | Có (100% miễn phí) | Thương mại: **Có**. Pexels yêu cầu ghi nguồn; Pixabay miễn phí thương mại không bắt buộc ghi nguồn (phải cache kết quả tìm kiếm 24h). | Không | Mọi nền tảng | Cần Internet. Pexels: 200 req/giờ (20.000/tháng, xin tăng miễn phí); Pixabay: ~100 req/phút. | 0đ (cần cache tìm kiếm để không chạm hạn mức). | Kho ảnh/video HD rất phong phú (cần AI dịch từ khóa tiếng Việt sang tiếng Anh để tìm chuẩn). | **Rất cao** (giải pháp thay thế thực tế nhất cho AI tạo ảnh/video tốn GPU!). |
| **H. Chuyển động & hoạt họa không cần AI trả phí** | **FFmpeg + SVG/HTML Canvas Motion Graphics** *[Đã xác minh]* | Có (100%) | FFmpeg (LGPL/GPL); HTML/CSS/SVG/Canvas chuẩn web. *(Lưu ý: **Remotion** chỉ miễn phí cho nhóm ≤ 3 người, từ 4 người trở lên phải mua Company License từ 100 USD/tháng).* | Không cần GPU (CPU xử lý tốt 1080p). | Rất tốt trên Windows & Linux Docker. | Offline 100%. | Thấp (chạy trên VPS CPU). | Tạo slide động, chữ chạy, biểu đồ, Ken Burns (`zoompan`), chuyển cảnh mượt, chuyên nghiệp. | **Rất cao** (xương sống tạo video đẹp mà không tốn GPU AI). |

---

## 4. Phân tích chi phí và khả năng duy trì miễn phí

### 4.1. Sự thật về chi phí vận hành (Không ảo tưởng "miễn phí vô hạn")
- **AI tạo video (Wan2.1, LTX) và AI tạo ảnh nặng (FLUX) trên máy chủ Online** đòi hỏi GPU chuyên dụng (tối thiểu 12–48 GB VRAM). Chi phí thuê GPU đám mây thực tế dao động hàng trăm đến hàng nghìn USD/tháng — **không thể cung cấp miễn phí không giới hạn cho số đông người dùng online** mà không có nguồn tài trợ hoặc thu phí.
- Ngược lại, **pipeline CPU-only** (LLM nhẹ/BYOK + Kho ảnh/video miễn phí Pexels/Pixabay + Đồ họa chuyển động SVG/FFmpeg + Piper TTS offline + `faster-whisper` + Cloudflare R2 Free Tier) có chi phí vận hành **cực thấp**, có thể duy trì miễn phí bền vững với hạn mức rõ ràng.

### 4.2. So sánh 3 mô hình chi phí thực tế

| Mô hình triển khai | Chi phí hạ tầng cho PhanHop Edu | Chi phí API AI | Giới hạn cần công bố minh bạch |
| --- | --- | --- | --- |
| **1. Bản Cục bộ (Windows/Mac/Linux trên máy người dùng)** | **0 đồng/tháng** | **0 đồng** (chạy Ollama + Piper + FFmpeg ngay trên máy người dùng) | Phụ thuộc cấu hình máy người dùng (RAM ≥ 8 GB để chạy LLM cục bộ). |
| **2. Bản Online Miễn phí (CPU VPS + Cloudflare R2)** | **~5–20 USD/tháng** cho VPS Linux CPU (4 vCPU, 8–16 GB RAM); **0 USD** R2 trong Free Tier (10 GB lưu trữ, 0đ băng thông tải ra; vượt mức chỉ $0.015/GB-tháng) | **0 đồng** (dùng Pexels/Pixabay miễn phí, Piper TTS, FFmpeg Motion, bộ tạo kịch bản mẫu/LLM nhẹ giới hạn) | Giới hạn rõ: tối đa 3–5 phút/video, 10–15 cảnh, xóa dự án sau 14 ngày không hoạt động (TTL), hàng đợi render tuần tự. |
| **3. Chế độ AI Nâng cao (BYOK – Tùy chọn)** | **0 đồng thêm** cho PhanHop Edu | **Người dùng tự trả trực tiếp** cho nhà cung cấp (Gemini, OpenAI, ElevenLabs, Runway/Kling...) bằng tài khoản/API key của chính họ | Chỉ kích hoạt khi người dùng chủ động bật, có cảnh báo nhà cung cấp & chi phí dự kiến, không tự fallback sang dịch vụ mất tiền. |

### 4.3. Bài toán chi phí chưa giải quyết được hoàn toàn
1. **Chạy LLM viết kịch bản miễn phí hoàn toàn trên bản Online cho nhiều người dùng cùng lúc:** Nếu 100 người dùng online bấm "Viết kịch bản AI" đồng thời mà không dùng GPU và không dùng API trả phí, VPS CPU nhỏ sẽ nghẽn hàng đợi, còn Free Tier của các hãng (như Gemini Free Tier) bị giới hạn RPM/RPD theo project.
2. **Tạo ảnh/video AI mới hoàn toàn (Generative T2I/T2V) miễn phí trên bản Online:** Chưa có giải pháp miễn phí bền vững ở quy mô nhiều người dùng nếu không có GPU riêng hoặc không yêu cầu người dùng tự kết nối tài khoản (BYOK).
3. **Chi phí VPS CPU cố định hàng tháng** khi triển khai Video Studio Online (dù nhỏ, ~5–20 USD/tháng, vẫn cần nguồn duy trì lâu dài từ PhanHop Edu).

---

## 5. Kiến trúc hệ thống đề xuất

```mermaid
flowchart TD
    UI["Giao diện Tiếng Việt 100%<br/>('Bạn muốn tạo video gì?' + Trình sửa cảnh trực quan)"]
    ORCH["Bộ điều phối AI (AI Orchestrator)<br/>Kiểm soát chế độ Miễn phí / BYOK & Hạn mức"]
    
    UI --> ORCH
    
    ORCH --> SCRIPT["Bộ phân tích Prompt & Tạo kịch bản<br/>(Ollama Local / Rule+Template / BYOK Cloud)"]
    ORCH --> MEDIA["Bộ chuẩn bị Tư liệu & Đồ họa<br/>(Pexels/Pixabay + Cache 24h | Ảnh người dùng | SVG Motion)"]
    ORCH --> VOICE["Bộ Giọng đọc & Phụ đề<br/>(Piper TTS Offline | Edge-TTS cá nhân | Mic | faster-whisper)"]
    
    SCRIPT --> SCENE["Bộ quản lý Cảnh (Scene Graph JSON)<br/>Sửa từng cảnh, đổi ảnh, tạo lại riêng 1 cảnh"]
    MEDIA --> SCENE
    VOICE --> SCENE
    
    SCENE --> RENDER["Bộ dựng Video (FFmpeg Worker + Hàng đợi)<br/>1080p, Ken Burns, Chuyển cảnh, Phụ đề ASS, Nhạc nền"]
    RENDER --> STORAGE["StorageAdapter (G9.2)<br/>Local Disk (Windows) / Cloudflare R2 (Online + TTL 14 ngày)"]
    STORAGE --> UI
```

### Chi tiết 9 thành phần kiến trúc
1. **Giao diện người dùng (`ui/`):** Mở đầu bằng ô nhập tự nhiên *"Bạn muốn tạo video gì?"* kèm 14 nhóm gợi ý nhanh; ẩn toàn bộ thuật ngữ kỹ thuật; giữ nguyên luồng sửa từng cảnh trực quan.
2. **Bộ điều phối AI (`ai/orchestrator.mjs`):** Lớp trung tâm kiểm tra chế độ hiện tại (`free-local`, `free-online`, `byok-user`), chặn tuyệt đối mọi lời gọi trả phí khi chưa có cấu hình và xác nhận của người dùng.
3. **Bộ phân tích Prompt & Tạo kịch bản (`ai/scriptEngine.mjs`):** Nhận mô tả tiếng Việt → trích xuất mục tiêu, đối tượng, thời lượng, giọng điệu → sinh cấu trúc `SceneGraph` JSON chuẩn hóa (có schema kiểm tra chặt để không vỡ giao diện).
4. **Bộ quản lý Cảnh (`core/sceneManager.mjs`):** Mở rộng mô hình `project.json` hiện tại (tương thích ngược 100% với G9.1–G9.3), hỗ trợ khóa cảnh, tạo lại riêng 1 cảnh, hoán đổi thứ tự, nhân bản cảnh.
5. **Tầng mô hình AI miễn phí & mã nguồn mở (`ai/providers/`):**
   - `ollamaProvider.mjs` (LLM cục bộ `qwen2.5:7b` / `qwen2.5:1.5b`).
   - `templateRuleProvider.mjs` (luôn hoạt động offline không cần GPU).
   - `piperTtsProvider.mjs` (giọng đọc tiếng Việt offline, bổ sung cạnh `edge-tts` và thu âm micro).
   - `whisperSubtitleProvider.mjs` (`faster-whisper` CPU tạo phụ đề chuẩn khớp giọng đọc).
6. **Hệ thống tư liệu & đồ họa chuyển động (`media/`):**
   - `stockMediaProvider.mjs`: Tự dịch từ khóa tiếng Việt sang tiếng Anh ngắn gọn → tìm ảnh/video hợp pháp từ Pexels/Pixabay (kèm cache 24h & ghi nguồn theo đúng điều khoản).
   - `motionGraphicsEngine.mjs`: Tạo khung tiêu đề động, biểu đồ, bullet hiện lần lượt, chú thích bằng SVG/HTML-to-PNG + FFmpeg (không vướng giới hạn bản quyền nhân sự như Remotion).
7. **Bộ dựng Video (`renderVideo.mjs`):** Giữ nền tảng FFmpeg hiện có, nâng cấp thêm hiệu ứng chuyển cảnh (`xfade`), khung hình dọc `9:16` (mạng xã hội) bên cạnh `16:9`, và bộ nhớ đệm từng cảnh (chỉ render lại cảnh vừa sửa để tăng tốc gấp 3–5 lần).
8. **Lưu trữ & Quản lý dự án (`storage/` – G9.2):** Tái sử dụng hoàn toàn `LocalStorageAdapter`, `R2StorageAdapter`, giới hạn quota và dịch vụ TTL 14 ngày.
9. **Triển khai Cục bộ & Trực tuyến:** Cùng một mã nguồn chạy được 2 chế độ: **Bản Cục bộ (Windows/Mac/Linux)** không tốn phí máy chủ và **Bản Online (Docker Linux + Cloudflare R2)** truy cập qua trình duyệt.

---

## 6. Quy trình người dùng từ Prompt đến Video hoàn chỉnh

Giao diện khởi đầu bằng một câu hỏi duy nhất, thân thiện:
> **"Bạn muốn tạo video gì?"**
> *(Ví dụ: "Tạo video bài giảng 2 phút về Định lý Pythagore cho học sinh lớp 8, giọng nữ nhẹ nhàng" hoặc chọn 1 nhóm nhu cầu gợi ý bên dưới)*

1. **Bước 1 – Nhập ý tưởng bằng tiếng Việt:** Người dùng gõ mô tả tự do (hoặc chọn nhanh nhóm nhu cầu + độ dài mong muốn: 30s / 1 phút / 2–3 phút + khung ngang 16:9 hoặc dọc 9:16).
2. **Bước 2 – AI phân tích mục đích:** Hệ thống hiển thị bản tóm tắt dễ hiểu (Đối tượng xem, Phong cách, Số cảnh dự kiến) để người dùng xác nhận hoặc chỉnh nhẹ.
3. **Bước 3 – AI đề xuất kịch bản & tự chia cảnh:** Tự động sinh danh sách 4–12 cảnh gồm Tiêu đề, Nội dung hiển thị, Lời thuyết minh tiếng Việt và Ý tưởng hình ảnh.
4. **Bước 4 – Chuẩn bị tư liệu tự động cho từng cảnh:** Tự động ghép ảnh/video hợp pháp từ kho miễn phí, hoặc tạo trang đồ họa chữ động; người dùng có thể thay bằng ảnh riêng, quay màn hình hoặc tải clip có sẵn.
5. **Bước 5 – Tạo giọng đọc tiếng Việt & phụ đề tự động:** Tạo giọng đọc Nam/Nữ (ưu tiên nguồn miễn phí ổn định; dự phòng micro/tải file) và tự căn khớp phụ đề tiếng Việt.
6. **Bước 6 – Chỉnh sửa linh hoạt từng cảnh (tùy chọn):** Người dùng có toàn quyền sửa lời thoại, đổi ảnh, đổi giọng, hoặc bấm **"Tạo lại riêng cảnh này"** mà không ảnh hưởng các cảnh khác.
7. **Bước 7 – Xem trước & Tự động dựng video:** Xem trước tổng thể, chọn nhạc nền nhẹ nhàng rồi bấm **"Tạo video"**.
8. **Bước 8 – Tải video MP4 hoàn chỉnh:** Xem lại thành phẩm và tải tệp MP4 Full HD về máy (hoặc lưu dự án để sửa tiếp sau).

---

## 7. Danh mục 14 nhóm video và thư viện kịch bản mở

Thư viện được thiết kế theo cấu trúc **khung dẫn hướng mở (Dynamic Story Blueprints)** — không phải mẫu cố định chỉ thay tên/ảnh — kết hợp giữa gợi ý cấu trúc chuyên nghiệp và khả năng nhập prompt tự do hoàn toàn:

| STT | Nhóm video | Các mẫu kịch bản gợi ý tiêu biểu | Tỷ lệ khung mặc định |
| --- | --- | --- | --- |
| 1 | **Video giáo dục** | Khởi động tiết học; Tổng hợp kiến thức ôn thi; Kỹ năng sống học đường | 16:9 |
| 2 | **Video bài giảng** | Bài giảng 5 bước (Mục tiêu → Khái niệm → Ví dụ → Luyện tập → Ghi nhớ); Giải bài tập từng bước | 16:9 |
| 3 | **Video hướng dẫn** | Hướng dẫn dùng phần mềm (quay màn hình); Hướng dẫn quy trình từng bước; Mẹo thao tác nhanh | 16:9 |
| 4 | **Video giới thiệu** | Giới thiệu phần mềm giáo dục; Giới thiệu trường học/tổ chức; Giới thiệu dự án mới | 16:9 |
| 5 | **Video quảng cáo sản phẩm** | Nêu vấn đề → Giải pháp → Lợi ích → Kêu gọi hành động; So sánh trước & sau | 16:9 / 9:16 |
| 6 | **Video kinh doanh** | Hồ sơ năng lực doanh nghiệp nhỏ; Báo cáo kết quả; Đào tạo nhân viên mới | 16:9 |
| 7 | **Video du lịch** | Nhật ký chuyến đi từ ảnh; Top địa điểm nổi bật; Lịch trình khám phá | 16:9 / 9:16 |
| 8 | **Video gia đình và cá nhân** | Kỷ niệm ngày lễ/sinh nhật; Album ảnh gia đình có lời chúc; Nhật ký trưởng thành | 16:9 / 9:16 |
| 9 | **Video sự kiện** | Thư mời sự kiện; Khai giảng/Tổng kết năm học; Điểm lại khoảnh khắc sự kiện | 16:9 |
| 10 | **Video mạng xã hội** | Clip ngắn 30–60s (Hook 3s → 3 ý chính → Kết); Mẹo hay mỗi ngày | 9:16 |
| 11 | **Video kể chuyện** | Truyện ngụ ngôn/cổ tích minh họa; Câu chuyện truyền cảm hứng; Nhật ký bằng giọng kể | 16:9 / 9:16 |
| 12 | **Video khoa học và kiến thức** | Giải thích "Vì sao..." trong 90 giây; Khám phá hiện tượng tự nhiên; Lịch sử ngắn gọn | 16:9 / 9:16 |
| 13 | **Video thuyết trình** | Chuyển dàn ý thuyết trình thành video có giọng đọc; Báo cáo chuyên đề/nghiên cứu | 16:9 |
| 14 | **Các loại video khác** | Chế độ **Prompt tự do 100%**: người dùng mô tả bất kỳ chủ đề nào, AI tự đề xuất cấu trúc phù hợp | Tùy chọn |

---

## 8. Phân loại chức năng: Giữ lại – Cải tiến – Phát triển mới

- **Giữ nguyên (đã ổn định từ G9.1–G9.3):**
  - Kiến trúc `StorageAdapter` (Local + Cloudflare R2), bảo vệ path traversal & chống ghi đè chéo dự án, giới hạn dung lượng, cơ chế TTL 14 ngày `dry-run`, hàng đợi render, `Dockerfile` không quyền root, TTS cache SHA-256, quy trình không thuật ngữ kỹ thuật.
- **Cải tiến:**
  - `renderVideo.mjs`: Thêm cache render từng cảnh (chỉ render lại cảnh thay đổi), hỗ trợ tỷ lệ dọc `9:16` và vuông `1:1`, hiệu ứng chuyển cảnh mượt (`xfade`) và đồ họa chữ/danh sách động đẹp hơn.
  - `ui/`: Bổ sung thanh nhập ý tưởng tự nhiên *"Bạn muốn tạo video gì?"* ở đầu trang chủ, nút *"Tạo lại riêng cảnh này"*, và bộ chọn 14 nhóm nhu cầu gọn gàng.
  - `defaultScripts.mjs`: Chuyển từ 5 kịch bản cố định sang thư viện khung dẫn hướng mở cho 14 nhóm nhu cầu.
- **Phát triển mới:**
  - Bộ điều phối AI (`ai/orchestrator.mjs`) + tích hợp Ollama cục bộ (`qwen2.5`) và bộ sinh kịch bản dự phòng theo luật.
  - Tích hợp Piper TTS offline tiếng Việt (kiểm tra kỹ `MODEL_CARD` từng giọng) và `faster-whisper` CPU tạo phụ đề chuẩn.
  - Tích hợp tìm ảnh/video hợp pháp miễn phí (Pexels/Pixabay có cache 24h và tự động ghi nguồn).
  - Cổng kết nối tùy chọn **BYOK (Bring Your Own Key)** cho Chế độ nâng cao ở giai đoạn cuối.

---

## 9. Lộ trình triển khai theo giai đoạn nhỏ

Ưu tiên tuyệt đối: **Người dùng tạo được video hoàn chỉnh miễn phí từ prompt tiếng Việt trước**, sau đó mới mở rộng nâng cao.

| Giai đoạn | Tên giai đoạn | Phạm vi công việc chính |
| --- | --- | --- |
| **G10.1** | **Trợ lý tạo kịch bản & chia cảnh tự động (Miễn phí)** | Xây dựng `ai/orchestrator.mjs`, bộ sinh kịch bản từ prompt tiếng Việt (hỗ trợ Ollama cục bộ `qwen2.5` + bộ sinh theo khung mở offline khi không cài Ollama), thư viện 14 nhóm video, ô nhập *"Bạn muốn tạo video gì?"* và nút sửa/tạo lại từng cảnh. |
| **G10.2** | **Tư liệu miễn phí tự động & Đồ họa chuyển động** | Tích hợp Pexels/Pixabay (có cache 24h & ghi nguồn hợp lệ), bộ tạo trang đồ họa chuyển động SVG/Canvas + FFmpeg (`16:9` & `9:16`), cache render theo từng cảnh. |
| **G10.3** | **Giọng đọc tiếng Việt Offline & Phụ đề chính xác** | Tích hợp Piper TTS tiếng Việt (sau khi kiểm duyệt `MODEL_CARD` thương mại) làm tùy chọn miễn phí hợp pháp chạy offline, bổ sung `faster-whisper` CPU căn khớp phụ đề cho bản thu âm micro/video có sẵn. |
| **G10.4** | **Hoàn thiện bản Online an toàn (Docker + R2 + Đăng nhập)** | Kiểm thử Docker Linux thực tế, kiểm thử Cloudflare R2 trên tài khoản thật, bổ sung xác thực người dùng, phân tách dữ liệu theo tài khoản và bật quản trị TTL an toàn. |
| **G10.5** | **Chế độ nâng cao BYOK (Tùy chọn, không bắt buộc)** | Cho phép người dùng có nhu cầu tự nhập API key cá nhân (AI viết kịch bản cao cấp, tạo ảnh/video AI, giọng đọc cao cấp), có hộp thoại hiển thị nhà cung cấp + ước tính chi phí + xác nhận trước mỗi lần chạy. |

---

## 10. Rủi ro kỹ thuật, chi phí, pháp lý và phương án dự phòng

| Nhóm rủi ro | Mô tả rủi ro cụ thể | Mức độ | Phương án dự phòng & kiểm soát |
| --- | --- | --- | --- |
| **Pháp lý TTS** | `edge-tts` không có giấy phép thương mại chính thức từ Microsoft và có thể lỗi `502` / bị chặn bất cứ lúc nào. | **Cao** | Đưa **Piper TTS offline** (chọn giọng có `MODEL_CARD` cho phép thương mại) thành trụ cột chính; luôn giữ thu âm micro và tải file ghi âm sẵn. |
| **Chi phí GPU** | Tự chạy mô hình tạo ảnh (FLUX) hoặc tạo video (Wan2.1/LTX) online sẽ phá vỡ mô hình miễn phí. | **Cao** | **Không** host T2I/T2V GPU miễn phí cho số đông; dùng Pexels/Pixabay + đồ họa chuyển động FFmpeg cho chế độ miễn phí; chỉ mở AI nặng qua BYOK hoặc chạy trên máy PC có GPU của chính người dùng. |
| **Hạn mức kho ảnh miễn phí** | Pexels (200 req/giờ) và Pixabay (~100 req/phút) có thể hết hạn mức nếu nhiều người dùng tìm lặp lại. | **Trung bình** | Cache kết quả tìm kiếm 24 giờ (đúng yêu cầu Pixabay), chuẩn hóa từ khóa và dự phòng bằng trang đồ họa chữ động. |
| **Tải CPU khi render Online** | Nhiều người bấm xuất MP4 1080p cùng lúc gây treo VPS CPU. | **Trung bình** | Giữ hàng đợi render (`maxConcurrentRenders`), cache từng cảnh để không render lại toàn bộ, giới hạn độ dài video ở bản miễn phí (3–5 phút). |
| **Bản quyền thư viện dựng** | Remotion thu phí khi nhóm phát triển ≥ 4 người. | **Thấp (nếu tránh sớm)** | Không phụ thuộc Remotion; dùng trực tiếp FFmpeg + SVG/HTML Canvas mã nguồn mở tự chủ. |
| **Chi phí R2 vượt Free Tier** | Dự án cũ tích lũy vượt 10 GB/tháng. | **Thấp** | Giữ `KEEP_SINGLE_EXPORT=true`, giới hạn dung lượng mỗi tài khoản, bật TTL 14 ngày sau khi có xác thực chủ sở hữu. |

---

## 11. Tiêu chí nghiệm thu cho từng giai đoạn

- **G10.1:** Nhập một câu tiếng Việt bất kỳ vào *"Bạn muốn tạo video gì?"* → sinh được kịch bản hợp lệ (4–10 cảnh) ở cả 2 chế độ (có Ollama và không có Ollama), sửa hoặc tạo lại được riêng 1 cảnh, xuất được MP4 hoàn chỉnh, 0 lời gọi API trả phí.
- **G10.2:** Từ kịch bản vừa sinh, tự động gợi ý/chèn ảnh hợp pháp cho từng cảnh (có cache và ghi nguồn), xuất được cả video ngang `16:9` và dọc `9:16`, thời gian render lại khi sửa 1 cảnh giảm rõ rệt nhờ cache cảnh.
- **G10.3:** Ngắt hoàn toàn Internet trên máy Windows vẫn tạo được giọng đọc tiếng Việt bằng Piper TTS và xuất được video MP4 có phụ đề; kiểm tra đúng giấy phép thương mại trong `MODEL_CARD`; kiểm thử `faster-whisper` căn khớp phụ đề cho bản thu micro.
- **G10.4:** Build và chạy thành công Docker Linux, kết nối thành công Cloudflare R2 thật (private bucket + signed URL + multipart), đăng nhập phân tách dữ liệu người dùng và kiểm thử TTL an toàn.
- **G10.5:** Mặc định tắt hoàn toàn dịch vụ trả phí; khi người dùng tự nhập API key và bật tính năng nâng cao, luôn hiện rõ nhà cung cấp và chi phí dự kiến, chỉ gọi sau khi người dùng xác nhận; khi lỗi tuyệt đối không tự chuyển sang dịch vụ trả phí khác.

---

## 12. Đề xuất bước triển khai tiếp theo

1. **Bước tiếp theo khuyến nghị:** Sau khi chủ dự án duyệt Đề án này, triển khai **Giai đoạn G10.1** (xây dựng bộ điều phối AI + tạo kịch bản/chia cảnh tự động từ prompt tiếng Việt với Ollama cục bộ và bộ sinh dự phòng offline + thư viện 14 nhóm nhu cầu).
2. **Các quyết định cần chủ dự án xác nhận trước khi lập trình:**
   - **Quyết định 1 (Mô hình ưu tiên trước):** Ưu tiên hoàn thiện trải nghiệm **Chạy cục bộ (0đ máy chủ, hỗ trợ Ollama)** trước hay ưu tiên **Chạy Online (thuê VPS CPU nhỏ + Cloudflare R2)** trước?
   - **Quyết định 2 (Giọng đọc tiếng Việt):** Có đồng ý chuyển dần từ `edge-tts` sang **Piper TTS offline** làm mặc định cho bản thương mại/công khai (giữ `edge-tts` chỉ làm tùy chọn cá nhân) để đảm bảo an toàn điều khoản sử dụng không?
   - **Quyết định 3 (Kho tư liệu miễn phí):** Có đồng ý tích hợp **Pexels / Pixabay** (miễn phí thương mại, cần đăng ký 1 khóa miễn phí của dự án và ghi nguồn theo quy định) để tự động minh họa cho các cảnh không?
   - **Quyết định 4 (Hạn mức bản Online miễn phí):** Chủ dự án dự kiến mức ngân sách vận hành tối đa bao nhiêu USD/tháng cho VPS CPU (ví dụ 5–15 USD/tháng) để thiết kế hạn mức thời lượng và số dự án phù hợp ngay từ đầu?
