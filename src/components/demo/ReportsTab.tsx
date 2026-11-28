import { useMemo } from 'react';
import { BarChart3, BookCopy, RefreshCw } from 'lucide-react';
import { getBookCategories, getLibraryStatistics, type DemoDataset } from '../../demo';
import { COPY_STATUS_META, LOAN_STATUS_META } from './demoLabels';

interface ReportsTabProps {
  dataset: DemoDataset;
}

export function ReportsTab({ dataset }: ReportsTabProps) {
  const stats = useMemo(() => getLibraryStatistics(dataset), [dataset]);

  const categoryRows = useMemo(() => {
    const categories = getBookCategories(dataset);
    return categories.map((category) => {
      const booksInCat = dataset.books.filter((b) => b.category === category);
      const bookIds = new Set(booksInCat.map((b) => b.id));
      const copies = dataset.bookCopies.filter((c) => bookIds.has(c.bookId));
      const available = copies.filter((c) => c.status === 'available').length;
      const borrowed = copies.filter((c) => c.status === 'borrowed').length;
      const other = copies.length - available - borrowed;

      return {
        category,
        bookCount: booksInCat.length,
        totalCopies: copies.length,
        available,
        borrowed,
        other,
      };
    });
  }, [dataset]);

  const copyEntries: { key: keyof typeof COPY_STATUS_META; count: number }[] = [
    { key: 'available', count: stats.copies.available },
    { key: 'borrowed', count: stats.copies.borrowed },
    { key: 'damaged', count: stats.copies.damaged },
    { key: 'maintenance', count: stats.copies.maintenance },
    { key: 'lost', count: stats.copies.lost },
  ];

  const loanEntries: { key: keyof typeof LOAN_STATUS_META; count: number }[] = [
    { key: 'active', count: stats.loans.active },
    { key: 'returned', count: stats.loans.returned },
    { key: 'overdue', count: stats.loans.overdue },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Báo cáo &amp; Thống kê thư viện</h1>
        <p className="mt-1 text-sm text-slate-600">
          Tổng hợp số liệu theo tình trạng bản sao, trạng thái giao dịch mượn/trả/quá hạn và phân
          bổ theo thể loại sách.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Copy Status Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <BookCopy className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Thống kê bản sao theo tình trạng ({stats.copies.total} cuốn)
          </h2>
          <div className="mt-5 space-y-4">
            {copyEntries.map(({ key, count }) => {
              const meta = COPY_STATUS_META[key];
              const pct =
                stats.copies.total > 0 ? ((count / stats.copies.total) * 100).toFixed(1) : '0.0';
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>{meta.label}</span>
                    <span>
                      <strong>{count}</strong> cuốn ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${meta.barClass}`}
                      style={{ width: `${Math.max(Number(pct), count > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Loan Status Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <RefreshCw className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Thống kê giao dịch mượn / trả / quá hạn ({stats.loans.total} phiếu)
          </h2>
          <div className="mt-5 space-y-4">
            {loanEntries.map(({ key, count }) => {
              const meta = LOAN_STATUS_META[key];
              const pct =
                stats.loans.total > 0 ? ((count / stats.loans.total) * 100).toFixed(1) : '0.0';
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>{meta.label}</span>
                    <span>
                      <strong>{count}</strong> phiếu ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${meta.barClass}`}
                      style={{ width: `${Math.max(Number(pct), count > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center text-xs">
            <div className="rounded-xl bg-blue-50/70 p-3">
              <p className="text-slate-500">Thẻ hoạt động</p>
              <p className="mt-1 text-lg font-bold text-blue-700">{stats.activeCards}</p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <p className="text-slate-500">Thẻ tạm khóa</p>
              <p className="mt-1 text-lg font-bold text-amber-800">{stats.suspendedCards}</p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3">
              <p className="text-slate-500">Thẻ hết hạn</p>
              <p className="mt-1 text-lg font-bold text-slate-700">{stats.expiredCards}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <BarChart3 className="h-4 w-4 text-blue-600" aria-hidden="true" />
          Thống kê kho sách theo thể loại ({categoryRows.length} thể loại)
        </h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-4">Thể loại</th>
                <th className="py-2.5 pr-4">Đầu sách</th>
                <th className="py-2.5 pr-4">Tổng bản sao</th>
                <th className="py-2.5 pr-4">Sẵn sàng</th>
                <th className="py-2.5 pr-4">Đang mượn</th>
                <th className="py-2.5">Hư hỏng / Bảo trì / Mất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categoryRows.map((row) => (
                <tr key={row.category} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 font-semibold text-slate-900">{row.category}</td>
                  <td className="py-3 pr-4 text-slate-700">{row.bookCount}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{row.totalCopies}</td>
                  <td className="py-3 pr-4 font-semibold text-emerald-700">{row.available}</td>
                  <td className="py-3 pr-4 font-semibold text-blue-700">{row.borrowed}</td>
                  <td className="py-3 text-slate-600">{row.other}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
