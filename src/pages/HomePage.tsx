import { Home } from 'lucide-react';
import { PagePlaceholder } from '../components/PagePlaceholder';

export function HomePage() {
  return (
    <PagePlaceholder
      icon={Home}
      badge="Trang chủ"
      title="Chào mừng đến với Thư viện QR THCS"
      routePath="/"
      summary="Trang giới thiệu tổng quan về giải pháp Thư viện QR dành cho trường Trung học cơ sở. Khu vực này sẽ trình bày thông điệp chính, lợi ích nổi bật và lối vào nhanh tới phòng trải nghiệm."
      sections={[
        {
          title: 'Khối giới thiệu mở đầu (Hero)',
          description:
            'Khu vực trình bày tiêu đề chính, mô tả ngắn gọn và nút điều hướng sang trang Trải nghiệm dùng thử.',
        },
        {
          title: 'Tổng quan giá trị sản phẩm',
          description:
            'Khu vực tóm tắt các ưu điểm cốt lõi dành cho nhà trường, cán bộ thư viện và học sinh.',
        },
        {
          title: 'Lối tắt khám phá',
          description:
            'Khu vực dẫn nhanh đến danh mục Tính năng, Hướng dẫn sử dụng và thông tin Liên hệ.',
        },
      ]}
    />
  );
}
