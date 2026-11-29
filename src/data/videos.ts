import type { VideoItem } from '../types/video';

/**
 * Danh mục cấu hình video tập trung cho website PhanHop Edu.
 * Khi có video chính thức:
 * - Với MP4 đặt tại public/videos/<ten-file>.mp4: đổi status = 'ready', sourceType = 'mp4', mp4Url = '/videos/<ten-file>.mp4'
 * - Với YouTube: đổi status = 'ready', sourceType = 'youtube', youtubeId = '<MA_VIDEO_YOUTUBE>'
 */
export const ECOSYSTEM_INTRO_VIDEO: VideoItem = {
  id: 'ecosystem-intro',
  badgeLabel: 'Video giới thiệu PhanHop Edu',
  title: 'Tổng quan hệ sinh thái phần mềm giáo dục PhanHop Edu',
  description:
    'Video giới thiệu tổng quan 5 phần mềm giáo dục độc lập, cách kết nối từ cổng thông tin trung tâm và hướng tiếp cận thực tế dành cho giáo viên, học sinh và nhà trường.',
  posterImage: '/images/ecosystem-hero.jpg',
  posterAlt: 'Khung đại diện video giới thiệu PhanHop Edu',
  status: 'preparing',
  sourceType: 'none',
  durationHint: 'Dự kiến 2–3 phút • Full HD 16:9',
};

export const DEMO_GUIDE_VIDEO: VideoItem = {
  id: 'demo-guide-thuvien-qr',
  badgeLabel: 'Video hướng dẫn sử dụng',
  title: 'Hướng dẫn thao tác trên Phòng trải nghiệm Thư viện QR THCS',
  description:
    'Hướng dẫn từng bước trải nghiệm quản lý sách, bạn đọc, tra cứu mã QR, lập phiếu mượn – trả, theo dõi quá hạn và đặt lại dữ liệu mô phỏng.',
  posterImage: '/images/demo-workspace-preview.jpg',
  posterAlt: 'Khung đại diện video hướng dẫn sử dụng Phòng trải nghiệm Thư viện QR THCS',
  status: 'preparing',
  sourceType: 'none',
  durationHint: 'Dự kiến 2–3 phút • Full HD 16:9',
};

export const PRODUCT_VIDEOS: Record<string, VideoItem> = {
  'thuvien-qr-thcs': {
    id: 'video-thuvien-qr-thcs',
    badgeLabel: 'Video giới thiệu sản phẩm',
    title: 'Giới thiệu phần mềm Quản lý Thư viện QR THCS',
    description:
      'Minh họa trực quan quy trình quản lý sách và bản sao, thẻ thư viện QR, mượn – trả sách, theo dõi quá hạn và thống kê báo cáo trên dữ liệu mô phỏng.',
    posterImage: '/images/screenshots/thuvienqr-real.png',
    posterAlt: 'Khung đại diện video giới thiệu phần mềm Thư viện QR THCS',
    status: 'preparing',
    sourceType: 'none',
    durationHint: 'Dự kiến 2–3 phút • Full HD 16:9',
  },
  'nen-tang-hoc-tap-so-thcs': {
    id: 'video-nen-tang-hoc-tap-so-thcs',
    badgeLabel: 'Video giới thiệu sản phẩm',
    title: 'Giới thiệu Nền tảng học tập số THCS & Phòng thực hành Scratch 3.0',
    description:
      'Giới thiệu lộ trình học tập lớp 8–9, chuyên đề thuật toán, luyện thi HSG và thao tác lập trình khối lệnh, xuất tệp .sb3 trực tiếp trên trình duyệt.',
    posterImage: '/images/screenshots/tichhopbogiai-home-real.png',
    posterAlt: 'Khung đại diện video giới thiệu Nền tảng học tập số THCS',
    status: 'preparing',
    sourceType: 'none',
    durationHint: 'Full HD 16:9',
  },
  eduthcs: {
    id: 'video-eduthcs',
    badgeLabel: 'Video giới thiệu sản phẩm',
    title: 'Giới thiệu EduTHCS – Nền tảng Học tập & Kiểm tra THCS',
    description:
      'Giới thiệu mục tiêu, quy chế tài khoản trường học và định hướng triển khai nền tảng EduTHCS cho giáo viên và học sinh THCS.',
    posterImage: '/images/screenshots/eduthcs-real.png',
    posterAlt: 'Khung đại diện video giới thiệu nền tảng EduTHCS',
    status: 'preparing',
    sourceType: 'none',
    durationHint: 'Full HD 16:9',
  },
  'day-hoc-tro-choi-giao-duc': {
    id: 'video-day-hoc-tro-choi-giao-duc',
    badgeLabel: 'Video giới thiệu sản phẩm',
    title: 'Giới thiệu nền tảng Dạy học bằng các trò chơi giáo dục',
    description:
      'Minh họa Trung tâm Quản lý 9 trò chơi giáo dục, chế độ xem trước Preview và cách mở cửa sổ trình chiếu song song ngay trên lớp học.',
    posterImage: '/images/screenshots/trochoiedu-real.png',
    posterAlt: 'Khung đại diện video giới thiệu Dạy học bằng các trò chơi giáo dục',
    status: 'preparing',
    sourceType: 'none',
    durationHint: 'Full HD 16:9',
  },
  'scratch-hsg': {
    id: 'video-scratch-hsg',
    badgeLabel: 'Video giới thiệu sản phẩm',
    title: 'Giới thiệu định hướng phát triển Scratch HSG',
    description:
      'Giới thiệu khung lộ trình học Scratch và 6 chuyên đề thuật toán bồi dưỡng học sinh giỏi Tin học THCS đang được tiếp tục hoàn thiện.',
    posterImage: '/images/screenshots/scratch-hsg-real.png',
    posterAlt: 'Khung đại diện video giới thiệu sản phẩm Scratch HSG',
    status: 'preparing',
    sourceType: 'none',
    durationHint: 'Full HD 16:9',
  },
  'video-tao-bai-giang': {
    id: 'video-tao-bai-giang-intro',
    badgeLabel: 'Video giới thiệu sản phẩm',
    title: 'Giới thiệu Video tạo bài giảng – Trợ lý AI sáng tạo video miễn phí',
    description:
      'Minh họa quy trình 7 bước biến ý tưởng tiếng Việt thành video bài giảng MP4 Full HD có giọng đọc tiếng Việt và phụ đề tự động.',
    posterImage: '/images/screenshots/video-tao-bai-giang-real.png',
    posterAlt: 'Khung đại diện video giới thiệu Video tạo bài giảng',
    status: 'preparing',
    sourceType: 'none',
    durationHint: 'Dự kiến 2 phút • Full HD 16:9',
  },
};

export function getProductVideo(productId: string): VideoItem | undefined {
  return PRODUCT_VIDEOS[productId];
}
