import { useMemo } from 'react';
import {
  ArrowRight,
  BookCopy,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  IdCard,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  getLibraryStatistics,
  resolveEffectiveLoanStatus,
  type DemoDataset,
} from '../../demo';
import {
  COPY_STATUS_META,
  formatDateVi,
  getBorrowerSummary,
  LOAN_STATUS_META,
  type DemoTabId,
} from './demoLabels';

interface DashboardTabProps {
  dataset: DemoDataset;
  onNavigateTab: (tab: DemoTabId) => void;
}

export function DashboardTab({ dataset, onNavigateTab }: DashboardTabProps) {
  const stats = useMemo(() => getLibraryStatistics(dataset), [dataset]);

  const recentLoans = useMemo(() => {
    return [...dataset.loans]
      .sort((a, b) => Date.parse(b.borrowedAt) - Date.parse(a.borrowedAt))
      .slice(0, 8);
  }, [dataset.loans]);

  const topCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const book of dataset.books) {
      counts.set(book.category, (counts.get(book.category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [dataset.books]);

  const kpiCards = [
    {
      label: 'Đầu sách / Bản sao',
      value: `${stats.totalBooks} / ${stats.copies.total}`,
      sub: `${stats.copies.available} bản sao sẵn sàng`,
      icon: BookOpen,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Bạn đọc & Thẻ thư viện',
      value: `${stats.totalStudents + stats.totalTeachers} / ${stats.totalCards}`,
      sub: `${stats.activeCards} thẻ hoạt động • ${stats.suspendedCards + stats.expiredCards} khóa/hết hạn`,
      icon: Users,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Đang mượn / Đã trả',
      value: `${stats.loans.active} / ${stats.loans.returned}`,
      sub: `${stats.copies.borrowed} cuốn đang lưu thông`,
      icon: RefreshCw,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Phiếu quá hạn',
      value: `${stats.loans.overdue}`,
      sub: 'Cần rà soát và nhắc trả',
      icon: CalendarClock,
      accent: 'bg-rose-50 text-rose-600',
    },
  ];

  const copyBars: { key: keyof typeof COPY_STATUS_META; count: number }[] = [
    { key: 'available', count: stats.copies.available },
    { key: 'borrowed', count: stats.copies.borrowed },
    { key: 'damaged', count: stats.copies.damaged },
    { key: 'maintenance', count: stats.copies.maintenance },
    { key: 'lost', count: stats.copies.lost },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tổng quan thư viện mô phỏng</h1>
          <p className="mt-1 text-sm text-slate-600">
            Số liệu được tính trực tiếp từ dữ liệu trải nghiệm hiện tại trong trình duyệt.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('borrow')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            Lập phiếu mượn
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('return')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          >
            Trả sách
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BookCopy className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Phân bổ tình trạng bản sao ({stats.copies.total} cuốn)
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Xem báo cáo
            </button>
          </div>
          <div className="mt-5 space-y-3.5">
            {copyBars.map(({ key, count }) => {
              const meta = COPY_STATUS_META[key];
              const pct = stats.copies.total > 0 ? Math.round((count / stats.copies.total) * 100) : 0;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>{meta.label}</span>
                    <span>
                      <strong>{count}</strong> cuốn ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${meta.barClass}`}
                      style={{ width: `${Math.max(pct, count > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <IdCard className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Phân bổ đầu sách theo thể loại
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('books')}
              className="cursor-pointer text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Kho sách
            </button>
          </div>
          <div className="mt-5 space-y-3.5">
            {topCategories.map((item) => {
              const pct = stats.totalBooks > 0 ? Math.round((item.count / stats.totalBooks) * 100) : 0;
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>{item.category}</span>
                    <span>
                      <strong>{item.count}</strong> đầu sách ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${Math.min(100, pct * 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Hoạt động mượn – trả gần đây
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('overdue')}
            className="cursor-pointer text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Xem danh sách quá hạn
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2.5 pr-4">Mã phiếu</th>
                <th className="py-2.5 pr-4">Bạn đọc</th>
                <th className="py-2.5 pr-4">Số cuốn</th>
                <th className="py-2.5 pr-4">Ngày mượn</th>
                <th className="py-2.5 pr-4">Hạn trả</th>
                <th className="py-2.5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLoans.map((loan) => {
                const borrower = getBorrowerSummary(dataset, loan.borrowerType, loan.borrowerId);
                const itemCount = dataset.loanItems.filter((item) => item.loanId === loan.id).length;
                const effectiveStatus = resolveEffectiveLoanStatus(loan);
                const statusMeta = LOAN_STATUS_META[effectiveStatus];

                return (
                  <tr key={loan.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-blue-700">
                      {loan.loanCode}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900">{borrower.name}</p>
                      <p className="text-xs text-slate-500">{borrower.subLabel}</p>
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-700">{itemCount} cuốn</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {formatDateVi(loan.borrowedAt)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{formatDateVi(loan.dueAt)}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
