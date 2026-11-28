export const OFFICIAL_OUTRO_INFO = {
  brand: 'Hệ sinh thái phần mềm giáo dục – Phan Hợp',
  tagline: 'Công nghệ đồng hành cùng giáo dục.',
  email: 'hop.phan@gmail.com',
  phoneZalo: '0985 182 212',
};

export const PRODUCT_TEMPLATES = [
  {
    id: 'thuvien-qr-thcs',
    name: 'Giới thiệu Thư viện QR THCS (Mẫu chuẩn 10 cảnh – 2 đến 3 phút)',
    productName: 'Thư viện QR THCS',
    productUrl: 'https://thuvienqr.vercel.app/',
    demoUrl: 'http://localhost:5173/demo/thuvien-qr',
    description:
      'Kịch bản chuẩn 10 cảnh quay thao tác thực tế trên Phòng trải nghiệm Thư viện QR THCS (dữ liệu mô phỏng, không lộ dữ liệu thật).',
    scenes: [
      {
        id: 'scene-01',
        title: 'Mở đầu: Thương hiệu & Tên sản phẩm',
        kind: 'title-card',
        goal: 'Giới thiệu Hệ sinh thái phần mềm giáo dục – Phan Hợp và sản phẩm Thư viện QR THCS.',
        recordingGuide:
          'Cảnh này tự động tạo khung mở đầu 1920×1080 theo thương hiệu Phan Hợp (hoặc bạn có thể quay/tải clip mở đầu riêng nếu muốn).',
        narration:
          'Xin chào quý thầy cô và các bạn. Chào mừng đến với Hệ sinh thái phần mềm giáo dục Phan Hợp. Hôm nay, chúng tôi xin giới thiệu phần mềm Quản lý Thư viện QR THCS.',
        estimatedSeconds: 12,
        useClipAudio: false,
      },
      {
        id: 'scene-02',
        title: 'Vấn đề quản lý thư viện trường học',
        kind: 'title-card',
        goal: 'Nêu ngắn gọn khó khăn khi quản lý thư viện bằng sổ sách thủ công.',
        recordingGuide:
          'Cảnh này có thể dùng slide tự động tạo từ tiêu đề và lời thuyết minh, hoặc quay trang giới thiệu sản phẩm trên website.',
        narration:
          'Tại nhiều trường trung học cơ sở, việc ghi chép mượn trả sách bằng sổ giấy tốn nhiều thời gian, dễ ùn ứ vào giờ ra chơi, khó kiểm soát từng bản sao và chậm phát hiện sách quá hạn.',
        estimatedSeconds: 15,
        useClipAudio: false,
      },
      {
        id: 'scene-03',
        title: 'Giao diện & Bảng điều khiển tổng quan',
        kind: 'screen',
        goal: 'Giới thiệu giao diện Phòng trải nghiệm và các chỉ số tổng quan thư viện.',
        recordingGuide:
          'Mở http://localhost:5173/demo/thuvien-qr tại mục "Tổng quan". Di chuột nhẹ qua các thẻ số liệu đầu sách, bản sao, bạn đọc, thẻ thư viện và bảng hoạt động gần đây.',
        narration:
          'Đây là giao diện bảng điều khiển của Thư viện QR THCS trên môi trường dữ liệu mô phỏng. Cán bộ thư viện dễ dàng nắm bắt tổng số đầu sách, bản sao, số bạn đọc, thẻ thư viện, lượt đang mượn và các phiếu quá hạn.',
        estimatedSeconds: 17,
        useClipAudio: false,
      },
      {
        id: 'scene-04',
        title: 'Danh mục sách và tra cứu sách',
        kind: 'screen',
        goal: 'Minh họa tìm kiếm sách không dấu, lọc thể loại và xem chi tiết bản sao.',
        recordingGuide:
          'Chuyển sang mục "Quản lý sách". Gõ từ khóa không dấu như "de men", chọn một đầu sách để hiện bảng chi tiết và danh sách các bản sao kèm mã QR.',
        narration:
          'Tại mục Quản lý sách, thủ thư có thể tìm kiếm nhanh không cần gõ dấu tiếng Việt, lọc theo thể loại hoặc tình trạng còn sách. Mỗi đầu sách đều hiển thị chi tiết từng bản sao, vị trí kệ và mã QR định danh riêng.',
        estimatedSeconds: 17,
        useClipAudio: false,
      },
      {
        id: 'scene-05',
        title: 'Quản lý bạn đọc (Học sinh & Giáo viên)',
        kind: 'screen',
        goal: 'Minh họa quản lý danh sách học sinh theo lớp và giáo viên theo tổ chuyên môn.',
        recordingGuide:
          'Chuyển sang mục "Quản lý bạn đọc". Lọc thử một lớp học sinh, sau đó bấm chuyển sang tab "Giáo viên" để minh họa phân nhóm rõ ràng.',
        narration:
          'Phân hệ Quản lý bạn đọc tổ chức khoa học danh sách học sinh theo từng lớp và giáo viên theo tổ chuyên môn. Mỗi bạn đọc được gắn với mã thẻ thư viện, hạn mức mượn và trạng thái thẻ rõ ràng.',
        estimatedSeconds: 16,
        useClipAudio: false,
      },
      {
        id: 'scene-06',
        title: 'Thẻ thư viện QR và tra cứu bằng mã QR',
        kind: 'screen',
        goal: 'Minh họa tra cứu nhanh thông tin bản sao sách và thẻ bạn đọc bằng mã QR.',
        recordingGuide:
          'Chuyển sang mục "Tra cứu QR". Bấm vào một mã mẫu bản sao sách, sau đó bấm vào một mã mẫu thẻ thư viện để hiển thị kết quả tra cứu tức thì.',
        narration:
          'Với phân hệ Tra cứu QR, thủ thư chỉ cần quét hoặc nhập mã QR để kiểm tra ngay tình trạng của từng quyển sách hoặc thẻ thư viện, biết sách đang ở kệ nào hay ai đang mượn.',
        estimatedSeconds: 15,
        useClipAudio: false,
      },
      {
        id: 'scene-07',
        title: 'Quy trình mượn sách',
        kind: 'screen',
        goal: 'Minh họa chọn bạn đọc, chọn bản sao sách, kiểm tra điều kiện và xác nhận mượn.',
        recordingGuide:
          'Chuyển sang mục "Mượn sách". Chọn một thẻ đang hoạt động, chọn 1 bản sao sẵn sàng rồi bấm "Xác nhận mượn sách" để hiện thông báo lập phiếu thành công.',
        narration:
          'Khi thực hiện mượn sách, thủ thư chọn thẻ bạn đọc và các bản sao cần mượn. Hệ thống tự động kiểm tra trạng thái thẻ, hạn mức và sách quá hạn, giúp hạn chế tối đa sai sót trước khi xác nhận lập phiếu.',
        estimatedSeconds: 17,
        useClipAudio: false,
      },
      {
        id: 'scene-08',
        title: 'Quy trình trả sách',
        kind: 'screen',
        goal: 'Minh họa tra cứu phiếu mượn, ghi nhận tình trạng sách và xác nhận trả.',
        recordingGuide:
          'Chuyển sang mục "Trả sách". Chọn phiếu vừa lập (hoặc một phiếu đang mượn), chọn tình trạng sách khi trả và bấm "Xác nhận trả toàn bộ".',
        narration:
          'Ở bước trả sách, thủ thư chọn phiếu đang mở, ghi nhận tình trạng vật lý của sách khi nhận lại và bấm xác nhận. Hệ thống lập tức cập nhật bản sao về trạng thái sẵn sàng cho bạn đọc tiếp theo.',
        estimatedSeconds: 16,
        useClipAudio: false,
      },
      {
        id: 'scene-09',
        title: 'Theo dõi quá hạn, thống kê và báo cáo',
        kind: 'screen',
        goal: 'Minh họa danh sách sách quá hạn và các biểu đồ thống kê báo cáo.',
        recordingGuide:
          'Mở mục "Theo dõi quá hạn" để thấy số ngày quá hạn, sau đó chuyển sang mục "Báo cáo" và cuộn nhẹ qua biểu đồ tình trạng bản sao và bảng thống kê theo thể loại.',
        narration:
          'Hệ thống tự động tổng hợp danh sách phiếu quá hạn kèm số ngày trễ để nhà trường kịp thời nhắc nhở. Mục Báo cáo cung cấp số liệu trực quan theo tình trạng bản sao, lượt mượn trả và từng thể loại sách.',
        estimatedSeconds: 17,
        useClipAudio: false,
      },
      {
        id: 'scene-10',
        title: 'Kết thúc: Địa chỉ ứng dụng & Liên hệ Phan Hợp',
        kind: 'outro-card',
        goal: 'Giới thiệu thông điệp sản phẩm, địa chỉ ứng dụng và thông tin liên hệ chính thức.',
        recordingGuide:
          'Cảnh này tự động tạo khung kết thúc 1920×1080 hiển thị đầy đủ thương hiệu Phan Hợp, tagline, Email, Điện thoại/Zalo và địa chỉ ứng dụng Thư viện QR THCS.',
        narration:
          'Thư viện QR THCS – Giải pháp số hóa thư viện trường học thuộc Hệ sinh thái phần mềm giáo dục Phan Hợp. Công nghệ đồng hành cùng giáo dục. Quý thầy cô có thể trải nghiệm ngay và liên hệ với chúng tôi qua email hoặc Zalo trên màn hình.',
        estimatedSeconds: 16,
        useClipAudio: false,
      },
    ],
  },
  {
    id: 'nen-tang-hoc-tap-so-thcs',
    name: 'Mẫu kịch bản: Nền tảng học tập số THCS',
    productName: 'Nền tảng học tập số THCS',
    productUrl: 'https://tichhopbogiai.vercel.app/',
    demoUrl: 'https://tichhopbogiai.vercel.app/',
    description: 'Khung kịch bản giới thiệu Nền tảng học tập số THCS và Phòng thực hành Scratch 3.0.',
    scenes: [
      {
        id: 'scene-01',
        title: 'Mở đầu: Nền tảng học tập số THCS',
        kind: 'title-card',
        goal: 'Giới thiệu thương hiệu Phan Hợp và Nền tảng học tập số THCS.',
        recordingGuide: 'Tự động tạo slide mở đầu thương hiệu.',
        narration:
          'Chào mừng quý thầy cô và các em học sinh đến với Nền tảng học tập số THCS thuộc Hệ sinh thái phần mềm giáo dục Phan Hợp.',
        estimatedSeconds: 10,
        useClipAudio: false,
      },
      {
        id: 'scene-02',
        title: 'Khám phá lộ trình Lớp 8, Lớp 9 & Luyện thi HSG',
        kind: 'screen',
        goal: 'Quay chế độ dùng thử không cần đăng nhập và các chuyên đề thuật toán.',
        recordingGuide: 'Mở tichhopbogiai.vercel.app, chọn Dùng thử không cần đăng nhập và giới thiệu các mục chính.',
        narration:
          'Nền tảng hỗ trợ chế độ dùng thử không cần đăng nhập với lộ trình học tập lớp 8, lớp 9, chuyên đề thuật toán và ngân hàng bài tập luyện thi học sinh giỏi.',
        estimatedSeconds: 15,
        useClipAudio: false,
      },
      {
        id: 'scene-03',
        title: 'Phòng thực hành Scratch 3.0 & Xuất tệp .sb3',
        kind: 'screen',
        goal: 'Minh họa kéo thả khối lệnh và xuất tệp .sb3.',
        recordingGuide: 'Mở mục Phòng thực hành Scratch trong ứng dụng.',
        narration:
          'Học sinh có thể lập trình kéo thả khối lệnh trực tiếp trên trình duyệt, chạy thử trên sân khấu và xuất tệp chấm sb3 chuẩn Scratch.',
        estimatedSeconds: 14,
        useClipAudio: false,
      },
      {
        id: 'scene-04',
        title: 'Kết thúc & Liên hệ',
        kind: 'outro-card',
        goal: 'Hiển thị địa chỉ nền tảng và thông tin liên hệ Phan Hợp.',
        recordingGuide: 'Tự động tạo slide kết thúc thương hiệu.',
        narration:
          'Hệ sinh thái phần mềm giáo dục Phan Hợp – Công nghệ đồng hành cùng giáo dục. Cảm ơn quý thầy cô và các bạn đã theo dõi.',
        estimatedSeconds: 12,
        useClipAudio: false,
      },
    ],
  },
  {
    id: 'eduthcs',
    name: 'Mẫu kịch bản: EduTHCS – Học tập & Kiểm tra THCS',
    productName: 'EduTHCS – Nền tảng Học tập & Kiểm tra THCS',
    productUrl: 'https://hethongedu.vercel.app/',
    demoUrl: 'https://hethongedu.vercel.app/',
    description: 'Khung kịch bản giới thiệu EduTHCS (lưu ý không quay đường dẫn quản trị nội bộ).',
    scenes: [
      {
        id: 'scene-01',
        title: 'Mở đầu: EduTHCS',
        kind: 'title-card',
        goal: 'Giới thiệu Hệ sinh thái Phan Hợp và EduTHCS.',
        recordingGuide: 'Tự động tạo slide mở đầu.',
        narration:
          'Xin giới thiệu EduTHCS – Nền tảng học tập và kiểm tra dành cho trường trung học cơ sở thuộc Hệ sinh thái phần mềm giáo dục Phan Hợp.',
        estimatedSeconds: 10,
        useClipAudio: false,
      },
      {
        id: 'scene-02',
        title: 'Giới thiệu cổng truy cập và quy chế tài khoản',
        kind: 'screen',
        goal: 'Quay màn hình cổng đăng nhập công khai (không để lộ mật khẩu hay thông tin cá nhân).',
        recordingGuide: 'Quay giao diện cổng vào công khai hethongedu.vercel.app.',
        narration:
          'EduTHCS áp dụng quy chế tài khoản trường học do Ban Giám Hiệu cấp phát nhằm bảo đảm trật tự và an toàn dữ liệu học sinh.',
        estimatedSeconds: 14,
        useClipAudio: false,
      },
      {
        id: 'scene-03',
        title: 'Kết thúc & Liên hệ',
        kind: 'outro-card',
        goal: 'Hiển thị thông tin liên hệ chính thức.',
        recordingGuide: 'Tự động tạo slide kết thúc.',
        narration:
          'Quý nhà trường quan tâm đến EduTHCS vui lòng liên hệ với Hệ sinh thái phần mềm giáo dục Phan Hợp qua thông tin trên màn hình.',
        estimatedSeconds: 12,
        useClipAudio: false,
      },
    ],
  },
  {
    id: 'day-hoc-tro-choi-giao-duc',
    name: 'Mẫu kịch bản: Dạy học bằng các trò chơi giáo dục',
    productName: 'Dạy học bằng các trò chơi giáo dục',
    productUrl: 'https://trochoiedu.vercel.app/',
    demoUrl: 'https://trochoiedu.vercel.app/',
    description: 'Khung kịch bản giới thiệu 9 trò chơi giáo dục, chế độ Preview và trình chiếu.',
    scenes: [
      {
        id: 'scene-01',
        title: 'Mở đầu: Dạy học bằng các trò chơi giáo dục',
        kind: 'title-card',
        goal: 'Giới thiệu thương hiệu và nền tảng trò chơi giáo dục.',
        recordingGuide: 'Tự động tạo slide mở đầu.',
        narration:
          'Chào mừng quý thầy cô đến với nền tảng Dạy học bằng các trò chơi giáo dục thuộc Hệ sinh thái phần mềm giáo dục Phan Hợp.',
        estimatedSeconds: 10,
        useClipAudio: false,
      },
      {
        id: 'scene-02',
        title: 'Trung tâm 9 trò chơi & Chế độ Preview trình chiếu',
        kind: 'screen',
        goal: 'Quay danh sách 9 trò chơi và chế độ xem trước Máy chiếu 16:9.',
        recordingGuide: 'Mở trochoiedu.vercel.app, lướt qua 9 trò chơi và mở thử tab Preview.',
        narration:
          'Nền tảng tích hợp sẵn 9 trò chơi giáo dục tương tác như Rung Chuông Vàng, Vòng Quay May Mắn, Đường đua tri thức, hỗ trợ xem trước màn hình học sinh và mở cửa sổ trình chiếu song song ngay trên lớp.',
        estimatedSeconds: 18,
        useClipAudio: false,
      },
      {
        id: 'scene-03',
        title: 'Kết thúc & Liên hệ',
        kind: 'outro-card',
        goal: 'Hiển thị địa chỉ ứng dụng và liên hệ Phan Hợp.',
        recordingGuide: 'Tự động tạo slide kết thúc.',
        narration:
          'Hãy trải nghiệm ngay Dạy học bằng các trò chơi giáo dục để tiết học thêm sinh động. Hệ sinh thái phần mềm giáo dục Phan Hợp – Công nghệ đồng hành cùng giáo dục.',
        estimatedSeconds: 12,
        useClipAudio: false,
      },
    ],
  },
  {
    id: 'scratch-hsg',
    name: 'Mẫu kịch bản: Scratch HSG (Đang phát triển)',
    productName: 'Scratch HSG',
    productUrl: 'https://thuvienqr-public.local/products/scratch-hsg',
    demoUrl: 'http://localhost:5173/products/scratch-hsg',
    description: 'Khung kịch bản giới thiệu định hướng sản phẩm Scratch HSG.',
    scenes: [
      {
        id: 'scene-01',
        title: 'Mở đầu: Giới thiệu định hướng Scratch HSG',
        kind: 'title-card',
        goal: 'Giới thiệu dự án Scratch HSG đang phát triển.',
        recordingGuide: 'Tự động tạo slide mở đầu.',
        narration:
          'Scratch HSG là dự án đang được phát triển trong Hệ sinh thái phần mềm giáo dục Phan Hợp, hướng tới học sinh yêu thích Tin học và bồi dưỡng học sinh giỏi.',
        estimatedSeconds: 12,
        useClipAudio: false,
      },
      {
        id: 'scene-02',
        title: 'Kết thúc & Liên hệ',
        kind: 'outro-card',
        goal: 'Hiển thị thông tin liên hệ và định hướng hoàn thiện.',
        recordingGuide: 'Tự động tạo slide kết thúc.',
        narration:
          'Cảm ơn quý thầy cô đã quan tâm theo dõi quá trình hoàn thiện các sản phẩm của Hệ sinh thái phần mềm giáo dục Phan Hợp.',
        estimatedSeconds: 10,
        useClipAudio: false,
      },
    ],
  },
  {
    id: 'blank',
    name: 'Dự án trống (Tự soạn kịch bản)',
    productName: 'Sản phẩm giáo dục – Phan Hợp',
    productUrl: 'https://thuvienqr.vercel.app/',
    demoUrl: 'http://localhost:5173/demo/thuvien-qr',
    description: 'Tạo một dự án video mới gồm cảnh Mở đầu, 1 cảnh quay nội dung và cảnh Kết thúc.',
    scenes: [
      {
        id: 'scene-01',
        title: 'Mở đầu',
        kind: 'title-card',
        goal: 'Giới thiệu chủ đề video.',
        recordingGuide: 'Tự động tạo slide mở đầu.',
        narration: 'Chào mừng quý thầy cô đến với Hệ sinh thái phần mềm giáo dục Phan Hợp.',
        estimatedSeconds: 8,
        useClipAudio: false,
      },
      {
        id: 'scene-02',
        title: 'Nội dung chính',
        kind: 'screen',
        goal: 'Quay thao tác màn hình sản phẩm.',
        recordingGuide: 'Chọn cửa sổ hoặc tab trình duyệt để ghi hình thao tác thực tế.',
        narration: 'Nhập lời thuyết minh cho cảnh quay màn hình tại đây.',
        estimatedSeconds: 12,
        useClipAudio: false,
      },
      {
        id: 'scene-03',
        title: 'Kết thúc',
        kind: 'outro-card',
        goal: 'Hiển thị thông tin liên hệ và lời chào kết.',
        recordingGuide: 'Tự động tạo slide kết thúc.',
        narration: 'Hệ sinh thái phần mềm giáo dục Phan Hợp – Công nghệ đồng hành cùng giáo dục.',
        estimatedSeconds: 10,
        useClipAudio: false,
      },
    ],
  },
];
