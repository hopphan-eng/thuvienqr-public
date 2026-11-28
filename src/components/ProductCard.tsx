import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, KeyRound } from 'lucide-react';
import { CATEGORY_LABELS, STATUS_STYLES } from '../data/products';
import type { Product } from '../types/product';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const statusStyle = STATUS_STYLES[product.status];
  const categoryLabel = CATEGORY_LABELS[product.category];
  const canLaunchExternal = Boolean(product.websiteUrl && product.allowExternalAccess);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all hover:border-blue-200 hover:shadow-md">
      <Link to={product.detailUrl} className="group block overflow-hidden bg-blue-50/50">
        <img
          src={product.image}
          alt={`Minh họa sản phẩm ${product.name}`}
          loading="lazy"
          decoding="async"
          className="aspect-16/10 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            {categoryLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`} />
            {product.statusLabel || statusStyle.fallbackLabel}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900">
          <Link to={product.detailUrl} className="transition-colors hover:text-blue-700">
            {product.name}
          </Link>
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
          {product.shortDescription}
        </p>

        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <KeyRound className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
          <span>{product.accessRequirement}</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
          {canLaunchExternal && product.websiteUrl ? (
            <>
              <a
                href={product.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 sm:text-sm"
              >
                {product.primaryCtaLabel}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              <Link
                to={product.detailUrl}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 sm:text-sm"
              >
                {product.detailCtaLabel}
              </Link>
            </>
          ) : (
            <Link
              to={product.detailUrl}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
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
