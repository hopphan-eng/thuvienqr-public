# BÁO CÁO NGHIỆM THU CUỐI – VIDEO TẠO BÀI GIẢNG (PHANHOP EDU)

**Sản phẩm thứ 6:** **Video tạo bài giảng**  
**Website:** `https://phanhopedu.vercel.app/`  
**Kho mã nguồn:** `hopphan-eng/thuvienqr-public`  
**Trạng thái nghiệm thu Online tổng thể:** **CHƯA HOÀN THÀNH** *(toàn bộ mã nguồn, kiểm thử tự động 23/23 Video Studio + 17/17 Website + xuất MP4 có giọng đọc Piper thật trên Windows và giao diện đăng nhập/tích hợp đã hoàn tất và PASS; tuy nhiên 4 hạng mục kiểm thử dịch vụ thật bên ngoài — Google OAuth thật, Docker Linux trên VPS, Cloudflare R2 thật và Website Online trên Vercel — đang ở trạng thái **BLOCKED** chờ chủ dự án cung cấp hạ tầng, tên miền HTTPS và khóa bí mật, không được dùng kết quả giả lập để thay thế).*

---

## 1. Những chức năng đã hoàn thiện trong mã nguồn

### A. Đăng nhập Google OAuth 2.0 & Bảo mật Online
- **Google OAuth 2.0 chuẩn Authorization Code + PKCE (`S256`) + `state` + `nonce`** (`tools/video-studio/auth/googleOAuth.mjs`):
  - Không cài thêm thư viện ngoài (dùng thuần `fetch` và `crypto` của Node.js 22).
  - Kiểm tra đầy đủ `iss` (`https://accounts.google.com` / `accounts.google.com`), `aud === GOOGLE_CLIENT_ID`, `exp > now`, `nonce`, `email_verified === true` và đối chiếu `sub` trực tiếp với `userinfo` endpoint.
  - Lưu `state`, `nonce`, `codeVerifier` trong cookie tạm `phanhop_vs_oauth` ký HMAC-SHA256 (`HttpOnly`, `Max-Age=300`) chống Login CSRF.
- **Phiên 12 giờ bằng Cookie `HttpOnly` + Thu hồi tức thì** (`tools/video-studio/auth/sessionAuth.mjs`, `userStore.mjs`):
  - Cấp JWT HS256 (`sub`, `role`, `iss`, `aud`, `iat`, `exp`, `tv` = `tokenVersion`), lưu trong cookie `phanhop_vs_session` (`HttpOnly; SameSite=Lax; Max-Age=43200` + `Secure` trên HTTPS/reverse proxy).
  - Không lưu JWT trong `localStorage`; thẻ `<video>`, `<audio>`, `<img>`, `<a download>` và `fetch(..., { credentials: 'include' })` hoạt động tự nhiên.
  - `POST /api/auth/logout` xóa cookie và tăng `tokenVersion` → vô hiệu hóa ngay lập tức mọi bản sao token cũ.
  - `ADMIN_EMAILS` chỉ cấu hình ở backend; quản trị viên có `GET /api/admin/users` và `POST /api/admin/users/:ownerId/status` để khóa/mở khóa tài khoản tức thì (`403 ACCOUNT_LOCKED`).
  - Bảo vệ chống CSRF cho cookie: kiểm tra `Origin` khớp whitelist trên mọi `POST`/`PUT`/`DELETE`.
  - Cô lập tuyệt đối giữa các tài khoản giáo viên; **sửa `checkQuotaBeforeWrite()` tính dung lượng theo từng `ownerId`** (giáo viên A chạm hạn mức không làm ảnh hưởng giáo viên B).
- **Giao diện đăng nhập 100% tiếng Việt** (`tools/video-studio/ui/index.html`, `app.js`, `styles.css`):
  - Khi `AUTH_MODE=local` (Windows Local): ẩn hoàn toàn, giữ nguyên 100% trải nghiệm cũ.
  - Khi `AUTH_MODE=online`: hiện cổng đăng nhập *"Đăng nhập bằng Google"*, thanh hiển thị tên tài khoản + nút *"Đăng xuất"*, tự bắt `401` mời đăng nhập lại.

### B. Piper TTS tiếng Việt offline
- Tích hợp chính thức model đã phê duyệt **`vi_VN-vais1000-medium`** (Piper MIT + VAIS-1000 CC BY 4.0; loại trừ tuyệt đối `vi_VN-vivos-x_low`).
- Worker bền bỉ `tts_piper_worker.py` + `PiperWorkerManager` (`tts/piperManager.mjs`) nạp model **1 lần duy nhất** trong RAM (`loadCount === 1`), xếp hàng FIFO chống nhân bản RAM, tự giải phóng RAM sau `PIPER_IDLE_TIMEOUT_MS` (5 phút), kiểm tra `ffprobe` đầu ra thực tế (không tạo file rỗng).
- Hỗ trợ `TTS_DRIVER=piper|edge|auto` (Online/Docker mặc định ưu tiên `piper`; Windows Local giữ nguyên `edge-tts` và dự phòng `piper`).
- Lưu đầy đủ giấy phép và ghi công trong `tools/video-studio/THIRD_PARTY_NOTICES.md`.

### C. Backend Online, Magic Bytes & Dockerfile Linux
- **Kiểm tra nội dung tệp tải lên bằng Magic Bytes** (`tools/video-studio/middleware/fileValidation.mjs`): xác thực chữ ký nhị phân thực tế cho PNG, JPEG, WebP, MP4, WebM, MP3, WAV, M4A trên cả 3 endpoint upload (`clip`, `audio`, `bgm`); từ chối tệp giả mạo (HTML/JS/EXE đổi đuôi) với HTTP `400`.
- **Dockerfile Linux hoàn chỉnh** (`tools/video-studio/Dockerfile`): cài `ffmpeg`, `python3`, `piper-tts`, `edge-tts`, font tiếng Việt Noto Sans/DejaVu Sans; copy đủ toàn bộ 7 thư mục runtime (`ai/`, `auth/`, `middleware/`, `scripts/`, `storage/`, `tts/`, `ui/`) và `tts_piper_worker.py`, `THIRD_PARTY_NOTICES.md`; tạo `/data/models` gắn volume (không tự tải model); chạy bằng user non-root `studio`; giữ nguyên `HEALTHCHECK`.

### D. Cloudflare R2 Private Bucket
- Hoàn thiện `R2StorageAdapter` (`tools/video-studio/storage/r2Adapter.mjs`): Private Bucket, upload/download stream (HTTP Range), multipart upload (>= 10 MB), signed URL hết hạn 15 phút, tự retry khi lỗi mạng tạm thời, fallback an toàn sang `local` khi thiếu cấu hình.
- Chính sách TTL 14 ngày (`scripts/runTtlJob.mjs`): mặc định `dry-run`, chỉ xóa thật khi có xác nhận rõ `--confirm-admin`.

### E. Tích hợp Website PhanHop Edu
- Sản phẩm thứ 6 **Video tạo bài giảng** trên trang chủ, trang chi tiết `/products/video-tao-bai-giang` và trang `/video-studio` (`src/pages/VideoStudioPage.tsx`).
- Kết nối qua `VITE_VIDEO_STUDIO_API_BASE_URL`; hiển thị thông báo trung thực khi backend chưa sẵn sàng (không tạo nút giả).
- **Không nhúng `<iframe>` khi Online:** khi `/api/health` trả `authMode === 'online'`, trang `/video-studio` hiển thị thẻ mở trực tiếp Video Studio ở **tab mới** (`target="_blank" rel="noopener noreferrer"`) để Google OAuth và cookie `HttpOnly` hoạt động ổn định trên mọi trình duyệt (Chrome, Edge, Safari).
- Không ảnh hưởng 5 ứng dụng giáo dục hiện có và không đụng tới Firebase/Auth của các ứng dụng khác.

### F. Trải nghiệm tạo video hoàn chỉnh (12 bước)
- Nhập prompt tiếng Việt tự do → AI phân tích & tạo kịch bản 4–10 cảnh (14 nhóm gợi ý + Ollama Qwen2.5 tùy chọn) → sửa từng cảnh / tạo lại riêng 1 cảnh → giọng đọc tiếng Việt (Piper/Edge/thu âm/upload) → thêm ảnh/clip/quay màn hình → phụ đề tiếng Việt → dựng MP4 Full HD 1080p bằng FFmpeg → xem trước & tải MP4 → lưu/mở lại dự án.

---

## 2. Danh sách tệp đã tạo và chỉnh sửa (G11.5b.1 & G11.5b.2)

| Tệp | Thao tác | Vai trò |
|---|---|---|
| `tools/video-studio/auth/userStore.mjs` | Tạo mới | Kho tài khoản JSON ghi nguyên tử, `ADMIN_EMAILS`, `tokenVersion`, khóa tài khoản |
| `tools/video-studio/auth/googleOAuth.mjs` | Tạo mới | Google OAuth 2.0 (PKCE S256, `state`, `nonce`, verify `iss`/`aud`/`exp`/`email_verified`) |
| `tools/video-studio/auth/sessionAuth.mjs` | Chỉnh sửa | Thêm claim `tv`, `extractCookieValue`, đối chiếu `UserStore` (thu hồi/khóa tức thì) |
| `tools/video-studio/middleware/fileValidation.mjs` | Tạo mới | Kiểm tra Magic Bytes thực tế cho ảnh/video/âm thanh tải lên |
| `tools/video-studio/tts_piper_worker.py` | Tạo mới | Worker Piper TTS bền bỉ nạp `vi_VN-vais1000-medium` 1 lần trong RAM |
| `tools/video-studio/tts/piperManager.mjs` | Tạo mới | Quản lý 1 worker Piper duy nhất, hàng đợi FIFO, WAV→MP3, idle shutdown |
| `tools/video-studio/THIRD_PARTY_NOTICES.md` | Tạo mới | Giấy phép Piper (MIT) và ghi công VAIS-1000 (CC BY 4.0) |
| `tools/video-studio/config.mjs` | Chỉnh sửa | Thêm `TTS_DRIVER`, `PIPER_CONFIG`, `SESSION_TTL_SEC`, `ADMIN_EMAILS`, `GOOGLE_OAUTH_CONFIG` |
| `tools/video-studio/server.mjs` | Chỉnh sửa | Tích hợp Piper TTS, `/api/auth/*`, `/api/admin/users/*`, CSRF Origin, quota theo `ownerId`, magic bytes |
| `tools/video-studio/Dockerfile` | Chỉnh sửa | Cài `piper-tts`, copy đủ 7 thư mục runtime, `/data/models`, `ENV TTS_DRIVER=piper` |
| `tools/video-studio/.env.example` | Chỉnh sửa | Bổ sung cấu hình Piper TTS & Google OAuth 2.0 |
| `tools/video-studio/ui/index.html`, `app.js`, `styles.css` | Chỉnh sửa | Cổng đăng nhập Google 100% tiếng Việt, `credentials: 'include'`, nút Đăng xuất, xử lý `401` |
| `src/pages/VideoStudioPage.tsx` | Chỉnh sửa | Mở trực tiếp ở tab mới (không nhúng iframe) khi backend chạy `AUTH_MODE=online` |
| `tools/video-studio/tests/piperTts.check.mjs` | Tạo mới | Kiểm thử tự động Piper TTS thật trên Windows |
| `tools/video-studio/tests/authOnlineFlow.check.mjs` | Tạo mới | Kiểm thử tự động Google OAuth (mock), cookie 12h, CSRF, logout, lock user, quota, magic bytes |
| `tools/video-studio/tests/authAndRateLimit.check.mjs` | Chỉnh sửa | Cập nhật mẫu ảnh PNG có header magic bytes hợp lệ |
| `tools/video-studio/package.json` | Chỉnh sửa | Đăng ký toàn bộ 5 bộ test tự động vào `npm test` |

---

## 3. Kết quả kiểm thử và bằng chứng thực tế

### 3.1. Các bài kiểm thử ĐÃ CHẠY THỰC TẾ (`PASS`)

| # | Hạng mục kiểm thử | Kết quả | Bằng chứng / Số liệu đo thực tế |
|---|---|---|---|
| 1 | Toàn bộ bộ test Video Studio (`npm --prefix tools/video-studio test`) | **PASS (23/23)** | `aiScriptEngine` (7/7), `authAndRateLimit` (4/4), `authOnlineFlow` (2/2), `piperTts` (2/2), `storageAndTtl` (8/8) |
| 2 | Piper TTS thật trên Windows (`vi_VN-vais1000-medium`) | **PASS** | 3 yêu cầu liên tiếp `+0%`, `+10%`, `-5%` đều ra MP3 hợp lệ, `workerLoadCount === 1` (không nạp lại model), `loadMs: 2005 ms` |
| 3 | Xuất video MP4 thật từ Piper TTS + FFmpeg | **PASS** | File `360.007 bytes`, `1920x1080`, `30 fps`, `H.264/yuv420p`, thời lượng **`8,967s`**; `ffprobe`: `hasAudio: true`, **`audioCodec: "aac"`**; `audioSummary.hasRealAudio: true` (2/2 cảnh); `volumedetect`: **`mean_volume: -19,4 dB`**, **`max_volume: -3,4 dB`** |
| 4 | Tương thích ngược `edge-tts` trên Windows | **PASS** | HTTP 200, `driverUsed: "edge"`, `audioDuration: 3,7s` (`edge-tts 7.3.1`) |
| 5 | Bảo mật OAuth (mock), Cookie `HttpOnly` 12h, CSRF, Logout, Lock User, Quota riêng & Magic Bytes | **PASS** | Đã kiểm chứng tự động: chặn `state` giả, chặn CSRF `Origin` lạ (`403`), chặn HTML/EXE giả PNG/MP4 (`400`), cô lập A/B (`403`), quota A (`413`) không chặn B (`200`), đăng xuất thu hồi ngay (`401`), khóa tài khoản chặn ngay (`403`) |
| 6 | Giao diện thực tế Desktop (1280×800) & Mobile (390×844) | **PASS** | Xác minh trên trình duyệt thật (`http://127.0.0.1:4174/video-studio` & `http://127.0.0.1:4327/`): `iframe` count = `0` khi Online, nút mở tab mới `target="_blank"`, mobile 0 tràn ngang, cổng đăng nhập Google 100% tiếng Việt, 0 lỗi console/page |
| 7 | Hồi quy website PhanHop Edu & 5 ứng dụng giáo dục | **PASS** | `npm test`: **17/17 PASS**; `npm run typecheck`: **0 lỗi**; `npm run build`: **thành công** (7,77s) |

### 3.2. Ảnh chụp giao diện thực tế (đã xác minh bởi hệ thống)
- Màn hình cổng đăng nhập Google 100% tiếng Việt của Video Studio Online:  
  `C:\Users\Admin\.gemini\antigravity\brain\159a729a-c656-4e15-b3c1-df8c36c6c251\browser_evidence\1d2dd469-37d9-4bc9-9120-00f16e47dc8c\final_step_8.png`
- Bộ ảnh chụp trang chủ 6 sản phẩm, chi tiết sản phẩm thứ 6 và `/video-studio` (desktop & mobile) từ G11.4 & G10.1 đã lưu trong thư mục artifact của phiên làm việc.

---

## 4. Trạng thái các dịch vụ thật bên ngoài (`BLOCKED` – Chưa hoàn thành Online)

| Hạng mục dịch vụ thật | Trạng thái | Nguyên nhân chính xác |
|---|---|---|
| **Docker Backend trên Linux** (`docker build` & `docker run`) | **BLOCKED** | Máy Windows hiện không cài Docker (`DOCKER_NOT_INSTALLED`) và không được phép cài Docker lên máy người dùng; chưa có VPS Linux để build/chạy thật. |
| **Đăng nhập Google OAuth 2.0 thật** | **BLOCKED** | Chưa có `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (HTTPS) từ Google Cloud Console của chủ dự án. |
| **Cloudflare R2 Private Bucket thật** | **BLOCKED** | Chưa có `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` thật để kiểm thử upload/download/signed URL trên R2 thật. |
| **Website Online (`https://phanhopedu.vercel.app/`)** | **BLOCKED** | Chưa cấu hình `VITE_VIDEO_STUDIO_API_BASE_URL` trên Vercel và chưa commit/push/deploy theo đúng quy định chờ nghiệm thu. |

---

## 5. Dự toán chi phí vận hành & giới hạn hạ tầng (có căn cứ)

> **Lưu ý trung thực:** Không có hạ tầng server chạy FFmpeg 1080p + Piper TTS nào miễn phí vô hạn. Dưới đây là dự toán thực tế theo cấu hình đã đo trên Windows (1 worker Piper ~316,5 MB RAM, 1 luồng render FFmpeg 1080p ~300–500 MB RAM):

| Thành phần | Phương án tiết kiệm nhất | Giới hạn kỹ thuật thực tế | Chi phí dự kiến |
|---|---|---|---|
| **Website PhanHop Edu** (Vercel Hobby) | Giữ nguyên Vercel hiện có | Băng thông/lượt truy cập theo hạn mức Hobby hiện tại | **0 đ** (theo chính sách hiện tại) |
| **Đăng nhập Google OAuth 2.0** | Trực tiếp trên Backend Docker (`openid email profile`) | Testing: 100 email thử nghiệm; Production: không giới hạn lượt login | **0 đ** (theo chính sách hiện tại) |
| **Giọng đọc Piper TTS** (`vi_VN-vais1000-medium`) | Chạy offline bằng CPU trong Docker | 1 worker bền bỉ ~317 MB RAM, tốc độ `RTF ~0,87` | **0 đ** (mã nguồn mở MIT + CC BY 4.0) |
| **Lưu trữ Cloudflare R2** (Private Bucket) | Free Tier R2 (10 GB lưu trữ, 1 triệu Class A, 10 triệu Class B, 0 phí egress theo chính sách hiện tại) | Đủ cho ~200–400 video bài giảng (~25–50 MB/video) với chính sách TTL 14 ngày + giữ 1 bản xuất mới nhất | **0 đ** trong hạn mức Free Tier; vượt 10 GB khoảng \$0,015/GB/tháng |
| **Máy chủ Docker Linux (VPS)** | **Bắt buộc cho FFmpeg + Piper:** Tối thiểu **2 vCPU / 2 GB RAM** (khuyến nghị **2 vCPU / 4 GB RAM** nếu 2–5 giáo viên xuất video cùng lúc) | Với 2 vCPU / 2 GB RAM + `maxConcurrentRenders=1`, `maxRenderQueueLength=10`: phục vụ ổn **15–30 giáo viên hoạt động cùng lúc** (duyệt/soạn kịch bản) và **1 video render/lượt** (xếp hàng tuần tự) | **~4–6 USD/tháng** (~100.000–150.000 đ/tháng) trên Hetzner / Contabo / VPS phổ thông; *hoặc 0 đ nếu dùng Oracle Cloud Always Free ARM (nhưng cần tự kiểm tra `piper-tts` trên ARM64 và không đảm bảo cấp phát suất miễn phí)* |

---

## 6. Những thao tác cần chủ dự án cung cấp hoặc phê duyệt để hoàn tất 100% Online

1. **Nghiệm thu mã nguồn hiện tại & cho phép commit/push** lên nhánh GitHub khi anh sẵn sàng.
2. **Cung cấp hạ tầng VPS Linux có Docker + tên miền HTTPS** (ví dụ `https://studio.<ten-mien>` trỏ qua Caddy/Nginx SSL miễn phí Let's Encrypt) và tải 3 tệp model `vi_VN-vais1000-medium` vào `/srv/phanhop/models`.
3. **Tạo OAuth 2.0 Client trên Google Cloud Console** (miễn phí, scope `openid email profile`, Authorized redirect URI: `https://studio.<ten-mien>/api/auth/google/callback`) và cung cấp `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAILS`.
4. **Tạo Cloudflare R2 Private Bucket** (tắt Public Access) và cung cấp bộ biến `R2_*` để chạy kiểm thử R2 thật.
5. **Khai báo `VITE_VIDEO_STUDIO_API_BASE_URL=https://studio.<ten-mien>`** trên Vercel và chạy kiểm thử nghiệm thu cuối với 2 tài khoản Gmail giáo viên thật.
