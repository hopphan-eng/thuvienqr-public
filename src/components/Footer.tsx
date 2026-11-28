import { Link } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-blue-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <QrCode className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold text-slate-900">Thư viện QR THCS</span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              Website giới thiệu sản phẩm và phòng trải nghiệm trực quan dành cho môi trường
              thư viện trường Trung học cơ sở.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-700"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex sm:items-center sm:justify-between">
          <p>&copy; {currentYear} Thư viện QR THCS. Phiên bản khởi tạo khung kỹ thuật (Giai đoạn 1).</p>
          <p className="mt-2 sm:mt-0">Tông màu giáo dục — Thiết kế tương thích đa thiết bị</p>
        </div>
      </div>
    </footer>
  );
}
