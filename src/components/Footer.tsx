import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';
import { OFFICIAL_CONTACT } from '../constants/contact';
import { BRAND } from '../data/ecosystemContent';
import { getSortedProducts } from '../data/products';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const products = getSortedProducts();

  return (
    <footer className="border-t-4 border-teal-500 bg-[#0B192C] text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 font-heading text-sm font-extrabold tracking-tight text-white shadow-sm"
              >
                {BRAND.monogram}
              </span>
              <div className="leading-tight">
                <span className="block font-heading text-lg font-extrabold text-white">
                  {BRAND.fullName}
                </span>
                <span className="block text-xs font-medium text-teal-300">{BRAND.sector}</span>
              </div>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Cổng thông tin trung tâm giới thiệu và kết nối các phần mềm giáo dục độc lập thuộc{' '}
              <strong className="text-white">{BRAND.fullName}</strong>, phục vụ quản lý, dạy học,
              kiểm tra và trải nghiệm số tại trường học.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-200">
              <Sparkles className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              {BRAND.tagline}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Liên kết nhanh
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-slate-300 transition-colors hover:text-teal-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/contact"
                  className="text-sm text-slate-300 transition-colors hover:text-teal-300"
                >
                  Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Sản phẩm
            </h3>
            <ul className="mt-4 space-y-2.5">
              {products.map((product) => (
                <li key={product.id}>
                  <Link
                    to={product.detailUrl}
                    className="text-sm text-slate-300 transition-colors hover:text-teal-300"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Liên hệ chính thức
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>
                <a
                  href={OFFICIAL_CONTACT.primaryEmailHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                  <span className="break-all">{OFFICIAL_CONTACT.primaryEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.supportEmailHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                  <span className="break-all">{OFFICIAL_CONTACT.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{OFFICIAL_CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 font-medium text-teal-300 transition-colors hover:text-teal-200 hover:underline"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Zalo: {OFFICIAL_CONTACT.phoneRaw}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {BRAND.fullName}. Bảo lưu mọi quyền.
          </p>
          <p className="mt-2 sm:mt-0 text-slate-300">{BRAND.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
