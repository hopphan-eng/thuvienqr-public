export const DEMO_STORAGE_NAMESPACE = 'thuvienqr_public_demo_v1' as const;
export const DEMO_SCHEMA_VERSION = 1 as const;

export type BookCategory =
  | 'Văn học thiếu nhi'
  | 'Văn học Việt Nam'
  | 'Văn học nước ngoài'
  | 'Toán học'
  | 'Khoa học tự nhiên'
  | 'Lịch sử & Địa lý'
  | 'Tin học & Công nghệ'
  | 'Ngoại ngữ'
  | 'Kỹ năng sống'
  | 'Sách tham khảo THCS';

export type BookCopyStatus =
  | 'available'
  | 'borrowed'
  | 'damaged'
  | 'lost'
  | 'maintenance';

export type BookCopyCondition = 'new' | 'good' | 'fair' | 'worn';

export type MemberStatus = 'active' | 'inactive';

export type LibraryCardStatus = 'active' | 'suspended' | 'expired';

export type BorrowerType = 'student' | 'teacher';

export type LoanStatus = 'active' | 'returned' | 'overdue';

export type LoanItemStatus = 'borrowed' | 'returned' | 'overdue';

export interface DemoBook {
  id: string;
  code: string;
  title: string;
  author: string;
  category: BookCategory;
  publisher: string;
  publishYear: number;
  isbn: string;
  shelfLocation: string;
  summary: string;
  createdAt: string;
}

export interface DemoBookCopy {
  id: string;
  bookId: string;
  copyCode: string;
  qrCode: string;
  status: BookCopyStatus;
  condition: BookCopyCondition;
  acquiredAt: string;
  note?: string;
}

export interface DemoStudent {
  id: string;
  studentCode: string;
  fullName: string;
  grade: 6 | 7 | 8 | 9;
  className: string;
  schoolYear: string;
  status: MemberStatus;
}

export interface DemoTeacher {
  id: string;
  teacherCode: string;
  fullName: string;
  department: string;
  roleTitle: string;
  status: MemberStatus;
}

export interface DemoLibraryCard {
  id: string;
  cardCode: string;
  qrCode: string;
  holderType: BorrowerType;
  holderId: string;
  issuedAt: string;
  expiresAt: string;
  status: LibraryCardStatus;
  maxBorrowLimit: number;
}

export interface DemoLoan {
  id: string;
  loanCode: string;
  cardId: string;
  borrowerType: BorrowerType;
  borrowerId: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt: string | null;
  status: LoanStatus;
  note?: string;
}

export interface DemoLoanItem {
  id: string;
  loanId: string;
  copyId: string;
  bookId: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt: string | null;
  status: LoanItemStatus;
  returnCondition?: BookCopyCondition;
}

export interface DemoDataset {
  namespace: typeof DEMO_STORAGE_NAMESPACE;
  schemaVersion: typeof DEMO_SCHEMA_VERSION;
  seededAt: string;
  updatedAt: string;
  books: DemoBook[];
  bookCopies: DemoBookCopy[];
  students: DemoStudent[];
  teachers: DemoTeacher[];
  libraryCards: DemoLibraryCard[];
  loans: DemoLoan[];
  loanItems: DemoLoanItem[];
}

export interface BookSearchFilter {
  query?: string;
  category?: BookCategory | 'all';
  availability?: 'all' | 'available' | 'unavailable';
  publishYear?: number;
}

export interface BookAvailabilitySummary {
  bookId: string;
  total: number;
  available: number;
  borrowed: number;
  unavailable: number;
}

export interface CopyStatusCounts {
  total: number;
  available: number;
  borrowed: number;
  damaged: number;
  lost: number;
  maintenance: number;
}

export interface LoanStatusCounts {
  total: number;
  active: number;
  returned: number;
  overdue: number;
}

export interface LibraryStatistics {
  totalBooks: number;
  totalStudents: number;
  totalTeachers: number;
  totalCards: number;
  activeCards: number;
  suspendedCards: number;
  expiredCards: number;
  copies: CopyStatusCounts;
  loans: LoanStatusCounts;
}

export interface ValidationIssue {
  code: string;
  field?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface BorrowValidationInput {
  cardId: string;
  copyIds: string[];
  borrowedAt: string;
  dueAt: string;
  allowBorrowWithOverdue?: boolean;
}

export interface ReturnValidationInput {
  loanId: string;
  copyIds?: string[];
  returnedAt: string;
  returnCondition?: BookCopyCondition;
}
