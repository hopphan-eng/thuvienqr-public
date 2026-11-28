import { useMemo, useState } from 'react';
import { BookOpen, Eye, MapPin, QrCode, Search } from 'lucide-react';
import {
  getBookAvailabilitySummary,
  getBookCategories,
  getBookCopiesByBookId,
  searchBooks,
  type BookCategory,
  type DemoDataset,
} from '../../demo';
import { CONDITION_LABELS, COPY_STATUS_META } from './demoLabels';

interface BooksTabProps {
  dataset: DemoDataset;
}

export function BooksTab({ dataset }: BooksTabProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BookCategory | 'all'>('all');
  const [availability, setAvailability] = useState<'all' | 'available' | 'unavailable'>('all');
  const [selectedBookId, setSelectedBookId] = useState<string>(dataset.books[0]?.id ?? '');
  const [page, setPage] = useState(1);

  const pageSize = 12;
  const categories = useMemo(() => getBookCategories(dataset), [dataset]);

  const filteredBooks = useMemo(
    () => searchBooks(dataset, { query, category, availability }),
    [dataset, query, category, availability],
  );

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedBooks = filteredBooks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const selectedBook =
    dataset.books.find((book) => book.id === selectedBookId) ?? filteredBooks[0] ?? null;
  const selectedCopies = selectedBook ? getBookCopiesByBookId(dataset, selectedBook.id) : [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản lý sách &amp; bản sao</h1>
        <p className="mt-1 text-sm text-slate-600">
          Tìm kiếm tiếng Việt không phân biệt dấu, lọc theo thể loại/tình trạng và xem chi tiết
          từng bản sao gắn mã QR mô phỏng.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo tên sách, tác giả, mã sách, ISBN..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="md:col-span-4">
          <select
            aria-label="Lọc theo thể loại sách"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as BookCategory | 'all');
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">Tất cả thể loại ({categories.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Lọc theo tình trạng còn sách"
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value as 'all' | 'available' | 'unavailable');
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">Tất cả tình trạng</option>
            <option value="available">Còn bản sao sẵn sàng</option>
            <option value="unavailable">Hết bản sao sẵn sàng</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Book List */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5 xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs font-medium text-slate-500">
            <span>
              Tìm thấy <strong className="text-slate-900">{filteredBooks.length}</strong> đầu sách
            </span>
            <span>
              Trang {currentPage}/{totalPages}
            </span>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {paginatedBooks.map((book) => {
              const summary = getBookAvailabilitySummary(dataset, book.id);
              const isSelected = selectedBook?.id === book.id;

              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedBookId(book.id)}
                  className={[
                    'flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors',
                    isSelected ? 'bg-blue-50/90 ring-1 ring-blue-200' : 'hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-blue-700">
                        {book.code}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {book.category}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-bold text-slate-900">{book.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {book.author} • {book.publisher} ({book.publishYear})
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span
                      className={[
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                        summary.available > 0
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800',
                      ].join(' ')}
                    >
                      Còn {summary.available}/{summary.total}
                    </span>
                    <span className="mt-1 flex items-center justify-end gap-1 text-[11px] text-blue-600">
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Chi tiết
                    </span>
                  </div>
                </button>
              );
            })}

            {paginatedBooks.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                Không tìm thấy đầu sách phù hợp với từ khóa hoặc bộ lọc.
              </p>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trang trước
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trang sau
              </button>
            </div>
          )}
        </div>

        {/* Selected Book Detail & Copies */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs xl:col-span-5">
          {selectedBook ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Chi tiết đầu sách &amp; bản sao
              </div>

              <h2 className="mt-2 text-lg font-bold text-slate-900">{selectedBook.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{selectedBook.summary}</p>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                <div>
                  <dt className="text-slate-500">Mã đầu sách</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {selectedBook.code}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Tác giả</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{selectedBook.author}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Nhà xuất bản</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {selectedBook.publisher} ({selectedBook.publishYear})
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Vị trí kệ</dt>
                  <dd className="mt-0.5 flex items-center gap-1 font-semibold text-blue-700">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {selectedBook.shelfLocation}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-500">ISBN</dt>
                  <dd className="mt-0.5 font-mono text-slate-700">{selectedBook.isbn}</dd>
                </div>
              </dl>

              <div className="mt-5">
                <h3 className="text-sm font-bold text-slate-900">
                  Danh sách bản sao ({selectedCopies.length} cuốn)
                </h3>
                <div className="mt-3 space-y-2.5">
                  {selectedCopies.map((copy) => {
                    const statusMeta = COPY_STATUS_META[copy.status];
                    return (
                      <div
                        key={copy.id}
                        className="rounded-xl border border-slate-200/80 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                              <QrCode className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="font-mono font-bold text-slate-900">{copy.copyCode}</p>
                              <p className="font-mono text-[11px] text-blue-700">
                                QR: {copy.qrCode}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                          <span>Tình trạng vật lý: {CONDITION_LABELS[copy.condition]}</span>
                          {copy.note && <span className="italic text-amber-700">{copy.note}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              Chọn một đầu sách để xem danh sách bản sao và mã QR.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
