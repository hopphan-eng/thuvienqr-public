import { describe, expect, it } from 'vitest';
import {
  clearDemoDataset,
  createBorrowTransaction,
  createSeedDataset,
  DEMO_SCHEMA_VERSION,
  DEMO_STORAGE_NAMESPACE,
  findCopyByCodeOrQr,
  findLibraryCardByCodeOrQr,
  getBookAvailabilitySummary,
  getBookCategories,
  getBookCopiesByBookId,
  getCardHolderDetails,
  getCopyStatusCounts,
  getLibraryStatistics,
  getLoanStatusCounts,
  initDemoDataset,
  isCopyAvailable,
  isLocalStorageAvailable,
  isValidDemoDataset,
  loadDemoDataset,
  processReturnTransaction,
  resetDemoDataset,
  saveDemoDataset,
  searchBooks,
  searchStudents,
  searchTeachers,
  validateBorrowRequest,
  validateDatasetIntegrity,
  validateReturnRequest,
  type StorageLike,
} from '../index';

class MemoryStorage implements StorageLike {
  private readonly store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  keys(): string[] {
    return Array.from(this.store.keys());
  }
}

const FIXED_DATE = new Date('2026-11-28T08:00:00.000Z');

describe('1. Khởi tạo dữ liệu mẫu (Seed Dataset)', () => {
  it('tạo đủ số lượng thực thể theo yêu cầu và toàn vẹn quan hệ dữ liệu', () => {
    const dataset = createSeedDataset(FIXED_DATE);

    expect(dataset.namespace).toBe(DEMO_STORAGE_NAMESPACE);
    expect(dataset.schemaVersion).toBe(DEMO_SCHEMA_VERSION);
    expect(dataset.books).toHaveLength(120);
    expect(dataset.bookCopies).toHaveLength(350);
    expect(dataset.students).toHaveLength(80);
    expect(dataset.teachers).toHaveLength(10);
    expect(dataset.libraryCards).toHaveLength(80);
    expect(dataset.loans).toHaveLength(45);
    expect(dataset.loanItems.length).toBeGreaterThanOrEqual(45);

    const categories = getBookCategories(dataset);
    expect(categories.length).toBe(10);

    const integrity = validateDatasetIntegrity(dataset);
    expect(integrity.valid).toBe(true);
    expect(integrity.issues).toHaveLength(0);
  });

  it('có đầy đủ giao dịch đã trả, đang mượn và quá hạn cùng đa dạng tình trạng sách', () => {
    const dataset = createSeedDataset(FIXED_DATE);
    const loanCounts = getLoanStatusCounts(dataset, FIXED_DATE);
    const copyCounts = getCopyStatusCounts(dataset);

    expect(loanCounts.returned).toBeGreaterThan(0);
    expect(loanCounts.active).toBeGreaterThan(0);
    expect(loanCounts.overdue).toBeGreaterThan(0);
    expect(loanCounts.returned + loanCounts.active + loanCounts.overdue).toBe(45);

    expect(copyCounts.available).toBeGreaterThan(0);
    expect(copyCounts.borrowed).toBeGreaterThan(0);
    expect(copyCounts.damaged).toBeGreaterThan(0);
    expect(copyCounts.maintenance).toBeGreaterThan(0);
    expect(copyCounts.lost).toBeGreaterThan(0);
    expect(
      copyCounts.available +
        copyCounts.borrowed +
        copyCounts.damaged +
        copyCounts.lost +
        copyCounts.maintenance,
    ).toBe(350);
  });
});

describe('2. Đọc, ghi và khôi phục an toàn localStorage', () => {
  it('tự động khởi tạo dữ liệu mẫu lần đầu và đọc lại đúng dữ liệu đã lưu', () => {
    const storage = new MemoryStorage();
    const initial = initDemoDataset(storage, FIXED_DATE);

    expect(storage.getItem(DEMO_STORAGE_NAMESPACE)).not.toBeNull();
    expect(initial.books).toHaveLength(120);

    const modified = {
      ...initial,
      books: initial.books.map((book, idx) =>
        idx === 0 ? { ...book, title: 'Dế Mèn phiêu lưu ký (Bản thử nghiệm)' } : book,
      ),
    };
    saveDemoDataset(modified, storage, new Date('2026-11-29T08:00:00.000Z'));

    const reloaded = loadDemoDataset(storage, FIXED_DATE);
    expect(reloaded.books[0].title).toBe('Dế Mèn phiêu lưu ký (Bản thử nghiệm)');
  });

  it('tự động phục hồi an toàn khi dữ liệu trong localStorage bị lỗi JSON hoặc sai phiên bản', () => {
    const storage = new MemoryStorage();
    storage.setItem(DEMO_STORAGE_NAMESPACE, '{invalid-json');

    const recoveredFromBrokenJson = loadDemoDataset(storage, FIXED_DATE);
    expect(isValidDemoDataset(recoveredFromBrokenJson)).toBe(true);
    expect(recoveredFromBrokenJson.books).toHaveLength(120);

    storage.setItem(
      DEMO_STORAGE_NAMESPACE,
      JSON.stringify({
        ...recoveredFromBrokenJson,
        schemaVersion: 999,
      }),
    );

    const recoveredFromWrongVersion = loadDemoDataset(storage, FIXED_DATE);
    expect(recoveredFromWrongVersion.schemaVersion).toBe(DEMO_SCHEMA_VERSION);
    expect(recoveredFromWrongVersion.books).toHaveLength(120);
  });

  it('từ chối ghi khi dữ liệu đầu vào không hợp lệ', () => {
    const storage = new MemoryStorage();
    expect(() =>
      saveDemoDataset({ invalid: true } as unknown as ReturnType<typeof createSeedDataset>, storage),
    ).toThrow();
  });
});

describe('3. Đặt lại dữ liệu trải nghiệm (Reset)', () => {
  it('khôi phục toàn bộ dữ liệu về trạng thái mẫu ban đầu sau khi bị chỉnh sửa', () => {
    const storage = new MemoryStorage();
    const dataset = initDemoDataset(storage, FIXED_DATE);

    const mutated = {
      ...dataset,
      loans: dataset.loans.slice(0, 5),
      loanItems: dataset.loanItems.slice(0, 5),
    };
    saveDemoDataset(mutated, storage, FIXED_DATE);
    expect(loadDemoDataset(storage, FIXED_DATE).loans).toHaveLength(5);

    const reset = resetDemoDataset(storage, FIXED_DATE);
    expect(reset.loans).toHaveLength(45);
    expect(reset.books).toHaveLength(120);
    expect(reset.bookCopies).toHaveLength(350);
  });
});

describe('4. Tìm kiếm, lọc và tra cứu dữ liệu', () => {
  const dataset = createSeedDataset(FIXED_DATE);

  it('tìm kiếm sách không phân biệt dấu tiếng Việt và lọc theo thể loại / tình trạng', () => {
    const byDiacriticFree = searchBooks(dataset, { query: 'de men phieu luu' });
    expect(byDiacriticFree.length).toBeGreaterThanOrEqual(1);
    expect(byDiacriticFree[0].title).toContain('Dế Mèn');

    const byCategory = searchBooks(dataset, { category: 'Tin học & Công nghệ' });
    expect(byCategory).toHaveLength(12);
    expect(byCategory.every((book) => book.category === 'Tin học & Công nghệ')).toBe(true);

    const availableOnly = searchBooks(dataset, { availability: 'available' });
    expect(availableOnly.length).toBeGreaterThan(0);
    for (const book of availableOnly.slice(0, 10)) {
      expect(getBookAvailabilitySummary(dataset, book.id).available).toBeGreaterThan(0);
    }
  });

  it('tra cứu bản sao sách theo mã hoặc QR và kiểm tra tình trạng sẵn sàng', () => {
    const firstBook = dataset.books[0];
    const copies = getBookCopiesByBookId(dataset, firstBook.id);
    expect(copies.length).toBeGreaterThanOrEqual(2);

    const foundByQr = findCopyByCodeOrQr(dataset, copies[0].qrCode);
    expect(foundByQr?.id).toBe(copies[0].id);

    const availableCopy = dataset.bookCopies.find((copy) => copy.status === 'available');
    const borrowedCopy = dataset.bookCopies.find((copy) => copy.status === 'borrowed');
    expect(availableCopy).toBeDefined();
    expect(borrowedCopy).toBeDefined();
    expect(isCopyAvailable(dataset, availableCopy!.id)).toBe(true);
    expect(isCopyAvailable(dataset, borrowedCopy!.id)).toBe(false);
  });

  it('tra cứu học sinh, giáo viên và thông tin thẻ thư viện', () => {
    const grade6Students = searchStudents(dataset, { grade: 6 });
    expect(grade6Students).toHaveLength(20);

    const class8A1 = searchStudents(dataset, { className: '8A1' });
    expect(class8A1).toHaveLength(10);

    const itTeachers = searchTeachers(dataset, { query: 'tin hoc' });
    expect(itTeachers.length).toBeGreaterThanOrEqual(1);

    const sampleCard = dataset.libraryCards[0];
    const foundCard = findLibraryCardByCodeOrQr(dataset, sampleCard.qrCode);
    expect(foundCard?.id).toBe(sampleCard.id);

    const holderDetails = getCardHolderDetails(dataset, sampleCard.id, FIXED_DATE);
    expect(holderDetails?.holder).not.toBeNull();
    expect(holderDetails?.card.id).toBe(sampleCard.id);
  });
});

describe('5. Tính toán thống kê thư viện', () => {
  it('tính chính xác tổng số sách, bản sao, thẻ và biến động quá hạn theo ngày tham chiếu', () => {
    const dataset = createSeedDataset(FIXED_DATE);
    const stats = getLibraryStatistics(dataset, FIXED_DATE);

    expect(stats.totalBooks).toBe(120);
    expect(stats.totalStudents).toBe(80);
    expect(stats.totalTeachers).toBe(10);
    expect(stats.totalCards).toBe(80);
    expect(stats.activeCards + stats.suspendedCards + stats.expiredCards).toBe(80);
    expect(stats.copies.total).toBe(350);
    expect(stats.loans.total).toBe(45);

    // Nếu dời ngày tham chiếu về tương lai 30 ngày, các phiếu đang mượn chưa trả phải chuyển thành quá hạn
    const futureDate = new Date('2026-12-28T08:00:00.000Z');
    const futureLoanCounts = getLoanStatusCounts(dataset, futureDate);
    expect(futureLoanCounts.active).toBe(0);
    expect(futureLoanCounts.overdue).toBe(stats.loans.active + stats.loans.overdue);
  });
});

describe('6. Kiểm tra quy tắc nghiệp vụ mượn / trả', () => {
  const dataset = createSeedDataset(FIXED_DATE);

  it('chấp nhận yêu cầu mượn hợp lệ với thẻ hoạt động và bản sao sẵn sàng', () => {
    const cleanActiveCard = dataset.libraryCards.find((card) => {
      const details = getCardHolderDetails(dataset, card.id, FIXED_DATE);
      return (
        card.status === 'active' &&
        details !== null &&
        details.activeBorrowedItemCount === 0 &&
        details.overdueLoanCount === 0
      );
    });
    const availableCopy = dataset.bookCopies.find((copy) => isCopyAvailable(dataset, copy.id));

    expect(cleanActiveCard).toBeDefined();
    expect(availableCopy).toBeDefined();

    const result = validateBorrowRequest(
      dataset,
      {
        cardId: cleanActiveCard!.id,
        copyIds: [availableCopy!.id],
        borrowedAt: '2026-11-28T08:00:00.000Z',
        dueAt: '2026-12-12T08:00:00.000Z',
      },
      FIXED_DATE,
    );

    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('từ chối mượn khi thẻ bị khóa/hết hạn, sách đang mượn, quá hạn mức hoặc ngày hẹn trả sai', () => {
    const suspendedCard = dataset.libraryCards.find((card) => card.status === 'suspended');
    const expiredCard = dataset.libraryCards.find((card) => card.status === 'expired');
    const borrowedCopy = dataset.bookCopies.find((copy) => copy.status === 'borrowed');
    const availableCopies = dataset.bookCopies
      .filter((copy) => isCopyAvailable(dataset, copy.id))
      .slice(0, 4);

    const suspendedCheck = validateBorrowRequest(
      dataset,
      {
        cardId: suspendedCard!.id,
        copyIds: [borrowedCopy!.id],
        borrowedAt: '2026-11-28T08:00:00.000Z',
        dueAt: '2026-11-20T08:00:00.000Z',
      },
      FIXED_DATE,
    );
    expect(suspendedCheck.valid).toBe(false);
    const codes = suspendedCheck.issues.map((issue) => issue.code);
    expect(codes).toContain('CARD_NOT_ACTIVE');
    expect(codes).toContain('COPY_UNAVAILABLE');
    expect(codes).toContain('DUE_BEFORE_BORROW');

    const expiredAndLimitCheck = validateBorrowRequest(
      dataset,
      {
        cardId: expiredCard!.id,
        copyIds: availableCopies.map((copy) => copy.id),
        borrowedAt: '2026-11-28T08:00:00.000Z',
        dueAt: '2026-12-10T08:00:00.000Z',
      },
      FIXED_DATE,
    );
    expect(expiredAndLimitCheck.valid).toBe(false);
    const expiredCodes = expiredAndLimitCheck.issues.map((issue) => issue.code);
    expect(expiredCodes).toContain('CARD_EXPIRED');
    expect(expiredCodes).toContain('BORROW_LIMIT_EXCEEDED');
  });

  it('kiểm tra tính hợp lệ của yêu cầu trả sách', () => {
    const activeLoan = dataset.loans.find((loan) => loan.status === 'active');
    const returnedLoan = dataset.loans.find((loan) => loan.status === 'returned');

    const validReturn = validateReturnRequest(dataset, {
      loanId: activeLoan!.id,
      returnedAt: '2026-11-28T09:00:00.000Z',
      returnCondition: 'good',
    });
    expect(validReturn.valid).toBe(true);

    const duplicateReturn = validateReturnRequest(dataset, {
      loanId: returnedLoan!.id,
      returnedAt: '2026-11-28T09:00:00.000Z',
    });
    expect(duplicateReturn.valid).toBe(false);
    expect(duplicateReturn.issues.map((issue) => issue.code)).toContain('LOAN_ALREADY_RETURNED');
  });
});

describe('7. Tính độc lập của namespace demo', () => {
  it('chỉ thao tác trên khóa thuvienqr_public_demo_v1 và không ảnh hưởng khóa khác trong localStorage', () => {
    const storage = new MemoryStorage();
    storage.setItem('other_app_settings', '{"theme":"light"}');
    storage.setItem('eduthcs_cache_v1', 'preserve-me');

    initDemoDataset(storage, FIXED_DATE);
    resetDemoDataset(storage, FIXED_DATE);
    clearDemoDataset(storage);

    expect(storage.getItem(DEMO_STORAGE_NAMESPACE)).toBeNull();
    expect(storage.getItem('other_app_settings')).toBe('{"theme":"light"}');
    expect(storage.getItem('eduthcs_cache_v1')).toBe('preserve-me');
    expect(storage.keys()).toEqual(['other_app_settings', 'eduthcs_cache_v1']);
  });
});

describe('8. Thực thi nghiệp vụ mượn, trả, lưu trữ sau tải lại và đặt lại', () => {
  it('thực hiện mượn hợp lệ, lưu localStorage, đọc lại nhất quán và trả sách thành công', () => {
    const storage = new MemoryStorage();
    const initial = initDemoDataset(storage, FIXED_DATE);

    const eligibleCard = initial.libraryCards.find((card) => {
      const details = getCardHolderDetails(initial, card.id, FIXED_DATE);
      return (
        card.status === 'active' &&
        details !== null &&
        details.activeBorrowedItemCount === 0 &&
        details.overdueLoanCount === 0
      );
    });
    const availableCopies = initial.bookCopies
      .filter((copy) => isCopyAvailable(initial, copy.id))
      .slice(0, 2);

    expect(eligibleCard).toBeDefined();
    expect(availableCopies).toHaveLength(2);

    const borrowResult = createBorrowTransaction(
      initial,
      {
        cardId: eligibleCard!.id,
        copyIds: availableCopies.map((copy) => copy.id),
        borrowedAt: '2026-11-28T08:00:00.000Z',
        dueAt: '2026-12-12T08:00:00.000Z',
      },
      'Mượn kiểm thử Giai đoạn 4',
      FIXED_DATE,
    );

    expect(borrowResult.ok).toBe(true);
    expect(borrowResult.loan).toBeDefined();
    expect(borrowResult.dataset.loans).toHaveLength(46);
    expect(validateDatasetIntegrity(borrowResult.dataset).valid).toBe(true);
    expect(isCopyAvailable(borrowResult.dataset, availableCopies[0].id)).toBe(false);

    // Giả lập lưu & tải lại trang
    saveDemoDataset(borrowResult.dataset, storage, FIXED_DATE);
    const reloadedAfterBorrow = loadDemoDataset(storage, FIXED_DATE);
    expect(reloadedAfterBorrow.loans).toHaveLength(46);
    expect(
      reloadedAfterBorrow.bookCopies.find((copy) => copy.id === availableCopies[0].id)?.status,
    ).toBe('borrowed');

    // Trả 1 cuốn trước (trả từng phần)
    const partialReturn = processReturnTransaction(
      reloadedAfterBorrow,
      {
        loanId: borrowResult.loan!.id,
        copyIds: [availableCopies[0].id],
        returnedAt: '2026-12-01T08:00:00.000Z',
        returnCondition: 'fair',
      },
      FIXED_DATE,
    );
    expect(partialReturn.ok).toBe(true);
    expect(partialReturn.loan?.status).toBe('active');
    expect(isCopyAvailable(partialReturn.dataset, availableCopies[0].id)).toBe(true);
    expect(isCopyAvailable(partialReturn.dataset, availableCopies[1].id)).toBe(false);
    expect(validateDatasetIntegrity(partialReturn.dataset).valid).toBe(true);

    // Trả nốt cuốn còn lại -> phiếu chuyển sang returned
    const finalReturn = processReturnTransaction(
      partialReturn.dataset,
      {
        loanId: borrowResult.loan!.id,
        copyIds: [availableCopies[1].id],
        returnedAt: '2026-12-02T08:00:00.000Z',
        returnCondition: 'good',
      },
      FIXED_DATE,
    );
    expect(finalReturn.ok).toBe(true);
    expect(finalReturn.loan?.status).toBe('returned');
    expect(isCopyAvailable(finalReturn.dataset, availableCopies[1].id)).toBe(true);
    expect(validateDatasetIntegrity(finalReturn.dataset).valid).toBe(true);

    // Đặt lại dữ liệu về trạng thái mẫu ban đầu
    saveDemoDataset(finalReturn.dataset, storage, FIXED_DATE);
    const reset = resetDemoDataset(storage, FIXED_DATE);
    expect(reset.loans).toHaveLength(45);
    expect(validateDatasetIntegrity(reset).valid).toBe(true);
  });

  it('từ chối giao dịch mượn không hợp lệ và giữ nguyên dữ liệu', () => {
    const initial = createSeedDataset(FIXED_DATE);
    const suspendedCard = initial.libraryCards.find((card) => card.status === 'suspended');
    const availableCopy = initial.bookCopies.find((copy) => isCopyAvailable(initial, copy.id));

    const rejected = createBorrowTransaction(
      initial,
      {
        cardId: suspendedCard!.id,
        copyIds: [availableCopy!.id],
        borrowedAt: '2026-11-28T08:00:00.000Z',
        dueAt: '2026-12-12T08:00:00.000Z',
      },
      undefined,
      FIXED_DATE,
    );

    expect(rejected.ok).toBe(false);
    expect(rejected.issues.length).toBeGreaterThan(0);
    expect(rejected.dataset).toBe(initial);
  });

  it('hoạt động an toàn không sập khi trình duyệt chặn hoặc lỗi localStorage', () => {
    const blockedStorage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError: localStorage is blocked');
      },
      setItem: () => {
        throw new Error('QuotaExceededError: storage blocked');
      },
      removeItem: () => {
        throw new Error('SecurityError: storage blocked');
      },
    };

    expect(isLocalStorageAvailable(blockedStorage)).toBe(false);

    const initialized = initDemoDataset(blockedStorage, FIXED_DATE);
    expect(initialized.books).toHaveLength(120);
    expect(initialized.loans).toHaveLength(45);

    const saved = saveDemoDataset(initialized, blockedStorage, FIXED_DATE);
    expect(saved.books).toHaveLength(120);

    expect(() => clearDemoDataset(blockedStorage)).not.toThrow();
  });
});
