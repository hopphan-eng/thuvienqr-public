import { useMemo, useState } from 'react';
import { CalendarClock, Undo2 } from 'lucide-react';
import { resolveEffectiveLoanStatus, type DemoDataset } from '../../demo';
import { formatDateVi, getBorrowerSummary, getDaysOverdue } from './demoLabels';

interface OverdueTabProps {
  dataset: DemoDataset;
  onQuickReturnLoan: (loanId: string) => void;
}

type OverdueBucket = 'all' | '1-7' | '8-14' | '15+';
type BorrowerFilter = 'all' | 'student' | 'teacher';

export function OverdueTab({ dataset, onQuickReturnLoan }: OverdueTabProps) {
  const [bucket, setBucket] = useState<OverdueBucket>('all');
  const [borrowerFilter, setBorrowerFilter] = useState<BorrowerFilter>('all');

  const bookMap = useMemo(
    () => new Map(dataset.books.map((book) => [book.id, book])),
    [dataset.books],
  );
  const copyMap = useMemo(
    () => new Map(dataset.bookCopies.map((copy) => [copy.id, copy])),
    [dataset.bookCopies],
  );

  const overdueRecords = useMemo(() => {
    const now = new Date();
    return dataset.loans
      .filter((loan) => resolveEffectiveLoanStatus(loan, now) === 'overdue')
      .map((loan) => {
        const daysOverdue = getDaysOverdue(loan.dueAt, now);
        const borrower = getBorrowerSummary(dataset, loan.borrowerType, loan.borrowerId);
        const card = dataset.libraryCards.find((c) => c.id === loan.cardId);
        const unreturnedItems = dataset.loanItems.filter(
          (item) => item.loanId === loan.id && item.returnedAt === null,
        );
        return { loan, daysOverdue, borrower, card, unreturnedItems };
      })
      .filter((entry) => {
        if (borrowerFilter !== 'all' && entry.loan.borrowerType !== borrowerFilter) {
          return false;
        }
        if (bucket === '1-7') return entry.daysOverdue <= 7;
        if (bucket === '8-14') return entry.daysOverdue >= 8 && entry.daysOverdue <= 14;
        if (bucket === '15+') return entry.daysOverdue >= 15;
        return true;
      })
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [dataset, bucket, borrowerFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Theo dõi sách quá hạn</h1>
        <p className="mt-1 text-sm text-slate-600">
          Danh sách các phiếu mượn đã quá ngày hẹn trả, tính số ngày quá hạn và hỗ trợ chuyển nhanh
          sang bước trả sách.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'Tất cả mức quá hạn' },
              { id: '1-7', label: 'Quá hạn 1–7 ngày' },
              { id: '8-14', label: 'Quá hạn 8–14 ngày' },
              { id: '15+', label: 'Quá hạn trên 14 ngày' },
            ] as { id: OverdueBucket; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setBucket(item.id)}
              className={[
                'cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors',
                bucket === item.id
                  ? 'bg-rose-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-700',
              ].join(' ')}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Lọc theo nhóm bạn đọc"
          value={borrowerFilter}
          onChange={(e) => setBorrowerFilter(e.target.value as BorrowerFilter)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="all">Tất cả bạn đọc</option>
          <option value="student">Chỉ học sinh</option>
          <option value="teacher">Chỉ giáo viên</option>
        </select>
      </div>

      {/* List */}
      <div className="space-y-3">
        {overdueRecords.map(({ loan, daysOverdue, borrower, card, unreturnedItems }) => (
          <div
            key={loan.id}
            className="rounded-2xl border border-rose-100 bg-white p-5 shadow-xs transition-colors hover:border-rose-200"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-700">{loan.loanCode}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    Quá hạn {daysOverdue} ngày
                  </span>
                  {card && (
                    <span className="font-mono text-xs text-slate-500">Thẻ: {card.cardCode}</span>
                  )}
                </div>
                <p className="text-base font-bold text-slate-900">{borrower.name}</p>
                <p className="text-xs text-slate-500">
                  {borrower.subLabel} • Ngày mượn: {formatDateVi(loan.borrowedAt)} • Hạn trả:{' '}
                  <strong className="text-rose-700">{formatDateVi(loan.dueAt)}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onQuickReturnLoan(loan.id)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xử lý trả sách
              </button>
            </div>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-slate-600">
                Sách chưa trả ({unreturnedItems.length} cuốn):
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {unreturnedItems.map((item) => {
                  const copy = copyMap.get(item.copyId);
                  const book = bookMap.get(item.bookId);
                  return (
                    <span
                      key={item.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                    >
                      <strong className="font-mono text-blue-700">{copy?.copyCode}</strong> —{' '}
                      {book?.title ?? item.bookId}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ))}

        {overdueRecords.length === 0 && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center text-sm text-emerald-900">
            Không có phiếu quá hạn nào thuộc bộ lọc hiện tại.
          </div>
        )}
      </div>
    </div>
  );
}
