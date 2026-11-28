import type {
  BookAvailabilitySummary,
  BookCategory,
  BookSearchFilter,
  CopyStatusCounts,
  DemoBook,
  DemoBookCopy,
  DemoDataset,
  DemoLibraryCard,
  DemoLoan,
  DemoLoanItem,
  DemoStudent,
  DemoTeacher,
  LibraryStatistics,
  LoanStatus,
  LoanStatusCounts,
} from '../types/library';

export function normalizeVietnameseText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

export function getBookCategories(dataset: DemoDataset): BookCategory[] {
  const unique = new Set<BookCategory>();
  for (const book of dataset.books) {
    unique.add(book.category);
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b, 'vi'));
}

export function getBookCopiesByBookId(dataset: DemoDataset, bookId: string): DemoBookCopy[] {
  return dataset.bookCopies.filter((copy) => copy.bookId === bookId);
}

export function findCopyByCodeOrQr(
  dataset: DemoDataset,
  codeOrQr: string,
): DemoBookCopy | undefined {
  const normalized = normalizeVietnameseText(codeOrQr);
  if (!normalized) return undefined;

  return dataset.bookCopies.find(
    (copy) =>
      normalizeVietnameseText(copy.copyCode) === normalized ||
      normalizeVietnameseText(copy.qrCode) === normalized ||
      normalizeVietnameseText(copy.id) === normalized,
  );
}

export function getActiveLoanItemForCopy(
  dataset: DemoDataset,
  copyId: string,
): DemoLoanItem | undefined {
  return dataset.loanItems.find((item) => item.copyId === copyId && item.returnedAt === null);
}

export function isCopyAvailable(dataset: DemoDataset, copyId: string): boolean {
  const copy = dataset.bookCopies.find((item) => item.id === copyId);
  if (!copy || copy.status !== 'available') {
    return false;
  }

  return !getActiveLoanItemForCopy(dataset, copyId);
}

export function getBookAvailabilitySummary(
  dataset: DemoDataset,
  bookId: string,
): BookAvailabilitySummary {
  const copies = getBookCopiesByBookId(dataset, bookId);
  let available = 0;
  let borrowed = 0;
  let unavailable = 0;

  for (const copy of copies) {
    if (copy.status === 'available' && !getActiveLoanItemForCopy(dataset, copy.id)) {
      available += 1;
    } else if (copy.status === 'borrowed') {
      borrowed += 1;
    } else {
      unavailable += 1;
    }
  }

  return {
    bookId,
    total: copies.length,
    available,
    borrowed,
    unavailable,
  };
}

export function searchBooks(
  dataset: DemoDataset,
  filter: BookSearchFilter = {},
): DemoBook[] {
  const normalizedQuery = filter.query ? normalizeVietnameseText(filter.query) : '';

  return dataset.books.filter((book) => {
    if (filter.category && filter.category !== 'all' && book.category !== filter.category) {
      return false;
    }

    if (typeof filter.publishYear === 'number' && book.publishYear !== filter.publishYear) {
      return false;
    }

    if (filter.availability && filter.availability !== 'all') {
      const summary = getBookAvailabilitySummary(dataset, book.id);
      if (filter.availability === 'available' && summary.available === 0) {
        return false;
      }
      if (filter.availability === 'unavailable' && summary.available > 0) {
        return false;
      }
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeVietnameseText(
      `${book.code} ${book.title} ${book.author} ${book.category} ${book.publisher} ${book.isbn}`,
    );
    return haystack.includes(normalizedQuery);
  });
}

export function searchStudents(
  dataset: DemoDataset,
  options: { query?: string; grade?: 6 | 7 | 8 | 9; className?: string } = {},
): DemoStudent[] {
  const normalizedQuery = options.query ? normalizeVietnameseText(options.query) : '';

  return dataset.students.filter((student) => {
    if (options.grade && student.grade !== options.grade) {
      return false;
    }
    if (options.className && student.className !== options.className) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeVietnameseText(
      `${student.studentCode} ${student.fullName} ${student.className}`,
    );
    return haystack.includes(normalizedQuery);
  });
}

export function searchTeachers(
  dataset: DemoDataset,
  options: { query?: string; department?: string } = {},
): DemoTeacher[] {
  const normalizedQuery = options.query ? normalizeVietnameseText(options.query) : '';

  return dataset.teachers.filter((teacher) => {
    if (options.department && teacher.department !== options.department) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeVietnameseText(
      `${teacher.teacherCode} ${teacher.fullName} ${teacher.department} ${teacher.roleTitle}`,
    );
    return haystack.includes(normalizedQuery);
  });
}

export function findLibraryCardByCodeOrQr(
  dataset: DemoDataset,
  codeOrQr: string,
): DemoLibraryCard | undefined {
  const normalized = normalizeVietnameseText(codeOrQr);
  if (!normalized) return undefined;

  return dataset.libraryCards.find(
    (card) =>
      normalizeVietnameseText(card.cardCode) === normalized ||
      normalizeVietnameseText(card.qrCode) === normalized ||
      normalizeVietnameseText(card.id) === normalized,
  );
}

export interface CardHolderDetails {
  card: DemoLibraryCard;
  holder: DemoStudent | DemoTeacher | null;
  activeBorrowedItemCount: number;
  overdueLoanCount: number;
}

export function resolveEffectiveLoanStatus(
  loan: DemoLoan,
  referenceDate: Date = new Date(),
): LoanStatus {
  if (loan.returnedAt !== null || loan.status === 'returned') {
    return 'returned';
  }

  const dueTimestamp = Date.parse(loan.dueAt);
  if (!Number.isNaN(dueTimestamp) && dueTimestamp < referenceDate.getTime()) {
    return 'overdue';
  }

  return 'active';
}

export function getCardHolderDetails(
  dataset: DemoDataset,
  cardId: string,
  referenceDate: Date = new Date(),
): CardHolderDetails | null {
  const card = dataset.libraryCards.find((item) => item.id === cardId);
  if (!card) return null;

  const holder =
    card.holderType === 'student'
      ? (dataset.students.find((student) => student.id === card.holderId) ?? null)
      : (dataset.teachers.find((teacher) => teacher.id === card.holderId) ?? null);

  const cardLoans = dataset.loans.filter((loan) => loan.cardId === card.id);
  const unreturnedLoanIds = new Set(
    cardLoans.filter((loan) => loan.returnedAt === null).map((loan) => loan.id),
  );

  const activeBorrowedItemCount = dataset.loanItems.filter(
    (item) => unreturnedLoanIds.has(item.loanId) && item.returnedAt === null,
  ).length;

  const overdueLoanCount = cardLoans.filter(
    (loan) => resolveEffectiveLoanStatus(loan, referenceDate) === 'overdue',
  ).length;

  return {
    card,
    holder,
    activeBorrowedItemCount,
    overdueLoanCount,
  };
}

export function getCopyStatusCounts(dataset: DemoDataset): CopyStatusCounts {
  const counts: CopyStatusCounts = {
    total: dataset.bookCopies.length,
    available: 0,
    borrowed: 0,
    damaged: 0,
    lost: 0,
    maintenance: 0,
  };

  for (const copy of dataset.bookCopies) {
    counts[copy.status] += 1;
  }

  return counts;
}

export function getLoanStatusCounts(
  dataset: DemoDataset,
  referenceDate: Date = new Date(),
): LoanStatusCounts {
  const counts: LoanStatusCounts = {
    total: dataset.loans.length,
    active: 0,
    returned: 0,
    overdue: 0,
  };

  for (const loan of dataset.loans) {
    const effectiveStatus = resolveEffectiveLoanStatus(loan, referenceDate);
    counts[effectiveStatus] += 1;
  }

  return counts;
}

export function getLibraryStatistics(
  dataset: DemoDataset,
  referenceDate: Date = new Date(),
): LibraryStatistics {
  let activeCards = 0;
  let suspendedCards = 0;
  let expiredCards = 0;

  for (const card of dataset.libraryCards) {
    if (card.status === 'active') activeCards += 1;
    else if (card.status === 'suspended') suspendedCards += 1;
    else if (card.status === 'expired') expiredCards += 1;
  }

  return {
    totalBooks: dataset.books.length,
    totalStudents: dataset.students.length,
    totalTeachers: dataset.teachers.length,
    totalCards: dataset.libraryCards.length,
    activeCards,
    suspendedCards,
    expiredCards,
    copies: getCopyStatusCounts(dataset),
    loans: getLoanStatusCounts(dataset, referenceDate),
  };
}
