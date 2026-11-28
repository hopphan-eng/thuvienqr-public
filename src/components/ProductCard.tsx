import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, ExternalLink, KeyRound, Wrench } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/products';
import type { Product, ProductStatus } from '../types/product';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact';
}

const FLOATING_STATUS_STYLES: Record<ProductStatus, string> = {
  active: 'bg-[#34C77B] text-white',
  refining: 'bg-[#2BB8A9] text-white',
  developing: 'bg-[#F59E0B] text-white',
  coming_soon: 'bg-slate-600 text-white',
};

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const categoryLabel = CATEGORY_LABELS[product.category];
  const canLaunchExternal = Boolean(product.websiteUrl && product.allowExternalAccess);
  const realScreenshot = product.screenshots[0];
  const cardImageSrc = realScreenshot?.src ?? product.image;
  const cardImageAlt = realScreenshot?.alt ?? `Giao diện sản phẩm ${product.name}`;
  const floatingClass = FLOATING_STATUS_STYLES[product.status];

  const StatusIcon =
    product.status === 'active'
      ? CheckCircle2
      : product.status === 'refining'
        ? Wrench
        : Clock;

  if (variant === 'compact') {
    return (
      <article className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm shadow-blue-950/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
        <Link to={product.detailUrl} className="relative block">
          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-slate-100">
            <img
              src={cardImageSrc}
              alt={cardImageAlt}
              loading="lazy"
              decoding="async"
              className="aspect-16/10 w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          <span
            className={`absolute -bottom-2.5 right-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm ${floatingClass}`}
          >
            <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
            {product.statusLabel}
          </span>
        </Link>

        <div className="mt-4 flex flex-1 flex-col">
          <h3 className="font-heading text-[15px] font-bold leading-snug text-[#0F294A]">
            <Link to={product.detailUrl} className="transition-colors hover:text-[#1D63DC]">
              {product.name}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
            {product.shortDescription}
          </p>

          <div className="mt-4 flex justify-center">
            <Link
              to={product.detailUrl}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-[#1D63DC] transition-colors hover:border-[#1D63DC] hover:bg-blue-50"
            >
              {product.allowExternalAccess ? 'Xem chi tiết' : 'Xem giới thiệu'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-blue-950/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <Link to={product.detailUrl} className="relative block">
        <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-slate-100">
          <img
            src={cardImageSrc}
            alt={cardImageAlt}
            loading="lazy"
            decoding="async"
            className="aspect-16/10 w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <span
          className={`absolute -bottom-3 right-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${floatingClass}`}
        >
          <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {product.statusLabel}
        </span>
      </Link>

      <div className="mt-5 flex flex-1 flex-col">
        <div>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1D63DC]">
            {categoryLabel}
          </span>
        </div>

        <h3 className="mt-2.5 font-heading text-lg font-bold tracking-tight text-[#0F294A]">
          <Link to={product.detailUrl} className="transition-colors hover:text-[#1D63DC]">
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
          {product.shortDescription}
        </p>

        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <KeyRound className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
          <span>{product.accessRequirement}</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
          {canLaunchExternal && product.websiteUrl ? (
            <>
              <a
                href={product.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1D63DC] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1552BD] sm:text-sm"
              >
                {product.primaryCtaLabel}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              <Link
                to={product.detailUrl}
                className="inline-flex items-center justify-center gap-1 rounded-full border border-blue-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#1D63DC] transition-colors hover:bg-blue-50 sm:text-sm"
              >
                {product.detailCtaLabel}
              </Link>
            </>
          ) : (
            <Link
              to={product.detailUrl}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-sm font-semibold text-[#1D63DC] transition-colors hover:bg-blue-100"
            >
              {product.primaryCtaLabel}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
