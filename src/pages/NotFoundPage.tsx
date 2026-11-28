import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({
    title: 'Không tìm thấy trang (404)',
    description: 'Đường dẫn yêu cầu không tồn tại trong cổng thông tin Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wider text-blue-600">Lỗi 404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
        Không tìm thấy trang yêu cầu
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        Đường dẫn bạn truy cập không tồn tại trong hệ thống. Vui lòng quay lại Trang chủ để tiếp
        tục khám phá.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay về Trang chủ
      </Link>
    </div>
  );
}
