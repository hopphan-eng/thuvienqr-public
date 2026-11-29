# KHẢO SÁT G11 – KHẢ NĂNG TÍCH HỢP VIDEO STUDIO VÀO WEBSITE PHANHOP EDU

- **Phạm vi khảo sát:** Read-only (chỉ đọc mã nguồn, không chỉnh sửa file, không cài package, không commit/push/deploy).
- **Mục tiêu:** Đánh giá khả năng để người dùng truy cập `https://phanhopedu.vercel.app/`, chọn **Video Studio** và sử dụng trực tiếp công cụ thực tế mà vẫn giữ nguyên bản chạy cục bộ trên Windows và không ảnh hưởng 5 ứng dụng giáo dục đang hoạt động.
- **Ngày khảo sát:** 29/11/2026.

---

## 1. Kiến trúc website PhanHop Edu hiện tại & cách đăng ký sản phẩm mới

### 1.1. Kiến trúc hiện tại (`src/`, `package.json`, `vercel.json`)
- **Công nghệ:** Ứng dụng web tĩnh (SPA) xây dựng bằng **React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, React Router v7 (`BrowserRouter`)**.
- **Triển khai Vercel:** Chỉ có `vercel.json` cấu hình SPA rewrite (`/(.*) → /index.html`). Hiện **không có** Vercel Serverless Functions (`/api`), không có cơ sở dữ liệu hay backend riêng trong repo website.
- **Tổ chức định tuyến (`src/routes/AppRoutes.tsx`):**
  - Các trang chính nằm trong `MainLayout` (`/`, `/ecosystem`, `/products`, `/products/:slug`, `/features`, `/demo`, `/guide`, `/contact`).
  - Riêng `/demo/thuvien-qr` (`LibraryDemoRoomPage`) nằm **ngoài `MainLayout`** để hiển thị không gian ứng dụng toàn màn hình — đây là mẫu kiến trúc sẵn có rất phù hợp nếu nhúng trực tiếp giao diện Video Studio tại `/video-studio`.

### 1.2. Cách đăng ký một sản phẩm mới vào hệ sinh thái
- Danh mục sản phẩm được quản lý tập trung tại **`src/data/products.ts`** theo kiểu `Product` (`src/types/product.ts`) gồm: `id`, `slug`, `name`, `shortDescription`, `description`, `category`, `status`, `websiteUrl`, `allowExternalAccess`, `detailUrl`, `screenshots`, `verifiedFeatures`, `usageGuide`, `relatedInternalLinks`.
- Để đưa Video Studio lên `phanhopedu.vercel.app` mà **không ảnh hưởng 5 ứng dụng giáo dục độc lập**, có 2 cách gắn kết:
  1. **Đăng ký vào `PRODUCTS` (sản phẩm thứ 6, `slug: 'video-studio'`)** + nút truy cập trực tiếp (mở route `/video-studio` hoặc tên miền phụ `https://studio.phanhopedu.vn`).
  2. **Thêm mục điều hướng nhanh** (hoặc nút trên trang `/products` và `/demo`) dẫn tới Video Studio.

---

## 2. Kiến trúc Frontend / Backend Video Studio hiện tại (`tools/video-studio/`)

- **Frontend (`ui/index.html`, `ui/styles.css`, `ui/app.js`):**
  - Giao diện HTML/CSS/JS thuần (100% tiếng Việt, không dùng framework build), gọi API bằng đường dẫn tương đối `/api/...`.
  - Chạy trực tiếp trên trình duyệt: quay màn hình (`getDisplayMedia`), thu âm micro (`getUserMedia`), xem trước ảnh/video/audio, quy trình 7 bước, tạo kịch bản từ prompt tiếng Việt.
- **Backend (`server.mjs`, `config.mjs`, `renderVideo.mjs`, `tts.py`, `ai/*`, `storage/*`):**
  - Máy chủ Node.js HTTP (`http.createServer`) vừa phục vụ file tĩnh `ui/` vừa phục vụ toàn bộ REST API `/api/*`.
  - **Trạng thái trong bộ nhớ (Stateful in-memory):** `exportJobs`, `inFlightSceneTts`, `renderQueue`, `activeRenderCount`.
  - **Lớp lưu trữ đã sẵn sàng cho Online (G9.2):** `StorageAdapter` hỗ trợ `STORAGE_DRIVER=local` (mặc định Windows) và `STORAGE_DRIVER=r2` (Cloudflare R2 private bucket, multipart ≥ 10 MB, signed URL, kiểm soát quota, TTL 14 ngày).
  - **Đóng gói Linux (`Dockerfile`):** Đã chuẩn hóa image `node:22-bookworm-slim` kèm `ffmpeg`, `python3`, `edge-tts`, font tiếng Việt `Noto Sans`/`DejaVu Sans`, user không quyền root `studio` và `HEALTHCHECK`.

---

## 3. Phân tích sự phụ thuộc của từng API vào Node.js, Python, `edge-tts` và FFmpeg

| Nhóm API trong `server.mjs` | Phụ thuộc chính | Có thể chạy trên Vercel Serverless? | Ghi chú kỹ thuật |
| --- | --- | --- | --- |
| `GET /api/templates`, `GET /api/ai/status`, `POST /api/ai/generate-script`, `POST /api/projects/:id/scenes/:sid/regenerate` | Node.js thuần (bộ offline); tùy chọn Ollama cục bộ `127.0.0.1:11434` | **Có thể** (chế độ offline) | Không cần Python/FFmpeg; nhưng Ollama cục bộ không chạy được trên Vercel. |
| `GET/POST/PUT/DELETE /api/projects*`, `GET /api/storage/stats`, `POST /api/admin/ttl-preview` | Node.js + `StorageAdapter` (Local hoặc Cloudflare R2) | **Có thể** (nếu dùng R2) | Khi dùng R2, chỉ là thao tác JSON/S3 nhẹ. |
| `POST /api/projects/:id/scenes/:sid/clip`, `.../audio`, `.../bgm`, `GET .../media/...` | Node.js + `StorageAdapter` + **`ffprobe`** (đo thời lượng clip/audio) | **Hạn chế lớn** | Vercel giới hạn payload request body (**4.5 MB** trên Serverless), không thể upload clip 50–150 MB qua Vercel Function; phải upload trực tiếp lên R2 bằng Presigned PUT URL hoặc qua máy chủ riêng. |
| `POST /api/projects/:id/scenes/:sid/tts`, `POST /api/projects/:id/tts/generate-all` | Node.js gọi tiến trình con **`python3` + `edge-tts`** + **`ffprobe`** + `TTS_CACHE_ROOT` | **Không phù hợp** | Cần Python runtime + thư viện `edge-tts` + `ffprobe` + ổ đĩa cache. |
| `POST /api/projects/:id/subtitles/generate`, `PUT /api/projects/:id/subtitles` | Node.js + `ffprobe` (khi đo lại thời lượng audio) | **Hạn chế** | Phụ thuộc `ffprobe` nếu chưa có sẵn `audioDuration`. |
| `POST /api/projects/:id/export`, `GET /api/projects/:id/export/status` | Node.js + **`FFmpeg` + `FFprobe`** + **hàng đợi render trong RAM** + thư mục tạm đĩa | **BẮT BUỘC máy chủ riêng** | Render MP4 1080p tốn 30–120 giây CPU, vượt timeout/giới hạn gói Vercel Free và cần bộ nhớ/tiến trình nền bền vững. |

---

## 4. Thành phần chạy trên Vercel vs thành phần bắt buộc cần máy chủ riêng

### 4.1. Chạy tốt trên Vercel (Miễn phí – `phanhopedu.vercel.app`)
- Toàn bộ website trung tâm **PhanHop Edu** hiện tại.
- Trang giới thiệu sản phẩm **Video Studio** (`/products/video-studio`) và/hoặc giao diện **Video Studio Web UI** (`/video-studio`) với cấu hình `API_BASE_URL` trỏ tới máy chủ Video Studio Backend.
- Các thao tác phía trình duyệt: quay màn hình (`getDisplayMedia`), thu âm micro (`getUserMedia`), soạn thảo kịch bản, xem trước slide/phụ đề.

### 4.2. Bắt buộc phải chạy trên máy chủ riêng (Docker Linux / VPS)
1. **Bộ dựng video FFmpeg + FFprobe** (`renderVideo.mjs`): nén H.264 1080p, chèn phụ đề `.ass`, trộn nhạc nền, đo thông số đầu ra.
2. **Dịch vụ giọng đọc tiếng Việt** (`tts.py` dùng `edge-tts`, và sau này là Piper TTS offline chạy CPU).
3. **Hàng đợi xử lý tác vụ nền (`renderQueue`, `exportJobs`)** và không gian đĩa tạm để tải nguyên liệu từ R2 về render rồi đẩy MP4 hoàn chỉnh lên lại R2.
4. **Cổng nhận upload tệp video lớn (tới 150 MB)** (hoặc cấp Presigned URL upload thẳng lên Cloudflare R2).

---

## 5. Kiến trúc tích hợp đề xuất (Tiết kiệm chi phí, ưu tiên miễn phí)

```mermaid
flowchart LR
    USER["Trình duyệt người dùng<br/>(Desktop / Mobile)"] --> VERCEL["Website PhanHop Edu<br/>https://phanhopedu.vercel.app/<br/>(Vercel Free • 0đ)"]
    VERCEL -- "Chọn Video Studio<br/>(mở /video-studio hoặc subdomain)" --> STUDIO_UI["Giao diện Video Studio<br/>(100% tiếng Việt • G10.1)"]
    STUDIO_UI -- "HTTPS API (CORS chặt)<br/>hoặc Reverse Proxy" --> BACKEND["Video Studio Backend Container<br/>(Docker Linux: Node + Python + FFmpeg)<br/>VPS CPU / Cloud Free"]
    BACKEND <--> R2["Cloudflare R2 (Private Bucket)<br/>Free Tier: 10 GB • 0đ Egress<br/>+ TTL 14 ngày"]
```

### So sánh 3 phương án hạ tầng máy chủ Backend (Không phát sinh API trả phí tự động)

| Phương án | Chi phí dự kiến | Ưu điểm | Hạn chế / Rủi ro |
| --- | --- | --- | --- |
| **A. Miễn phí hoàn toàn (Thử nghiệm / Beta nhỏ):** Vercel Free + Cloudflare R2 Free + **Hugging Face Spaces (Docker CPU Basic 2 vCPU, 16 GB RAM)** hoặc **Oracle Cloud Always Free (ARM 4 OCPU, 24 GB RAM)** | **0 USD / tháng** | Không tốn tiền thuê máy chủ; chạy trực tiếp `Dockerfile` đã viết ở G9.1–G9.2; 0đ API AI. | Hugging Face Spaces ngủ sau 48h không dùng (khởi động chậm ~20s); Oracle Free cần thẻ xác minh lúc đăng ký và hay hết slot khu vực. |
| **B. Chi phí thấp, ổn định 24/7 (Khuyên dùng khi mở cho giáo viên toàn quốc):** Vercel Free + Cloudflare R2 Free + **1 VPS Linux CPU** (2–4 vCPU, 4–8 GB RAM, SSD 40 GB) chạy Docker + HTTPS (Cloudflare Tunnel / Caddy) | **~5 – 10 USD / tháng** *(~130.000 – 250.000 VNĐ/tháng)* | Hoạt động 24/7 không ngủ, tốc độ render ổn định, toàn quyền kiểm soát tài nguyên và bảo mật. | Có chi phí thuê VPS cố định hàng tháng. |
| **C. Hybrid (Song song Online + Cục bộ Windows):** Kết hợp Phương án A hoặc B cho Online, đồng thời giữ nguyên bản chạy cục bộ `npm run video-studio` trên Windows | **0 USD** (chạy máy cá nhân) hoặc **5–10 USD** (nếu bật thêm Online) | Người dùng máy cá nhân dùng không giới hạn, hỗ trợ Ollama cục bộ; người dùng web vẫn dùng được ngay trên `phanhopedu.vercel.app`. | Cần duy trì biến môi trường cấu hình rõ ràng giữa `local` và `r2`. |

> **Cam kết chi phí AI:** Chế độ mặc định sử dụng bộ sinh kịch bản offline (G10.1) + `edge-tts` (và sau này Piper TTS offline ở G10.3) + FFmpeg cục bộ trên container → **0 đồng chi phí API AI**, tuyệt đối không tự động gọi dịch vụ trả phí.

---

## 6. Bảo mật dự án, dữ liệu, tệp video và giới hạn tài nguyên khi mở Online

Hiện tại Video Studio ở chế độ local là **single-workspace chưa đăng nhập** (`resolveRequestAuthContext` trả `authenticated: false`). Trước khi mở công khai trên `phanhopedu.vercel.app`, **bắt buộc** bổ sung 5 lớp bảo vệ sau:

1. **Xác thực & cô lập dự án theo người dùng (Bắt buộc trước khi mở công khai):**
   - Tích hợp đăng nhập nhẹ (Google OAuth / Magic Link / tài khoản PhanHop Edu) tạo JWT/Session phía server; gắn `ownerId` từ phiên đăng nhập (tuyệt đối **không tin** `ownerId` trình duyệt gửi lên).
   - Cô lập khóa R2 theo `users/<ownerId>/projects/<projectId>/...` hoặc kiểm tra `project.ownerId === authContext.principalId` trên mọi API.
2. **Bảo mật tệp media (Private Bucket):**
   - Giữ nguyên mô hình **Private Bucket** của G9.2; phát video qua backend stream hoặc Presigned URL ngắn hạn (15 phút), không mở Public Bucket.
3. **CORS chặt & chống lạm dụng (Rate Limiting):**
   - Chỉ cho phép `CORS_ALLOWED_ORIGINS=https://phanhopedu.vercel.app` (và `http://localhost:5173` khi dev).
   - Giới hạn tốc độ gọi API theo IP/tài khoản (ví dụ tối đa 5 lượt xuất MP4/giờ/người, tối đa 20 lượt tạo kịch bản/giờ).
4. **Giới hạn tài nguyên & hàng đợi render:**
   - Giữ `maxConcurrentRenders=1` (hoặc `2` nếu VPS ≥ 4 vCPU), `maxScenesPerProject=10–15`, `maxVideoDurationSec=180–300s`, `maxProjectBytes=200–500 MB`, `maxUserBytes=1–2 GB`.
   - Bật `VIDEO_STUDIO_KEEP_SINGLE_EXPORT=true` khi dùng R2 để tránh tích lũy nhiều bản MP4.
5. **Tự động dọn rác TTL 14 ngày:**
   - Sau khi đã có `ownerVerified` từ hệ thống xác thực, kích hoạt lịch chạy định kỳ `runTtlCleanup` (xóa dự án quá 14 ngày không hoạt động) để giữ dung lượng R2 trong ngưỡng Free Tier 10 GB.

---

## 7. Khả năng giữ nguyên chức năng chạy cục bộ trên Windows

**Giữ nguyên 100% không xung đột:**
- Trên Windows, lệnh `npm run video-studio` vẫn chạy `tools/video-studio/server.mjs` với mặc định `HOST=127.0.0.1`, `PORT=4321`, `STORAGE_DRIVER=local`, đọc/ghi trực tiếp vào `tools/video-studio/workspace/`, dùng `ffmpeg-static` và tự động phát hiện Ollama cục bộ (`127.0.0.1:11434`).
- Khi chạy Online trên Docker/VPS, chỉ cần truyền biến môi trường (`DOCKER=true`, `STORAGE_DRIVER=r2`, `CORS_ALLOWED_ORIGINS=https://phanhopedu.vercel.app`, cấu hình `R2_*` và auth secret) — **cùng một bộ mã nguồn backend**, không phải tách đôi 2 dự án.

---

## 8. Lộ trình triển khai tích hợp đề xuất (G11.1 → G11.4)

| Giai đoạn | Mục tiêu | Công việc chính |
| --- | --- | --- |
| **G11.1** | **Chuẩn bị cầu nối Frontend–Backend & Đăng ký sản phẩm trên Website** | Thêm cấu hình `API_BASE_URL` cho Video Studio UI; đăng ký Video Studio làm sản phẩm mới trong `src/data/products.ts` (hiển thị đẹp trên `phanhopedu.vercel.app`, trạng thái rõ ràng, không đụng 5 app cũ). |
| **G11.2** | **Xác thực người dùng, Cô lập dữ liệu & Rate Limit** | Hoàn thiện `resolveRequestAuthContext` (đăng nhập tài khoản + phân tách dự án theo `ownerId`), thêm rate limit chống spam render/TTS, kiểm thử chạy Docker Linux và kết nối Cloudflare R2 thật. |
| **G11.3** | **Triển khai Backend Docker & Kết nối `phanhopedu.vercel.app`** | Đưa container Video Studio lên máy chủ đã chọn (Phương án A miễn phí thử nghiệm hoặc Phương án B VPS 5–10 USD/tháng), gắn HTTPS, cấu hình CORS và mở truy cập thực tế từ website PhanHop Edu. |
| **G11.4** | **Ổn định vận hành (Piper TTS + Giám sát & TTL)** | Chuyển mặc định giọng đọc Online sang Piper TTS offline (ổn định hơn `edge-tts` và an toàn điều khoản thương mại), bật cron dọn dự án quá 14 ngày (TTL) và theo dõi dung lượng R2. |

---

## 9. Rủi ro chính & biện pháp kiểm soát

1. **Rủi ro `edge-tts` chập chờn / bị Microsoft chặn IP máy chủ cloud:** Rất dễ xảy ra khi chạy trên VPS data center (IP cloud thường bị Microsoft giới hạn chặt hơn IP mạng gia đình). **Giải pháp:** Triển khai **Piper TTS tiếng Việt chạy offline** ngay trong container Linux trước khi mở rộng nhiều người dùng.
2. **Rủi ro nghẽn CPU khi nhiều người xuất MP4 cùng lúc:** Hàng đợi tuần tự (`maxConcurrentRenders=1`) giúp server không bị treo sập, nhưng người đến sau sẽ phải chờ. **Giải pháp:** Hiển thị rõ vị trí hàng đợi trên giao diện, giới hạn độ dài video miễn phí (2–3 phút) và rate-limit lượt xuất theo tài khoản.
3. **Rủi ro rò rỉ dữ liệu nếu mở Online khi chưa có đăng nhập:** Hiện `GET /api/projects` liệt kê toàn bộ dự án trong workspace. **Giải pháp:** Tuyệt đối **không mở công khai** backend cho người dùng lạ trước khi hoàn tất G11.2 (xác thực + lọc dự án theo `ownerId`).
4. **Rủi ro vượt hạn mức Free Tier R2 (10 GB):** **Giải pháp:** Bật `KEEP_SINGLE_EXPORT=true`, giới hạn dung lượng mỗi tài khoản và chạy TTL 14 ngày tự động.
