import { useMemo, useState } from 'react';
import { CheckCircle2, Search, Undo2 } from 'lucide-react';
import {
  normalizeVietnameseText,
  processReturnTransaction,
  resolveEffectiveLoanStatus,
  type BookCopyCondition,
  type DemoDataset,
} from '../../demo';
import {
  CONDITION_LABELS,
  formatDateVi,
  getBorrowerSummary,
  LOAN_STATUS_META,
  type DemoNotice,
} from './demoLabels';

interface ReturnTabProps {
  dataset: DemoDataset;
  initialLoanId?: string | null;
  onUpdateDataset: (next: DemoDataset) => void;
  onNotify: (notice: DemoNotice) => void;
}

export function ReturnTab({
  dataset,
  initialLoanId,
  onUpdateDataset,
  onNotify,
}: ReturnTabProps) {
  const [query, setQuery] = useState('');
  const [selectedLoanId, setSelectedLoanId] = useState<string>(initialLoanId ?? '');
  const [selectedCopyIds, setSelectedCopyIds] = useState<string[]>([]);
  const [returnCondition, setReturnCondition] = useState<BookCopyCondition>('good');

  const bookMap = useMemo(
    () => new Map(dataset.books.map((book) => [book.id, book])),
    [dataset.books],
  );
  const copyMap = useMemo(
    () => new Map(dataset.bookCopies.map((copy) => [copy.id, copy])),
    [dataset.bookCopies],
  );

  const openLoans = useMemo(() => {
    const q = normalizeVietnameseText(query);
    return dataset.loans
      .filter((loan) => loan.returnedAt === null && loan.status !== 'returned')
      .filter((loan) => {
        if (!q) return true;
        const borrower = getBorrowerSummary(dataset, loan.borrowerType, loan.borrowerId);
        const card = dataset.libraryCards.find((c) => c.id === loan.cardId);
        const loanCopies = dataset.loanItems
          .filter((item) => item.loanId === loan.id)
          .map((item) => copyMap.get(item.copyId)?.copyCode ?? '')
          .join(' ');
        const haystack = normalizeVietnameseText(
          `${loan.loanCode} ${borrower.name} ${borrower.code} ${card?.cardCode ?? ''} ${loanCopies}`,
        );
        return haystack.includes(q);
      });
  }, [dataset, query, copyMap]);

  const activeLoan =
    openLoans.find((loan) => loan.id === selectedLoanId) ?? openLoans[0] ?? null;

  const unreturnedItems = useMemo(() => {
    if (!activeLoan) return [];
    return dataset.loanItems.filter(
      (item) => item.loanId === activeLoan.id && item.returnedAt === null,
    );
  }, [dataset.loanItems, activeLoan]);

  const handleSelectLoan = (loanId: string) => {
    setSelectedLoanId(loanId);
    setSelectedCopyIds([]);
  };

  const toggleCopy = (copyId: string) => {
    setSelectedCopyIds((prev) =>
      prev.includes(copyId) ? prev.filter((id) => id !== copyId) : [...prev, copyId],
    );
  };

  const handleConfirmReturn = () => {
    if (!activeLoan) return;

    const targetCopies =
      selectedCopyIds.length > 0
        ? selectedCopyIds
        : unreturnedItems.map((item) => item.copyId);

    const now = new Date();
    const result = processReturnTransaction(
      dataset,
      {
        loanId: activeLoan.id,
        copyIds: targetCopies,
        returnedAt: now.toISOString(),
        returnCondition,
      },
      now,
    );

    if (!result.ok) {
      onNotify({
        type: 'error',
        title: 'Không thể xác nhận trả sách',
        message: result.issues[0]?.message ?? 'Vui lòng kiểm tra lại phiếu mượn.',
      });
      return;
    }

    onUpdateDataset(result.dataset);
    setSelectedCopyIds([]);
    onNotify({
      type: 'success',
      title: `Đã xác nhận trả sách cho phiếu ${activeLoan.loanCode}`,
      message:
        result.loan?.status === 'returned'
          ? `Đã hoàn trả đủ ${result.returnedCopyIds?.length ?? 0} cuốn và đóng phiếu mượn.`
          : `Đã trả ${result.returnedCopyIds?.length ?? 0} cuốn; phiếu vẫn còn sách chưa trả.`,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Trả sách (Mô phỏng)</h1>
        <p className="mt-1 text-sm text-slate-600">
          Tra cứu phiếu đang mượn hoặc quá hạn, chọn bản sao cần trả, ghi nhận tình trạng sách và
          xác nhận hoàn trả.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Open Loans List */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-6">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm mã phiếu (PM-...), tên bạn đọc, mã thẻ, mã bản sao..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <p className="mt-3 text-xs font-medium text-slate-500">
            Có <strong className="text-slate-900">{openLoans.length}</strong> phiếu đang chờ trả
          </p>

          <div className="mt-3 max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {openLoans.map((loan) => {
              const borrower = getBorrowerSummary(dataset, loan.borrowerType, loan.borrowerId);
              const effectiveStatus = resolveEffectiveLoanStatus(loan);
              const statusMeta = LOAN_STATUS_META[effectiveStatus];
              const remaining = dataset.loanItems.filter(
                (item) => item.loanId === loan.id && item.returnedAt === null,
              ).length;
              const isSelected = activeLoan?.id === loan.id;

              return (
                <button
                  key={loan.id}
                  type="button"
                  onClick={() => handleSelectLoan(loan.id)}
                  className={[
                    'flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all',
                    isSelected
                      ? 'border-blue-500 bg-blue-50/80 ring-1 ring-blue-200'
                      : 'border-slate-200/80 bg-white hover:border-blue-200',
                  ].join(' ')}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-700">
                        {loan.loanCode}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{borrower.name}</p>
                    <p className="text-xs text-slate-500">{borrower.subLabel}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-slate-800">{remaining} cuốn chưa trả</p>
                    <p className="mt-0.5 text-slate-500">Hạn: {formatDateVi(loan.dueAt)}</p>
                  </div>
                </button>
              );
            })}

            {openLoans.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                Không có phiếu mượn nào đang chờ trả.
              </p>
            )}
          </div>
        </div>

        {/* Selected Loan Return Panel */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs xl:col-span-6">
          {activeLoan ? (
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-700">
                    Phiếu {activeLoan.loanCode}
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    {getBorrowerSummary(dataset, activeLoan.borrowerType, activeLoan.borrowerId).name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ngày mượn: {formatDateVi(activeLoan.borrowedAt)} • Hạn trả:{' '}
                    {formatDateVi(activeLoan.dueAt)}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Undo2 className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-700">
                  Các bản sao chưa trả ({unreturnedItems.length} cuốn) — có thể chọn từng cuốn hoặc
                  trả toàn bộ:
                </p>
                <div className="mt-2.5 space-y-2">
                  {unreturnedItems.map((item) => {
                    const copy = copyMap.get(item.copyId);
                    const book = bookMap.get(item.bookId);
                    const checked =
                      selectedCopyIds.length === 0 || selectedCopyIds.includes(item.copyId);

                    return (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs hover:border-blue-200"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCopyIds.includes(item.copyId)}
                          onChange={() => toggleCopy(item.copyId)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-blue-700">
                              {copy?.copyCode ?? item.copyId}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">
                              {copy?.qrCode}
                            </span>
                            {selectedCopyIds.length === 0 && checked && (
                              <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                                Mặc định trả tất cả
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-semibold text-slate-900">
                            {book?.title ?? item.bookId}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="return-condition"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Tình trạng sách khi nhận trả
                </label>
                <select
                  id="return-condition"
                  value={returnCondition}
                  onChange={(e) => setReturnCondition(e.target.value as BookCopyCondition)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {(Object.keys(CONDITION_LABELS) as BookCopyCondition[]).map((cond) => (
                    <option key={cond} value={cond}>
                      {CONDITION_LABELS[cond]}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleConfirmReturn}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {selectedCopyIds.length > 0
                  ? `Xác nhận trả ${selectedCopyIds.length} cuốn đã chọn`
                  : `Xác nhận trả toàn bộ (${unreturnedItems.length} cuốn)`}
              </button>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-500">
              Chọn một phiếu mượn bên trái để xử lý trả sách.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
