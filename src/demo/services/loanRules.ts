import type {
  BookCopyCondition,
  BorrowValidationInput,
  DemoDataset,
  ReturnValidationInput,
  ValidationIssue,
  ValidationResult,
} from '../types/library';
import { getCardHolderDetails, isCopyAvailable } from './libraryQueries';

const VALID_CONDITIONS: ReadonlySet<BookCopyCondition> = new Set([
  'new',
  'good',
  'fair',
  'worn',
]);

function isValidIsoDate(value: string): boolean {
  if (!value || typeof value !== 'string') return false;
  return !Number.isNaN(Date.parse(value));
}

export function validateBorrowRequest(
  dataset: DemoDataset,
  input: BorrowValidationInput,
  referenceDate: Date = new Date(),
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isValidIsoDate(input.borrowedAt)) {
    issues.push({
      code: 'INVALID_BORROW_DATE',
      field: 'borrowedAt',
      message: 'Ngày mượn không hợp lệ.',
    });
  }

  if (!isValidIsoDate(input.dueAt)) {
    issues.push({
      code: 'INVALID_DUE_DATE',
      field: 'dueAt',
      message: 'Ngày hẹn trả không hợp lệ.',
    });
  }

  if (
    isValidIsoDate(input.borrowedAt) &&
    isValidIsoDate(input.dueAt) &&
    Date.parse(input.dueAt) <= Date.parse(input.borrowedAt)
  ) {
    issues.push({
      code: 'DUE_BEFORE_BORROW',
      field: 'dueAt',
      message: 'Ngày hẹn trả phải sau ngày mượn.',
    });
  }

  const cardDetails = getCardHolderDetails(dataset, input.cardId, referenceDate);
  if (!cardDetails) {
    issues.push({
      code: 'CARD_NOT_FOUND',
      field: 'cardId',
      message: 'Không tìm thấy thẻ thư viện.',
    });
  } else {
    const { card, holder, activeBorrowedItemCount, overdueLoanCount } = cardDetails;

    if (card.status !== 'active') {
      issues.push({
        code: 'CARD_NOT_ACTIVE',
        field: 'cardId',
        message: `Thẻ thư viện hiện không ở trạng thái hoạt động (${card.status}).`,
      });
    }

    if (isValidIsoDate(card.expiresAt) && Date.parse(card.expiresAt) < referenceDate.getTime()) {
      issues.push({
        code: 'CARD_EXPIRED',
        field: 'cardId',
        message: 'Thẻ thư viện đã hết hạn sử dụng.',
      });
    }

    if (!holder) {
      issues.push({
        code: 'HOLDER_NOT_FOUND',
        field: 'cardId',
        message: 'Không tìm thấy thông tin bạn đọc gắn với thẻ thư viện.',
      });
    } else if (holder.status !== 'active') {
      issues.push({
        code: 'HOLDER_INACTIVE',
        field: 'cardId',
        message: 'Tài khoản bạn đọc hiện không ở trạng thái hoạt động.',
      });
    }

    if (!input.allowBorrowWithOverdue && overdueLoanCount > 0) {
      issues.push({
        code: 'BORROWER_HAS_OVERDUE',
        field: 'cardId',
        message: `Bạn đọc hiện có ${overdueLoanCount} phiếu mượn quá hạn chưa trả.`,
      });
    }

    if (activeBorrowedItemCount + input.copyIds.length > card.maxBorrowLimit) {
      issues.push({
        code: 'BORROW_LIMIT_EXCEEDED',
        field: 'copyIds',
        message: `Vượt quá hạn mức mượn tối đa (${card.maxBorrowLimit} cuốn/thẻ).`,
      });
    }
  }

  if (!Array.isArray(input.copyIds) || input.copyIds.length === 0) {
    issues.push({
      code: 'EMPTY_COPY_LIST',
      field: 'copyIds',
      message: 'Vui lòng chọn ít nhất một bản sao sách để mượn.',
    });
  } else {
    const seen = new Set<string>();
    for (const copyId of input.copyIds) {
      if (seen.has(copyId)) {
        issues.push({
          code: 'DUPLICATE_COPY_ID',
          field: 'copyIds',
          message: `Bản sao sách ${copyId} bị trùng trong cùng một phiếu mượn.`,
        });
        continue;
      }
      seen.add(copyId);

      const copy = dataset.bookCopies.find((item) => item.id === copyId);
      if (!copy) {
        issues.push({
          code: 'COPY_NOT_FOUND',
          field: 'copyIds',
          message: `Không tìm thấy bản sao sách với mã ${copyId}.`,
        });
      } else if (!isCopyAvailable(dataset, copyId)) {
        issues.push({
          code: 'COPY_UNAVAILABLE',
          field: 'copyIds',
          message: `Bản sao sách ${copy.copyCode} hiện không sẵn sàng để cho mượn (${copy.status}).`,
        });
      }
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function validateReturnRequest(
  dataset: DemoDataset,
  input: ReturnValidationInput,
): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!isValidIsoDate(input.returnedAt)) {
    issues.push({
      code: 'INVALID_RETURN_DATE',
      field: 'returnedAt',
      message: 'Ngày trả sách không hợp lệ.',
    });
  }

  if (input.returnCondition && !VALID_CONDITIONS.has(input.returnCondition)) {
    issues.push({
      code: 'INVALID_RETURN_CONDITION',
      field: 'returnCondition',
      message: 'Tình trạng sách khi trả không hợp lệ.',
    });
  }

  const loan = dataset.loans.find((item) => item.id === input.loanId);
  if (!loan) {
    issues.push({
      code: 'LOAN_NOT_FOUND',
      field: 'loanId',
      message: 'Không tìm thấy phiếu mượn cần trả.',
    });
    return { valid: false, issues };
  }

  if (loan.returnedAt !== null || loan.status === 'returned') {
    issues.push({
      code: 'LOAN_ALREADY_RETURNED',
      field: 'loanId',
      message: `Phiếu mượn ${loan.loanCode} đã được hoàn trả trước đó.`,
    });
  }

  if (
    isValidIsoDate(input.returnedAt) &&
    isValidIsoDate(loan.borrowedAt) &&
    Date.parse(input.returnedAt) < Date.parse(loan.borrowedAt)
  ) {
    issues.push({
      code: 'RETURN_BEFORE_BORROW',
      field: 'returnedAt',
      message: 'Ngày trả không thể sớm hơn ngày mượn.',
    });
  }

  const loanItems = dataset.loanItems.filter((item) => item.loanId === loan.id);
  const unreturnedCopyIds = new Set(
    loanItems.filter((item) => item.returnedAt === null).map((item) => item.copyId),
  );

  if (input.copyIds && input.copyIds.length > 0) {
    for (const copyId of input.copyIds) {
      if (!unreturnedCopyIds.has(copyId)) {
        issues.push({
          code: 'COPY_NOT_IN_ACTIVE_LOAN',
          field: 'copyIds',
          message: `Bản sao ${copyId} không nằm trong danh sách chưa trả của phiếu ${loan.loanCode}.`,
        });
      }
    }
  } else if (unreturnedCopyIds.size === 0 && loan.status !== 'returned') {
    issues.push({
      code: 'NO_UNRETURNED_ITEMS',
      field: 'loanId',
      message: 'Phiếu mượn không còn bản sao sách nào chưa trả.',
    });
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

export function validateDatasetIntegrity(dataset: DemoDataset): ValidationResult {
  const issues: ValidationIssue[] = [];

  const bookIds = new Set(dataset.books.map((book) => book.id));
  const studentIds = new Set(dataset.students.map((student) => student.id));
  const teacherIds = new Set(dataset.teachers.map((teacher) => teacher.id));
  const cardIds = new Set(dataset.libraryCards.map((card) => card.id));
  const copyMap = new Map(dataset.bookCopies.map((copy) => [copy.id, copy]));
  const loanMap = new Map(dataset.loans.map((loan) => [loan.id, loan]));

  const seenCopyQrs = new Set<string>();
  for (const copy of dataset.bookCopies) {
    if (!bookIds.has(copy.bookId)) {
      issues.push({
        code: 'ORPHAN_COPY_BOOK',
        message: `Bản sao ${copy.copyCode} trỏ tới đầu sách không tồn tại (${copy.bookId}).`,
      });
    }
    if (seenCopyQrs.has(copy.qrCode)) {
      issues.push({
        code: 'DUPLICATE_COPY_QR',
        message: `Trùng mã QR bản sao sách: ${copy.qrCode}.`,
      });
    }
    seenCopyQrs.add(copy.qrCode);
  }

  const seenCardQrs = new Set<string>();
  for (const card of dataset.libraryCards) {
    const holderExists =
      card.holderType === 'student'
        ? studentIds.has(card.holderId)
        : teacherIds.has(card.holderId);
    if (!holderExists) {
      issues.push({
        code: 'ORPHAN_CARD_HOLDER',
        message: `Thẻ ${card.cardCode} trỏ tới bạn đọc không tồn tại (${card.holderId}).`,
      });
    }
    if (seenCardQrs.has(card.qrCode)) {
      issues.push({
        code: 'DUPLICATE_CARD_QR',
        message: `Trùng mã QR thẻ thư viện: ${card.qrCode}.`,
      });
    }
    seenCardQrs.add(card.qrCode);
  }

  for (const loan of dataset.loans) {
    if (!cardIds.has(loan.cardId)) {
      issues.push({
        code: 'ORPHAN_LOAN_CARD',
        message: `Phiếu mượn ${loan.loanCode} trỏ tới thẻ không tồn tại (${loan.cardId}).`,
      });
    }
  }

  const activeBorrowedCopyIds = new Set<string>();
  for (const item of dataset.loanItems) {
    if (!loanMap.has(item.loanId)) {
      issues.push({
        code: 'ORPHAN_LOAN_ITEM_LOAN',
        message: `Chi tiết mượn ${item.id} trỏ tới phiếu không tồn tại (${item.loanId}).`,
      });
    }
    const copy = copyMap.get(item.copyId);
    if (!copy) {
      issues.push({
        code: 'ORPHAN_LOAN_ITEM_COPY',
        message: `Chi tiết mượn ${item.id} trỏ tới bản sao không tồn tại (${item.copyId}).`,
      });
      continue;
    }

    if (item.returnedAt === null) {
      if (activeBorrowedCopyIds.has(item.copyId)) {
        issues.push({
          code: 'DOUBLE_BORROWED_COPY',
          message: `Bản sao ${copy.copyCode} đang nằm trong nhiều hơn một phiếu mượn chưa trả.`,
        });
      }
      activeBorrowedCopyIds.add(item.copyId);

      if (copy.status !== 'borrowed') {
        issues.push({
          code: 'COPY_STATUS_MISMATCH',
          message: `Bản sao ${copy.copyCode} đang được mượn nhưng trạng thái bản sao là ${copy.status}.`,
        });
      }
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
