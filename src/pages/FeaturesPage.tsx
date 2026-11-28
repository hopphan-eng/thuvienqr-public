import { Layers } from 'lucide-react';
import { PagePlaceholder } from '../components/PagePlaceholder';

export function FeaturesPage() {
  return (
    <PagePlaceholder
      icon={Layers}
      badge="Tính năng"
      title="Các tính năng của Thư viện QR THCS"
      routePath="/features"
      summary="Trang giới thiệu chi tiết các nhóm tính năng cốt lõi của hệ thống Thư viện QR THCS. Nội dung chi tiết sẽ được hoàn thiện ở các giai đoạn tiếp theo."
      sections={[
        {
          title: 'Quản lý danh mục sách & mã QR',
          description:
            'Vùng hiển thị thông tin về quy trình gắn mã QR, phân loại tài liệu và tra cứu nhanh.',
        },
        {
          title: 'Hỗ trợ mượn – trả trực quan',
          description:
            'Vùng mô tả quy trình quét mã hỗ trợ thủ thư và học sinh theo dõi lịch sử mượn trả.',
        },
        {
          title: 'Báo cáo & thống kê thư viện',
          description:
            'Vùng giới thiệu các chỉ số tổng hợp phục vụ quản lý hoạt động đọc tại trường THCS.',
        },
      ]}
    />
  );
}
