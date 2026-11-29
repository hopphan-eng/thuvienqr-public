# KẾ HOẠCH TRIỂN KHAI GIAI ĐOẠN G10.1
## TRỢ LÝ AI SÁNG TẠO VIDEO TỪ Ý TƯỞNG TIẾNG VIỆT (MIỄN PHÍ)

- **Phạm vi:** Chỉ trong `tools/video-studio/`.
- **Mục tiêu:** Cho phép người dùng nhập ý tưởng tự do bằng tiếng Việt (*"Bạn muốn tạo video gì?"*), hệ thống tự động phân tích, sinh kịch bản 4–10 cảnh chuẩn JSON (ưu tiên Ollama + Qwen2.5 cục bộ nếu có, tự động dùng bộ sinh kịch bản dự phòng offline nếu không có), chỉnh sửa/tạo lại riêng từng cảnh và xuất thành video MP4 thực tế.
- **Trạng thái:** Giai đoạn lập kế hoạch (chưa sửa bất kỳ mã nguồn nào, chưa cài thêm thư viện).

---

## 1. Hiện trạng mã nguồn liên quan

Đối chiếu trực tiếp mã nguồn hiện có trong `tools/video-studio/`:

| Thành phần | Tệp hiện có | Hiện trạng thực tế |
| --- | --- | --- |
| **Cấu hình** | `config.mjs` | Đã có `LIMITS` (`maxScenesPerProject: 15`, `maxVideoDurationSec: 300`, `maxJsonBytes: 5 MB`), `STORAGE_DRIVER`, `R2_CONFIG`, `TTL_DAYS`. **Chưa có** cấu hình cho `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`. |
| **Mẫu kịch bản** | `defaultScripts.mjs` | Có `OFFICIAL_OUTRO_INFO` và 6 mẫu cố định trong `PRODUCT_TEMPLATES` (5 sản phẩm PhanHop Edu + 1 dự án trống `blank`). Mỗi cảnh gồm: `id`, `title`, `kind` (`screen` / `title-card` / `outro-card`), `goal`, `recordingGuide`, `narration`, `estimatedSeconds`, `useClipAudio`. **Chưa có** 14 nhóm nhu cầu đa mục đích và trường `visualIdea`. |
| **Backend HTTP** | `server.mjs` | Đã có các API dự án (`GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id`), media/TTS (`clip`, `audio`, `tts`, `bgm`), phụ đề (`subtitles/generate`, `subtitles`), xuất MP4 (`export`, `export/status`), `health`, `storage/stats`, `admin/ttl-preview`. **Chưa có** API phân tích prompt, sinh kịch bản và tạo lại riêng 1 cảnh. |
| **Bộ dựng MP4** | `renderVideo.mjs` | Đã dựng được MP4 1080p từ danh sách `project.scenes` (ảnh tĩnh PNG/JPG/WebP, clip MP4/WebM, hoặc trang chữ tự động `title-card`/`outro-card` theo `presentationTheme` & `transitionEffect`), ghép giọng đọc, phụ đề ASS và nhạc nền. **Có thể tái sử dụng trực tiếp** để xuất MP4 từ kịch bản do G10.1 sinh ra. |
| **Giao diện** | `ui/index.html`, `ui/styles.css`, `ui/app.js` | Đã có Trang chủ với 4 thẻ loại video cố định (*Hướng dẫn*, *Từ hình ảnh*, *Bài giảng*, *Giới thiệu*), 2 chế độ (*Miễn phí* / *Nâng cao*), quy trình 7 bước 100% tiếng Việt. **Chưa có** ô nhập tự do *"Bạn muốn tạo video gì?"*, danh mục 14 nhóm gợi ý, nhãn phân biệt nguồn sinh (*AI Ollama* vs *Bộ tạo nhanh offline*), và nút *"Tạo lại riêng phần này"*. |
| **Kiểm thử** | `tests/storageAndTtl.check.mjs` | Đã có 6/6 bài test bằng `node:test` (không dùng thư viện ngoài). **Chưa có** kiểm thử cho bộ phân tích prompt, sinh kịch bản, kiểm soát JSON và tạo lại riêng 1 cảnh. |
| **Môi trường máy hiện tại** | Windows local | Đã kiểm tra thực tế: **chưa cài đặt Ollama** (`OLLAMA_NOT_INSTALLED`), Node.js v24 (hỗ trợ sẵn `fetch` chuẩn, không cần cài thêm thư viện HTTP), FFmpeg & Python edge-tts đang hoạt động bình thường. |

---

## 2. Kiến trúc G10.1 đề xuất

Thiết kế theo hướng **đơn giản, không cài thêm thư viện npm**, tận dụng `fetch` chuẩn của Node.js và tách riêng toàn bộ logic AI vào thư mục con `tools/video-studio/ai/`:

```mermaid
flowchart LR
    UI["Giao diện 'Bạn muốn tạo video gì?'<br/>(Prompt tự do + 14 nhóm gợi ý)"] --> API["server.mjs<br/>/api/ai/status<br/>/api/ai/generate-script<br/>/api/projects/:id/scenes/:sid/regenerate"]
    API --> ORCH["ai/orchestrator.mjs<br/>Điều phối + Chọn nguồn + Fallback"]
    ORCH --> ANALYZER["ai/promptAnalyzer.mjs<br/>Tách chủ đề, đối tượng, thời lượng, số cảnh"]
    ORCH --> OLLAMA["ai/ollamaProvider.mjs<br/>Ollama cục bộ (127.0.0.1:11434 • Qwen2.5)"]
    ORCH --> OFFLINE["ai/offlineScriptGenerator.mjs<br/>Bộ quy tắc & 14 khung kịch bản mở"]
    OLLAMA --> VALIDATOR["ai/scriptValidator.mjs<br/>Kiểm tra & làm sạch JSON (4–10 cảnh)"]
    OFFLINE --> VALIDATOR
    VALIDATOR --> SERVER["Lưu vào project.json qua StorageAdapter<br/>→ Dựng MP4 bằng renderVideo.mjs hiện có"]
```

### Nguyên tắc kiến trúc
- **Không phụ thuộc bắt buộc vào Ollama:** Nếu máy người dùng không cài Ollama hoặc Ollama không chạy, hệ thống chuyển mượt sang `offlineScriptGenerator.mjs` trong < 50ms mà không báo lỗi hỏng.
- **Minh bạch nguồn tạo nội dung:** Mọi kịch bản và từng cảnh đều gắn nhãn `generationSource`:
  - `'ollama-ai'` → hiển thị trên giao diện: **Tạo bởi AI cục bộ (Ollama – Qwen2.5)**.
  - `'offline-rules'` → hiển thị trên giao diện: **Tạo bởi Bộ gợi ý nhanh offline (Quy tắc & Mẫu)**.
  - `'user-edited'` → khi người dùng tự sửa nội dung.
- **0 đồng chi phí, 0 API key:** Chỉ kết nối cục bộ `http://127.0.0.1:11434` (tùy chọn), tuyệt đối không gọi bất kỳ dịch vụ đám mây trả phí nào.

---

## 3. Danh sách file dự kiến tạo mới và chỉnh sửa

> Toàn bộ chỉ nằm trong `tools/video-studio/`. Không sửa website chính, root `package.json`, `storage/`, `Dockerfile` hay 5 ứng dụng độc lập.

### 3.1. File dự kiến tạo mới (7 file)
1. `tools/video-studio/ai/videoCategories.mjs`
   - Định nghĩa 14 nhóm video theo Đề án (Giáo dục, Bài giảng, Hướng dẫn, Giới thiệu, Quảng cáo sản phẩm, Kinh doanh, Du lịch, Gia đình & cá nhân, Sự kiện, Mạng xã hội, Kể chuyện, Khoa học & kiến thức, Thuyết trình, Tự do/Khác), mỗi nhóm gồm nhiều cấu trúc khung cảnh gợi ý và từ khóa nhận diện tiếng Việt.
2. `tools/video-studio/ai/promptAnalyzer.mjs`
   - Phân tích mô tả tiếng Việt tự do của người dùng: nhận diện chủ đề chính, nhóm video phù hợp (nếu người dùng không chọn tay), đối tượng người xem, giọng điệu, thời lượng mục tiêu (ví dụ 30s / 60s / 120s / 180s) và số cảnh hợp lý (4–10 cảnh).
3. `tools/video-studio/ai/scriptValidator.mjs`
   - Chuẩn hóa, trích xuất JSON từ phản hồi của LLM, kiểm tra chặt cấu trúc đầu ra (4–10 cảnh, tiêu đề, nội dung hiển thị, lời thuyết minh tiếng Việt, ý tưởng hình ảnh, thời lượng ước tính), cắt/lọc ký tự an toàn và chặn dữ liệu hỏng.
4. `tools/video-studio/ai/ollamaProvider.mjs`
   - Giao tiếp HTTP cục bộ với Ollama (`GET /api/tags` để kiểm tra sẵn sàng với timeout ngắn 1.5s; `POST /api/generate` với `format: "json"` và `stream: false`, timeout mặc định 45s) cho cả tạo kịch bản đầy đủ lẫn tạo lại riêng 1 cảnh.
5. `tools/video-studio/ai/offlineScriptGenerator.mjs`
   - Bộ sinh kịch bản dự phòng offline hoàn toàn bằng tiếng Việt, tạo 4–10 cảnh bám sát chủ đề trong prompt của người dùng (không dùng văn bản giữ chỗ vô nghĩa), hỗ trợ cả sinh mới toàn bộ lẫn viết lại riêng 1 cảnh theo góc nhìn khác.
6. `tools/video-studio/ai/orchestrator.mjs`
   - Điểm gọi thống nhất: kiểm tra Ollama khả dụng → ưu tiên `ollamaProvider` (khi chế độ `'auto'` hoặc `'ollama'`) → kiểm tra qua `scriptValidator` → tự động fallback sang `offlineScriptGenerator` nếu Ollama không cài/lỗi/timeout/JSON hỏng, kèm lý do rõ ràng bằng tiếng Việt.
7. `tools/video-studio/tests/aiScriptEngine.check.mjs`
   - Bộ kiểm thử tự động bằng `node:test` cho phân tích prompt, kiểm tra JSON, sinh kịch bản offline, giả lập Ollama (thành công, timeout, JSON lỗi → fallback), và tạo lại riêng 1 cảnh không ảnh hưởng cảnh khác.

### 3.2. File dự kiến chỉnh sửa (6 file)
1. `tools/video-studio/config.mjs`
   - Bổ sung cấu hình `OLLAMA_CONFIG` (`baseUrl` mặc định `http://127.0.0.1:11434`, `model` mặc định `qwen2.5:7b`, `healthTimeoutMs: 1500`, `generateTimeoutMs: 45000`, `maxPromptChars: 1500`).
2. `tools/video-studio/server.mjs`
   - Bổ sung 4 endpoint mới (giữ nguyên 100% endpoint cũ):
     - `GET /api/ai/status` — báo trạng thái Ollama cục bộ (đang chạy hay chưa cài, danh sách model Qwen2.5 phát hiện được) + danh sách 14 nhóm video.
     - `POST /api/ai/generate-script` — nhận prompt tiếng Việt (+ nhóm video, thời lượng, chế độ `auto`/`offline`), trả về kịch bản nháp 4–10 cảnh đã kiểm tra JSON + nhãn `generationSource`.
     - `POST /api/projects` — mở rộng nhẹ cho phép nhận trực tiếp `scenes` + metadata `prompt`, `videoCategory`, `generationSource` nếu người dùng tạo dự án ngay từ kịch bản vừa sinh (vẫn giữ nguyên hành vi cũ khi tạo từ `templateId`).
     - `POST /api/projects/:id/scenes/:sceneId/regenerate` — tạo lại riêng nội dung 1 cảnh (tiêu đề, nội dung hiển thị, lời thuyết minh, ý tưởng hình ảnh) mà không đụng tới các cảnh khác.
3. `tools/video-studio/ui/index.html`
   - Thêm khu vực nổi bật đầu Trang chủ: **"Bạn muốn tạo video gì?"** với ô nhập mô tả tiếng Việt, chọn nhanh thời lượng (1 phút / 2 phút / 3 phút), thanh chọn gọn 14 nhóm nhu cầu gợi ý, nút lớn **"Tạo kịch bản ngay"** và thẻ hiển thị trạng thái nguồn sinh (AI Ollama cục bộ hoặc Bộ gợi ý nhanh offline).
   - Ở Bước 2 & Bước 3: hiển thị thêm trường **Ý tưởng hình ảnh gợi ý** (`visualIdea`), nhãn nguồn sinh của cảnh và nút **"Tạo lại riêng phần này"**.
4. `tools/video-studio/ui/styles.css`
   - Bổ sung kiểu dáng cho hộp nhập prompt *"Bạn muốn tạo video gì?"*, lưới chip 14 nhóm nhu cầu gọn thoáng (responsive Desktop/Mobile) và nhãn phân biệt nguồn sinh AI / Offline.
5. `tools/video-studio/ui/app.js`
   - Gắn luồng từ ô *"Bạn muốn tạo video gì?"* → gọi `/api/ai/generate-script` → cho xem nhanh bản tóm tắt kịch bản và bấm 1 nút để mở thẳng vào Bước 2 của dự án mới (hoặc lưu thành dự án ngay); gắn nút *"Tạo lại riêng phần này"* ở Bước 2/3.
6. `tools/video-studio/package.json`
   - Cập nhật script `"test"` chạy cả `tests/storageAndTtl.check.mjs` và `tests/aiScriptEngine.check.mjs` (không thêm bất kỳ dependency nào).

---

## 4. Luồng hoạt động từ Prompt đến Kịch bản và Video MP4

1. Người dùng mở Video Studio → thấy ngay hộp **"Bạn muốn tạo video gì?"** ở trên cùng Trang chủ.
2. Người dùng nhập tự do (ví dụ: *"Làm video 2 phút giới thiệu bài học Định lý Pythagore lớp 8 dễ hiểu"*) hoặc bấm chọn 1 trong 14 nhóm gợi ý để có câu mồi mẫu.
3. Bấm **"Tạo kịch bản ngay"** → frontend gọi `POST /api/ai/generate-script`.
4. `orchestrator.mjs` phân tích yêu cầu → sinh kịch bản 4–10 cảnh chuẩn JSON:
   - Nếu Ollama đang chạy trên máy → dùng `qwen2.5`, gắn nhãn **Tạo bởi AI cục bộ (Ollama)**.
   - Nếu không có Ollama → dùng `offlineScriptGenerator`, gắn nhãn **Tạo bởi Bộ gợi ý nhanh offline**.
5. Hệ thống tạo dự án mới qua `POST /api/projects` (lưu `project.json` qua `StorageAdapter` G9.2) và chuyển thẳng sang **Bước 2** để người dùng xem toàn bộ các phần đã được chia sẵn.
6. Tại Bước 2–3, người dùng có thể:
   - Chỉnh sửa trực tiếp chữ, lời thuyết minh hoặc thêm ảnh/quay màn hình cho từng phần.
   - Bấm **"Tạo lại riêng phần này"** nếu 1 phần chưa ưng ý.
   - Tạo giọng đọc tiếng Việt (hoặc thu âm micro), tạo phụ đề tự động ở Bước 4, xem trước ở Bước 5.
7. Tại Bước 6–7, bấm **"Tạo video"** → tận dụng nguyên vẹn `renderVideo.mjs` hiện có để xuất ra tệp **MP4 Full HD (1920×1080)** thực tế và tải về máy.

---

## 5. Phương án hoạt động khi CÓ và KHÔNG CÓ Ollama

| Tình huống | Cách hệ thống phát hiện & xử lý | Trải nghiệm người dùng |
| --- | --- | --- |
| **Có Ollama đang chạy cục bộ (`127.0.0.1:11434`)** | `GET /api/ai/status` kiểm tra `/api/tags` (timeout 1.5s), ưu tiên model `qwen2.5:7b` (hoặc bất kỳ biến thể `qwen2.5:*` nào máy đang có). Gọi `POST /api/generate` với `format: "json"`. | Hiển thị nhãn xanh: *"AI cục bộ sẵn sàng (Ollama – Qwen2.5)"*. Nội dung kịch bản sinh động, bám sâu chi tiết prompt. |
| **Không cài Ollama / Ollama chưa bật** | Kiểm tra `/api/tags` thất bại nhanh (< 1.5s), tự động dùng `offlineScriptGenerator.mjs`. | Hiển thị nhãn thân thiện: *"Đang dùng chế độ gợi ý nhanh offline (không cần cài thêm phần mềm)"*. Vẫn tạo ngay kịch bản 4–10 cảnh trong tích tắc. |
| **Ollama đang chạy nhưng gặp lỗi / quá thời gian / trả JSON sai** | `orchestrator.mjs` bắt lỗi, thử sửa JSON 1 lần; nếu vẫn không đạt schema → tự động fallback sang `offlineScriptGenerator.mjs`. | Không bị trắng trang hay báo lỗi kỹ thuật; thông báo nhẹ bằng tiếng Việt rằng hệ thống đã tự chuyển sang bộ tạo nhanh offline để không gián đoạn công việc. |

---

## 6. Kiểm soát JSON, lỗi mô hình và dữ liệu đầu vào

1. **Kiểm soát đầu vào (Input Guard):**
   - Bắt buộc `prompt` không rỗng (tối thiểu 5 ký tự, tối đa 1.500 ký tự).
   - Kiểm tra `categoryId` hợp lệ (mặc định `'auto'`), `targetDurationSec` giới hạn trong `[30, 300]` giây, `sceneCount` giới hạn trong `[4, 10]` cảnh.
   - Từ chối mọi dữ liệu không phải JSON hợp lệ với mã `400` và thông báo tiếng Việt rõ ràng.
2. **Kiểm soát JSON đầu ra (`scriptValidator.mjs`):**
   - Với Ollama: ép `format: "json"`, hệ thống prompt quy định rõ khung JSON và ngôn ngữ tiếng Việt.
   - Bộ trích xuất an toàn: gỡ bỏ markdown fence (nếu có), `JSON.parse` an toàn.
   - Chuẩn hóa từng trường bắt buộc cho mỗi cảnh:
     - `title` (chuỗi không rỗng, tối đa 100 ký tự)
     - `displayText` / `goal` (nội dung hiển thị ngắn gọn trên slide, tối đa 220 ký tự)
     - `narration` (lời thuyết minh tiếng Việt, tối thiểu 10 ký tự, tối đa 600 ký tự)
     - `visualIdea` (gợi ý hình ảnh/cảnh quay, tối đa 220 ký tự)
     - `kind` (chỉ nhận `'title-card'`, `'screen'`, `'outro-card'`)
     - `estimatedSeconds` (số nguyên trong `[4, 45]`, tổng thời lượng không vượt `LIMITS.maxVideoDurationSec = 300s`).
   - Số cảnh sau chuẩn hóa bắt buộc nằm trong **4 đến 10 cảnh**; nếu mô hình trả về < 4 cảnh hoặc hỏng cấu trúc → coi là không đạt và kích hoạt fallback offline.

---

## 7. Bảo đảm chỉnh sửa / tạo lại 1 cảnh không ảnh hưởng cảnh khác

- Endpoint riêng: `POST /api/projects/:id/scenes/:sceneId/regenerate` nhận `{ instruction?: string, mode?: 'auto' | 'offline' }`.
- Cơ chế cập nhật cô lập (Scene-Scoped Update):
  1. Đọc `project.json` hiện tại từ `StorageAdapter`.
  2. Tìm đúng vị trí `sceneIndex` theo `sceneId` (nếu không thấy trả `404`).
  3. Truyền ngữ cảnh tóm tắt của dự án + tiêu đề cảnh liền trước/liền sau (chỉ đọc) vào bộ sinh để cảnh mới liền mạch.
  4. **Chỉ ghi đè 4 trường nội dung kịch bản** của đúng cảnh đó: `title`, `goal`, `narration`, `visualIdea` (và cập nhật `aiOrigin`).
  5. **Giữ nguyên 100%**: `id`, `clipFile`, `clipDuration`, `audioFile`, `audioDuration`, `useClipAudio` của cảnh đang sửa (trừ khi người dùng chủ động thay ảnh/tạo lại giọng đọc) và **tuyệt đối không chạm vào mảng các cảnh còn lại** hay phụ đề của cảnh khác.
  6. Lưu `project.json` và trả về `{ project, scene, generationSource }`.

---

## 8. Chiến lược tương thích dữ liệu G9.1–G9.3

- **Tương thích ngược hoàn toàn (Zero Breaking Changes):**
  - Không đổi tên hoặc xóa bất kỳ trường nào của `project.json` hay `scene` hiện có (`id`, `name`, `templateId`, `scenes`, `subtitles`, `clipFile`, `audioFile`, `bgmFile`, `presentationTheme`, `transitionEffect`).
  - Các trường mới chỉ mang tính bổ sung tùy chọn:
    - Trên `project`: `prompt` (string), `videoCategory` (string), `generationSource` (`'ollama-ai' | 'offline-rules' | 'template'`).
    - Trên mỗi `scene`: `visualIdea` (string), `aiOrigin` (`'ollama-ai' | 'offline-rules' | 'user-edited'`).
  - `renderVideo.mjs` vẫn đọc `scene.title`, `scene.goal`, `scene.narration`, `scene.clipFile`, `scene.audioFile` như cũ nên **mọi dự án cũ G9.1–G9.3 mở lên, chỉnh sửa và xuất MP4 bình thường** mà không cần chuyển đổi dữ liệu.

---

## 9. Kế hoạch kiểm thử và tiêu chí nghiệm thu

### 9.1. Kiểm thử tự động (`tests/aiScriptEngine.check.mjs`)
1. Phân tích prompt tiếng Việt cho nhiều lĩnh vực (Bài giảng Toán, Du lịch Đà Lạt, Quảng cáo cửa hàng, Prompt tự do).
2. Kiểm tra `scriptValidator`: nhận JSON hợp lệ (4–10 cảnh), từ chối JSON thiếu trường / < 4 cảnh / > 10 cảnh / tổng thời lượng > 300s.
3. Kiểm tra `offlineScriptGenerator`: sinh đủ 4–10 cảnh có `title`, `goal`, `narration`, `visualIdea` bám chủ đề, gắn nhãn `generationSource: 'offline-rules'`.
4. Kiểm tra `ollamaProvider` + `orchestrator` bằng **mock HTTP server cục bộ**:
   - Trường hợp Ollama trả JSON hợp lệ → gắn nhãn `'ollama-ai'`.
   - Trường hợp Ollama timeout / lỗi kết nối / trả JSON rác → tự động fallback sang `'offline-rules'` không văng lỗi.
5. Kiểm tra tạo lại riêng 1 cảnh: xác nhận các cảnh khác giữ nguyên từng byte, và `clipFile`/`audioFile` của chính cảnh đó không bị mất.

### 9.2. Kiểm thử thực tế trên trình duyệt & xuất MP4
1. Chạy `npm run video-studio` trên Windows.
2. Nhập prompt tự do bằng tiếng Việt vào *"Bạn muốn tạo video gì?"* → sinh kịch bản (kiểm chứng chế độ offline vì máy hiện chưa cài Ollama, kiểm tra nhãn nguồn sinh hiển thị rõ ràng).
3. Thử sửa 1 cảnh và bấm **"Tạo lại riêng phần này"** → xác nhận các cảnh khác không thay đổi.
4. Tạo giọng đọc tiếng Việt + phụ đề tự động + bấm **"Tạo video"** → xác nhận **xuất thành công video MP4 Full HD thực tế**.
5. Mở lại dự án cũ từ G9.1–G9.3 để xác nhận tương thích ngược.
6. Kiểm tra hồi quy: `npm --prefix tools/video-studio test` (đạt 100%), `npm test` (17/17 đạt), `npm run typecheck`, `npm run build`, 0 lỗi JS console, 0 lời gọi mạng ra ngoài.

### 9.3. Lưu ý trung thực về phạm vi kiểm thử Ollama
- Nếu máy Windows chưa cài Ollama tại thời điểm nghiệm thu G10.1, phần gọi **Ollama thật với model Qwen2.5** sẽ được kiểm chứng qua mock HTTP + hướng dẫn kiểm thử tay rõ ràng, **không báo cáo là đã chạy model Qwen2.5 thật trên máy**.

---

## 10. Rủi ro kỹ thuật, cấu hình máy tính tối thiểu và phương án dự phòng

| Chế độ | Cấu hình máy Windows tối thiểu | Thời gian sinh kịch bản dự kiến | Rủi ro & Dự phòng |
| --- | --- | --- | --- |
| **Chế độ Offline (Mặc định khi không có Ollama)** | Mọi máy Windows 10/11 (RAM ≥ 4 GB, CPU bất kỳ) | **< 0.1 giây** | Nội dung theo cấu trúc khuôn mẫu hơn LLM → Cho phép người dùng sửa nhanh và tạo lại từng cảnh theo nhiều biến thể góc nhìn. |
| **Chế độ Ollama + Qwen2.5 (1.5B)** | RAM ≥ 8 GB, trống ổ cứng ≥ 2 GB (không cần GPU) | ~5–15 giây trên CPU | Bản 1.5B đôi khi trả JSON thiếu dấu phẩy → `scriptValidator` tự kiểm tra và fallback về offline nếu lỗi. |
| **Chế độ Ollama + Qwen2.5 (7B – Khuyên dùng)** | RAM ≥ 16 GB (hoặc GPU ≥ 8 GB VRAM), trống ổ cứng ≥ 5 GB | ~3–8 giây (có GPU) / ~20–45 giây (chỉ CPU) | Có thể chậm trên laptop văn phòng không GPU → đặt timeout 45s và cho phép người dùng chọn nút *"Dùng chế độ tạo nhanh offline"* ngay trên giao diện. |

---

## 11. Những vấn đề cần chủ dự án quyết định trước khi lập trình

1. **Cách bố trí trên Trang chủ Video Studio:**
   - **Phương án A (Khuyên dùng):** Đặt hộp *"Bạn muốn tạo video gì?"* + chip 14 nhóm nhu cầu ở ngay đầu Trang chủ, giữ 4 thẻ lớn G9.3 (*Video hướng dẫn, Từ hình ảnh, Bài giảng, Giới thiệu*) ngay bên dưới để người dùng quen giao diện G9.3 không bị bỡ ngỡ.
   - **Phương án B:** Thay thế hoàn toàn 4 thẻ lớn G9.3 bằng hộp prompt *"Bạn muốn tạo video gì?"* + lưới 14 nhóm nhu cầu.
2. **Model Ollama mặc định đề xuất trong cấu hình:**
   - Để mặc định tự động phát hiện bất kỳ bản `qwen2.5` nào người dùng đã tải (ưu tiên `qwen2.5:7b` → `qwen2.5:3b` → `qwen2.5:1.5b`) hay cố định 1 tên model cụ thể?
3. **Phạm vi cài đặt Ollama khi kiểm thử G10.1:**
   - Trong G10.1, có giữ nguyên không cài Ollama trên máy hiện tại (kiểm thử thực tế chế độ offline + mock HTTP cho Ollama) hay bạn sẽ tự cài Ollama trên máy để cùng kiểm thử thực tế với Qwen2.5?
