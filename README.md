# Thư viện QR THCS — Website Giới thiệu & Trải nghiệm (`thuvienqr-public`)

Website giới thiệu sản phẩm và phòng trải nghiệm trực quan cho **Thư viện QR THCS**.

## Công nghệ sử dụng

- **React 19** & **TypeScript**
- **Vite** (bundler & dev server)
- **Tailwind CSS** (tạo kiểu giao diện responsive, tông màu xanh dương – trắng)
- **React Router** (định tuyến SPA)
- **Lucide React** (biểu tượng giao diện)

## Cấu trúc thư mục

```text
thuvienqr-public/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vercel.json
├── vite.config.ts
└── src/
    ├── components/         # Header, Footer và các thành phần dùng chung
    ├── constants/          # Danh sách điều hướng và hằng số cấu hình
    ├── layouts/            # Bố cục chung (MainLayout)
    ├── pages/              # 5 trang chính và trang 404
    ├── routes/             # Cấu hình định tuyến React Router
    ├── types/              # Định nghĩa kiểu TypeScript
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    └── vite-env.d.ts
```

## Danh sách đường dẫn

| Trang | Đường dẫn |
| --- | --- |
| Trang chủ | `/` |
| Tính năng | `/features` |
| Trải nghiệm dùng thử | `/demo` |
| Hướng dẫn | `/guide` |
| Liên hệ | `/contact` |

## Yêu cầu môi trường

- Node.js >= 20
- npm >= 10

## Cài đặt và chạy dự án

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy môi trường phát triển (development)
npm run dev

# 3. Kiểm tra kiểu TypeScript
npm run typecheck

# 4. Build phiên bản production
npm run build

# 5. Xem trước bản build production cục bộ
npm run preview
```

## Triển khai trên Vercel

Dự án đã có sẵn tệp `vercel.json` cấu hình rewrite mọi đường dẫn về `/index.html` để hỗ trợ định tuyến phía client (React SPA) khi tải lại trang trực tiếp trên các route như `/features`, `/demo`, `/guide`, `/contact`.
