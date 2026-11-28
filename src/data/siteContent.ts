import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  BarChart3,
  BookCopy,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  IdCard,
  QrCode,
  RefreshCw,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';

export interface ProblemItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface BenefitItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface WorkflowStep {
  step: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface AudienceItem {
  icon: LucideIcon;
  role: string;
  subtitle: string;
  points: string[];
}

export interface FeatureGroup {
  id: string;
  icon: LucideIcon;
  badge: string;
  title: string;
  summary: string;
  capabilities: string[];
  benefits: string[];
}

export interface GuideRoleGroup {
  id: 'admin' | 'librarian' | 'teacher' | 'student';
  icon: LucideIcon;
  role: string;
  tagline: string;
  overview: string;
  steps: {
    title: string;
    detail: string;
  }[];
  notes: string[];
}

export const TRADITIONAL_PROBLEMS: ProblemItem[] = [
  {
    icon: FileSpreadsheet,
    title: 'Ghi chép sổ sách thủ công tốn thời gian',
    description:
      'Việc ghi tên học sinh, mã sách và ngày mượn – trả vào sổ giấy khiến giờ ra chơi dễ bị ùn ứ và mất nhiều công sức đối chiếu.',
  },
  {
    icon: BookCopy,
    title: 'Khó kiểm soát từng bản sao sách',
    description:
      'Một đầu sách thường có nhiều bản sao; nếu không phân biệt rõ từng quyển sẽ khó biết bản nào đang lưu thông, bản nào còn trên kệ.',
  },
  {
    icon: Clock,
    title: 'Chậm phát hiện sách mượn quá hạn',
    description:
      'Thủ thư phải lật tìm thủ công trên sổ ghi chép để rà soát các lượt mượn quá hạn, dễ bỏ sót thông tin nhắc trả sách.',
  },
  {
    icon: AlertCircle,
    title: 'Tổng hợp báo cáo cuối kỳ mất nhiều công',
    description:
      'Việc đếm số lượt mượn, thống kê theo khối lớp hoặc đầu sách phổ biến bằng tay thường chậm và dễ sai lệch số liệu.',
  },
];

export const SOLUTION_BENEFITS: BenefitItem[] = [
  {
    icon: ScanLine,
    title: 'Số hóa thao tác bằng mã QR',
    description:
      'Mỗi bản sao sách và thẻ thư viện đều có mã QR định danh riêng, giúp nhận diện nhanh và giảm tối đa thao tác nhập tay.',
  },
  {
    icon: RefreshCw,
    title: 'Chuẩn hóa quy trình mượn – trả',
    description:
      'Ghi nhận lượt mượn, trả và gia hạn rõ ràng theo thời gian thực, giúp thủ thư xử lý nhanh ngay cả vào giờ cao điểm.',
  },
  {
    icon: CalendarClock,
    title: 'Chủ động theo dõi hạn trả sách',
    description:
      'Hệ thống hỗ trợ lọc nhanh các lượt mượn sắp đến hạn hoặc quá hạn để nhà trường và giáo viên chủ nhiệm phối hợp nhắc nhở.',
  },
  {
    icon: BarChart3,
    title: 'Minh bạch dữ liệu cho công tác quản lý',
    description:
      'Dữ liệu sách, bạn đọc và lượt lưu thông được tổ chức tập trung, thuận tiện cho việc theo dõi và tổng hợp báo cáo định kỳ.',
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    icon: BookOpen,
    title: 'Lập danh mục sách & mã QR',
    description:
      'Nhập thông tin đầu sách, quản lý từng bản sao và tạo mã QR định danh để dán lên sách trong kho thư viện.',
  },
  {
    step: '02',
    icon: IdCard,
    title: 'Quản lý bạn đọc & thẻ thư viện',
    description:
      'Cập nhật danh sách học sinh, giáo viên và phát hành thẻ thư viện có gắn mã QR phục vụ tra cứu và mượn sách.',
  },
  {
    step: '03',
    icon: QrCode,
    title: 'Quét mã khi mượn – trả sách',
    description:
      'Thủ thư quét mã thẻ bạn đọc và mã sách để ghi nhận lượt mượn hoặc xác nhận trả sách nhanh chóng, hạn chế nhầm lẫn.',
  },
  {
    step: '04',
    icon: BarChart3,
    title: 'Theo dõi quá hạn & báo cáo',
    description:
      'Kiểm tra danh sách sách quá hạn, theo dõi tình hình lưu thông và tổng hợp số liệu báo cáo phục vụ Ban giám hiệu.',
  },
];

export const TARGET_AUDIENCES: AudienceItem[] = [
  {
    icon: ShieldCheck,
    role: 'Ban giám hiệu & Quản trị viên',
    subtitle: 'Quản lý tổng thể hoạt động thư viện nhà trường',
    points: [
      'Nắm bắt rõ tình hình tài nguyên sách và tần suất đọc tại trường.',
      'Thuận tiện theo dõi báo cáo thống kê theo từng giai đoạn học tập.',
      'Chuẩn hóa công tác quản lý thư viện theo hướng chuyển đổi số giáo dục.',
    ],
  },
  {
    icon: UserCheck,
    role: 'Cán bộ thư viện (Thủ thư)',
    subtitle: 'Giảm tải ghi chép, nâng cao hiệu quả nghiệp vụ hằng ngày',
    points: [
      'Quản lý chi tiết đầu sách, bản sao và trạng thái lưu thông từng quyển.',
      'Thực hiện mượn – trả nhanh bằng thao tác quét mã QR.',
      'Dễ dàng lọc danh sách sách quá hạn và lập báo cáo định kỳ.',
    ],
  },
  {
    icon: Users,
    role: 'Giáo viên',
    subtitle: 'Chủ động tiếp cận tài liệu tham khảo và hỗ trợ học sinh',
    points: [
      'Sử dụng thẻ thư viện cá nhân để mượn tài liệu giảng dạy thuận tiện.',
      'Tra cứu nhanh đầu sách hiện có trong thư viện nhà trường.',
      'Phối hợp cùng thủ thư nhắc nhở học sinh trả sách đúng thời hạn.',
    ],
  },
  {
    icon: GraduationCap,
    role: 'Học sinh THCS',
    subtitle: 'Trải nghiệm mượn sách hiện đại, thân thiện và nhanh gọn',
    points: [
      'Rút ngắn thời gian chờ đợi khi mượn – trả sách trong giờ ra chơi.',
      'Dễ dàng tìm kiếm đầu sách phù hợp với môn học và sở thích đọc.',
      'Hình thành thói quen sử dụng thư viện văn minh, đúng quy định.',
    ],
  },
];

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'books',
    icon: BookCopy,
    badge: 'Nhóm tính năng 01',
    title: 'Quản lý sách và bản sao',
    summary:
      'Tổ chức khoa học toàn bộ đầu sách và theo dõi riêng biệt từng bản sao vật lý trong kho thư viện trường THCS.',
    capabilities: [
      'Lưu trữ thông tin đầu sách: tên sách, tác giả, thể loại, nhà xuất bản và vị trí kệ.',
      'Quản lý nhiều bản sao thuộc cùng một đầu sách với mã định danh riêng.',
      'Cập nhật trạng thái từng bản sao: sẵn sàng, đang cho mượn hoặc cần kiểm tra.',
    ],
    benefits: [
      'Biết chính xác số lượng sách còn trên kệ và sách đang lưu thông.',
      'Hạn chế thất lạc tài liệu khi kiểm kê thư viện cuối học kỳ hoặc cuối năm.',
    ],
  },
  {
    id: 'members',
    icon: IdCard,
    badge: 'Nhóm tính năng 02',
    title: 'Quản lý học sinh, giáo viên và thẻ thư viện',
    summary:
      'Quản lý tập trung hồ sơ bạn đọc theo khối lớp, tổ chuyên môn gắn liền với mã thẻ thư viện.',
    capabilities: [
      'Lưu trữ thông tin học sinh theo lớp và thông tin giáo viên trong trường.',
      'Cấp và quản lý mã thẻ thư viện tích hợp mã QR cho từng bạn đọc.',
      'Tra cứu nhanh lịch sử mượn – trả và trạng thái thẻ của từng cá nhân.',
    ],
    benefits: [
      'Dễ dàng cập nhật danh sách bạn đọc theo từng năm học mới.',
      'Nhận diện đúng bạn đọc khi giao dịch, tránh nhầm lẫn trùng họ tên.',
    ],
  },
  {
    id: 'circulation',
    icon: RefreshCw,
    badge: 'Nhóm tính năng 03',
    title: 'Quản lý mượn, trả sách',
    summary:
      'Hỗ trợ trọn vẹn quy trình lập phiếu mượn, ghi nhận ngày hẹn trả và xác nhận trả sách rõ ràng.',
    capabilities: [
      'Tạo phiếu mượn gắn trực tiếp với thẻ bạn đọc và bản sao sách cụ thể.',
      'Ghi nhận ngày mượn, hạn trả dự kiến và trạng thái hoàn trả từng quyển.',
      'Lưu lại lịch sử lưu thông để đối chiếu khi cần thiết.',
    ],
    benefits: [
      'Giảm đáng kể thao tác ghi sổ thủ công của cán bộ thư viện.',
      'Đảm bảo thông tin mượn – trả rõ ràng, nhất quán giữa thủ thư và bạn đọc.',
    ],
  },
  {
    id: 'qr-scan',
    icon: QrCode,
    badge: 'Nhóm tính năng 04',
    title: 'Quét mã QR',
    summary:
      'Ứng dụng mã QR làm cầu nối thao tác nhanh cho cả thẻ bạn đọc lẫn từng bản sao sách.',
    capabilities: [
      'Tạo và sử dụng mã QR tương ứng với thẻ thư viện và từng bản sao sách.',
      'Quét mã QR để tra cứu nhanh thông tin sách hoặc nạp vào phiếu mượn – trả.',
      'Giảm sai sót do nhập sai mã số sách hoặc tìm nhầm tên học sinh.',
    ],
    benefits: [
      'Tăng tốc độ phục vụ bạn đọc vào các khung giờ cao điểm tại thư viện.',
      'Thao tác trực quan, thân thiện, dễ tiếp cận với cán bộ thư viện nhà trường.',
    ],
  },
  {
    id: 'overdue',
    icon: CalendarClock,
    badge: 'Nhóm tính năng 05',
    title: 'Theo dõi sách quá hạn',
    summary:
      'Tự động phân loại các phiếu mượn đã vượt quá ngày hẹn trả để kịp thời rà soát và nhắc nhở.',
    capabilities: [
      'Hiển thị danh sách các bản sao sách đang quá hạn cùng thông tin bạn đọc và lớp.',
      'Theo dõi số ngày quá hạn của từng lượt mượn một cách trực quan.',
      'Hỗ trợ thủ thư lọc danh sách cần nhắc trả theo lớp hoặc theo thời gian.',
    ],
    benefits: [
      'Rút ngắn thời gian rà soát sổ sách so với phương pháp thủ công.',
      'Nâng cao tỷ lệ thu hồi sách đúng hạn, giữ nguồn sách luôn sẵn sàng cho học sinh.',
    ],
  },
  {
    id: 'reports',
    icon: BarChart3,
    badge: 'Nhóm tính năng 06',
    title: 'Báo cáo và thống kê',
    summary:
      'Tổng hợp các chỉ số cốt lõi về kho sách, bạn đọc và tình hình lưu thông phục vụ công tác quản lý.',
    capabilities: [
      'Thống kê tổng số đầu sách, bản sao, lượt mượn – trả và số sách quá hạn.',
      'Theo dõi xu hướng mượn sách theo thời gian hoặc theo nhóm bạn đọc.',
      'Cung cấp số liệu rõ ràng hỗ trợ lập báo cáo hoạt động thư viện định kỳ.',
    ],
    benefits: [
      'Hỗ trợ Ban giám hiệu đánh giá hiệu quả khai thác thư viện dựa trên dữ liệu thực tế.',
      'Giúp thủ thư có cơ sở đề xuất bổ sung đầu sách phù hợp với nhu cầu đọc của học sinh.',
    ],
  },
  {
    id: 'ai-librarian',
    icon: Bot,
    badge: 'Nhóm tính năng 07',
    title: 'AI Thủ thư',
    summary:
      'Trợ lý thông minh trong hệ sinh thái sản phẩm hỗ trợ tra cứu, gợi ý đầu sách và giải đáp thông tin thư viện cơ bản.',
    capabilities: [
      'Hỗ trợ gợi ý sách theo chủ đề, môn học hoặc nhu cầu đọc của học sinh THCS.',
      'Hỗ trợ giải đáp các câu hỏi thường gặp về nội quy và cách sử dụng thư viện.',
      'Giúp học sinh và giáo viên tiếp cận kho sách nhanh hơn bên cạnh tìm kiếm truyền thống.',
    ],
    benefits: [
      'Khuyến khích học sinh chủ động khám phá sách và nuôi dưỡng thói quen đọc.',
      'Giảm bớt các câu hỏi lặp lại thường ngày để thủ thư tập trung vào công tác chuyên môn.',
    ],
  },
];

export const GUIDE_ROLES: GuideRoleGroup[] = [
  {
    id: 'admin',
    icon: ShieldCheck,
    role: 'Quản trị viên',
    tagline: 'Thiết lập khung quản lý và theo dõi hoạt động tổng quan của thư viện',
    overview:
      'Quản trị viên phụ trách tổ chức dữ liệu nền tảng, kiểm soát cơ cấu danh mục và theo dõi báo cáo thống kê phục vụ công tác điều hành thư viện nhà trường.',
    steps: [
      {
        title: 'Bước 1: Rà soát cơ cấu danh mục sách và lớp học',
        detail:
          'Thống nhất cách phân loại đầu sách, quy tắc đánh mã bản sao và danh sách khối lớp, tổ chuyên môn trong năm học.',
      },
      {
        title: 'Bước 2: Kiểm tra danh sách người dùng và thẻ thư viện',
        detail:
          'Đảm bảo dữ liệu học sinh, giáo viên và cán bộ phụ trách thư viện được cập nhật đầy đủ, chính xác.',
      },
      {
        title: 'Bước 3: Theo dõi báo cáo và thống kê định kỳ',
        detail:
          'Xem tổng hợp số lượng sách, tình hình mượn – trả và danh sách sách quá hạn để chỉ đạo hoạt động thư viện kịp thời.',
      },
    ],
    notes: [
      'Nên phối hợp rà soát danh sách học sinh đầu mỗi năm học để dữ liệu bạn đọc luôn đồng bộ.',
      'Sử dụng số liệu thống kê làm căn cứ đề xuất bổ sung sách phục vụ dạy và học.',
    ],
  },
  {
    id: 'librarian',
    icon: UserCheck,
    role: 'Thủ thư',
    tagline: 'Vận hành nghiệp vụ hằng ngày: quản lý sách, thẻ, quét QR mượn – trả và theo dõi quá hạn',
    overview:
      'Thủ thư là người trực tiếp sử dụng hầu hết các phân hệ nghiệp vụ từ cập nhật kho sách, quản lý thẻ thư viện đến xử lý mượn – trả bằng mã QR và lập báo cáo.',
    steps: [
      {
        title: 'Bước 1: Quản lý đầu sách và bản sao',
        detail:
          'Cập nhật thông tin đầu sách mới, tạo bản sao tương ứng và chuẩn bị mã QR dán lên từng quyển sách.',
      },
      {
        title: 'Bước 2: Quản lý hồ sơ bạn đọc và thẻ thư viện',
        detail:
          'Cập nhật thông tin học sinh, giáo viên và phát hành thẻ thư viện có mã QR để phục vụ giao dịch.',
      },
      {
        title: 'Bước 3: Quét mã QR thực hiện mượn – trả sách',
        detail:
          'Quét mã thẻ của bạn đọc và mã QR của bản sao sách để tạo phiếu mượn hoặc xác nhận trả sách nhanh chóng.',
      },
      {
        title: 'Bước 4: Rà soát sách quá hạn và xem thống kê',
        detail:
          'Kiểm tra danh sách phiếu mượn quá hạn để phối hợp nhắc nhở và tổng hợp báo cáo hoạt động thư viện.',
      },
    ],
    notes: [
      'Kiểm tra tình trạng sách và mã QR dán trên bìa khi nhận trả sách để kịp thời thay nhãn nếu bị mờ.',
      'Thường xuyên đối chiếu danh mục sách quá hạn vào cuối tuần hoặc cuối tháng.',
    ],
  },
  {
    id: 'teacher',
    icon: Users,
    role: 'Giáo viên',
    tagline: 'Tra cứu tài liệu giảng dạy, mượn – trả sách thuận tiện và đồng hành cùng học sinh',
    overview:
      'Giáo viên sử dụng hệ thống để tìm tài liệu chuyên môn, thực hiện mượn – trả bằng thẻ thư viện và hỗ trợ học sinh duy trì thói quen đọc sách đúng hạn.',
    steps: [
      {
        title: 'Bước 1: Sử dụng thẻ thư viện cá nhân',
        detail:
          'Mang theo thẻ thư viện có mã QR khi đến thư viện để thủ thư quét mã và ghi nhận lượt mượn nhanh chóng.',
      },
      {
        title: 'Bước 2: Tìm kiếm sách phục vụ giảng dạy',
        detail:
          'Tra cứu đầu sách tham khảo, sách nghiệp vụ hoặc tài liệu môn học hiện có trong kho thư viện nhà trường.',
      },
      {
        title: 'Bước 3: Hoàn trả đúng hạn và phối hợp nhắc nhở lớp',
        detail:
          'Theo dõi thời hạn trả tài liệu của cá nhân và hỗ trợ nhắc nhở học sinh trong lớp khi có thông báo sách quá hạn từ thủ thư.',
      },
    ],
    notes: [
      'Có thể giới thiệu thêm các đầu sách hay theo chủ đề môn học để học sinh chủ động tìm đọc tại thư viện.',
    ],
  },
  {
    id: 'student',
    icon: GraduationCap,
    role: 'Học sinh',
    tagline: 'Mượn – trả sách nhanh gọn với mã QR và khám phá kho sách nhà trường',
    overview:
      'Học sinh THCS sử dụng thẻ thư viện có mã QR khi mượn – trả sách, đồng thời có thể tìm kiếm đầu sách phù hợp hoặc hỏi đáp tra cứu cơ bản với AI Thủ thư (tùy cấu hình triển khai của trường).',
    steps: [
      {
        title: 'Bước 1: Chọn sách cần đọc tại thư viện',
        detail:
          'Tìm đầu sách theo kệ, theo môn học hoặc nhờ hỗ trợ gợi ý sách phù hợp với lứa tuổi và sở thích đọc.',
      },
      {
        title: 'Bước 2: Đưa thẻ thư viện và sách cho thủ thư quét mã QR',
        detail:
          'Thủ thư quét mã QR trên thẻ học sinh và mã QR trên quyển sách để hoàn tất ghi nhận mượn trong vài thao tác.',
      },
      {
        title: 'Bước 3: Giữ gìn sách và trả đúng thời hạn',
        detail:
          'Bảo quản sách và mã QR dán trên sách cẩn thận; mang sách đến quầy thủ thư quét mã xác nhận khi trả.',
      },
    ],
    notes: [
      'Không bóc, gạch xóa hoặc làm hỏng tem mã QR dán trên bìa sách.',
      'Trả sách đúng hạn để các bạn học sinh khác có thể tiếp tục mượn đọc.',
    ],
  },
];

export const DEMO_PREVIEW_ITEMS = [
  {
    icon: Search,
    title: 'Tra cứu đầu sách và bản sao mẫu',
    description:
      'Xem cách tổ chức danh mục đầu sách, mã bản sao và trạng thái sẵn sàng hay đang được mượn.',
  },
  {
    icon: QrCode,
    title: 'Mô phỏng thao tác quét mã QR mượn – trả',
    description:
      'Trải nghiệm quy trình quét mã thẻ bạn đọc và mã sách để tạo phiếu mượn hoặc xác nhận trả sách.',
  },
  {
    icon: CalendarClock,
    title: 'Quan sát danh sách theo dõi quá hạn',
    description:
      'Xem cách hệ thống hiển thị các lượt mượn quá hạn giúp thủ thư dễ dàng rà soát và nhắc trả.',
  },
  {
    icon: Sparkles,
    title: 'Môi trường độc lập, an toàn khi thao tác',
    description:
      'Dữ liệu mô phỏng chạy độc lập hoàn toàn, không yêu cầu tài khoản đăng nhập và không ảnh hưởng hệ thống thật.',
  },
];

export const HOME_HIGHLIGHT_IDS = ['books', 'members', 'circulation', 'qr-scan', 'overdue', 'reports'];

export { CheckCircle2 };
