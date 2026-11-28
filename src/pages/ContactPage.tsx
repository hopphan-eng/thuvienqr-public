import { Mail } from 'lucide-react';
import { PagePlaceholder } from '../components/PagePlaceholder';

export function ContactPage() {
  return (
    <PagePlaceholder
      icon={Mail}
      badge="Liên hệ"
      title="Liên hệ & Trao đổi thông tin"
      routePath="/contact"
      summary="Trang cung cấp các kênh kết nối để nhà trường và thầy cô liên hệ tìm hiểu thêm về sản phẩm Thư viện QR THCS."
      sections={[
        {
          title: 'Thông tin kết nối chính thức',
          description:
            'Vùng chờ cập nhật email, số điện thoại hoặc kênh hỗ trợ chính thức của dự án.',
        },
        {
          title: 'Yêu cầu giới thiệu sản phẩm',
          description:
            'Vùng chờ bố trí hướng dẫn gửi yêu cầu trao đổi hoặc đặt lịch giới thiệu trực tuyến.',
        },
        {
          title: 'Hỗ trợ triển khai tại trường THCS',
          description:
            'Vùng chờ cung cấp thông tin đồng hành và tiếp nhận góp ý từ các đơn vị giáo dục.',
        },
      ]}
    />
  );
}
