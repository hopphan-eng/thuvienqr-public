import { createSeedDataset } from '../data/seedDataset';
import {
  DEMO_SCHEMA_VERSION,
  DEMO_STORAGE_NAMESPACE,
  type DemoDataset,
} from '../types/library';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage
    ) {
      return globalThis.localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

export function isLocalStorageAvailable(storage?: StorageLike | null): boolean {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) return false;

  const probeKey = `${DEMO_STORAGE_NAMESPACE}__probe`;
  try {
    targetStorage.setItem(probeKey, '1');
    const readBack = targetStorage.getItem(probeKey);
    targetStorage.removeItem(probeKey);
    return readBack === '1';
  } catch {
    return false;
  }
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidDemoDataset(data: unknown): data is DemoDataset {
  if (!isObjectRecord(data)) return false;

  if (data.namespace !== DEMO_STORAGE_NAMESPACE) return false;
  if (data.schemaVersion !== DEMO_SCHEMA_VERSION) return false;
  if (!isNonEmptyString(data.seededAt) || !isNonEmptyString(data.updatedAt)) return false;

  const requiredArrays = [
    'books',
    'bookCopies',
    'students',
    'teachers',
    'libraryCards',
    'loans',
    'loanItems',
  ] as const;

  for (const key of requiredArrays) {
    if (!Array.isArray(data[key])) return false;
  }

  const books = data.books as unknown[];
  const bookCopies = data.bookCopies as unknown[];
  const libraryCards = data.libraryCards as unknown[];

  for (const book of books) {
    if (!isObjectRecord(book) || !isNonEmptyString(book.id) || !isNonEmptyString(book.title)) {
      return false;
    }
  }

  for (const copy of bookCopies) {
    if (
      !isObjectRecord(copy) ||
      !isNonEmptyString(copy.id) ||
      !isNonEmptyString(copy.bookId) ||
      !isNonEmptyString(copy.qrCode)
    ) {
      return false;
    }
  }

  for (const card of libraryCards) {
    if (
      !isObjectRecord(card) ||
      !isNonEmptyString(card.id) ||
      !isNonEmptyString(card.holderId) ||
      !isNonEmptyString(card.qrCode)
    ) {
      return false;
    }
  }

  return true;
}

export function readRawDemoDataset(storage?: StorageLike | null): DemoDataset | null {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) return null;

  try {
    const raw = targetStorage.getItem(DEMO_STORAGE_NAMESPACE);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isValidDemoDataset(parsed)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function saveDemoDataset(
  dataset: DemoDataset,
  storage?: StorageLike | null,
  referenceDate: Date = new Date(),
): DemoDataset {
  if (!isValidDemoDataset(dataset)) {
    throw new Error('Dữ liệu trải nghiệm không hợp lệ, không thể lưu vào localStorage.');
  }

  const updatedDataset: DemoDataset = {
    ...dataset,
    namespace: DEMO_STORAGE_NAMESPACE,
    schemaVersion: DEMO_SCHEMA_VERSION,
    updatedAt: referenceDate.toISOString(),
  };

  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (targetStorage) {
    try {
      targetStorage.setItem(DEMO_STORAGE_NAMESPACE, JSON.stringify(updatedDataset));
    } catch {
      // Nếu trình duyệt chặn hoặc đầy localStorage, vẫn trả về dataset hợp lệ ở chế độ bộ nhớ tạm
    }
  }

  return updatedDataset;
}

export function initDemoDataset(
  storage?: StorageLike | null,
  referenceDate: Date = new Date(),
): DemoDataset {
  const existing = readRawDemoDataset(storage);
  if (existing) {
    return existing;
  }

  const freshDataset = createSeedDataset(referenceDate);
  return saveDemoDataset(freshDataset, storage, referenceDate);
}

export function loadDemoDataset(
  storage?: StorageLike | null,
  referenceDate: Date = new Date(),
): DemoDataset {
  return initDemoDataset(storage, referenceDate);
}

export function resetDemoDataset(
  storage?: StorageLike | null,
  referenceDate: Date = new Date(),
): DemoDataset {
  const freshDataset = createSeedDataset(referenceDate);
  return saveDemoDataset(freshDataset, storage, referenceDate);
}

export function clearDemoDataset(storage?: StorageLike | null): void {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (targetStorage) {
    try {
      targetStorage.removeItem(DEMO_STORAGE_NAMESPACE);
    } catch {
      // Bỏ qua an toàn khi localStorage bị chặn
    }
  }
}
