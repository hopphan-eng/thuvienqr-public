import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  IdCard,
  Plus,
  QrCode,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createBorrowTransaction,
  findCopyByCodeOrQr,
  findLibraryCardByCodeOrQr,
  getCardHolderDetails,
  isCopyAvailable,
  normalizeVietnameseText,
  validateBorrowRequest,
  type DemoDataset,
  type ValidationIssue,
} from '../../demo';
import { CARD_STATUS_META, COPY_STATUS_META, type DemoNotice } from './demoLabels';

interface BorrowTabProps {
  dataset: DemoDataset;
  onUpdateDataset: (next: DemoDataset) => void;
  onNotify: (notice: DemoNotice) => void;
}

function toInputDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function BorrowTab({ dataset, onUpdateDataset, onNotify }: BorrowTabProps) {
  const defaultDueDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return toInputDate(d);
  }, []);

  const [cardQuery, setCardQuery] = useState('');
  const [selectedCardId, setSelectedCardId] = useState('');
  const [copyQuery, setCopyQuery] = useState('');
  const [selectedCopyIds, setSelectedCopyIds] = useState<string[]>([]);
  const [dueDateStr, setDueDateStr] = useState(defaultDueDate);
  const [note, setNote] = useState('');
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);

  const bookMap = useMemo(
    () => new Map(dataset.books.map((book) => [book.id, book])),
    [dataset.books],
  );

  const matchingCards = useMemo(() => {
    const q = normalizeVietnameseText(cardQuery);
    return dataset.libraryCards
      .filter((card) => {
        if (!q) return true;
        const details = getCardHolderDetails(dataset, card.id);
        const holderName = details?.holder?.fullName ?? '';
        const haystack = normalizeVietnameseText(`${card.cardCode} ${card.qrCode} ${holderName}`);
        return haystack.includes(q);
      })
      .slice(0, 8);
  }, [dataset, cardQuery]);

  const matchingCopies = useMemo(() => {
    const q = normalizeVietnameseText(copyQuery);
    return dataset.bookCopies
      .filter((copy) => {
        if (!q) return copy.status === 'available';
        const book = bookMap.get(copy.bookId);
        const haystack = normalizeVietnameseText(
          `${copy.copyCode} ${copy.qrCode} ${book?.title ?? ''} ${book?.code ?? ''}`,
        );
        return haystack.includes(q);
      })
      .slice(0, 10);
  }, [dataset.bookCopies, copyQuery, bookMap]);

  const selectedCardDetails = selectedCardId
    ? getCardHolderDetails(dataset, selectedCardId)
    : null;

  const handleQuickCardLookup = () => {
    const found = findLibraryCardByCodeOrQr(dataset, cardQuery);
    if (found) {
      setSelectedCardId(found.id);
      setValidationIssues([]);
    }
  };

  const handleQuickAddCopy = () => {
    const found = findCopyByCodeOrQr(dataset, copyQuery);
    if (found && !selectedCopyIds.includes(found.id)) {
      setSelectedCopyIds((prev) => [...prev, found.id]);
      setValidationIssues([]);
    }
  };

  const toggleCopySelection = (copyId: string) => {
    setValidationIssues([]);
    setSelectedCopyIds((prev) =>
      prev.includes(copyId) ? prev.filter((id) => id !== copyId) : [...prev, copyId],
    );
  };

  const handleSubmitBorrow = (event: FormEvent) => {
    event.preventDefault();
    const now = new Date();
    const dueIso = dueDateStr ? new Date(`${dueDateStr}T23:59:59.000Z`).toISOString() : '';

    const payload = {
      cardId: selectedCardId,
      copyIds: selectedCopyIds,
      borrowedAt: now.toISOString(),
      dueAt: dueIso,
    };

    const validation = validateBorrowRequest(dataset, payload, now);
    if (!validation.valid) {
      setValidationIssues(validation.issues);
      onNotify({
        type: 'error',
        title: 'Không thể lập phiếu mượn',
        message: validation.issues[0]?.message ?? 'Vui lòng kiểm tra lại điều kiện mượn sách.',
      });
      return;
    }

    const result = createBorrowTransaction(dataset, payload, note, now);
    if (!result.ok || !result.loan) {
      setValidationIssues(result.issues);
      return;
    }

    onUpdateDataset(result.dataset);
    setSelectedCopyIds([]);
    setNote('');
    setValidationIssues([]);
    onNotify({
      type: 'success',
      title: `Đã lập phiếu mượn ${result.loan.loanCode}`,
      message: `Ghi nhận mượn thành công ${result.loanItems?.length ?? 0} bản sao sách và đã cập nhật trạng thái kho mô phỏng.`,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mượn sách (Mô phỏng)</h1>
        <p className="mt-1 text-sm text-slate-600">
          Chọn thẻ thư viện, thêm một hoặc nhiều bản sao sách và kiểm tra tự động điều kiện mượn
          theo quy tắc nghiệp vụ.
        </p>
      </div>

      <form onSubmit={handleSubmitBorrow} className="grid gap-6 xl:grid-cols-12">
        {/* Left: Selection */}
        <div className="space-y-6 xl:col-span-7">
          {/* Step 1: Select Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <IdCard className="h-4 w-4 text-blue-600" aria-hidden="true" />
              1. Chọn bạn đọc / Tra cứu mã thẻ
            </h2>

            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={cardQuery}
                  onChange={(e) => setCardQuery(e.target.value)}
                  placeholder="Nhập mã thẻ (THE-0001), mã QR (TVQR-T-0001) hoặc tên..."
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <button
                type="button"
                onClick={handleQuickCardLookup}
                className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                Chọn nhanh
              </button>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {matchingCards.map((card) => {
                const details = getCardHolderDetails(dataset, card.id);
                const meta = CARD_STATUS_META[card.status];
                const isSelected = selectedCardId === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedCardId(card.id);
                      setValidationIssues([]);
                    }}
                    className={[
                      'cursor-pointer rounded-xl border p-3 text-left text-xs transition-all',
                      isSelected
                        ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-300'
                        : 'border-slate-200 bg-white hover:border-blue-200',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-blue-700">{card.cardCode}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-semibold text-slate-900">
                      {details?.holder?.fullName ?? card.holderId}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Đang mượn: {details?.activeBorrowedItemCount ?? 0}/{card.maxBorrowLimit}
                      {details && details.overdueLoanCount > 0
                        ? ` • ${details.overdueLoanCount} quá hạn`
                        : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Select Copies */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <QrCode className="h-4 w-4 text-blue-600" aria-hidden="true" />
              2. Chọn bản sao sách cần mượn
            </h2>

            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={copyQuery}
                  onChange={(e) => setCopyQuery(e.target.value)}
                  placeholder="Tìm mã bản sao (BS-0001), mã QR (TVQR-S-0001) hoặc tên sách..."
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <button
                type="button"
                onClick={handleQuickAddCopy}
                className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                Thêm mã
              </button>
            </div>

            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
              {matchingCopies.map((copy) => {
                const book = bookMap.get(copy.bookId);
                const available = isCopyAvailable(dataset, copy.id);
                const isSelected = selectedCopyIds.includes(copy.id);
                const statusMeta = COPY_STATUS_META[copy.status];

                return (
                  <div
                    key={copy.id}
                    className={[
                      'flex items-center justify-between gap-3 rounded-xl border p-3 text-xs',
                      isSelected ? 'border-blue-400 bg-blue-50/70' : 'border-slate-200/80 bg-white',
                    ].join(' ')}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{copy.copyCode}</span>
                        <span className="font-mono text-[11px] text-blue-700">{copy.qrCode}</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-medium text-slate-700">
                        {book?.title ?? copy.bookId}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCopySelection(copy.id)}
                      className={[
                        'inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                        isSelected
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : available
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
                      ].join(' ')}
                    >
                      {isSelected ? (
                        <>
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Bỏ chọn
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          {available ? 'Chọn' : 'Thử chọn'}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Summary & Confirmation */}
        <div className="xl:col-span-5">
          <div className="sticky top-22 rounded-2xl border border-blue-100 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BookMarked className="h-4 w-4 text-blue-600" aria-hidden="true" />
              3. Xác nhận phiếu mượn
            </h2>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
              <p className="font-semibold text-slate-500">Thẻ bạn đọc đã chọn</p>
              {selectedCardDetails ? (
                <div className="mt-1.5">
                  <p className="text-sm font-bold text-slate-900">
                    {selectedCardDetails.holder?.fullName}
                  </p>
                  <p className="mt-0.5 font-mono text-blue-700">
                    {selectedCardDetails.card.cardCode} • {selectedCardDetails.card.qrCode}
                  </p>
                  <p className="mt-1 text-slate-600">
                    Đang mượn: <strong>{selectedCardDetails.activeBorrowedItemCount}</strong> /{' '}
                    {selectedCardDetails.card.maxBorrowLimit} cuốn
                    {selectedCardDetails.overdueLoanCount > 0 && (
                      <span className="ml-1.5 font-semibold text-rose-700">
                        ({selectedCardDetails.overdueLoanCount} phiếu quá hạn)
                      </span>
                    )}
                  </p>
                </div>
              ) : (
                <p className="mt-1 italic text-slate-400">Chưa chọn thẻ thư viện.</p>
              )}
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-slate-600">
                Danh sách sách sẽ mượn ({selectedCopyIds.length} cuốn)
              </p>
              {selectedCopyIds.length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {selectedCopyIds.map((copyId) => {
                    const copy = dataset.bookCopies.find((c) => c.id === copyId);
                    const book = copy ? bookMap.get(copy.bookId) : undefined;
                    return (
                      <li
                        key={copyId}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <span className="truncate font-medium text-slate-800">
                          <span className="font-mono font-bold text-blue-700">
                            {copy?.copyCode}
                          </span>{' '}
                          — {book?.title ?? copyId}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleCopySelection(copyId)}
                          className="cursor-pointer text-rose-600 hover:text-rose-800"
                          aria-label={`Bỏ chọn ${copy?.copyCode ?? copyId}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs italic text-slate-400">
                  Chưa chọn bản sao sách nào.
                </p>
              )}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="borrow-due-date" className="block text-xs font-semibold text-slate-700">
                  Ngày hẹn trả
                </label>
                <input
                  id="borrow-due-date"
                  type="date"
                  value={dueDateStr}
                  onChange={(e) => {
                    setDueDateStr(e.target.value);
                    setValidationIssues([]);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="borrow-note" className="block text-xs font-semibold text-slate-700">
                  Ghi chú (không bắt buộc)
                </label>
                <input
                  id="borrow-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Mượn phục vụ ôn tập môn Ngữ văn..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {validationIssues.length > 0 && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900"
              >
                <p className="flex items-center gap-1.5 font-bold text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Từ chối lập phiếu mượn ({validationIssues.length} lý do):
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {validationIssues.map((issue, idx) => (
                    <li key={`${issue.code}-${idx}`}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="submit"
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Xác nhận mượn sách
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
