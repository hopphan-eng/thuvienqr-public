import type { LucideIcon } from 'lucide-react';
import {
  Blocks,
  Compass,
  GraduationCap,
  Layers,
  School,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const BRAND = {
  monogram: 'PH',
  shortName: 'PhanHop Edu',
  fullName: 'PhanHop Edu',
  sector: 'Education Technology',
  tagline: 'Công nghệ đồng hành cùng giáo dục.',
  website: 'https://phanhopedu.vercel.app/',
  subtitle: 'Hệ sinh thái phần mềm giáo dục',
};

export interface EcosystemPillar {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface EcosystemBenefitGroup {
  icon: LucideIcon;
  audience: string;
  subtitle: string;
  points: string[];
}

export const ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    icon: Compass,
    title: 'Cổng thông tin tập trung',
    description:
      'Tổng hợp đầy đủ thông tin giới thiệu, trạng thái phát triển, hướng dẫn và liên kết truy cập tới các phần mềm trong hệ sinh thái tại một địa chỉ thống nhất.',
  },
  {
    icon: Blocks,
    title: 'Kiến trúc sản phẩm độc lập',
    description:
      'Mỗi phần mềm được phát triển và triển khai độc lập với công nghệ, cơ sở dữ liệu và tên miền riêng, đảm bảo tính linh hoạt và ổn định khi vận hành.',
  },
  {
    icon: Layers,
    title: 'Dễ dàng mở rộng danh mục',
    description:
      'Cấu trúc dữ liệu sản phẩm tập trung cho phép bổ sung phần mềm giáo dục mới trong tương lai mà không cần xây dựng lại website cổng thông tin.',
  },
  {
    icon: ShieldCheck,
    title: 'Minh bạch và sát thực tế giáo dục',
    description:
      'Thông tin từng sản phẩm được trình bày rõ ràng theo đúng trạng thái hiện có, hướng đến giá trị sử dụng thiết thực cho nhà trường, giáo viên và học sinh.',
  },
];

export const ECOSYSTEM_BENEFITS: EcosystemBenefitGroup[] = [
  {
    icon: Users,
    audience: 'Dành cho Giáo viên',
    subtitle: 'Đa dạng công cụ hỗ trợ tổ chức dạy học, ôn tập và kiểm tra',
    points: [
      'Dễ dàng tìm kiếm và truy cập nhanh các công cụ hỗ trợ dạy học, trò chơi giáo dục và kiểm tra đánh giá.',
      'Giảm thời gian chuẩn bị hoạt động tương tác lớp học và theo dõi tiến độ học tập của học sinh.',
      'Phối hợp thuận tiện cùng thư viện và nhà trường trong các hoạt động giáo dục số.',
    ],
  },
  {
    icon: GraduationCap,
    audience: 'Dành cho Học sinh',
    subtitle: 'Trải nghiệm học tập số thân thiện, trực quan và giàu hứng thú',
    points: [
      'Tiếp cận các nền tảng học tập số, kiểm tra ôn luyện và trò chơi giáo dục sinh động.',
      'Thực hành rèn luyện tư duy lập trình Tin học và sử dụng thư viện trường học thuận tiện hơn.',
      'Tăng sự chủ động trong tự học và khám phá kiến thức phù hợp với bậc THCS.',
    ],
  },
  {
    icon: School,
    audience: 'Dành cho Nhà trường',
    subtitle: 'Định hướng chuyển đổi số từng bước, linh hoạt theo nhu cầu thực tế',
    points: [
      'Có cái nhìn tổng quan về các giải pháp công nghệ giáo dục đang có và đang phát triển.',
      'Chủ động lựa chọn triển khai từng sản phẩm độc lập phù hợp với điều kiện thực tế của đơn vị.',
      'Dễ dàng tiếp cận tài liệu giới thiệu, hướng dẫn và kênh trao đổi thông tin tập trung.',
    ],
  },
];
