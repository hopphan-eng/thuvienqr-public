import { useMemo, useState } from 'react';
import {
  getLoanStatusCounts,
  loadDemoDataset,
  resetDemoDataset,
  saveDemoDataset,
  type DemoDataset,
} from '../demo';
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
  const [dataset, setDataset] = useState<DemoDataset>(() => loadDemoDataset());
  const [activeTab, setActiveTab] = useState<DemoTabId>('dashboard');
  const [returnTargetLoanId, setReturnTargetLoanId] = useState<string | null>(null);
  const [notice, setNotice] = useState<DemoNotice | null>(null);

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
