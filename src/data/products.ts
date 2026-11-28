import type { Product, ProductCategory, ProductCategoryMeta, ProductStatus } from '../types/product';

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
 * Danh mục sản phẩm tập trung của Hệ sinh thái phần mềm giáo dục – Phan Hợp.
 * Để bổ sung sản phẩm mới trong tương lai, chỉ cần thêm một đối tượng Product mới vào mảng này.
 */
export const PRODUCTS: Product[] = [
  {
    id: 'thuvien-qr-thcs',
    slug: 'thu-vien-qr-thcs',
    name: 'Thư viện QR THCS',
    shortDescription:
      'Phần mềm quản lý thư viện trường THCS bằng mã QR, hỗ trợ quản lý sách, bạn đọc, mượn trả và các hoạt động thư viện.',
    description:
      'Thư viện QR THCS là sản phẩm quản lý thư viện dành cho trường Trung học cơ sở ứng dụng mã QR. Phần mềm hỗ trợ chuẩn hóa danh mục đầu sách và từng bản sao, quản lý thẻ thư viện học sinh – giáo viên, quét mã QR mượn trả sách, theo dõi sách quá hạn, báo cáo thống kê và nhóm tính năng AI Thủ thư.',
    category: 'library',
    image: '/images/hero-library-qr.jpg',
    status: 'active',
    statusLabel: 'Đã có ứng dụng',
    websiteUrl: 'https://thuvienqr.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Truy cập ứng dụng',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/thu-vien-qr-thcs',
    displayOrder: 1,
    featured: true,
    targetUsers: ['Ban giám hiệu & Quản trị viên', 'Thủ thư', 'Giáo viên', 'Học sinh THCS'],
    highlights: [
      'Quản lý đầu sách và từng bản sao vật lý gắn mã QR định danh.',
      'Quản lý hồ sơ học sinh, giáo viên và thẻ thư viện có mã QR.',
      'Hỗ trợ quét mã QR thực hiện mượn – trả sách và theo dõi sách quá hạn.',
      'Tổng hợp báo cáo, thống kê thư viện và hỗ trợ nhóm tính năng AI Thủ thư.',
    ],
    relatedInternalLinks: [
      { label: 'Xem 7 nhóm tính năng chi tiết', to: '/features' },
      { label: 'Xem thông tin phòng trải nghiệm', to: '/demo' },
      { label: 'Xem hướng dẫn sử dụng', to: '/guide' },
    ],
  },
  {
    id: 'nen-tang-hoc-tap-so-thcs',
    slug: 'nen-tang-hoc-tap-so-thcs',
    name: 'Nền tảng học tập số THCS',
    shortDescription:
      'Nền tảng hỗ trợ hoạt động học tập số dành cho học sinh THCS.',
    description:
      'Nền tảng học tập số THCS là một sản phẩm độc lập trong Hệ sinh thái phần mềm giáo dục – Phan Hợp, hướng tới việc hỗ trợ các hoạt động học tập số dành cho học sinh bậc Trung học cơ sở.',
    category: 'learning',
    image: '/images/product-digital-learning.jpg',
    status: 'active',
    statusLabel: 'Đã có website',
    websiteUrl: 'https://tichhopbogiai.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Truy cập nền tảng',
    detailCtaLabel: 'Xem giới thiệu',
    detailUrl: '/products/nen-tang-hoc-tap-so-thcs',
    displayOrder: 2,
    featured: true,
    targetUsers: ['Học sinh THCS', 'Giáo viên'],
    statusNote:
      'Website đã hoạt động và truy cập được. Mô tả chức năng chuyên sâu sẽ tiếp tục được cập nhật đầy đủ sau khi rà soát chi tiết thực tế.',
  },
  {
    id: 'eduthcs',
    slug: 'eduthcs',
    name: 'EduTHCS – Nền tảng Học tập & Kiểm tra THCS',
    shortDescription:
      'Nền tảng hỗ trợ hoạt động học tập, kiểm tra và các hoạt động giáo dục dành cho học sinh THCS.',
    description:
      'EduTHCS là nền tảng độc lập phục vụ hoạt động học tập, kiểm tra và các hoạt động giáo dục cho học sinh bậc Trung học cơ sở. Sản phẩm vận hành trên ứng dụng riêng và được kết nối trực tiếp từ cổng thông tin Hệ sinh thái Phan Hợp.',
    category: 'assessment',
    image: '/images/product-eduthcs.jpg',
    status: 'active',
    statusLabel: 'Đã có ứng dụng',
    websiteUrl: 'https://hethongedu.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Truy cập EduTHCS',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/eduthcs',
    displayOrder: 3,
    featured: true,
    targetUsers: ['Học sinh THCS', 'Giáo viên', 'Nhà trường'],
    highlights: [
      'Hỗ trợ hoạt động học tập và ôn luyện dành cho học sinh THCS.',
      'Hỗ trợ tổ chức hoạt động kiểm tra và các hoạt động giáo dục trực tuyến.',
      'Vận hành độc lập trên nền tảng web, dễ truy cập từ cổng thông tin trung tâm.',
    ],
  },
  {
    id: 'day-hoc-tro-choi-giao-duc',
    slug: 'day-hoc-tro-choi-giao-duc',
    name: 'Dạy học bằng các trò chơi giáo dục',
    shortDescription:
      'Nền tảng trò chơi giáo dục tương tác hỗ trợ giáo viên tổ chức dạy học, ôn tập, củng cố kiến thức, kiểm tra và đánh giá sinh động.',
    description:
      'Dạy học bằng các trò chơi giáo dục là nền tảng trò chơi giáo dục tương tác hỗ trợ giáo viên tổ chức các hoạt động dạy học, ôn tập, củng cố kiến thức, kiểm tra và đánh giá học sinh thông qua hình thức trò chơi sinh động, hấp dẫn.',
    category: 'games',
    image: '/images/product-edu-games.jpg',
    status: 'active',
    statusLabel: 'Đã có website – Đang mở rộng',
    websiteUrl: 'https://trochoiedu.vercel.app/',
    allowExternalAccess: true,
    primaryCtaLabel: 'Khám phá trò chơi giáo dục',
    detailCtaLabel: 'Giới thiệu chi tiết',
    detailUrl: '/products/day-hoc-tro-choi-giao-duc',
    displayOrder: 4,
    featured: true,
    targetUsers: ['Giáo viên', 'Học sinh'],
    highlights: [
      'Hỗ trợ giáo viên tổ chức hoạt động dạy học, ôn tập và củng cố kiến thức theo hình thức trò chơi.',
      'Tạo không khí học tập sinh động, tăng mức độ tương tác và hứng thú của học sinh.',
      'Phù hợp kết hợp trong kiểm tra nhanh, hoạt động ngoại khóa và đánh giá kiến thức.',
    ],
    developmentDirection:
      'Hỗ trợ nhiều môn học, nhiều chủ đề và nhiều hình thức trò chơi giáo dục khác nhau trong quá trình mở rộng tiếp theo.',
    sampleContentNote:
      'Lưu ý: "Rung Chuông Vàng – HIV và Giới tính" là một trò chơi/nội dung cụ thể đang có trong nền tảng, không phải tên gọi bao trùm của toàn bộ sản phẩm.',
    statusNote:
      'Website đã hoạt động và đang tiếp tục được phát triển, mở rộng thêm nội dung và hình thức trò chơi giáo dục.',
  },
  {
    id: 'scratch-hsg',
    slug: 'scratch-hsg',
    name: 'Scratch HSG',
    shortDescription:
      'Phòng thực hành và học tập lập trình Scratch, hướng đến học sinh yêu thích Tin học và học sinh bồi dưỡng học sinh giỏi.',
    description:
      'Scratch HSG là phòng thực hành và học tập lập trình Scratch nằm trong Hệ sinh thái phần mềm giáo dục – Phan Hợp, hướng đến học sinh yêu thích môn Tin học và học sinh tham gia bồi dưỡng học sinh giỏi.',
    category: 'programming',
    image: '/images/product-scratch-hsg.jpg',
    status: 'developing',
    statusLabel: 'Đang phát triển',
    websiteUrl: 'https://scratch-hsg-groq.vercel.app/',
    allowExternalAccess: false,
    primaryCtaLabel: 'Xem giới thiệu',
    detailCtaLabel: 'Xem giới thiệu',
    detailUrl: '/products/scratch-hsg',
    displayOrder: 5,
    featured: false,
    targetUsers: ['Học sinh yêu thích Tin học', 'Học sinh bồi dưỡng học sinh giỏi', 'Giáo viên Tin học'],
    highlights: [
      'Định hướng xây dựng môi trường thực hành và rèn luyện tư duy lập trình Scratch.',
      'Phục vụ học sinh yêu thích Tin học và nhóm học sinh ôn luyện, bồi dưỡng học sinh giỏi.',
    ],
    statusNote:
      'Sản phẩm hiện đang trong giai đoạn phát triển và tiếp tục hoàn thiện. Đường dẫn truy cập công khai chỉ được mở khi website được xác minh hoạt động ổn định.',
  },
];

export function getSortedProducts(): Product[] {
  return [...PRODUCTS].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getFeaturedProducts(): Product[] {
  return getSortedProducts().filter((product) => product.featured);
}

export function getDevelopingProducts(): Product[] {
  return getSortedProducts().filter((product) => product.status !== 'active');
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}
