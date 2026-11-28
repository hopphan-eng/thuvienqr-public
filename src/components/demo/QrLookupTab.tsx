import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Camera,
  IdCard,
  MapPin,
  QrCode,
  ScanLine,
  Search,
} from 'lucide-react';
import {
  findCopyByCodeOrQr,
  findLibraryCardByCodeOrQr,
  getActiveLoanItemForCopy,
  getCardHolderDetails,
  type DemoDataset,
} from '../../demo';
import {
  CARD_STATUS_META,
  CONDITION_LABELS,
  COPY_STATUS_META,
  formatDateVi,
  getBorrowerSummary,
} from './demoLabels';

interface QrLookupTabProps {
  dataset: DemoDataset;
}

export function QrLookupTab({ dataset }: QrLookupTabProps) {
  const [codeInput, setCodeInput] = useState('');
  const [searchedCode, setSearchedCode] = useState('');
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);

  const sampleCodes = useMemo(() => {
    const availableCopy = dataset.bookCopies.find((c) => c.status === 'available');
    const borrowedCopy = dataset.bookCopies.find((c) => c.status === 'borrowed');
    const activeCard = dataset.libraryCards.find((c) => c.status === 'active');
    const suspendedCard = dataset.libraryCards.find((c) => c.status === 'suspended');

    return [
      availableCopy && { label: `Sách sẵn sàng (${availableCopy.qrCode})`, value: availableCopy.qrCode },
      borrowedCopy && { label: `Sách đang mượn (${borrowedCopy.qrCode})`, value: borrowedCopy.qrCode },
      activeCard && { label: `Thẻ hoạt động (${activeCard.qrCode})`, value: activeCard.qrCode },
      suspendedCard && { label: `Thẻ tạm khóa (${suspendedCard.qrCode})`, value: suspendedCard.qrCode },
    ].filter((item): item is { label: string; value: string } => Boolean(item));
  }, [dataset]);

  const handleLookup = (event: FormEvent) => {
    event.preventDefault();
    setSearchedCode(codeInput.trim());
  };

  const handleTryCamera = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraNotice(
        'Trình duyệt hiện tại không hỗ trợ truy cập camera. Bạn vẫn có thể nhập mã QR hoặc mã bản sao thủ công ngay bên dưới.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((track) => track.stop());
      setCameraNotice(
        'Đã xác nhận thiết bị có quyền camera. Trong phòng trải nghiệm mô phỏng, vui lòng nhập mã QR hoặc chọn nhanh mã mẫu bên dưới để tra cứu tức thì.',
      );
    } catch {
      setCameraNotice(
        'Chưa được cấp quyền camera hoặc thiết bị không có camera. Phòng trải nghiệm hoạt động đầy đủ qua phương án nhập mã thủ công.',
      );
    }
  };

  const matchedCopy = searchedCode ? findCopyByCodeOrQr(dataset, searchedCode) : undefined;
  const matchedCard =
    searchedCode && !matchedCopy ? findLibraryCardByCodeOrQr(dataset, searchedCode) : undefined;

  const matchedBook = matchedCopy
    ? dataset.books.find((book) => book.id === matchedCopy.bookId)
    : undefined;
  const activeCopyLoanItem = matchedCopy
    ? getActiveLoanItemForCopy(dataset, matchedCopy.id)
    : undefined;
  const activeCopyLoan = activeCopyLoanItem
    ? dataset.loans.find((loan) => loan.id === activeCopyLoanItem.loanId)
    : undefined;

  const matchedCardDetails = matchedCard ? getCardHolderDetails(dataset, matchedCard.id) : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tra cứu mã QR &amp; mã định danh</h1>
        <p className="mt-1 text-sm text-slate-600">
          Nhập mã QR hoặc mã bản sao sách (`TVQR-S-...`, `BS-...`) và mã thẻ thư viện (`TVQR-T-...`,
          `THE-...`). Không bắt buộc cấp quyền camera.
        </p>
      </div>

      {/* Input Card */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs sm:p-6">
        <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <ScanLine
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600"
              aria-hidden="true"
            />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Nhập mã QR hoặc mã bản sao / mã thẻ (ví dụ: TVQR-S-0001, THE-0001)..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 font-mono text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Tra cứu
          </button>
          <button
            type="button"
            onClick={handleTryCamera}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            Kiểm tra camera
          </button>
        </form>

        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-500">Chọn nhanh mã mẫu để thử tra cứu:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {sampleCodes.map((sample) => (
              <button
                key={sample.value}
                type="button"
                onClick={() => {
                  setCodeInput(sample.value);
                  setSearchedCode(sample.value);
                }}
                className="cursor-pointer rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-1.5 text-xs font-medium text-blue-800 hover:bg-blue-100"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {cameraNotice && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-900">
            {cameraNotice}
          </div>
        )}
      </div>

      {/* Result Area */}
      {searchedCode && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          {matchedCopy && matchedBook ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-xs font-semibold text-blue-700">
                      Kết quả: Bản sao sách
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">{matchedBook.title}</h2>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${COPY_STATUS_META[matchedCopy.status].badgeClass}`}
                >
                  {COPY_STATUS_META[matchedCopy.status].label}
                </span>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-slate-500">Mã bản sao / QR</dt>
                  <dd className="mt-1 font-mono font-bold text-slate-900">
                    {matchedCopy.copyCode} • {matchedCopy.qrCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Tác giả / Thể loại</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {matchedBook.author} ({matchedBook.category})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Vị trí kệ</dt>
                  <dd className="mt-1 flex items-center gap-1 font-semibold text-blue-700">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {matchedBook.shelfLocation}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Tình trạng vật lý</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {CONDITION_LABELS[matchedCopy.condition]}
                  </dd>
                </div>
              </dl>

              {activeCopyLoan && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950">
                  <p className="font-bold">Thông tin lượt mượn hiện tại:</p>
                  <p className="mt-1">
                    Phiếu <strong className="font-mono">{activeCopyLoan.loanCode}</strong> • Bạn
                    đọc:{' '}
                    <strong>
                      {
                        getBorrowerSummary(
                          dataset,
                          activeCopyLoan.borrowerType,
                          activeCopyLoan.borrowerId,
                        ).name
                      }
                    </strong>{' '}
                    • Hạn trả: <strong>{formatDateVi(activeCopyLoan.dueAt)}</strong>
                  </p>
                </div>
              )}
            </div>
          ) : matchedCardDetails ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <IdCard className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-xs font-semibold text-blue-700">
                      Kết quả: Thẻ thư viện
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">
                      {matchedCardDetails.holder?.fullName ?? matchedCardDetails.card.holderId}
                    </h2>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${CARD_STATUS_META[matchedCardDetails.card.status].badgeClass}`}
                >
                  {CARD_STATUS_META[matchedCardDetails.card.status].label}
                </span>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-slate-500">Mã thẻ / QR</dt>
                  <dd className="mt-1 font-mono font-bold text-slate-900">
                    {matchedCardDetails.card.cardCode} • {matchedCardDetails.card.qrCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Đối tượng</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {matchedCardDetails.card.holderType === 'student' ? 'Học sinh' : 'Giáo viên'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Hạn thẻ</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {formatDateVi(matchedCardDetails.card.expiresAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Tình hình mượn</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {matchedCardDetails.activeBorrowedItemCount} /{' '}
                    {matchedCardDetails.card.maxBorrowLimit} cuốn
                    {matchedCardDetails.overdueLoanCount > 0 && (
                      <span className="ml-1.5 text-rose-700">
                        ({matchedCardDetails.overdueLoanCount} quá hạn)
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="flex items-start gap-3 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Không tìm thấy mã <span className="font-mono">{searchedCode}</span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Vui lòng kiểm tra lại mã bản sao sách (ví dụ `BS-0001`, `TVQR-S-0001`) hoặc mã
                  thẻ thư viện (ví dụ `THE-0001`, `TVQR-T-0001`).
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {!searchedCode && (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center text-sm text-slate-500">
          <QrCode className="mx-auto h-9 w-9 text-blue-400" aria-hidden="true" />
          <p className="mt-3 font-medium text-slate-700">
            Nhập mã QR hoặc chọn một mã mẫu ở trên để xem kết quả tra cứu tức thì.
          </p>
        </div>
      )}
    </div>
  );
}
