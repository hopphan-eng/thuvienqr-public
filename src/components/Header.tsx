import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react';
import { NAV_ITEMS } from '../constants/navigation';
import { BRAND } from '../data/ecosystemContent';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'relative inline-flex items-center gap-1 px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap',
      isActive
        ? 'text-[#1D63DC] font-semibold after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#1D63DC]'
        : 'text-slate-700 hover:text-[#1D63DC]',
    ].join(' ');

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
      isActive
        ? 'bg-[#1D63DC] text-white'
        : 'text-slate-700 hover:bg-blue-50 hover:text-[#1D63DC]',
    ].join(' ');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <BrandLogo className="h-9 w-11 shrink-0" />
          <div className="leading-tight">
            <span className="block font-heading text-lg font-extrabold tracking-tight text-[#0F294A]">
              {BRAND.fullName}
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              {BRAND.tagline}
            </span>
          </div>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-2 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={navLinkClass}
            >
              <span>{item.label}</span>
              {item.path === '/products' && (
                <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              )}
            </NavLink>
          ))}
          <NavLink to="/contact" className={navLinkClass}>
            Liên hệ
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/products"
            aria-label="Tìm kiếm sản phẩm"
            title="Tìm kiếm & lọc sản phẩm"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-blue-50 hover:text-[#1D63DC]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63DC] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1552BD]"
          >
            Trải nghiệm ngay
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2.5 text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#1D63DC] lg:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Điều hướng di động"
          className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              Liên hệ
            </NavLink>
          </div>
          <div className="mt-3 border-t border-slate-100 pt-3">
            <Link
              to="/demo"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D63DC] px-4 py-3 text-sm font-semibold text-white shadow-sm"
            >
              Trải nghiệm ngay
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
