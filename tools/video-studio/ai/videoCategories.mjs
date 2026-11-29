/**
 * Danh mục 14 nhóm video gợi ý (G10.1) với khung cấu trúc mở.
 * Người dùng vẫn có thể nhập prompt tự do cho bất kỳ chủ đề nào.
 */
export const VIDEO_CATEGORIES = [
  {
    id: 'education',
    name: 'Video giáo dục',
    shortDesc: 'Khởi động tiết học, kỹ năng sống, ôn tập kiến thức',
    defaultPrompt: 'Tạo video 2 phút hướng dẫn kỹ năng tự học hiệu quả cho học sinh trung học cơ sở',
    defaultVideoType: 'lesson',
    keywords: ['giáo dục', 'học sinh', 'nhà trường', 'kỹ năng', 'ôn thi', 'học tập', 'lớp học'],
    blueprints: [
      ['Mở đầu khơi gợi hứng thú', 'Vấn đề thường gặp', 'Giải pháp cốt lõi 1', 'Giải pháp cốt lõi 2', 'Ví dụ thực tế', 'Tổng kết & Lời nhắn'],
      ['Giới thiệu chủ đề', 'Vì sao kiến thức này quan trọng', '3 bước áp dụng nhanh', 'Lưu ý cần tránh', 'Tóm tắt ghi nhớ'],
    ],
  },
  {
    id: 'lesson',
    name: 'Video bài giảng',
    shortDesc: 'Bài giảng điện tử chia phần rõ ràng, dễ hiểu',
    defaultPrompt: 'Tạo video bài giảng 2 phút về Định lý Pythagore cho học sinh lớp 8 dễ hiểu',
    defaultVideoType: 'lesson',
    keywords: ['bài giảng', 'bài học', 'định lý', 'công thức', 'chương', 'môn toán', 'ngữ văn', 'vật lý', 'hóa học', 'sinh học', 'lịch sử', 'tin học'],
    blueprints: [
      ['Mục tiêu bài học', 'Khái niệm trọng tâm', 'Phân tích công thức / nguyên lý', 'Ví dụ minh họa từng bước', 'Bài tập vận dụng nhanh', 'Tổng kết ghi nhớ'],
    ],
  },
  {
    id: 'guide',
    name: 'Video hướng dẫn',
    shortDesc: 'Hướng dẫn thao tác phần mềm, quy trình từng bước',
    defaultPrompt: 'Tạo video hướng dẫn 2 phút cách sử dụng phần mềm Thư viện QR cho giáo viên mới',
    defaultVideoType: 'guide',
    keywords: ['hướng dẫn', 'cách làm', 'cách dùng', 'thao tác', 'từng bước', 'cài đặt', 'sử dụng phần mềm', 'mẹo'],
    blueprints: [
      ['Giới thiệu kết quả đạt được', 'Chuẩn bị trước khi bắt đầu', 'Bước 1: Thao tác khởi đầu', 'Bước 2: Thực hiện tính năng chính', 'Bước 3: Kiểm tra kết quả', 'Mẹo dùng nhanh & Kết thúc'],
    ],
  },
  {
    id: 'intro',
    name: 'Video giới thiệu',
    shortDesc: 'Giới thiệu phần mềm, trường học, dự án hoặc tổ chức',
    defaultPrompt: 'Tạo video 2 phút giới thiệu hệ sinh thái phần mềm giáo dục PhanHop Edu cho thầy cô',
    defaultVideoType: 'intro',
    keywords: ['giới thiệu', 'ra mắt', 'tổng quan', 'phần mềm', 'trường học', 'dự án', 'hệ sinh thái'],
    blueprints: [
      ['Mở đầu & Tên sản phẩm / đơn vị', 'Bối cảnh & Nhu cầu thực tế', 'Điểm nổi bật thứ nhất', 'Điểm nổi bật thứ hai', 'Lợi ích mang lại cho người dùng', 'Thông tin liên hệ & Lời mời trải nghiệm'],
    ],
  },
  {
    id: 'product-ad',
    name: 'Video quảng cáo sản phẩm',
    shortDesc: 'Nêu vấn đề, giới thiệu sản phẩm và kêu gọi hành động',
    defaultPrompt: 'Tạo video 1 phút giới thiệu sản phẩm sổ tay học tập thông minh dành cho học sinh',
    defaultVideoType: 'intro',
    keywords: ['quảng cáo', 'bán hàng', 'ưu đãi', 'mua ngay', 'sản phẩm mới', 'khuyến mãi', 'cửa hàng'],
    blueprints: [
      ['Thu hút chú ý ngay 5 giây đầu', 'Nỗi đau / Khó khăn khách hàng gặp phải', 'Giải pháp từ sản phẩm', '3 ưu điểm vượt trội', 'Phản hồi thực tế & Cam kết', 'Kêu gọi đặt hàng / Liên hệ'],
    ],
  },
  {
    id: 'business',
    name: 'Video kinh doanh',
    shortDesc: 'Hồ sơ doanh nghiệp, đào tạo nội bộ, báo cáo',
    defaultPrompt: 'Tạo video 2 phút giới thiệu quy trình chăm sóc khách hàng cho nhân viên mới',
    defaultVideoType: 'intro',
    keywords: ['kinh doanh', 'doanh nghiệp', 'công ty', 'khách hàng', 'nhân viên', 'đào tạo nội bộ', 'chiến lược', 'báo cáo'],
    blueprints: [
      ['Mở đầu & Tầm nhìn', 'Thách thức thị trường / vận hành', 'Phương pháp triển khai', 'Kết quả & Con số nổi bật', 'Kế hoạch hành động tiếp theo'],
    ],
  },
  {
    id: 'travel',
    name: 'Video du lịch',
    shortDesc: 'Nhật ký chuyến đi, điểm đến, lịch trình khám phá',
    defaultPrompt: 'Tạo video 2 phút chia sẻ hành trình khám phá Đà Lạt 3 ngày 2 đêm từ hình ảnh',
    defaultVideoType: 'slideshow',
    keywords: ['du lịch', 'chuyến đi', 'khám phá', 'địa điểm', 'đà lạt', 'biển', 'núi', 'ẩm thực', 'lịch trình'],
    blueprints: [
      ['Mở đầu hành trình', 'Điểm dừng chân đầu tiên', 'Trải nghiệm ẩm thực & văn hóa', 'Khoảnh khắc đáng nhớ nhất', 'Kinh nghiệm bỏ túi & Lời kết'],
    ],
  },
  {
    id: 'family',
    name: 'Video gia đình và cá nhân',
    shortDesc: 'Kỷ niệm, chúc mừng sinh nhật, nhật ký gia đình',
    defaultPrompt: 'Tạo video 1 phút tổng hợp ảnh kỷ niệm chuyến đi chơi cuối tuần của gia đình',
    defaultVideoType: 'slideshow',
    keywords: ['gia đình', 'kỷ niệm', 'sinh nhật', 'chúc mừng', 'con cái', 'bố mẹ', 'ảnh gia đình', 'nhật ký'],
    blueprints: [
      ['Lời mở đầu ấm áp', 'Những khoảnh khắc vui vẻ', 'Kỷ niệm đáng trân trọng', 'Lời chúc yêu thương & Kết thúc'],
    ],
  },
  {
    id: 'event',
    name: 'Video sự kiện',
    shortDesc: 'Thư mời sự kiện, khai giảng, tổng kết, hội nghị',
    defaultPrompt: 'Tạo video 2 phút tổng kết hoạt động ngoại khóa và lễ tổng kết năm học của trường',
    defaultVideoType: 'slideshow',
    keywords: ['sự kiện', 'khai giảng', 'tổng kết', 'hội nghị', 'hội thảo', 'lễ kỷ niệm', 'thư mời', 'ngoại khóa'],
    blueprints: [
      ['Chào mừng & Tên sự kiện', 'Những hoạt động mở màn sôi nổi', 'Điểm nhấn chính của chương trình', 'Khoảnh khắc vinh danh / giao lưu', 'Lời cảm ơn & Hẹn gặp lại'],
    ],
  },
  {
    id: 'social',
    name: 'Video mạng xã hội',
    shortDesc: 'Video ngắn 30–60 giây súc tích, thu hút nhanh',
    defaultPrompt: 'Tạo video ngắn 1 phút chia sẻ 3 mẹo tập trung học bài không bị xao nhãng',
    defaultVideoType: 'guide',
    keywords: ['mạng xã hội', 'tiktok', 'reels', 'shorts', 'clip ngắn', 'viral', '30 giây', '60 giây'],
    blueprints: [
      ['Câu mở đầu gây tò mò', 'Điểm thú vị số 1', 'Điểm thú vị số 2', 'Điểm thú vị số 3', 'Tóm gọn & Lời mời bình luận'],
    ],
  },
  {
    id: 'storytelling',
    name: 'Video kể chuyện',
    shortDesc: 'Truyện ngụ ngôn, câu chuyện truyền cảm hứng',
    defaultPrompt: 'Tạo video 2 phút kể câu chuyện truyền cảm hứng về sự kiên trì dành cho học sinh',
    defaultVideoType: 'slideshow',
    keywords: ['kể chuyện', 'câu chuyện', 'truyện', 'cổ tích', 'ngụ ngôn', 'truyền cảm hứng', 'bài học cuộc sống'],
    blueprints: [
      ['Bối cảnh & Nhân vật mở đầu', 'Biến cố / Thử thách xuất hiện', 'Hành trình vượt khó', 'Cao trào & Bước ngoặt', 'Bài học ý nghĩa & Lời kết'],
    ],
  },
  {
    id: 'science',
    name: 'Video khoa học và kiến thức',
    shortDesc: 'Giải thích hiện tượng, kiến thức thú vị dễ hiểu',
    defaultPrompt: 'Tạo video 2 phút giải thích vì sao cầu vồng xuất hiện sau cơn mưa',
    defaultVideoType: 'lesson',
    keywords: ['khoa học', 'kiến thức', 'vì sao', 'tại sao', 'hiện tượng', 'tự nhiên', 'vũ trụ', 'công nghệ', 'khám phá'],
    blueprints: [
      ['Câu hỏi thú vị mở đầu', 'Giải thích cơ chế đơn giản', 'Bằng chứng / Ví dụ đời sống', 'Điều bất ngờ ít người biết', 'Tóm tắt kiến thức'],
    ],
  },
  {
    id: 'presentation',
    name: 'Video thuyết trình',
    shortDesc: 'Chuyển dàn ý thuyết trình, báo cáo chuyên đề thành video',
    defaultPrompt: 'Tạo video thuyết trình 2 phút về chủ đề chuyển đổi số trong dạy học hiện đại',
    defaultVideoType: 'lesson',
    keywords: ['thuyết trình', 'chuyên đề', 'báo cáo', 'dàn ý', 'slide', 'đề tài', 'nghiên cứu'],
    blueprints: [
      ['Trang tiêu đề & Mục tiêu trình bày', 'Thực trạng vấn đề', 'Nội dung chính 1', 'Nội dung chính 2', 'Đề xuất giải pháp', 'Kết luận & Cảm ơn'],
    ],
  },
  {
    id: 'other',
    name: 'Các loại video khác (Tự do)',
    shortDesc: 'Nhập bất kỳ ý tưởng nào bạn muốn, không giới hạn chủ đề',
    defaultPrompt: 'Tạo video 2 phút giới thiệu câu lạc bộ đọc sách cuối tuần tại địa phương',
    defaultVideoType: 'intro',
    keywords: [],
    blueprints: [
      ['Mở đầu giới thiệu chủ đề', 'Bối cảnh & Thông tin chính', 'Nội dung nổi bật 1', 'Nội dung nổi bật 2', 'Tổng kết & Lời chào'],
    ],
  },
];

export function getCategoryById(categoryId) {
  return VIDEO_CATEGORIES.find((c) => c.id === categoryId) || VIDEO_CATEGORIES[VIDEO_CATEGORIES.length - 1];
}
