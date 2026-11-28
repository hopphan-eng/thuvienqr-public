# Hệ sinh thái phần mềm giáo dục – Phan Hợp (`thuvienqr-public`)

> **Công nghệ đồng hành cùng giáo dục.**

Website cổng thông tin trung tâm giới thiệu, trưng bày danh mục và kết nối các sản phẩm phần mềm giáo dục độc lập thuộc **Hệ sinh thái phần mềm giáo dục – Phan Hợp**.

## Công nghệ sử dụng

- **React 19** & **TypeScript**
- **Vite** (bundler & dev server)
- **Tailwind CSS v4** (giao diện responsive, tông màu xanh dương – trắng)
- **React Router v7** (định tuyến SPA)
- **Lucide React** (biểu tượng giao diện)

## Cấu trúc đường dẫn

| Trang | Đường dẫn |
| --- | --- |
| Trang chủ hệ sinh thái | `/` |
| Giới thiệu hệ sinh thái | `/ecosystem` |
| Danh mục sản phẩm (có lọc theo lĩnh vực & trạng thái) | `/products` |
| Trang chi tiết từng sản phẩm | `/products/:slug` |
| Chi tiết 7 nhóm tính năng Thư viện QR THCS | `/features` |
| Trải nghiệm | `/demo` |
| Hướng dẫn | `/guide` |
| Liên hệ | `/contact` |

## Cách bổ sung sản phẩm mới trong tương lai

Danh mục sản phẩm được quản lý tập trung tại `src/data/products.ts` theo kiểu dữ liệu `Product` định nghĩa ở `src/types/product.ts`.

Để thêm một sản phẩm mới:
1. Thêm hình minh họa vào `public/images/`.
2. Thêm một đối tượng `Product` mới vào mảng `PRODUCTS` trong `src/data/products.ts` (gồm `id`, `slug`, `name`, `shortDescription`, `description`, `category`, `image`, `status`, `websiteUrl`, `detailUrl`, `displayOrder`, `featured`, ...).
3. Trang chủ, trang **Sản phẩm**, trang **Chi tiết sản phẩm** (`/products/:slug`), trang **Trải nghiệm** và **Chân trang** sẽ tự động cập nhật theo dữ liệu mới mà không cần viết lại giao diện.

## Cài đặt và chạy dự án

```bash
# Cài đặt dependencies
npm install

# Chạy môi trường phát triển
npm run dev

# Kiểm tra kiểu TypeScript
npm run typecheck

# Build phiên bản production
npm run build

# Xem trước bản build production cục bộ
npm run preview
```
