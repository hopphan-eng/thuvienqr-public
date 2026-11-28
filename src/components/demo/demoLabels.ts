import type {
  BookCopyCondition,
  BookCopyStatus,
  DemoDataset,
  LibraryCardStatus,
  LoanStatus,
} from '../../demo';

export type DemoTabId =
  | 'dashboard'
  | 'books'
  | 'members'
  | 'borrow'
  | 'return'
  | 'overdue'
  | 'qr'
  | 'reports';

export interface DemoNotice {
  type: 'success' | 'warning' | 'error';
  title: string;
  message: string;
}

export const COPY_STATUS_META: Record<
  BookCopyStatus,
  { label: string; badgeClass: string; barClass: string }
> = {
  available: {
    label: 'Sẵn sàng',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    barClass: 'bg-emerald-500',
  },
  borrowed: {
    label: 'Đang mượn',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
    barClass: 'bg-blue-600',
  },
  damaged: {
    label: 'Hư hỏng',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    barClass: 'bg-amber-500',
  },
  maintenance: {
    label: 'Bảo trì',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
    barClass: 'bg-sky-500',
  },
  lost: {
    label: 'Thất lạc',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
    barClass: 'bg-rose-500',
  },
};

export const CONDITION_LABELS: Record<BookCopyCondition, string> = {
  new: 'Mới',
  good: 'Tốt',
  fair: 'Khá',
  worn: 'Cũ / Đã qua sử dụng nhiều',
};

export const CARD_STATUS_META: Record<
  LibraryCardStatus,
  { label: string; badgeClass: string }
> = {
  active: {
    label: 'Đang hoạt động',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  suspended: {
    label: 'Tạm khóa',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  expired: {
    label: 'Hết hạn',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
};

export const LOAN_STATUS_META: Record<
  LoanStatus,
  { label: string; badgeClass: string; barClass: string }
> = {
  active: {
    label: 'Đang mượn',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
    barClass: 'bg-blue-600',
  },
  returned: {
    label: 'Đã trả',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    barClass: 'bg-emerald-500',
  },
  overdue: {
    label: 'Quá hạn',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
    barClass: 'bg-rose-500',
  },
};

export function formatDateVi(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed);
}

export function getDaysOverdue(dueAt: string, referenceDate: Date = new Date()): number {
  const diffMs = referenceDate.getTime() - Date.parse(dueAt);
  if (Number.isNaN(diffMs) || diffMs <= 0) return 0;
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function getBorrowerSummary(
  dataset: DemoDataset,
  borrowerType: 'student' | 'teacher',
  borrowerId: string,
): { name: string; code: string; subLabel: string } {
  if (borrowerType === 'student') {
    const student = dataset.students.find((s) => s.id === borrowerId);
    if (student) {
      return {
        name: student.fullName,
        code: student.studentCode,
        subLabel: `Học sinh • Lớp ${student.className}`,
      };
    }
  } else {
    const teacher = dataset.teachers.find((t) => t.id === borrowerId);
    if (teacher) {
      return {
        name: teacher.fullName,
        code: teacher.teacherCode,
        subLabel: `Giáo viên • ${teacher.department}`,
      };
    }
  }
  return { name: 'Không rõ bạn đọc', code: borrowerId, subLabel: '—' };
}
