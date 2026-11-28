import { BookOpen } from 'lucide-react';
import { PagePlaceholder } from '../components/PagePlaceholder';

export function GuidePage() {
  return (
    <PagePlaceholder
      icon={BookOpen}
      badge="Hướng dẫn"
      title="Hướng dẫn sử dụng Thư viện QR THCS"
      routePath="/guide"
      summary="Trang tổng hợp tài liệu hướng dẫn triển khai và sử dụng dành cho cán bộ thư viện, giáo viên và học sinh. Nội dung chi tiết sẽ được cập nhật ở các giai đoạn sau."
      sections={[
        {
          title: 'Dành cho cán bộ thư viện',
          description:
            'Vùng chờ bổ sung các bước chuẩn bị danh mục, tạo nhãn QR và vận hành hằng ngày.',
        },
        {
          title: 'Dành cho giáo viên & học sinh',
          description:
            'Vùng chờ bổ sung hướng dẫn tra cứu sách và sử dụng mã QR trên thiết bị phổ thông.',
        },
        {
          title: 'Câu hỏi thường gặp (FAQ)',
          description:
            'Vùng chờ tổng hợp các thắc mắc phổ biến trong quá trình tìm hiểu và áp dụng tại trường.',
        },
      ]}
    />
  );
}
