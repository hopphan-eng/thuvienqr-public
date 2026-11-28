import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';
import { BRAND } from '../data/ecosystemContent';
import { getSortedProducts } from '../data/products';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const products = getSortedProducts();

  return (
    <footer className="border-t border-blue-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <span className="block text-base font-bold text-slate-900">{BRAND.fullName}</span>
              </div>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              Cổng thông tin trung tâm giới thiệu và kết nối các phần mềm giáo dục độc lập thuộc
              hệ sinh thái {BRAND.shortName}, phục vụ quản lý, dạy học, kiểm tra và trải nghiệm số
              tại trường học.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {BRAND.tagline}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900">Điều hướng</h3>
            <ul className="mt-3 space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-slate-900">Danh mục sản phẩm</h3>
            <ul className="mt-3 space-y-2.5">
              {products.map((product) => (
                <li key={product.id}>
                  <Link
                    to={product.detailUrl}
                    className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900">Liên hệ</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Kênh liên hệ chính thức sẽ được cập nhật khi công bố triển khai.
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Trang Liên hệ
            </Link>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {BRAND.fullName}.
          </p>
          <p className="mt-2 sm:mt-0">{BRAND.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
