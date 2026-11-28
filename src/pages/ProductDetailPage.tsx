import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  getProductBySlug,
  getSortedProducts,
  STATUS_STYLES,
} from '../data/products';
import {
  SOLUTION_BENEFITS,
  TRADITIONAL_PROBLEMS,
  WORKFLOW_STEPS,
} from '../data/siteContent';
import { SectionHeader } from '../components/SectionHeader';
import { NotFoundPage } from './NotFoundPage';
import { usePageMeta } from '../hooks/usePageMeta';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? getProductBySlug(slug) : undefined;

  usePageMeta({
    title: product ? product.name : 'Không tìm thấy sản phẩm',
    description: product?.shortDescription,
  });

  if (!product) {
    return <NotFoundPage />;
  }

  const statusStyle = STATUS_STYLES[product.status];
  const categoryLabel = CATEGORY_LABELS[product.category];
  const canLaunchExternal = Boolean(product.websiteUrl && product.allowExternalAccess);
  const otherProducts = getSortedProducts().filter((item) => item.id !== product.id);
  const isLibraryProduct = product.id === 'thuvien-qr-thcs';

  return (
    <div>
      {/* Breadcrumb & Hero */}
      <section className="border-b border-blue-100 bg-gradient-to-b from-blue-50/90 via-white to-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 transition-colors hover:text-blue-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay lại danh mục Sản phẩm
          </Link>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                  {categoryLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${statusStyle.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`} />
                  {product.statusLabel}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-600">{product.description}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                {canLaunchExternal && product.websiteUrl ? (
                  <a
                    href={product.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                  >
                    {product.primaryCtaLabel}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800">
                    <Info className="h-4 w-4" aria-hidden="true" />
                    Đang hoàn thiện – Chưa mở truy cập công khai
                  </span>
                )}

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                >
                  Liên hệ trao đổi
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white p-2.5 shadow-md shadow-blue-900/5">
                <img
                  src={product.image}
                  alt={`Minh họa sản phẩm ${product.name}`}
                  className="aspect-16/10 w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {product.statusNote && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 text-sm text-blue-950">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Thông tin trạng thái hiện tại</p>
                    <p className="mt-1 leading-relaxed text-blue-900">{product.statusNote}</p>
                  </div>
                </div>
              </div>
            )}

            {product.highlights && product.highlights.length > 0 && (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
                <h2 className="text-xl font-bold text-slate-900">Điểm nổi bật &amp; phạm vi hỗ trợ</h2>
                <ul className="mt-5 space-y-3">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.developmentDirection && (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex items-center gap-2 text-blue-700">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900">Định hướng phát triển</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {product.developmentDirection}
                </p>
              </div>
            )}

            {product.sampleContentNote && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-sm text-amber-950">
                <p className="leading-relaxed">{product.sampleContentNote}</p>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-slate-900">
                <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
                <h2 className="text-base font-bold">Đối tượng sử dụng</h2>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.targetUsers.map((user) => (
                  <span
                    key={user}
                    className="rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-1.5 text-xs font-medium text-blue-800"
                  >
                    {user}
                  </span>
                ))}
              </div>
            </div>

            {product.relatedInternalLinks && product.relatedInternalLinks.length > 0 && (
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <div className="flex items-center gap-2 text-slate-900">
                  <Layers className="h-5 w-5 text-blue-600" aria-hidden="true" />
                  <h2 className="text-base font-bold">Tài liệu &amp; liên kết liên quan</h2>
                </div>
                <div className="mt-4 space-y-2.5">
                  {product.relatedInternalLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-6">
              <h2 className="text-sm font-bold text-slate-900">Kiến trúc độc lập</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Sản phẩm này vận hành độc lập trong Hệ sinh thái phần mềm giáo dục – Phan Hợp, có
                ứng dụng và dữ liệu tách biệt với website cổng thông tin trung tâm.
              </p>
            </div>
          </aside>
        </div>

        {/* Preserved Deep Showcase for Thư viện QR THCS from Phase 2 */}
        {isLibraryProduct && (
          <div className="mt-16 space-y-14 border-t border-blue-100 pt-14">
            <div>
              <SectionHeader
                badge="Thực trạng & Giải pháp"
                title="Giải quyết bài toán quản lý thư viện trường THCS bằng mã QR"
                description="Tối ưu quy trình mượn – trả, theo dõi từng bản sao sách và giảm tải ghi chép thủ công cho cán bộ thư viện."
              />
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {TRADITIONAL_PROBLEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                    >
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-3 text-sm font-semibold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid items-center gap-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <img
                  src="/images/librarian-qr-scan.jpg"
                  alt="Minh họa sách gắn tem mã QR, thẻ thư viện và thiết bị quét mã"
                  className="aspect-4/3 w-full rounded-2xl border border-blue-100 object-cover"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {SOLUTION_BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div
                      key={benefit.title}
                      className="rounded-2xl border border-blue-100 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-semibold text-slate-900">{benefit.title}</h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {benefit.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <SectionHeader
                badge="Quy trình vận hành"
                title="4 bước triển khai Thư viện QR THCS"
              />
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {WORKFLOW_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xl font-bold text-blue-200">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Other Products in Ecosystem */}
        <div className="mt-16 border-t border-slate-200 pt-12">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Sản phẩm khác trong Hệ sinh thái Phan Hợp
            </h2>
            <Link
              to="/products"
              className="text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Xem tất cả
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {otherProducts.map((item) => (
              <Link
                key={item.id}
                to={item.detailUrl}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-colors hover:border-blue-200"
              >
                <span className="text-xs font-semibold text-blue-700">
                  {CATEGORY_LABELS[item.category]}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900">{item.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.shortDescription}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
