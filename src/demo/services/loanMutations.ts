import type {
  BorrowValidationInput,
  DemoBookCopy,
  DemoDataset,
  DemoLoan,
  DemoLoanItem,
  ReturnValidationInput,
  ValidationIssue,
} from '../types/library';
import { validateBorrowRequest, validateReturnRequest } from './loanRules';

export interface BorrowMutationResult {
  ok: boolean;
  issues: ValidationIssue[];
  dataset: DemoDataset;
  loan?: DemoLoan;
  loanItems?: DemoLoanItem[];
}

export interface ReturnMutationResult {
  ok: boolean;
  issues: ValidationIssue[];
  dataset: DemoDataset;
  loan?: DemoLoan;
  returnedCopyIds?: string[];
}

function getNextSequence(ids: string[], prefix: string): number {
  let max = 0;
  for (const id of ids) {
    if (id.startsWith(prefix)) {
      const parsed = Number.parseInt(id.slice(prefix.length), 10);
      if (!Number.isNaN(parsed) && parsed > max) {
        max = parsed;
      }
    }
  }
  return max + 1;
}

function padNumber(value: number, length: number): string {
  return String(value).padStart(length, '0');
}

export function createBorrowTransaction(
  dataset: DemoDataset,
  input: BorrowValidationInput,
  note?: string,
  referenceDate: Date = new Date(),
): BorrowMutationResult {
  const validation = validateBorrowRequest(dataset, input, referenceDate);
  if (!validation.valid) {
    return {
      ok: false,
      issues: validation.issues,
      dataset,
    };
  }

  const card = dataset.libraryCards.find((item) => item.id === input.cardId)!;
  const nextLoanSeq = getNextSequence(
    dataset.loans.map((loan) => loan.id),
    'loan-',
  );
  const nextItemStartSeq = getNextSequence(
    dataset.loanItems.map((item) => item.id),
    'loan-item-',
  );

  const loanId = `loan-${padNumber(nextLoanSeq, 3)}`;
  const loanCode = `PM-${padNumber(nextLoanSeq, 4)}`;

  const newLoan: DemoLoan = {
    id: loanId,
    loanCode,
    cardId: card.id,
    borrowerType: card.holderType,
    borrowerId: card.holderId,
    borrowedAt: input.borrowedAt,
    dueAt: input.dueAt,
    returnedAt: null,
    status: 'active',
    note: note?.trim() ? note.trim() : undefined,
  };

  const copyIdSet = new Set(input.copyIds);
  const copyMap = new Map(dataset.bookCopies.map((copy) => [copy.id, copy]));

  const newItems: DemoLoanItem[] = input.copyIds.map((copyId, idx) => {
    const copy = copyMap.get(copyId)!;
    return {
      id: `loan-item-${padNumber(nextItemStartSeq + idx, 4)}`,
      loanId,
      copyId: copy.id,
      bookId: copy.bookId,
      borrowedAt: input.borrowedAt,
      dueAt: input.dueAt,
      returnedAt: null,
      status: 'borrowed',
    };
  });

  const updatedCopies: DemoBookCopy[] = dataset.bookCopies.map((copy) =>
    copyIdSet.has(copy.id) ? { ...copy, status: 'borrowed' } : copy,
  );

  const nextDataset: DemoDataset = {
    ...dataset,
    updatedAt: referenceDate.toISOString(),
    bookCopies: updatedCopies,
    loans: [newLoan, ...dataset.loans],
    loanItems: [...newItems, ...dataset.loanItems],
  };

  return {
    ok: true,
    issues: [],
    dataset: nextDataset,
    loan: newLoan,
    loanItems: newItems,
  };
}

export function processReturnTransaction(
  dataset: DemoDataset,
  input: ReturnValidationInput,
  referenceDate: Date = new Date(),
): ReturnMutationResult {
  const validation = validateReturnRequest(dataset, input);
  if (!validation.valid) {
    return {
      ok: false,
      issues: validation.issues,
      dataset,
    };
  }

  const loanItemsForLoan = dataset.loanItems.filter((item) => item.loanId === input.loanId);
  const unreturnedIds = loanItemsForLoan
    .filter((item) => item.returnedAt === null)
    .map((item) => item.copyId);

  const targetCopyIds =
    input.copyIds && input.copyIds.length > 0 ? input.copyIds : unreturnedIds;
  const targetCopySet = new Set(targetCopyIds);

  const updatedLoanItems: DemoLoanItem[] = dataset.loanItems.map((item) => {
    if (item.loanId === input.loanId && targetCopySet.has(item.copyId) && item.returnedAt === null) {
      return {
        ...item,
        returnedAt: input.returnedAt,
        status: 'returned',
        returnCondition: input.returnCondition ?? item.returnCondition,
      };
    }
    return item;
  });

  const stillUnreturnedForLoan = updatedLoanItems.some(
    (item) => item.loanId === input.loanId && item.returnedAt === null,
  );

  const updatedCopies: DemoBookCopy[] = dataset.bookCopies.map((copy) => {
    if (!targetCopySet.has(copy.id)) {
      return copy;
    }
    return {
      ...copy,
      status: 'available',
      condition: input.returnCondition ?? copy.condition,
    };
  });

  let updatedLoan: DemoLoan | undefined;
  const updatedLoans: DemoLoan[] = dataset.loans.map((loan) => {
    if (loan.id !== input.loanId) {
      return loan;
    }
    updatedLoan = stillUnreturnedForLoan
      ? loan
      : {
          ...loan,
          returnedAt: input.returnedAt,
          status: 'returned',
        };
    return updatedLoan;
  });

  const nextDataset: DemoDataset = {
    ...dataset,
    updatedAt: referenceDate.toISOString(),
    bookCopies: updatedCopies,
    loans: updatedLoans,
    loanItems: updatedLoanItems,
  };

  return {
    ok: true,
    issues: [],
    dataset: nextDataset,
    loan: updatedLoan,
    returnedCopyIds: targetCopyIds,
  };
}
