import { Link } from 'react-router-dom';
import { ExternalLink, GraduationCap, Mail, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';
import { OFFICIAL_CONTACT } from '../constants/contact';
import { BRAND } from '../data/ecosystemContent';
import { getSortedProducts } from '../data/products';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const products = getSortedProducts();

  return (
    <footer className="border-t border-blue-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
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

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-slate-900">Liên hệ chính thức</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href={OFFICIAL_CONTACT.primaryEmailHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-blue-700"
                >
                  <Mail className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  <span className="break-all">{OFFICIAL_CONTACT.primaryEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.supportEmailHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-blue-700"
                >
                  <Mail className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                  <span className="break-all">{OFFICIAL_CONTACT.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-blue-700"
                >
                  <Phone className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{OFFICIAL_CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-blue-700 transition-colors hover:underline"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Zalo: {OFFICIAL_CONTACT.phoneRaw}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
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
