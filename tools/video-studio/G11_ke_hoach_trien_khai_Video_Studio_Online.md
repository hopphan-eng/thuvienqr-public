# KẾ HOẠCH TRIỂN KHAI G11: VIDEO STUDIO ONLINE TÍCH HỢP VÀO PHANHOP EDU

- **Mục tiêu:** Đưa **Video Studio** trở thành **sản phẩm thứ 6** trên `https://phanhopedu.vercel.app/`, cho phép người dùng nhập prompt tiếng Việt và tạo video MP4 hoàn chỉnh trực tuyến mà không cần cài phần mềm hay nhập API key.
- **Cơ sở:** Kế thừa kết quả G9.1–G10.1 và báo cáo khảo sát [G11_khao_sat_tich_hop_PhanHop_Edu.md](file:///c:/Users/Admin/Downloads/thuat/thuvienqr-public/tools/video-studio/G11_khao_sat_tich_hop_PhanHop_Edu.md).
- **Trạng thái:** Giai đoạn lập kế hoạch (chưa sửa mã nguồn, chưa cài package, chưa đăng ký VPS/Cloudflare, chưa commit/push/deploy).

---

## Nguyên tắc xuyên suốt (Bắt buộc ở mọi giai đoạn)

1. **Giữ nguyên 100% bản chạy cục bộ Windows** (`npm run video-studio`, `STORAGE_DRIVER=local`, `127.0.0.1:4321`, hỗ trợ Ollama cục bộ nếu có).
2. **Không ảnh hưởng 5 ứng dụng giáo dục độc lập** (`Thư viện QR THCS`, `Dạy học bằng trò chơi giáo dục`, `Nền tảng học tập số THCS`, `EduTHCS`, `Scratch HSG`) và Phòng trải nghiệm `/demo/thuvien-qr`.
3. **Miễn phí là mặc định:** Không yêu cầu API key, không tự động gọi API trả phí, không tự phát sinh chi phí.
4. **Minh bạch hạ tầng:** Không cam kết *"miễn phí 24/7 không giới hạn"* nếu triển khai trên hạ tầng miễn phí có thể ngủ hoặc giới hạn CPU/RAM; luôn công bố rõ hạn mức (độ dài video, số dự án, thời hạn lưu 14 ngày).
5. **Không tự đăng ký VPS hay dịch vụ trả phí** khi chưa có phê duyệt và thao tác trực tiếp của chủ dự án.

---

## Tổng quan 5 giai đoạn & cổng phê duyệt

```mermaid
flowchart LR
    G1["G11.1<br/>Khảo sát Piper TTS<br/>offline tiếng Việt"] --> G2["G11.2<br/>Backend Online:<br/>Auth, ownerId, Rate Limit"]
    G2 --> G3["G11.3<br/>Cloudflare R2 thật<br/>& TTL 14 ngày"]
    G3 --> G4["G11.4<br/>Tích hợp Frontend vào<br/>PhanHop Edu (SP thứ 6)"]
    G4 --> G5["G11.5<br/>Kiểm thử Beta,<br/>Bảo mật & Chi phí"]
```

---

## GIAI ĐOẠN 1 (G11.1): Khảo sát & Thử nghiệm Piper TTS tiếng Việt Offline

### 1. Mục tiêu & Công việc chính
- Đánh giá thực tế các giọng đọc tiếng Việt của **Piper TTS** (`vi_VN-vais1000-medium`, `vi_VN-25hours_single-low`, `vi_VN-vivos-x_low`) trên CPU:
  - Kiểm tra chính xác **giấy phép từng `MODEL_CARD`** (phân biệt giấy phép engine MIT với giấy phép bộ dữ liệu giọng nói — chỉ chọn giọng cho phép sử dụng thương mại/công khai).
  - Đo chất lượng phát âm tiếng Việt (dấu câu, từ mượn, số liệu, tốc độ đọc) so với `edge-tts`.
  - Đo thực tế mức tiêu thụ **CPU, RAM, dung lượng đĩa** và tốc độ sinh âm thanh cho đoạn 30–60 giây.
  - Thiết kế cơ chế `TTS_DRIVER=piper|edge|auto` (ưu tiên `piper` trên máy chủ Online để không bị Microsoft chặn IP cloud; giữ `edge-tts` làm tùy chọn cá nhân trên Windows local).

### 2. File dự kiến tạo mới / chỉnh sửa
- *Tạo mới:* `tools/video-studio/G11_1_bao_cao_piper_tts.md` (báo cáo khảo sát trước khi tích hợp); sau khi duyệt kết quả mới tạo `tools/video-studio/tts_piper.py` (hoặc mở rộng `tts.py`) và `tools/video-studio/tests/ttsProvider.check.mjs`.
- *Chỉnh sửa:* `tools/video-studio/config.mjs`, `tools/video-studio/server.mjs`, `tools/video-studio/Dockerfile` (chỉ khi chốt tích hợp Piper vào container).

### 3. Tiêu chí nghiệm thu
- Có bảng xác minh giấy phép từ `MODEL_CARD` chính thức cho từng giọng `vi_VN` (kèm đường dẫn nguồn).
- Có tệp mẫu âm thanh thực tế tạo offline 100% (ngắt Internet) không lỗi `502`, RAM sử dụng trong giới hạn container CPU (≤ 1 GB).
- Bản Windows local vẫn chạy bình thường, 13/13 bài test cũ đạt.

### 4. Rủi ro & Biện pháp kiểm soát
- *Rủi ro:* Giọng Piper tiếng Việt có thể kém tự nhiên hơn `edge-tts` hoặc một số model chỉ cho nghiên cứu phi thương mại.
- *Kiểm soát:* Nếu không có giọng Piper nào đạt đồng thời *giấy phép hợp lệ + chất lượng nghe chấp nhận được*, giữ cơ chế dự phòng thu âm micro / tải file ghi âm và báo cáo chủ dự án quyết định trước khi sang G11.2.

### 5. Chi phí dự kiến
- **0 USD** (chạy thử cục bộ bằng mã nguồn mở).

### 6. Điều kiện chuyển sang Giai đoạn 2
- Chủ dự án duyệt báo cáo G11.1 và chốt rõ phương án giọng đọc cho bản Online (dùng Piper mặc định hay hybrid).

---

## GIAI ĐOẠN 2 (G11.2): Backend Online – Xác thực, `ownerId`, Phân quyền, Rate Limit & Tài nguyên

### 1. Mục tiêu & Công việc chính
- Hoàn thiện `resolveRequestAuthContext(req)` trong `config.mjs` / module auth mới:
  - Hỗ trợ 2 chế độ: `AUTH_MODE=local` (mặc định trên Windows — không cần đăng nhập) và `AUTH_MODE=online` (bắt buộc phiên đăng nhập hợp lệ bằng token ký phía server, tuyệt đối **không tin `ownerId` trình duyệt tự gửi**).
- Cô lập dữ liệu theo chủ sở hữu:
  - Mọi dự án gắn `ownerId` từ phiên đăng nhập; `GET /api/projects` chỉ trả dự án của đúng `ownerId`; mọi thao tác đọc/sửa/xóa/media/export đều kiểm tra `project.ownerId === auth.principalId` (trả `403` nếu truy cập chéo).
- Bổ sung **Rate Limiting** theo IP & `ownerId` (chống spam tạo kịch bản, spam TTS và spam xuất MP4).
- Củng cố hàng đợi render (`maxConcurrentRenders`), giới hạn kích thước upload, thời lượng tối đa bản Online (ví dụ 2–3 phút) và cấu hình `CORS_ALLOWED_ORIGINS` chặt cho `https://phanhopedu.vercel.app`.

### 2. File dự kiến tạo mới / chỉnh sửa
- *Tạo mới:* `tools/video-studio/auth/sessionAuth.mjs`, `tools/video-studio/middleware/rateLimit.mjs`, `tools/video-studio/tests/authAndRateLimit.check.mjs`.
- *Chỉnh sửa:* `tools/video-studio/config.mjs`, `tools/video-studio/server.mjs`, `tools/video-studio/.env.example`, `tools/video-studio/package.json` (chỉ cập nhật script `test`, không cài thêm package nếu dùng `node:crypto` HMAC/JWT chuẩn).

### 3. Tiêu chí nghiệm thu
- Người dùng A **không thể** liệt kê, xem, sửa, tải media hay xóa dự án của người dùng B (xác minh bằng kiểm thử tự động trả mã `403`/`404`).
- Request giả mạo header `x-owner-id` bị bỏ qua hoàn toàn.
- Gửi vượt ngưỡng rate limit trả đúng mã `429` kèm thông báo tiếng Việt.
- Chế độ `AUTH_MODE=local` trên Windows hoạt động **giống hệt hiện tại** (không đòi đăng nhập).

### 4. Rủi ro & Biện pháp kiểm soát
- *Rủi ro:* Lỗi phân quyền chéo hoặc lộ tệp media qua đường dẫn `/media/:folder/:file`.
- *Kiểm soát:* Bắt buộc kiểm tra `ownerId` trước cả bước sinh signed URL và stream media; viết test bảo mật tự động phủ 100% endpoint dự án.

### 5. Chi phí dự kiến
- **0 USD** (chỉ phát triển & kiểm thử cục bộ).

### 6. Điều kiện chuyển sang Giai đoạn 3
- Toàn bộ test phân quyền, chống giả mạo `ownerId` và rate limit đạt 100%; chủ dự án xác nhận phương thức đăng nhập mong muốn cho bản Online.

---

## GIAI ĐOẠN 3 (G11.3): Cloudflare R2 Thực tế – Lưu trữ Riêng tư, Tải lên/Xuống & Dọn Dữ liệu

### 1. Mục tiêu & Công việc chính
- Kết nối `R2StorageAdapter` (đã viết ở G9.2) với **bucket Cloudflare R2 private thật** do chủ dự án tự tạo và cấu hình qua biến môi trường (không đưa khóa vào Git hay khung chat).
- Kiểm thử thực tế toàn bộ vòng đời tệp trên R2:
  - Cô lập prefix theo chủ sở hữu (`users/<ownerId>/projects/<projectId>/...` ở chế độ online, vẫn giữ tương thích `projects/<projectId>/...` ở chế độ local).
  - Tải lên tệp nhỏ (`PutObject`) & tệp video lớn ≥ 10 MB (`Multipart Upload`), tải xuống bằng **Presigned URL ngắn hạn** (15 phút) và proxy stream HTTP Range (`206`).
  - Render MP4 từ nguyên liệu R2 (tải vào thư mục tạm → FFmpeg render → đẩy MP4 lên R2 → dọn thư mục tạm + bật `KEEP_SINGLE_EXPORT=true`).
- Kích hoạt và kiểm thử thực tế tác vụ dọn dữ liệu **TTL 14 ngày** (`runTtlCleanup`): luôn chạy `dry-run` kiểm tra nhật ký trước, chỉ bật xóa tự động cho các dự án đã xác minh `ownerVerified: true`.

### 2. File dự kiến tạo mới / chỉnh sửa
- *Tạo mới:* `tools/video-studio/scripts/runTtlJob.mjs` (script chạy định kỳ TTL an toàn, mặc định `--dry-run`).
- *Chỉnh sửa:* `tools/video-studio/storage/storageInterface.mjs` (hỗ trợ prefix theo `ownerId` nếu bật online), `tools/video-studio/server.mjs`, `tools/video-studio/tests/storageAndTtl.check.mjs`.

### 3. Tiêu chí nghiệm thu
- Tạo dự án, tải clip/ảnh, tạo TTS, xuất MP4 và phát lại thành công 100% trên bucket R2 private thật (không mở Public URL).
- Tệp tạm sau render được dọn sạch (`0` rác tồn đọng trên đĩa container).
- `runTtlJob.mjs --dry-run` báo chính xác dung lượng dự kiến giải phóng và không xóa nhầm dự án còn hạn.
- Chế độ Windows local (`STORAGE_DRIVER=local`) không bị ảnh hưởng.

### 4. Rủi ro & Biện pháp kiểm soát
- *Rủi ro:* Vượt Free Tier R2 (10 GB lưu trữ, 1 triệu Class A ops/tháng) nếu người dùng tải nhiều video nặng.
- *Kiểm soát:* Bật `KEEP_SINGLE_EXPORT=true`, giới hạn `maxProjectBytes=200 MB`, `maxUserBytes=1 GB` cho gói miễn phí, giữ SHA-256 chống upload trùng và bật TTL 14 ngày.

### 5. Chi phí dự kiến
- **0 USD / tháng** trong giới hạn Cloudflare R2 Free Tier (10 GB lưu trữ, **0 USD băng thông tải ra**; vượt ngưỡng chỉ $0.015/GB-tháng).

### 6. Điều kiện chuyển sang Giai đoạn 4
- Đã kiểm thử thực tế thành công luồng đọc/ghi/stream/render/TTL trên bucket R2 private thật và Docker Linux chạy ổn định.

---

## GIAI ĐOẠN 4 (G11.4): Tích hợp Frontend Video Studio vào Website PhanHop Edu (Sản phẩm thứ 6)

### 1. Mục tiêu & Công việc chính
- **Đăng ký Video Studio là sản phẩm thứ 6 trên `https://phanhopedu.vercel.app/`:**
  - Thêm mục `video-studio` vào `src/data/products.ts` (ảnh chụp giao diện thật từ G9.3/G10.1, mô tả 100% tiếng Việt, hướng dẫn sử dụng, gắn nhãn trạng thái rõ ràng như *"Thử nghiệm Online (Beta)"*).
  - Cập nhật tiêu đề khu vực sản phẩm trên `HomePage` nếu đang ghi cứng con số *"5 sản phẩm"* → hiển thị linh hoạt theo số sản phẩm thực tế (không sửa nội dung hay liên kết của 5 sản phẩm cũ).
- **Cầu nối truy cập Video Studio Online:**
  - Hỗ trợ cấu hình `API_BASE_URL` trong `tools/video-studio/ui/app.js` để giao diện có thể gọi tới tên miền Backend Docker (ví dụ `https://studio-api.phanhopedu.vn` hoặc URL container) qua HTTPS + CORS.
  - Thêm trang `/video-studio` trong `src/routes/AppRoutes.tsx` (hoặc liên kết mở trực tiếp giao diện Video Studio), có màn hình trạng thái thân thiện nếu máy chủ đang ngủ/bảo trì (không bao giờ cam kết *"miễn phí 24/7"* nếu đang dùng hạ tầng miễn phí có thể ngủ).
  - Hiển thị rõ quy định miễn phí: giới hạn thời lượng (2–3 phút), lưu dự án 14 ngày, không yêu cầu API key, không phát sinh chi phí.

### 2. File dự kiến tạo mới / chỉnh sửa
- *Tạo mới:* `src/pages/VideoStudioPage.tsx` (trang cổng vào / nhúng an toàn Video Studio trên website, nếu chọn mở tại `/video-studio`), ảnh chụp thật trong `public/images/screenshots/video-studio-real.png`.
- *Chỉnh sửa:* `src/data/products.ts`, `src/routes/AppRoutes.tsx`, `src/pages/HomePage.tsx` (chỉ phần tiêu đề đếm sản phẩm nếu cần), `tools/video-studio/ui/app.js` (hỗ trợ `API_BASE_URL` và màn hình đăng nhập khi `AUTH_MODE=online`).

### 3. Tiêu chí nghiệm thu
- Truy cập website PhanHop Edu thấy đủ **6 sản phẩm** (5 ứng dụng giáo dục cũ giữ nguyên 100% dữ liệu, ảnh, liên kết và Phòng trải nghiệm `/demo/thuvien-qr`).
- Chọn **Video Studio** → nhập prompt tiếng Việt → tạo kịch bản → tạo giọng đọc → xuất và tải được tệp MP4 hoàn chỉnh.
- `npm test` (Vitest 17/17), `npm run typecheck`, `npm run build` đều đạt 0 lỗi; kiểm tra Responsive Desktop + Mobile.

### 4. Rủi ro & Biện pháp kiểm soát
- *Rủi ro:* Lỗi CORS, lỗi cookie/token cross-origin giữa `phanhopedu.vercel.app` và domain backend, hoặc trình duyệt chặn `getDisplayMedia` nếu nhúng qua `<iframe>` thiếu quyền.
- *Kiểm soát:* Ưu tiên mở Video Studio cùng origin hoặc cửa sổ riêng có HTTPS chuẩn (nếu dùng `<iframe>` phải khai báo rõ `allow="display-capture; microphone"` và kiểm thử thực tế trên Chrome/Edge).

### 5. Chi phí dự kiến
- **0 USD** cho phần Frontend trên Vercel Free.

### 6. Điều kiện chuyển sang Giai đoạn 5
- Website build sạch, 5 ứng dụng cũ không bị hồi quy, luồng end-to-end từ `phanhopedu.vercel.app` sang Backend Video Studio hoạt động trơn tru trên môi trường thử nghiệm.

---

## GIAI ĐOẠN 5 (G11.5): Kiểm thử Beta, Bảo mật & Đánh giá Chi phí Vận hành

### 1. Mục tiêu & Công việc chính
- **Mở Beta có kiểm soát** (ví dụ 10–30 giáo viên thử nghiệm trong 2 tuần) trên hạ tầng chủ dự án lựa chọn:
  - *Lựa chọn Beta 0đ:* Hugging Face Spaces (Docker CPU Basic) hoặc Oracle Cloud Always Free (nếu có tài khoản) — ghi rõ trên giao diện là bản thử nghiệm, có thể chờ khởi động.
  - *Lựa chọn Ổn định 24/7:* VPS Linux CPU (2–4 vCPU, 4–8 GB RAM, ~5–10 USD/tháng) do chủ dự án chủ động đăng ký.
- **Kiểm thử bảo mật & chịu tải:**
  - Thử nghiệm truy cập chéo dự án giữa 2 tài khoản khác nhau.
  - Thử nghiệm 3–5 người bấm xuất MP4 đồng thời để kiểm tra hàng đợi `renderQueue` không treo RAM/CPU.
  - Xác nhận 0 lời gọi API AI trả phí, 0 phát sinh giao dịch ngoài ý muốn.
- **Báo cáo chi phí thực tế sau Beta:** Đo dung lượng R2 tiêu thụ/người dùng, thời gian CPU/video, số lượt lỗi TTS và đề xuất hạn mức vận hành chính thức.

### 2. File dự kiến tạo mới / chỉnh sửa
- *Tạo mới:* `tools/video-studio/G11_5_bao_cao_beta_va_chi_phi.md` (báo cáo nghiệm thu Beta, nhật ký tải thực tế và phương án duy trì lâu dài).
- *Chỉnh sửa:* Chỉ tinh chỉnh tham số hạn mức trong `.env` (không sửa kiến trúc nếu không có lỗi bảo mật).

### 3. Tiêu chí nghiệm thu
- Tối thiểu 10 video MP4 thực tế được tạo hoàn chỉnh từ đầu đến cuối qua Internet bởi người dùng thật mà không gặp lỗi mất âm thanh hay treo máy chủ.
- Không có lỗ hổng truy cập chéo dự án, CORS hay rò rỉ khóa bí mật.
- Chi phí vận hành thực tế nằm đúng trong ngân sách chủ dự án đã phê duyệt (0 USD API AI).

### 4. Rủi ro & Biện pháp kiểm soát
- *Rủi ro:* Đông người dùng đột biến làm đầy hàng đợi hoặc vượt ngưỡng Free Tier R2.
- *Kiểm soát:* Bật cơ chế tạm khóa đăng ký mới / giảm hạn mức lượt xuất mỗi ngày khi tổng dung lượng R2 chạm 80% (`quotaWarnRatio = 0.8`).

### 5. Chi phí dự kiến
- **0 USD/tháng** (nếu chạy hạ tầng miễn phí cho Beta) hoặc **~5–10 USD/tháng** (nếu chủ dự án chọn thuê VPS Linux CPU 24/7) + **0 USD** Vercel Free + **0 USD** Cloudflare R2 Free Tier + **0 USD** API AI.

### 6. Điều kiện kết thúc & mở rộng chính thức
- Chủ dự án nghiệm thu báo cáo Beta G11.5 và chính thức quyết định giữ quy mô hiện tại hay nâng cấp hạ tầng.

---

## Tóm tắt các quyết định cần chủ dự án phê duyệt trước khi bắt đầu G11.1

1. **Phê duyệt lộ trình 5 giai đoạn (G11.1 → G11.5)** hay cần điều chỉnh thứ tự (ví dụ làm G11.1 Piper TTS trước để giải quyết triệt để lỗi `502` của `edge-tts`)?
2. **Hình thức đăng nhập dự kiến cho G11.2:** Chọn đăng nhập bằng tài khoản/mật khẩu nhẹ, mã truy cập giáo viên (Invite Code), hay Google OAuth?
3. **Hướng hạ tầng dự kiến cho G11.5:** Ưu tiên thử nghiệm Beta miễn phí (**0 USD/tháng**, chấp nhận giới hạn/ngủ máy chủ) hay chuẩn bị VPS Linux CPU (**5–10 USD/tháng**, ổn định 24/7)?
