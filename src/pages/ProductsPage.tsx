import { useMemo, useState } from 'react';
import { Filter, Grid, Info } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { ProductCard } from '../components/ProductCard';
import { CtaBanner } from '../components/CtaBanner';
import {
  getSortedProducts,
  PRODUCT_CATEGORIES,
} from '../data/products';
import type { ProductCategory, ProductStatus } from '../types/product';
import { usePageMeta } from '../hooks/usePageMeta';

type StatusFilter = 'all' | ProductStatus;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả trạng thái' },
  { id: 'active', label: 'Đang hoạt động' },
  { id: 'refining', label: 'Đang hoàn thiện' },
  { id: 'developing', label: 'Đang phát triển' },
];

export function ProductsPage() {
  usePageMeta({
    title: 'Danh mục sản phẩm',
    description:
      'Khám phá các sản phẩm phần mềm giáo dục độc lập thuộc Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
  });

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');

  const allProducts = useMemo(() => getSortedProducts(), []);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesStatus = selectedStatus === 'all' || product.status === selectedStatus;
      return matchesCategory && matchesStatus;
    });
  }, [allProducts, selectedCategory, selectedStatus]);

  return (
    <div>
      <PageHero
        icon={Grid}
        badge="Danh mục sản phẩm"
        title="Các phần mềm thuộc Hệ sinh thái giáo dục – Phan Hợp"
        description="Danh mục tập trung các sản phẩm phần mềm giáo dục độc lập. Bạn có thể lọc theo lĩnh vực hoặc trạng thái phát triển để xem giới thiệu chi tiết và truy cập ứng dụng tương ứng."
      />

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Filter Bar */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Filter className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Lọc sản phẩm theo lĩnh vực
          </div>

          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Lọc theo lĩnh vực">
            {PRODUCT_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={isActive}
                  className={[
                    'cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700',
                  ].join(' ')}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
              {STATUS_FILTERS.map((status) => {
                const isActive = selectedStatus === status.id;
                return (
                  <button
                    key={status.id}
                    type="button"
                    onClick={() => setSelectedStatus(status.id)}
                    aria-pressed={isActive}
                    className={[
                      'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                        : 'text-slate-600 hover:bg-slate-100',
                    ].join(' ')}
                  >
                    {status.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-slate-500">
              Hiển thị <strong className="text-slate-800">{filteredProducts.length}</strong> /{' '}
              {allProducts.length} sản phẩm
            </p>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
            <Info className="mx-auto h-8 w-8 text-blue-500" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Chưa có sản phẩm thuộc bộ lọc đã chọn
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Danh mục hệ sinh thái sẽ tiếp tục được mở rộng cho nhiều lĩnh vực giáo dục khác nhau
              trong tương lai.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedStatus('all');
              }}
              className="mt-4 inline-flex cursor-pointer items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        )}
      </section>

      <CtaBanner
        title="Cần tìm hiểu sâu hơn về một sản phẩm cụ thể?"
        description="Xem hướng dẫn sử dụng hoặc gửi yêu cầu trao đổi qua trang Liên hệ của Hệ sinh thái Phan Hợp."
        primaryLabel="Xem hướng dẫn"
        primaryTo="/guide"
        secondaryLabel="Liên hệ trao đổi"
        secondaryTo="/contact"
      />
    </div>
  );
}
