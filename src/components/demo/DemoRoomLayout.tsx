import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  LayoutDashboard,
  Menu,
  QrCode,
  RotateCcw,
  ScanLine,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import type { DemoNotice, DemoTabId } from './demoLabels';

interface DemoRoomLayoutProps {
  activeTab: DemoTabId;
  onSelectTab: (tab: DemoTabId) => void;
  onConfirmReset: () => void;
  overdueCount: number;
  notice: DemoNotice | null;
  onDismissNotice: () => void;
  children: ReactNode;
}

const DEMO_NAV_ITEMS: {
  id: DemoTabId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'books', label: 'Quản lý sách', icon: BookOpen },
  { id: 'members', label: 'Quản lý bạn đọc', icon: Users },
  { id: 'borrow', label: 'Mượn sách', icon: BookMarked },
  { id: 'return', label: 'Trả sách', icon: Undo2 },
  { id: 'overdue', label: 'Theo dõi quá hạn', icon: CalendarClock },
  { id: 'qr', label: 'Tra cứu QR', icon: ScanLine },
  { id: 'reports', label: 'Báo cáo', icon: BarChart3 },
];

export function DemoRoomLayout({
  activeTab,
  onSelectTab,
  onConfirmReset,
  overdueCount,
  notice,
  onDismissNotice,
  children,
}: DemoRoomLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleTabClick = (tab: DemoTabId) => {
    onSelectTab(tab);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Persistent Demo Environment Banner */}
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-bold tracking-wide text-amber-900 sm:text-sm">
        <span className="inline-flex items-center gap-1.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          DỮ LIỆU TRẢI NGHIỆM – KHÔNG PHẢI DỮ LIỆU THẬT
        </span>
      </div>

      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 border-b border-blue-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Đóng menu nghiệp vụ' : 'Mở menu nghiệp vụ'}
              aria-expanded={mobileNavOpen}
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-blue-100 p-2 text-slate-700 hover:bg-blue-50 hover:text-blue-700 lg:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs sm:h-9 sm:w-9">
                <QrCode className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-bold text-slate-900 sm:text-base">
                  <span className="sm:hidden">Thư viện QR (Demo)</span>
                  <span className="hidden sm:inline">Phòng trải nghiệm Thư viện QR THCS</span>
                </span>
                <span className="hidden text-xs font-medium text-blue-600 sm:block">
                  PhanHop Edu • Công nghệ đồng hành cùng giáo dục
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Đặt lại dữ liệu</span>
              <span className="sm:hidden">Đặt lại</span>
            </button>

            <Link
              to="/demo"
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Quay lại website hệ sinh thái</span>
              <span className="md:hidden">Hệ sinh thái</span>
            </Link>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Menu nghiệp vụ di động"
            className="border-t border-blue-100 bg-white px-4 py-3 shadow-md lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {DEMO_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabClick(item.id)}
                    className={[
                      'flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-100 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'overdue' && overdueCount > 0 && (
                      <span
                        className={[
                          'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                          isActive ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700',
                        ].join(' ')}
                      >
                        {overdueCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-22 space-y-4">
            <nav
              aria-label="Menu nghiệp vụ phòng trải nghiệm"
              className="rounded-2xl border border-blue-100 bg-white p-3 shadow-xs"
            >
              <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Nghiệp vụ thủ thư
              </p>
              <div className="space-y-1">
                {DEMO_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabClick(item.id)}
                      className={[
                        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700',
                      ].join(' ')}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'overdue' && overdueCount > 0 && (
                        <span
                          className={[
                            'rounded-full px-2 py-0.5 text-xs font-bold',
                            isActive ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700',
                          ].join(' ')}
                        >
                          {overdueCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-xs leading-relaxed text-blue-900">
              <p className="font-bold text-blue-800">Lưu trữ cục bộ độc lập</p>
              <p className="mt-1">
                Mọi thao tác được lưu trên trình duyệt của bạn theo khóa{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] text-blue-700">
                  thuvienqr_public_demo_v1
                </code>
                , không ảnh hưởng hệ thống thật.
              </p>
            </div>
          </div>
        </aside>

        {/* Active Module Content */}
        <main className="min-w-0 flex-1 space-y-5">
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className={[
                'flex items-start justify-between gap-3 rounded-2xl border p-4 text-sm shadow-xs',
                notice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : notice.type === 'warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900',
              ].join(' ')}
            >
              <div className="flex items-start gap-2.5">
                {notice.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : notice.type === 'warning' ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                ) : (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                )}
                <div>
                  <p className="font-semibold">{notice.title}</p>
                  <p className="mt-0.5 leading-relaxed">{notice.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissNotice}
                aria-label="Đóng thông báo"
                className="cursor-pointer rounded-lg p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Confirm Reset Dialog */}
      {resetModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="reset-dialog-title" className="text-lg font-bold text-slate-900">
                  Xác nhận đặt lại dữ liệu trải nghiệm?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Toàn bộ thao tác mượn – trả bạn vừa thử nghiệm sẽ được đặt lại về bộ dữ liệu mẫu
                  ban đầu (120 đầu sách, 350 bản sao, 80 thẻ, 45 giao dịch).
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirmReset();
                  setResetModalOpen(false);
                }}
                className="cursor-pointer rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Xác nhận đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
