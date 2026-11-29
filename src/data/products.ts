import type {
  Product,
  ProductCategory,
  ProductCategoryMeta,
  ProductStatus,
} from '../types/product';

export const PRODUCT_CATEGORIES: ProductCategoryMeta[] = [
  { id: 'all', label: 'Tất cả lĩnh vực' },
  { id: 'library', label: 'Thư viện' },
  { id: 'learning', label: 'Học tập' },
  { id: 'assessment', label: 'Kiểm tra' },
  { id: 'games', label: 'Trò chơi giáo dục' },
  { id: 'programming', label: 'Lập trình' },
  { id: 'management', label: 'Quản lý giáo dục' },
  { id: 'other', label: 'Lĩnh vực khác' },
];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  management: 'Quản lý giáo dục',
  learning: 'Học tập',
  assessment: 'Kiểm tra',
  library: 'Thư viện',
  programming: 'Lập trình',
  games: 'Trò chơi giáo dục',
  other: 'Lĩnh vực khác',
};

export const STATUS_STYLES: Record<
  ProductStatus,
  { badgeClass: string; dotClass: string; fallbackLabel: string }
> = {
  active: {
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dotClass: 'bg-emerald-500',
    fallbackLabel: 'Đang hoạt động',
  },
  refining: {
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
    dotClass: 'bg-sky-500',
    fallbackLabel: 'Đang hoàn thiện',
  },
  developing: {
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    dotClass: 'bg-amber-500',
    fallbackLabel: 'Đang phát triển',
  },
  coming_soon: {
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
    dotClass: 'bg-slate-400',
    fallbackLabel: 'Sắp ra mắt',
  },
};

/**
 * Danh mục sản phẩm tập trung của PhanHop Edu.
 * Toàn bộ thông tin, tính năng và ảnh chụp giao diện thật đều dựa trên khảo sát trực tiếp ứng dụng.
 */
export const PRODUCTS: Product[] = [
  {
    id: 'thuvien-qr-thcs',
    slug: 'thu-vien-qr-thcs',
    name: 'Thư viện QR THCS',
    shortDescription:
      'Phần mềm quản lý mượn trả sách bằng mã QR dành cho trường THCS, phân quyền 4 vai trò RBAC và có Phòng trải nghiệm mô phỏng không cần đăng nhập.',
    description:
      'Thư viện QR THCS là hệ thống quản lý mượn trả sách bằng mã QR dành cho học sinh, giáo viên, thủ thư và quản trị viên nhà trường. Ứng dụng hỗ trợ phân quyền RBAC, tra cứu sách, xem thẻ thư viện QR, mượn – trả sách, kiểm kê và trò chuyện cùng Cô Thủ Thư AI.',
    problemSolved:
      'Giải quyết tình trạng ghi chép mượn – trả thủ công dễ ùn ứ giờ ra chơi, khó theo dõi từng bản sao sách, chậm phát hiện sách quá hạn và tốn công tổng hợp báo cáo thư viện tại trường THCS.',
    category: 'library',
    image: '/images/hero-library-qr.jpg',
    screenshots: [
      {
        src: '/images/screenshots/thuvienqr-real.png',
        alt: 'Ảnh chụp giao diện thật cổng đăng nhập và giới thiệu Thư viện QR THCS',
        caption:
          'Giao diện thật cổng truy cập Thư viện QR THCS (phân quyền RBAC, hỗ trợ đăng nhập tài khoản/Google và có nút Hướng dẫn sử dụng công khai).',
      },
    ],
    status: 'active',
    statusLabel: 'Đang hoạt động',
    accessRequirement: 'Đăng nhập tài khoản nhà trường • Có phòng trải nghiệm miễn phí',
    websiteUrl: 'https://thuvienqr.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Truy cập ứng dụng',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/thu-vien-qr-thcs',
    displayOrder: 1,
    featured: true,
    targetUsers: ['Quản trị viên nhà trường', 'Thủ thư', 'Giáo viên', 'Học sinh THCS'],
    verifiedFeatures: [
      'Phân quyền bảo mật RBAC cho 4 vai trò: Học sinh, Giáo viên, Thủ thư và Quản trị viên.',
      'Đăng nhập hệ thống bằng Email/Mã định danh tài khoản hoặc tài khoản Google.',
      'Hướng dẫn sử dụng tích hợp công khai ngay trước đăng nhập (tìm kiếm, lọc theo 4 vai trò, hướng dẫn Camera & Mã QR, FAQ).',
      'Nghiệp vụ thư viện sau đăng nhập: tra cứu sách, xem thẻ thư viện QR, mượn – trả sách bằng mã QR, kiểm kê và trò chuyện cùng Cô Thủ Thư AI.',
      'Đi kèm Phòng trải nghiệm độc lập ngay trên cổng hệ sinh thái (/demo/thuvien-qr) dùng dữ liệu mô phỏng, không cần đăng nhập.',
    ],
    usageGuide: [
      'Để trải nghiệm ngay toàn bộ nghiệp vụ thủ thư mà không cần tài khoản, mở Phòng trải nghiệm Thư viện QR THCS tại đường dẫn /demo/thuvien-qr.',
      'Khi sử dụng ứng dụng chính thức tại thuvienqr.vercel.app, người dùng đăng nhập bằng Email/Mã định danh do nhà trường cấp hoặc tài khoản Google.',
      'Trước khi đăng nhập, có thể bấm nút "Hướng dẫn sử dụng" trên màn hình cổng vào để xem tài liệu theo từng vai trò.',
    ],
    statusNote:
      'Ứng dụng chính thức đang hoạt động và yêu cầu đăng nhập tài khoản nhà trường. Giáo viên, nhà trường có thể dùng thử tự do tại Phòng trải nghiệm mô phỏng trên website này.',
    relatedInternalLinks: [
      { label: 'Mở Phòng trải nghiệm không cần đăng nhập', to: '/demo/thuvien-qr' },
      { label: 'Xem 7 nhóm tính năng chi tiết', to: '/features' },
      { label: 'Xem hướng dẫn sử dụng theo 4 vai trò', to: '/guide' },
    ],
  },
  {
    id: 'nen-tang-hoc-tap-so-thcs',
    slug: 'nen-tang-hoc-tap-so-thcs',
    name: 'Nền tảng học tập số THCS',
    shortDescription:
      'Nền tảng học tập số & Giải Toán Scratch 3.0 cho lớp 8–9 với chuyên đề thuật toán, luyện thi HSG, ngân hàng bài tập và Phòng thực hành Scratch xuất tệp .sb3.',
    description:
      'Nền tảng học tập số THCS (cổng vào Giải Toán Scratch 3.0) hỗ trợ học sinh và giáo viên THCS học tập theo lộ trình lớp 8 và lớp 9, rèn luyện thuật toán, luyện thi học sinh giỏi, kiểm thử thuật toán và lập trình trực tiếp trên Phòng thực hành Scratch 3.0 có khả năng xuất tệp .sb3 chuẩn Scratch.',
    problemSolved:
      'Giúp học sinh THCS có môi trường học thuật toán và lập trình Scratch trực quan gắn với chương trình lớp 8–9 và bồi dưỡng HSG, không cần cài đặt phần mềm phức tạp mà vẫn thực hành kéo thả khối lệnh và xuất tệp .sb3.',
    category: 'learning',
    image: '/images/product-digital-learning.jpg',
    screenshots: [
      {
        src: '/images/screenshots/tichhopbogiai-login-real.png',
        alt: 'Ảnh chụp giao diện thật cổng vào Giải Toán Scratch 3.0 của Nền tảng học tập số THCS',
        caption:
          'Giao diện cổng vào Giải Toán Scratch 3.0 (hỗ trợ Đăng nhập/Đăng ký, Google và nút Dùng thử không cần đăng nhập).',
      },
      {
        src: '/images/screenshots/tichhopbogiai-home-real.png',
        alt: 'Ảnh chụp giao diện thật không gian học tập số THCS ở chế độ dùng thử',
        caption:
          'Không gian học tập thực tế gồm Lớp 8, Lớp 9, Chuyên đề thuật toán, Luyện thi HSG, Ngân hàng bài tập và Phòng thực hành Scratch.',
      },
    ],
    status: 'active',
    statusLabel: 'Đang hoạt động',
    accessRequirement: 'Có chế độ dùng thử không cần đăng nhập',
    websiteUrl: 'https://tichhopbogiai.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Truy cập nền tảng',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/nen-tang-hoc-tap-so-thcs',
    displayOrder: 3,
    featured: true,
    targetUsers: ['Học sinh THCS (đặc biệt lớp 8, lớp 9)', 'Học sinh luyện thi HSG Tin học', 'Giáo viên Tin học & Toán'],
    verifiedFeatures: [
      'Lộ trình học tập theo khối Lớp 8 (8 chuyên đề) và Lớp 9 (8 chuyên đề) với hệ thống bài học và ngân hàng bài tập.',
      'Chuyên đề thuật toán, Luyện thi HSG, Kiểm thử thuật toán, Thống kê học tập và Khám phá học tập AI.',
      'Phòng thực hành Scratch 3.0 hoạt động trực tiếp trên trình duyệt (tích hợp Blockly Zelos với 10 nhóm khối lệnh, sân khấu 480×360, chọn phông nền, chạy/dừng chương trình, theo dõi biến và danh sách).',
      'Hỗ trợ Mở dự án, Lưu dự án và Xuất tệp .sb3 chuẩn Scratch.',
      'Cho phép trải nghiệm ngay bằng nút "Dùng thử không cần đăng nhập" bên cạnh đăng nhập tài khoản/Google.',
    ],
    usageGuide: [
      'Truy cập tichhopbogiai.vercel.app; nếu muốn xem thử ngay, cuộn xuống dưới khung đăng nhập và chọn nút "Dùng thử không cần đăng nhập".',
      'Di chuyển giữa các mục Lớp 8, Lớp 9, Chuyên đề thuật toán, Luyện thi HSG và Phòng thực hành Scratch bằng thanh menu điều hướng bên trong ứng dụng.',
      'Lưu ý phiên dùng thử: trạng thái dùng thử không đăng nhập chỉ lưu tạm theo phiên làm việc hiện tại; nếu tải lại trang tại đường dẫn con sẽ quay về cổng đăng nhập.',
    ],
    statusNote:
      'Ứng dụng đang hoạt động ổn định. Với chế độ dùng thử không đăng nhập, vui lòng điều hướng bằng menu trong trang thay vì tải lại trực tiếp URL con.',
  },
  {
    id: 'eduthcs',
    slug: 'eduthcs',
    name: 'EduTHCS – Nền tảng Học tập & Kiểm tra THCS',
    shortDescription:
      'Nền tảng Học tập & Quản lý Giáo dục THCS kết nối Firebase, dành cho giáo viên và học sinh sử dụng tài khoản chính thức do nhà trường cấp phát.',
    description:
      'EduTHCS là nền tảng Học tập & Quản lý Giáo dục THCS được xây dựng để phục vụ hoạt động học tập, kiểm tra và quản lý giáo dục trong trường Trung học cơ sở. Hệ thống áp dụng quy chế tài khoản trường học nhằm đảm bảo trật tự và an toàn dữ liệu học sinh.',
    problemSolved:
      'Tạo môi trường học tập và kiểm tra trực tuyến có kiểm soát chặt chẽ danh sách giáo viên, học sinh theo quy chế của Ban Giám Hiệu, đảm bảo an toàn dữ liệu trong phạm vi nhà trường.',
    category: 'assessment',
    image: '/images/product-eduthcs.jpg',
    screenshots: [
      {
        src: '/images/screenshots/eduthcs-real.png',
        alt: 'Ảnh chụp giao diện thật cổng đăng nhập hệ thống EduTHCS',
        caption:
          'Giao diện thật cổng đăng nhập hệ thống EduTHCS với trạng thái kết nối Firebase và quy chế tài khoản trường học THCS.',
      },
    ],
    status: 'active',
    statusLabel: 'Đang hoạt động',
    accessRequirement: 'Bắt buộc đăng nhập tài khoản nhà trường',
    websiteUrl: 'https://hethongedu.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Truy cập EduTHCS',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/eduthcs',
    displayOrder: 4,
    featured: true,
    targetUsers: ['Giáo viên THCS', 'Học sinh THCS', 'Ban Giám Hiệu nhà trường'],
    verifiedFeatures: [
      'Cổng đăng nhập tập trung (Email/Tên đăng nhập + Mật khẩu, Quên mật khẩu và đăng nhập bằng Google).',
      'Trạng thái kết nối dữ liệu thời gian thực (Firebase) hiển thị rõ ngay tại cổng đăng nhập.',
      'Quy chế quản lý tài khoản chặt chẽ: tài khoản Giáo viên và Học sinh được khởi tạo, cấp phát theo danh sách chính thức từ Ban Giám Hiệu.',
      'Vận hành độc lập phục vụ hoạt động học tập, kiểm tra và quản lý giáo dục bậc THCS.',
    ],
    usageGuide: [
      'Truy cập hethongedu.vercel.app; hệ thống sẽ mở màn hình Đăng nhập hệ thống.',
      'Giáo viên và học sinh sử dụng tài khoản được nhà trường cấp phát (hoặc tài khoản Google đã liên kết) để đăng nhập.',
      'Nhà trường muốn tìm hiểu quy trình triển khai hoặc trao đổi nhu cầu áp dụng vui lòng liên hệ trực tiếp qua trang Liên hệ của hệ sinh thái.',
    ],
    statusNote:
      'Ứng dụng đang hoạt động và yêu cầu tài khoản đăng nhập do nhà trường cấp phát. Hiện chưa mở chế độ dùng thử công khai không cần đăng nhập.',
  },
  {
    id: 'day-hoc-tro-choi-giao-duc',
    slug: 'day-hoc-tro-choi-giao-duc',
    name: 'Dạy học bằng các trò chơi giáo dục',
    shortDescription:
      'Hệ thống tổ chức trò chơi & giảng dạy tương tác gồm 9 trò chơi giáo dục, hỗ trợ chế độ Preview, trình chiếu song song và 7 nhóm phân hệ quản lý.',
    description:
      'Dạy học bằng các trò chơi giáo dục là nền tảng tương tác cho phép giáo viên tổ chức 9 trò chơi giáo dục ngay trên lớp học mà không cần đăng nhập bắt buộc. Ứng dụng hỗ trợ xem trước màn hình Học sinh/Giáo viên theo nhiều thiết bị, trình chiếu cửa sổ riêng và quản lý ngân hàng câu hỏi, bảng điểm, âm thanh.',
    problemSolved:
      'Giúp giáo viên biến các tiết ôn tập, khởi động đầu giờ, kiểm tra 15 phút và hoạt động ngoại khóa thành sân chơi tri thức sinh động, tăng tương tác lớp học mà không phải tự thiết kế slide phức tạp.',
    category: 'games',
    image: '/images/product-edu-games.jpg',
    screenshots: [
      {
        src: '/images/screenshots/trochoiedu-real.png',
        alt: 'Ảnh chụp giao diện thật Trung tâm Quản lý Trò chơi giáo dục',
        caption:
          'Giao diện thật Trung tâm Quản lý Trò chơi với 2 chế độ Preview / Quản trị, nút mở cửa sổ trình chiếu và danh mục 9 trò chơi giáo dục.',
      },
    ],
    status: 'refining',
    statusLabel: 'Đang hoàn thiện',
    accessRequirement: 'Sử dụng trực tiếp không cần đăng nhập',
    websiteUrl: 'https://trochoiedu.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Khám phá trò chơi giáo dục',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/day-hoc-tro-choi-giao-duc',
    displayOrder: 2,
    featured: true,
    targetUsers: ['Giáo viên các môn học', 'Học sinh THCS', 'Cán bộ Đoàn – Đội tổ chức hoạt động ngoại khóa'],
    verifiedFeatures: [
      'Trung tâm Quản lý gồm 9 trò chơi giáo dục đã tích hợp: Rung Chuông Vàng Toàn Diện, Vòng Quay May Mắn, Kiểm tra 15 Phút Tương Tác, Khởi động Sôi Động Đầu Giờ, Phòng thoát hiểm bí ẩn, Đường đua tri thức, Truy tìm kho báu, Chinh phục lãnh thổ và Tháp tri thức.',
      'Chế độ Preview trực quan: xem trước Màn hình Học sinh hoặc Màn hình Giáo viên theo 3 khung hiển thị (Máy chiếu 16:9, Máy tính, Di động).',
      'Hỗ trợ trình chiếu linh hoạt: Mở cửa sổ trình chiếu riêng, Trình chiếu trên máy này, Phím tắt điều khiển và Bật/Tắt âm thanh.',
      '7 nhóm phân hệ trong Danh mục: Trò chơi, Giao diện, Trình chiếu, Ngân hàng câu hỏi, Học sinh & Lớp học (Thí sinh & Bảng điểm), Âm thanh & Thời gian, Hệ thống.',
      'Cho phép tạo mới, sửa, nhân bản cấu hình, tìm kiếm, đánh dấu yêu thích và lọc theo mục đích dạy học ngay không cần đăng nhập (Đăng nhập Gmail là tùy chọn).',
    ],
    usageGuide: [
      'Mở trực tiếp trochoiedu.vercel.app — có thể thao tác ngay mà không cần đăng nhập.',
      'Tại tab Quản trị, chọn một trong 9 trò chơi có sẵn hoặc bấm "Thêm trò chơi mới" / "Sao chép" để tùy biến cho môn học của mình.',
      'Chuyển sang tab "Preview" để kiểm tra hiển thị trên Máy chiếu 16:9, Máy tính hoặc Di động, sau đó dùng "MỞ CỬA SỔ TRÌNH CHIẾU" khi tổ chức trên lớp.',
    ],
    developmentDirection:
      'Tiếp tục tối ưu bố cục màn hình quản trị và mở rộng kho chủ đề, bộ câu hỏi mẫu cho nhiều môn học THCS khác nhau.',
    sampleContentNote:
      'Lưu ý: "Rung Chuông Vàng – HIV và Giới tính" là một chủ đề/trò chơi mẫu cụ thể đang có sẵn trong hệ thống, không phải tên gọi bao trùm của toàn bộ nền tảng.',
    statusNote:
      'Ứng dụng đã có thể sử dụng trực tiếp với đầy đủ 9 trò chơi và đang tiếp tục hoàn thiện thêm nội dung, chủ đề giảng dạy.',
  },
  {
    id: 'scratch-hsg',
    slug: 'scratch-hsg',
    name: 'Scratch HSG',
    shortDescription:
      'Bản giao diện định hướng lộ trình học Scratch và thuật toán bồi dưỡng HSG Tin học THCS. Hiện đang phát triển, phần chạy khối lệnh thực hành chưa hoàn thiện.',
    description:
      'Scratch HSG là dự án đang phát triển trong PhanHop Edu, định hướng xây dựng không gian học tập lập trình Scratch và tư duy thuật toán cho học sinh yêu thích Tin học và đội tuyển học sinh giỏi THCS.',
    problemSolved:
      'Định hướng hệ thống hóa các chuyên đề thuật toán trọng tâm (Ơ-clit, Sàng Eratosthenes, Fibonacci, Tìm kiếm nhị phân, Sắp xếp nổi bọt...) theo lộ trình từ cơ bản đến nâng cao cho học sinh ôn thi HSG Tin học.',
    category: 'programming',
    image: '/images/product-scratch-hsg.jpg',
    screenshots: [
      {
        src: '/images/screenshots/scratch-hsg-real.png',
        alt: 'Ảnh chụp giao diện thật bản đang phát triển của Scratch HSG',
        caption:
          'Giao diện thật bản đang phát triển Scratch HSG (khung lộ trình Lớp 8–9 và 6 chuyên đề thuật toán nổi bật với dữ liệu minh họa).',
      },
    ],
    status: 'developing',
    statusLabel: 'Đang phát triển',
    accessRequirement: 'Chưa mở truy cập công khai (đang hoàn thiện)',
    websiteUrl: 'https://scratch-hsg-groq.vercel.app/',
    allowExternalAccess: false,
    primaryCtaLabel: 'Xem giới thiệu',
    detailCtaLabel: 'Xem giới thiệu',
    detailUrl: '/products/scratch-hsg',
    displayOrder: 5,
    featured: false,
    targetUsers: ['Học sinh yêu thích Tin học THCS', 'Học sinh bồi dưỡng HSG Tin học', 'Giáo viên bồi dưỡng đội tuyển'],
    verifiedFeatures: [
      'Đã xây dựng khung giao diện tổng quan lộ trình Lớp 8, Lớp 9 và danh mục 6 chuyên đề thuật toán nổi bật (Ước chung lớn nhất Ơ-clit, Sàng Eratosthenes, Dãy Fibonacci, Tìm giá trị lớn nhất, Tìm kiếm nhị phân, Sắp xếp nổi bọt).',
      'Đã có khung bố cục cho Ngân hàng bài tập, Luyện thi HSG, Thống kê học tập (dữ liệu minh họa) và giao diện Gia sư AI.',
      'Chưa hoàn thiện: Phòng thực hành Scratch mới ở dạng khung minh họa tĩnh (chưa kéo thả/chạy khối lệnh) và một số đường dẫn con chưa hỗ trợ tải lại trực tiếp.',
    ],
    usageGuide: [
      'Sản phẩm hiện đang trong quá trình phát triển và chưa mở nút truy cập công khai từ cổng hệ sinh thái.',
      'Trong thời gian chờ hoàn thiện, giáo viên và học sinh muốn thực hành lập trình Scratch 3.0 và xuất tệp .sb3 ngay có thể sử dụng sản phẩm "Nền tảng học tập số THCS" đã hoạt động trong cùng hệ sinh thái.',
    ],
    statusNote:
      'Sản phẩm đang phát triển (Phòng thực hành Scratch chưa hoàn thiện trình chạy khối lệnh). Nút truy cập công khai chỉ được mở sau khi ứng dụng hoàn thiện và kiểm thử ổn định.',
    relatedInternalLinks: [
      { label: 'Xem Nền tảng học tập số THCS (đã có Phòng thực hành Scratch)', to: '/products/nen-tang-hoc-tap-so-thcs' },
    ],
  },
  {
    id: 'video-tao-bai-giang',
    slug: 'video-tao-bai-giang',
    name: 'Video tạo bài giảng',
    shortDescription:
      'Trợ lý AI sáng tạo video bài giảng miễn phí 100% tiếng Việt: nhập ý tưởng, tự chia cảnh, thêm hình ảnh, giọng đọc tiếng Việt, phụ đề và xuất MP4 Full HD.',
    description:
      'Video tạo bài giảng là công cụ thuộc hệ sinh thái PhanHop Edu giúp giáo viên không chuyên công nghệ tự tạo video bài giảng và hướng dẫn phần mềm chỉ bằng cách mô tả yêu cầu bằng tiếng Việt. Hệ thống hỗ trợ tự động viết kịch bản 4–10 phần, chỉnh sửa từng cảnh, thêm hình ảnh/quay màn hình, tạo giọng đọc tiếng Việt miễn phí, chèn phụ đề và xuất video MP4 sắc nét.',
    problemSolved:
      'Giúp giáo viên tiết kiệm hàng giờ dựng phim thủ công phức tạp, không cần mua phần mềm trả phí hay nhập API key AI, vẫn có thể tạo video bài giảng sinh động, rõ chữ, rõ tiếng cho học sinh.',
    category: 'learning',
    image: '/images/screenshots/video-tao-bai-giang-real.png',
    screenshots: [
      {
        src: '/images/screenshots/video-tao-bai-giang-real.png',
        alt: 'Ảnh chụp giao diện thật Video tạo bài giảng – PhanHop Edu',
        caption:
          'Giao diện thật Video tạo bài giảng (100% tiếng Việt, ô nhập ý tưởng tự do "Bạn muốn tạo video gì?", 14 nhóm nhu cầu gợi ý và quy trình 7 bước đơn giản).',
      },
    ],
    status: 'refining',
    statusLabel: 'Bản thử nghiệm',
    accessRequirement: 'Miễn phí mặc định • Không cần API key (đang kết nối máy chủ trực tuyến)',
    websiteUrl: null,
    allowExternalAccess: false,
    primaryCtaLabel: 'Mở Video tạo bài giảng',
    detailCtaLabel: 'Xem chi tiết',
    detailUrl: '/products/video-tao-bai-giang',
    displayOrder: 6,
    featured: true,
    targetUsers: [
      'Giáo viên các cấp muốn tạo video bài giảng nhanh',
      'Nhà trường & tổ chuyên môn làm video hướng dẫn, giới thiệu',
      'Học sinh và người sáng tạo nội dung giáo dục',
    ],
    verifiedFeatures: [
      'Nhập ý tưởng tự do bằng tiếng Việt ("Bạn muốn tạo video gì?") kèm 14 nhóm gợi ý nhu cầu đa mục đích.',
      'Tự động phân tích, tạo kịch bản 4–10 phần chuẩn cấu trúc, cho phép sửa và tạo lại riêng từng phần mà không ảnh hưởng phần khác.',
      'Quy trình 7 bước dễ hiểu: thêm hình ảnh có sẵn, quay màn hình trực tiếp, tạo trang chữ tự động, thêm lời thuyết minh, phụ đề tiếng Việt và nhạc nền.',
      'Hỗ trợ giọng đọc tiếng Việt miễn phí (đang chuẩn bị ưu tiên Piper TTS offline cho bản trực tuyến ổn định hơn, kết hợp thu âm micro hoặc tải file ghi âm sẵn).',
      'Xuất video MP4 Full HD (1920×1080) hoàn chỉnh, chế độ miễn phí mặc định, không tự động gọi API trả phí.',
    ],
    usageGuide: [
      'Bấm nút "Mở Video tạo bài giảng" để truy cập khu vực công cụ tại /video-studio.',
      'Khi máy chủ trực tuyến được kích hoạt, giáo viên chỉ cần nhập mô tả bài giảng bằng tiếng Việt và làm theo 7 bước hướng dẫn trên màn hình.',
      'Trong thời gian chờ kích hoạt máy chủ trực tuyến, giáo viên vẫn có thể chạy đầy đủ phiên bản cục bộ miễn phí trên máy tính Windows.',
    ],
    statusNote:
      'Giao diện và chức năng cốt lõi đã kiểm thử thực tế thành công trên Windows. Bản trực tuyến kết nối qua API_BASE_URL và sẽ mở vận hành ngay khi hoàn tất triển khai máy chủ xử lý video riêng (G11.5).',
    relatedInternalLinks: [
      { label: 'Mở khu vực Video tạo bài giảng (/video-studio)', to: '/video-studio' },
    ],
  },
];

export function getSortedProducts(): Product[] {
  return [...PRODUCTS].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getFeaturedProducts(): Product[] {
  return getSortedProducts().filter((product) => product.featured);
}

export function getDevelopingProducts(): Product[] {
  return getSortedProducts().filter((product) => product.status === 'developing');
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}
