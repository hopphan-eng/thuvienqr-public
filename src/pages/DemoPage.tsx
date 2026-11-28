import { PlayCircle } from 'lucide-react';
import { PagePlaceholder } from '../components/PagePlaceholder';

export function DemoPage() {
  return (
    <PagePlaceholder
      icon={PlayCircle}
      badge="Trải nghiệm dùng thử"
      title="Phòng trải nghiệm sản phẩm"
      routePath="/demo"
      summary="Khu vực dành cho trải nghiệm tương tác trực tiếp các thao tác cơ bản của Thư viện QR THCS. Ở Giai đoạn 1 chưa tích hợp dữ liệu mẫu hay mô phỏng tương tác."
      sections={[
        {
          title: 'Khung trải nghiệm quét & tra cứu',
          description:
            'Vị trí chờ triển khai giao diện trải nghiệm tra cứu tài liệu bằng mã QR ở giai đoạn sau.',
        },
        {
          title: 'Kịch bản dùng thử nhanh',
          description:
            'Vị trí chờ bổ sung các tình huống trải nghiệm tiêu biểu dành cho giáo viên và học sinh.',
        },
        {
          title: 'Ghi chú phạm vi dùng thử',
          description:
            'Khu vực thông báo dữ liệu chỉ phục vụ mục đích trải nghiệm, không yêu cầu đăng nhập.',
        },
      ]}
    />
  );
}
