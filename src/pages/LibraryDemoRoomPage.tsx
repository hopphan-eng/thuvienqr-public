import { useEffect, useMemo, useState } from 'react';
import {
  DEMO_STORAGE_NAMESPACE,
  getLoanStatusCounts,
  isLocalStorageAvailable,
  isValidDemoDataset,
  loadDemoDataset,
  resetDemoDataset,
  saveDemoDataset,
  type DemoDataset,
} from '../demo';
import { usePageMeta } from '../hooks/usePageMeta';
import { DemoRoomLayout } from '../components/demo/DemoRoomLayout';
import { DashboardTab } from '../components/demo/DashboardTab';
import { BooksTab } from '../components/demo/BooksTab';
import { MembersTab } from '../components/demo/MembersTab';
import { BorrowTab } from '../components/demo/BorrowTab';
import { ReturnTab } from '../components/demo/ReturnTab';
import { OverdueTab } from '../components/demo/OverdueTab';
import { QrLookupTab } from '../components/demo/QrLookupTab';
import { ReportsTab } from '../components/demo/ReportsTab';
import type { DemoNotice, DemoTabId } from '../components/demo/demoLabels';

export function LibraryDemoRoomPage() {
  usePageMeta({
    title: 'Phòng trải nghiệm Thư viện QR THCS',
    description:
      'Phòng trải nghiệm nghiệp vụ thủ thư Thư viện QR THCS trên dữ liệu mô phỏng độc lập thuộc Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
  });

  const [dataset, setDataset] = useState<DemoDataset>(() => loadDemoDataset());
  const [activeTab, setActiveTab] = useState<DemoTabId>('dashboard');
  const [returnTargetLoanId, setReturnTargetLoanId] = useState<string | null>(null);
  const [notice, setNotice] = useState<DemoNotice | null>(() =>
    isLocalStorageAvailable()
      ? null
      : {
          type: 'warning',
          title: 'Trình duyệt đang chặn lưu trữ cục bộ (localStorage)',
          message:
            'Phòng trải nghiệm vẫn hoạt động bình thường trên bộ nhớ tạm của phiên hiện tại, nhưng dữ liệu mô phỏng sẽ được tạo lại khi bạn tải lại trang.',
        },
  );

  // Đồng bộ dữ liệu khi nhiều tab cùng mở Phòng trải nghiệm
  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key !== DEMO_STORAGE_NAMESPACE) return;

      if (!event.newValue) {
        setDataset(loadDemoDataset());
        return;
      }

      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (isValidDemoDataset(parsed)) {
          setDataset(parsed);
        }
      } catch {
        setDataset(loadDemoDataset());
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const overdueCount = useMemo(() => getLoanStatusCounts(dataset).overdue, [dataset]);

  const handleUpdateDataset = (nextDataset: DemoDataset) => {
    const saved = saveDemoDataset(nextDataset);
    setDataset(saved);
  };

  const handleConfirmReset = () => {
    const fresh = resetDemoDataset();
    setDataset(fresh);
    setReturnTargetLoanId(null);
    setNotice({
      type: 'warning',
      title: 'Đã đặt lại dữ liệu trải nghiệm',
      message:
        'Toàn bộ dữ liệu mô phỏng đã được khôi phục về trạng thái mẫu ban đầu (120 đầu sách, 350 bản sao, 80 thẻ, 45 phiếu mượn/trả).',
    });
  };

  const handleQuickReturnLoan = (loanId: string) => {
    setReturnTargetLoanId(loanId);
    setActiveTab('return');
  };

  return (
    <DemoRoomLayout
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab !== 'return') {
          setReturnTargetLoanId(null);
        }
      }}
      onConfirmReset={handleConfirmReset}
      overdueCount={overdueCount}
      notice={notice}
      onDismissNotice={() => setNotice(null)}
    >
      {activeTab === 'dashboard' && (
        <DashboardTab dataset={dataset} onNavigateTab={setActiveTab} />
      )}
      {activeTab === 'books' && <BooksTab dataset={dataset} />}
      {activeTab === 'members' && <MembersTab dataset={dataset} />}
      {activeTab === 'borrow' && (
        <BorrowTab
          dataset={dataset}
          onUpdateDataset={handleUpdateDataset}
          onNotify={setNotice}
        />
      )}
      {activeTab === 'return' && (
        <ReturnTab
          dataset={dataset}
          initialLoanId={returnTargetLoanId}
          onUpdateDataset={handleUpdateDataset}
          onNotify={setNotice}
        />
      )}
      {activeTab === 'overdue' && (
        <OverdueTab dataset={dataset} onQuickReturnLoan={handleQuickReturnLoan} />
      )}
      {activeTab === 'qr' && <QrLookupTab dataset={dataset} />}
      {activeTab === 'reports' && <ReportsTab dataset={dataset} />}
    </DemoRoomLayout>
  );
}
