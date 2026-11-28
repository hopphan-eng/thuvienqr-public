import {
  DEMO_SCHEMA_VERSION,
  DEMO_STORAGE_NAMESPACE,
  type BookCategory,
  type BookCopyCondition,
  type BookCopyStatus,
  type DemoBook,
  type DemoBookCopy,
  type DemoDataset,
  type DemoLibraryCard,
  type DemoLoan,
  type DemoLoanItem,
  type DemoStudent,
  type DemoTeacher,
  type LibraryCardStatus,
  type LoanItemStatus,
  type LoanStatus,
} from '../types/library';

const BOOK_CATEGORIES: BookCategory[] = [
  'Văn học thiếu nhi',
  'Văn học Việt Nam',
  'Văn học nước ngoài',
  'Toán học',
  'Khoa học tự nhiên',
  'Lịch sử & Địa lý',
  'Tin học & Công nghệ',
  'Ngoại ngữ',
  'Kỹ năng sống',
  'Sách tham khảo THCS',
];

interface CategoryBookTemplate {
  category: BookCategory;
  shelfPrefix: string;
  titles: string[];
  authors: string[];
  publishers: string[];
}

const BOOK_TEMPLATES: CategoryBookTemplate[] = [
  {
    category: 'Văn học thiếu nhi',
    shelfPrefix: 'K1',
    titles: [
      'Dế Mèn phiêu lưu ký',
      'Đất rừng phương Nam',
      'Kính vạn hoa – Tập 1',
      'Cho tôi xin một vé đi tuổi thơ',
      'Tôi thấy hoa vàng trên cỏ xanh',
      'Vừa nhắm mắt vừa mở cửa sổ',
      'Cái Tết của mèo con',
      'Bí mật khu vườn nhỏ',
      'Những ngày hè ở quê ngoại',
      'Chuyện chú bé thích đọc sách',
      'Hành trình qua cánh đồng gió',
      'Chiếc hộp ký ức tuổi học trò',
    ],
    authors: ['Tô Hoài', 'Đoàn Giỏi', 'Nguyễn Nhật Ánh', 'Nguyễn Ngọc Thuần', 'Nguyễn Đình Thi', 'Trần Hoài Dương'],
    publishers: ['NXB Kim Đồng', 'NXB Trẻ'],
  },
  {
    category: 'Văn học Việt Nam',
    shelfPrefix: 'K1',
    titles: [
      'Tắt đèn',
      'Lão Hạc và những truyện ngắn chọn lọc',
      'Số đỏ – Tuyển chọn phân tích',
      'Quê nội',
      'Tuổi thơ dữ dội – Tập 1',
      'Chiếc lược ngà – Tuyển tập truyện ngắn',
      'Góc sân và khoảng trời',
      'Những ngôi sao xa xôi',
      'Bến quê và truyện ngắn chọn lọc',
      'Hương rừng Cà Mau',
      'Tuyển tập thơ ca Việt Nam chọn lọc',
      'Truyện cổ tích Việt Nam đặc sắc',
    ],
    authors: ['Ngô Tất Tố', 'Nam Cao', 'Võ Quảng', 'Phùng Quán', 'Nguyễn Quang Sáng', 'Trần Đăng Khoa'],
    publishers: ['NXB Văn học', 'NXB Kim Đồng'],
  },
  {
    category: 'Văn học nước ngoài',
    shelfPrefix: 'K2',
    titles: [
      'Hoàng tử bé',
      'Không gia đình',
      'Những cuộc phiêu lưu của Tom Sawyer',
      'Totto-chan bên cửa sổ',
      'Hai vạn dặm dưới đáy biển',
      'Đảo giấu vàng',
      'Khu vườn bí mật',
      'Anne tóc đỏ dưới chái nhà xanh',
      'Truyện cổ Andersen chọn lọc',
      'Truyện cổ Grimm cho thiếu nhi',
      'Ông già và biển cả',
      'Vòng quanh thế giới trong 80 ngày',
    ],
    authors: [
      'Antoine de Saint-Exupéry',
      'Hector Malot',
      'Mark Twain',
      'Tetsuko Kuroyanagi',
      'Jules Verne',
      'Robert Louis Stevenson',
    ],
    publishers: ['NXB Hội Nhà văn', 'NXB Kim Đồng', 'NXB Trẻ'],
  },
  {
    category: 'Toán học',
    shelfPrefix: 'K2',
    titles: [
      'Bồi dưỡng học sinh giỏi Toán 6',
      'Bồi dưỡng học sinh giỏi Toán 7',
      'Chuyên đề Đại số THCS – Tập 1',
      'Chuyên đề Hình học phẳng THCS',
      'Tuyển tập bài toán tư duy logic THCS',
      '500 bài tập Toán chọn lọc lớp 8',
      'Ôn luyện Toán lớp 9 thi vào lớp 10',
      'Các phương pháp chứng minh hình học',
      'Toán học vui và những câu đố thông minh',
      'Số học cơ bản cho học sinh THCS',
      'Thực hành giải toán qua ví dụ trực quan',
      'Tổng hợp công thức và dạng bài Toán THCS',
    ],
    authors: ['Vũ Hữu Bình', 'Nguyễn Đức Tấn', 'Trần Nam Dũng', 'Phan Huy Khải', 'Lê Hải Châu', 'Nguyễn Vũ Lương'],
    publishers: ['NXB Giáo dục Việt Nam', 'NXB Đại học Sư phạm'],
  },
  {
    category: 'Khoa học tự nhiên',
    shelfPrefix: 'K3',
    titles: [
      'Khám phá Khoa học tự nhiên lớp 6',
      'Thí nghiệm Vật lý vui cho học sinh THCS',
      'Hóa học quanh ta thật thú vị',
      'Thế giới Sinh học kỳ diệu',
      'Bách khoa tri thức về Vũ trụ và Hệ Mặt Trời',
      '100 câu hỏi vì sao về Tự nhiên',
      'Năng lượng sạch và bảo vệ môi trường',
      'Cơ thể người và những điều kỳ thú',
      'Thực hành Khoa học tự nhiên lớp 7',
      'Thực hành Khoa học tự nhiên lớp 8',
      'Cẩm nang ôn tập Khoa học tự nhiên lớp 9',
      'Khoa học thường thức cho tuổi mới lớn',
    ],
    authors: ['Nguyễn Quang Lạc', 'Phạm Văn Lập', 'Trần Quốc Tuấn', 'Lê Thị Thu Hà', 'Đặng Văn Hải', 'Ngô Minh Đức'],
    publishers: ['NXB Giáo dục Việt Nam', 'NXB Khoa học Tự nhiên & Công nghệ'],
  },
  {
    category: 'Lịch sử & Địa lý',
    shelfPrefix: 'K3',
    titles: [
      'Lịch sử Việt Nam bằng tranh – Tập 1',
      'Các danh nhân văn hóa Việt Nam',
      'Hành trình khám phá Địa lý Việt Nam',
      'Bản đồ và kỳ quan thiên nhiên thế giới',
      'Những trận đánh tiêu biểu trong lịch sử dân tộc',
      'Lịch sử văn minh nhân loại cho thiếu niên',
      'Địa lý tự nhiên các vùng miền Việt Nam',
      'Di sản văn hóa vật thể Việt Nam',
      'Tìm hiểu biển đảo quê hương',
      'Tóm tắt kiến thức Lịch sử THCS',
      'Tóm tắt kiến thức Địa lý THCS',
      'Chuyện kể về các nhà thám hiểm nổi tiếng',
    ],
    authors: ['Trần Bạch Đằng', 'Nguyễn Khắc Thuần', 'Lê Thông', 'Phạm Hồng Tung', 'Đỗ Thanh Bình', 'Vũ Dương Ninh'],
    publishers: ['NXB Trẻ', 'NXB Giáo dục Việt Nam'],
  },
  {
    category: 'Tin học & Công nghệ',
    shelfPrefix: 'K4',
    titles: [
      'Tự học lập trình Scratch cho học sinh THCS',
      'Thực hành thuật toán cơ bản với Scratch',
      'Khám phá tư duy lập trình Python căn bản',
      'An toàn thông tin và công dân số THCS',
      'Ứng dụng công nghệ thông tin trong học tập',
      'Sáng tạo trò chơi giáo dục bằng Scratch',
      'Kỹ năng tìm kiếm và xử lý thông tin số',
      'Thiết kế bài thuyết trình trực quan hiệu quả',
      'Cẩm nang bồi dưỡng Tin học trẻ THCS',
      'Công nghệ trong đời sống hằng ngày',
      'Làm quen với mạch điện và robot giáo dục',
      'Thực hành bảng tính và biểu đồ cho học sinh',
    ],
    authors: ['Hồ Sĩ Đàm', 'Nguyễn Thanh Thủy', 'Phạm Thế Bảo', 'Lê Minh Hoàng', 'Trần Văn Nam', 'Vũ Quốc Hoàng'],
    publishers: ['NXB Giáo dục Việt Nam', 'NXB Thông tin & Truyền thông'],
  },
  {
    category: 'Ngoại ngữ',
    shelfPrefix: 'K4',
    titles: [
      'Ngữ pháp tiếng Anh căn bản bậc THCS',
      'Từ vựng tiếng Anh theo chủ đề lớp 6–7',
      'Từ vựng tiếng Anh theo chủ đề lớp 8–9',
      'Luyện kỹ năng đọc hiểu tiếng Anh THCS',
      'Luyện nghe nói tiếng Anh giao tiếp học đường',
      'Tuyển tập truyện song ngữ Anh – Việt chọn lọc',
      '300 bài tập trắc nghiệm tiếng Anh THCS',
      'Cẩm nang phát âm tiếng Anh chuẩn cho học sinh',
      'Viết đoạn văn tiếng Anh theo chủ đề THCS',
      'Ôn tập tiếng Anh lớp 9 toàn diện',
      'Thành ngữ tiếng Anh thông dụng qua truyện ngắn',
      'Sổ tay động từ bất quy tắc và cấu trúc câu',
    ],
    authors: ['Mai Lan Hương', 'Nguyễn Thanh Loan', 'Hoàng Văn Vân', 'Trần Thị Minh Phương', 'Lưu Hoằng Trí', 'Đỗ Thu Giang'],
    publishers: ['NXB Đà Nẵng', 'NXB Giáo dục Việt Nam'],
  },
  {
    category: 'Kỹ năng sống',
    shelfPrefix: 'K5',
    titles: [
      'Kỹ năng quản lý thời gian cho học sinh THCS',
      'Phương pháp tự học và ghi chép hiệu quả',
      'Kỹ năng giao tiếp và làm việc nhóm ở trường',
      'Xây dựng thói quen đọc sách mỗi ngày',
      'Ứng xử văn minh trên không gian mạng',
      'Kỹ năng phòng tránh tai nạn thương tích',
      'Tự tin thuyết trình trước lớp',
      'Quản lý cảm xúc tuổi học trò',
      'Kỹ năng giải quyết vấn đề sáng tạo',
      'Sống xanh và tiết kiệm tài nguyên',
      'Rèn luyện tư duy phản biện cho thiếu niên',
      'Hành trang bước vào tuổi trưởng thành',
    ],
    authors: ['Nguyễn Hoàng Khắc Hiếu', 'Huỳnh Văn Sơn', 'Trần Thị Hương', 'Phạm Thị Thúy', 'Lê Văn Thắng', 'Đinh Đoàn'],
    publishers: ['NXB Phụ nữ Việt Nam', 'NXB Trẻ', 'NXB Kim Đồng'],
  },
  {
    category: 'Sách tham khảo THCS',
    shelfPrefix: 'K6',
    titles: [
      'Hướng dẫn học tốt Ngữ văn lớp 6',
      'Hướng dẫn học tốt Ngữ văn lớp 7',
      'Hướng dẫn học tốt Ngữ văn lớp 8',
      'Hướng dẫn học tốt Ngữ văn lớp 9',
      'Cẩm nang viết bài văn nghị luận xã hội THCS',
      'Tuyển tập bài văn cảm thụ văn học chọn lọc',
      'Sổ tay kiến thức trọng tâm các môn THCS',
      'Hướng dẫn làm bài tập Giáo dục công dân THCS',
      'Đề minh họa đánh giá định kỳ Ngữ văn THCS',
      'Bồi dưỡng kỹ năng đọc hiểu văn bản thông tin',
      'Từ điển tiếng Việt phổ thông cho học sinh',
      'Sổ tay hướng dẫn nghiên cứu khoa học kỹ thuật THCS',
    ],
    authors: ['Bùi Mạnh Hùng', 'Nguyễn Minh Thuyết', 'Đỗ Ngọc Thống', 'Trần Đình Sử', 'Phạm Thị Thu Hiền', 'Lê A'],
    publishers: ['NXB Giáo dục Việt Nam', 'NXB Đại học Quốc gia Hà Nội'],
  },
];

const LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Đặng', 'Bùi'];
const MIDDLE_NAMES_MALE = ['Minh', 'Gia', 'Quốc', 'Đức', 'Anh', 'Tuấn', 'Bảo', 'Hữu'];
const MIDDLE_NAMES_FEMALE = ['Ngọc', 'Thảo', 'Phương', 'Khánh', 'Thanh', 'Thùy', 'Gia', 'Hoài'];
const FIRST_NAMES_MALE = ['An', 'Khang', 'Huy', 'Nam', 'Long', 'Dũng', 'Phúc', 'Kiên', 'Quân', 'Bình'];
const FIRST_NAMES_FEMALE = ['Anh', 'Chi', 'Linh', 'Hà', 'Vy', 'Ngân', 'Trang', 'Nhi', 'My', 'Thư'];

const STUDENT_CLASSES: { grade: 6 | 7 | 8 | 9; className: string }[] = [
  { grade: 6, className: '6A1' },
  { grade: 6, className: '6A2' },
  { grade: 7, className: '7A1' },
  { grade: 7, className: '7A2' },
  { grade: 8, className: '8A1' },
  { grade: 8, className: '8A2' },
  { grade: 9, className: '9A1' },
  { grade: 9, className: '9A2' },
];

const TEACHER_SEED_LIST: {
  fullName: string;
  department: string;
  roleTitle: string;
}[] = [
  { fullName: 'Nguyễn Thị Hồng Nhung', department: 'Tổ Ngữ văn', roleTitle: 'Giáo viên Ngữ văn' },
  { fullName: 'Trần Văn Minh Quân', department: 'Tổ Toán – Tin', roleTitle: 'Giáo viên Toán' },
  { fullName: 'Lê Thị Thanh Tâm', department: 'Tổ Khoa học tự nhiên', roleTitle: 'Giáo viên KHTN' },
  { fullName: 'Phạm Quốc Hưng', department: 'Tổ Toán – Tin', roleTitle: 'Giáo viên Tin học' },
  { fullName: 'Hoàng Thị Mai Lan', department: 'Tổ Ngoại ngữ', roleTitle: 'Giáo viên Tiếng Anh' },
  { fullName: 'Vũ Đình Trọng', department: 'Tổ Lịch sử – Địa lý', roleTitle: 'Giáo viên Lịch sử' },
  { fullName: 'Đặng Thị Bích Ngọc', department: 'Tổ Lịch sử – Địa lý', roleTitle: 'Giáo viên Địa lý' },
  { fullName: 'Bùi Xuân Thành', department: 'Tổ Khoa học tự nhiên', roleTitle: 'Giáo viên Vật lý' },
  { fullName: 'Phan Thị Thu Thủy', department: 'Thư viện – Thiết bị', roleTitle: 'Cán bộ thư viện' },
  { fullName: 'Đỗ Mạnh Cường', department: 'Tổ Giáo dục công dân', roleTitle: 'Giáo viên GDCD' },
];

function padNumber(value: number, length: number): string {
  return String(value).padStart(length, '0');
}

function addDaysIso(baseDate: Date, offsetDays: number): string {
  const date = new Date(baseDate.getTime());
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString();
}

function generateBooks(referenceDate: Date): DemoBook[] {
  const books: DemoBook[] = [];
  let index = 1;

  for (const template of BOOK_TEMPLATES) {
    template.titles.forEach((title, titleIdx) => {
      const id = `book-${padNumber(index, 3)}`;
      const code = `SACH-${padNumber(index, 4)}`;
      const author = template.authors[titleIdx % template.authors.length];
      const publisher = template.publishers[titleIdx % template.publishers.length];
      const publishYear = 2018 + (index % 8);
      const shelfRow = String.fromCharCode(65 + (titleIdx % 4));
      const isbn = `978-604-0-${padNumber(10000 + index * 37, 5)}-${index % 10}`;

      books.push({
        id,
        code,
        title,
        author,
        category: template.category,
        publisher,
        publishYear,
        isbn,
        shelfLocation: `${template.shelfPrefix}-${shelfRow}${padNumber((titleIdx % 3) + 1, 2)}`,
        summary: `Tài liệu mô phỏng thuộc nhóm ${template.category}, phục vụ học tập và đọc mở rộng cho học sinh THCS.`,
        createdAt: addDaysIso(referenceDate, -365 + (index % 180)),
      });
      index += 1;
    });
  }

  return books;
}

function generateBookCopies(books: DemoBook[], referenceDate: Date): DemoBookCopy[] {
  const copies: DemoBookCopy[] = [];
  const conditions: BookCopyCondition[] = ['new', 'good', 'good', 'fair', 'worn'];
  let copySeq = 1;

  // 120 books: 110 books get 3 copies (330) + 10 books get 2 copies (20) = exactly 350 copies
  books.forEach((book, bookIdx) => {
    const copiesForBook = bookIdx < 110 ? 3 : 2;
    for (let i = 0; i < copiesForBook; i += 1) {
      const id = `copy-${padNumber(copySeq, 4)}`;
      const copyCode = `BS-${padNumber(copySeq, 4)}`;
      const qrCode = `TVQR-S-${padNumber(copySeq, 4)}`;
      const condition = conditions[(copySeq + i) % conditions.length];

      copies.push({
        id,
        bookId: book.id,
        copyCode,
        qrCode,
        status: 'available',
        condition,
        acquiredAt: addDaysIso(referenceDate, -300 + (copySeq % 200)),
      });
      copySeq += 1;
    }
  });

  return copies;
}

function generateStudents(): DemoStudent[] {
  const students: DemoStudent[] = [];
  let seq = 1;

  for (const cls of STUDENT_CLASSES) {
    for (let i = 0; i < 10; i += 1) {
      const isFemale = (seq + i) % 2 === 0;
      const lastName = LAST_NAMES[(seq + i) % LAST_NAMES.length];
      const middleName = isFemale
        ? MIDDLE_NAMES_FEMALE[seq % MIDDLE_NAMES_FEMALE.length]
        : MIDDLE_NAMES_MALE[seq % MIDDLE_NAMES_MALE.length];
      const firstName = isFemale
        ? FIRST_NAMES_FEMALE[(seq * 3 + i) % FIRST_NAMES_FEMALE.length]
        : FIRST_NAMES_MALE[(seq * 3 + i) % FIRST_NAMES_MALE.length];

      students.push({
        id: `student-${padNumber(seq, 3)}`,
        studentCode: `HS-${padNumber(seq, 4)}`,
        fullName: `${lastName} ${middleName} ${firstName}`,
        grade: cls.grade,
        className: cls.className,
        schoolYear: '2025-2026',
        status: seq === 79 ? 'inactive' : 'active',
      });
      seq += 1;
    }
  }

  return students;
}

function generateTeachers(): DemoTeacher[] {
  return TEACHER_SEED_LIST.map((teacher, idx) => ({
    id: `teacher-${padNumber(idx + 1, 3)}`,
    teacherCode: `GV-${padNumber(idx + 1, 3)}`,
    fullName: teacher.fullName,
    department: teacher.department,
    roleTitle: teacher.roleTitle,
    status: 'active',
  }));
}

function generateLibraryCards(
  students: DemoStudent[],
  teachers: DemoTeacher[],
  referenceDate: Date,
): DemoLibraryCard[] {
  const cards: DemoLibraryCard[] = [];
  let cardSeq = 1;

  // 72 student cards + 8 teacher cards = 80 library cards
  for (let i = 0; i < 72; i += 1) {
    const student = students[i];
    let status: LibraryCardStatus = 'active';
    let expiresAt = addDaysIso(referenceDate, 240);

    if (i === 69 || i === 70) {
      status = 'suspended';
    } else if (i === 71) {
      status = 'expired';
      expiresAt = addDaysIso(referenceDate, -20);
    }

    cards.push({
      id: `card-${padNumber(cardSeq, 3)}`,
      cardCode: `THE-${padNumber(cardSeq, 4)}`,
      qrCode: `TVQR-T-${padNumber(cardSeq, 4)}`,
      holderType: 'student',
      holderId: student.id,
      issuedAt: addDaysIso(referenceDate, -120),
      expiresAt,
      status,
      maxBorrowLimit: 3,
    });
    cardSeq += 1;
  }

  for (let i = 0; i < 8; i += 1) {
    const teacher = teachers[i];
    cards.push({
      id: `card-${padNumber(cardSeq, 3)}`,
      cardCode: `THE-${padNumber(cardSeq, 4)}`,
      qrCode: `TVQR-T-${padNumber(cardSeq, 4)}`,
      holderType: 'teacher',
      holderId: teacher.id,
      issuedAt: addDaysIso(referenceDate, -180),
      expiresAt: addDaysIso(referenceDate, 300),
      status: 'active',
      maxBorrowLimit: 5,
    });
    cardSeq += 1;
  }

  return cards;
}

function generateLoansAndSyncCopies(
  copies: DemoBookCopy[],
  cards: DemoLibraryCard[],
  referenceDate: Date,
): { loans: DemoLoan[]; loanItems: DemoLoanItem[] } {
  const loans: DemoLoan[] = [];
  const loanItems: DemoLoanItem[] = [];

  // Active cards eligible for seed loans: student cards 0..68 (69 cards) & teacher cards 72..79 (8 cards)
  const activeCards = cards.filter((card) => card.status === 'active');

  let loanSeq = 1;
  let itemSeq = 1;
  let copyCursor = 0;

  const createLoanRecord = (
    card: DemoLibraryCard,
    status: LoanStatus,
    borrowedOffsetDays: number,
    dueOffsetDays: number,
    returnedOffsetDays: number | null,
    itemCount: number,
    note?: string,
  ) => {
    const loanId = `loan-${padNumber(loanSeq, 3)}`;
    const loanCode = `PM-${padNumber(loanSeq, 4)}`;
    const borrowedAt = addDaysIso(referenceDate, borrowedOffsetDays);
    const dueAt = addDaysIso(referenceDate, dueOffsetDays);
    const returnedAt =
      returnedOffsetDays !== null ? addDaysIso(referenceDate, returnedOffsetDays) : null;

    loans.push({
      id: loanId,
      loanCode,
      cardId: card.id,
      borrowerType: card.holderType,
      borrowerId: card.holderId,
      borrowedAt,
      dueAt,
      returnedAt,
      status,
      note,
    });

    const itemStatus: LoanItemStatus =
      status === 'returned' ? 'returned' : status === 'overdue' ? 'overdue' : 'borrowed';

    for (let k = 0; k < itemCount; k += 1) {
      const copy = copies[copyCursor];
      copyCursor += 1;

      if (status !== 'returned') {
        copy.status = 'borrowed';
      }

      loanItems.push({
        id: `loan-item-${padNumber(itemSeq, 4)}`,
        loanId,
        copyId: copy.id,
        bookId: copy.bookId,
        borrowedAt,
        dueAt,
        returnedAt,
        status: itemStatus,
        returnCondition: status === 'returned' ? copy.condition : undefined,
      });
      itemSeq += 1;
    }

    loanSeq += 1;
  };

  // 1. 21 returned loans (historical transactions across students and teachers)
  for (let i = 0; i < 21; i += 1) {
    const card = activeCards[i % activeCards.length];
    const borrowedOffset = -55 + i * 2;
    const dueOffset = borrowedOffset + 14;
    const returnedOffset = borrowedOffset + 7 + (i % 6);
    const itemCount = i % 3 === 0 ? 2 : 1;
    createLoanRecord(card, 'returned', borrowedOffset, dueOffset, returnedOffset, itemCount);
  }

  // 2. 14 active (on-time) loans
  for (let i = 0; i < 14; i += 1) {
    const card = activeCards[(25 + i) % activeCards.length];
    const borrowedOffset = -(i % 7) - 1;
    const dueOffset = 14 + borrowedOffset;
    const itemCount = i % 4 === 0 ? 2 : 1;
    createLoanRecord(
      card,
      'active',
      borrowedOffset,
      dueOffset,
      null,
      itemCount,
      i % 5 === 0 ? 'Mượn phục vụ học tập trên lớp' : undefined,
    );
  }

  // 3. 10 overdue loans
  for (let i = 0; i < 10; i += 1) {
    const card = activeCards[(45 + i) % activeCards.length];
    const borrowedOffset = -28 + i;
    const dueOffset = borrowedOffset + 14; // strictly in the past (-14..-5 days)
    const itemCount = i % 3 === 0 ? 2 : 1;
    createLoanRecord(
      card,
      'overdue',
      borrowedOffset,
      dueOffset,
      null,
      itemCount,
      'Đã quá hạn trả, cần nhắc bạn đọc',
    );
  }

  // Set realistic non-available statuses on a few unborrowed copies at the tail of the catalog
  const tailStart = copies.length - 12;
  const nonAvailableStatuses: { status: BookCopyStatus; note: string }[] = [
    { status: 'damaged', note: 'Bìa sách bị rách gáy, chờ đóng lại' },
    { status: 'damaged', note: 'Quăn mép nhiều trang' },
    { status: 'damaged', note: 'Tem QR bị mờ, cần in lại' },
    { status: 'damaged', note: 'Trang mục lục bị rời' },
    { status: 'maintenance', note: 'Đang bảo quản và bọc bìa mới' },
    { status: 'maintenance', note: 'Đang kiểm kê bổ sung nhãn QR' },
    { status: 'maintenance', note: 'Đang sửa gáy sách' },
    { status: 'maintenance', note: 'Đang vệ sinh và phân loại lại kệ' },
    { status: 'lost', note: 'Ghi nhận thất lạc khi kiểm kê mẫu' },
    { status: 'lost', note: 'Chưa tìm thấy trên kệ khi đối chiếu' },
  ];

  nonAvailableStatuses.forEach((entry, idx) => {
    const targetCopy = copies[tailStart + idx];
    if (targetCopy && targetCopy.status === 'available') {
      targetCopy.status = entry.status;
      targetCopy.note = entry.note;
    }
  });

  return { loans, loanItems };
}

export function createSeedDataset(referenceDate: Date = new Date()): DemoDataset {
  const books = generateBooks(referenceDate);
  const bookCopies = generateBookCopies(books, referenceDate);
  const students = generateStudents();
  const teachers = generateTeachers();
  const libraryCards = generateLibraryCards(students, teachers, referenceDate);
  const { loans, loanItems } = generateLoansAndSyncCopies(bookCopies, libraryCards, referenceDate);

  const nowIso = referenceDate.toISOString();

  return {
    namespace: DEMO_STORAGE_NAMESPACE,
    schemaVersion: DEMO_SCHEMA_VERSION,
    seededAt: nowIso,
    updatedAt: nowIso,
    books,
    bookCopies,
    students,
    teachers,
    libraryCards,
    loans,
    loanItems,
  };
}

export { BOOK_CATEGORIES };
