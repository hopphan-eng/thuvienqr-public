import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MessageCircle, Phone } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';
import { OFFICIAL_CONTACT } from '../constants/contact';
import { BRAND } from '../data/ecosystemContent';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0B2242] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12 lg:items-start lg:gap-0 lg:divide-x lg:divide-slate-700/70">
          {/* Col 1: Brand */}
          <div className="lg:col-span-3 lg:pr-6">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandLogo className="h-9 w-11 shrink-0" />
              <div className="leading-tight">
                <span className="block font-heading text-lg font-extrabold text-white">
                  {BRAND.fullName}
                </span>
                <span className="block text-xs text-slate-300">{BRAND.tagline}</span>
              </div>
            </Link>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-3 lg:px-6">
            <h3 className="font-heading text-sm font-bold text-white">Liên kết nhanh</h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-300 sm:text-sm">
              {NAV_ITEMS.map((item, idx) => (
                <Fragment key={item.path}>
                  <Link to={item.path} className="transition-colors hover:text-teal-300">
                    {item.label}
                  </Link>
                  {idx < NAV_ITEMS.length && <span className="text-slate-600">|</span>}
                </Fragment>
              ))}
              <Link to="/contact" className="transition-colors hover:text-teal-300">
                Liên hệ
              </Link>
            </div>
          </div>

          {/* Col 3: Verified Contact Info */}
          <div className="lg:col-span-4 lg:px-6">
            <h3 className="font-heading text-sm font-bold text-white">Thông tin liên hệ</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300 sm:text-sm">
              <li>
                <a
                  href={OFFICIAL_CONTACT.primaryEmailHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                  <span className="break-all">Email: {OFFICIAL_CONTACT.primaryEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CONTACT.supportEmailHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-teal-400" aria-hidden="true" />
                  <span className="break-all">Hỗ trợ: {OFFICIAL_CONTACT.supportEmail}</span>
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <a
                  href={OFFICIAL_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>Điện thoại: {OFFICIAL_CONTACT.phoneDisplay}</span>
                </a>
                <a
                  href={OFFICIAL_CONTACT.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-teal-300 transition-colors hover:text-teal-200 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Zalo</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Follow us */}
          <div className="lg:col-span-2 lg:pl-6">
            <h3 className="font-heading text-sm font-bold text-white">Theo dõi chúng tôi</h3>
            <p className="mt-3 text-xs text-slate-400">(đang cập nhật)</p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-700/70 pt-5 text-center text-xs text-slate-400">
          &copy; {currentYear} {BRAND.fullName}. Tất cả quyền được bảo lưu.
        </div>
      </div>
    </footer>
  );
}
