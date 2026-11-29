import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  ExternalLink,
  Info,
  KeyRound,
  Layers,
  Sparkles,
  Target,
  Users,
  X,
  ZoomIn,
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
import { VideoShowcaseCard } from '../components/VideoShowcaseCard';
import { NotFoundPage } from './NotFoundPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { getProductVideo } from '../data/videos';
import type { ProductScreenshot } from '../types/product';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? getProductBySlug(slug) : undefined;
  const [lightboxShot, setLightboxShot] = useState<ProductScreenshot | null>(null);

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
  const isVideoStudioProduct = product.id === 'video-tao-bai-giang';
  const productVideo = getProductVideo(product.id);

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

              <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                <KeyRound className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                Điều kiện truy cập: {product.accessRequirement}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {isVideoStudioProduct ? (
                  <Link
                    to="/video-studio"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                  >
                    {product.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : canLaunchExternal && product.websiteUrl ? (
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
                    Đang phát triển – Chưa mở truy cập công khai
                  </span>
                )}

                {isLibraryProduct && (
                  <Link
                    to="/demo/thuvien-qr"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                  >
                    Mở Phòng trải nghiệm
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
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

      {/* Main 6 Standardized Sections */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* 1. Mục đích và vấn đề giáo dục cần giải quyết */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  Mục đích &amp; vấn đề giáo dục cần giải quyết
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                {product.problemSolved}
              </p>
            </div>

            {/* 3. Chức năng thực tế đã hoàn thành */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                Chức năng thực tế đã xác minh trên ứng dụng
              </h2>
              <ul className="mt-5 space-y-3">
                {product.verifiedFeatures.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Hình ảnh giao diện thật của ứng dụng */}
            {product.screenshots.length > 0 && (
              <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Hình ảnh giao diện thực tế
                      </h2>
                      <p className="text-xs text-slate-500">
                        Ảnh chụp trực tiếp từ ứng dụng đang chạy (bấm vào ảnh để xem phóng lớn)
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-5 grid gap-5 ${product.screenshots.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}
                >
                  {product.screenshots.map((shot) => (
                    <figure
                      key={shot.src}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxShot(shot)}
                        aria-label={`Xem phóng lớn: ${shot.caption}`}
                        className="group relative block w-full cursor-pointer overflow-hidden bg-slate-100 text-left"
                      >
                        <img
                          src={shot.src}
                          alt={shot.alt}
                          loading="lazy"
                          className="aspect-16/10 w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                          Phóng lớn
                        </span>
                      </button>
                      <figcaption className="border-t border-slate-200/80 px-4 py-3 text-xs leading-relaxed text-slate-600">
                        {shot.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* Video giới thiệu sản phẩm */}
            {productVideo && <VideoShowcaseCard video={productVideo} compact />}

            {/* 5. Hướng dẫn trải nghiệm và cách sử dụng */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  Hướng dẫn trải nghiệm &amp; cách sử dụng
                </h2>
              </div>
              <ol className="mt-5 space-y-3">
                {product.usageGuide.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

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

          {/* Right Sidebar: Section 2 (Đối tượng), Section 6 (Trạng thái & Truy cập), Links */}
          <aside className="space-y-6 lg:col-span-4">
            {/* 6. Trạng thái hiện tại & điều kiện truy cập */}
            <div className="rounded-3xl border border-blue-200 bg-blue-50/60 p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">Trạng thái hiện tại</h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dotClass}`} />
                  {product.statusLabel}
                </span>
              </div>
              <p className="mt-3 text-xs font-semibold text-blue-800">
                {product.accessRequirement}
              </p>
              {product.statusNote && (
                <p className="mt-2 text-xs leading-relaxed text-slate-700">{product.statusNote}</p>
              )}
            </div>

            {/* 2. Đối tượng sử dụng */}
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
                Sản phẩm vận hành độc lập trong PhanHop Edu, có ứng dụng và dữ liệu tách biệt với
                website cổng thông tin trung tâm.
              </p>
            </div>
          </aside>
        </div>

        {/* Preserved Deep Showcase for Thư viện QR THCS */}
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
                  loading="lazy"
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
              Sản phẩm khác thuộc PhanHop Edu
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

      {/* Fullscreen Lightbox Modal for Real Screenshots */}
      {lightboxShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh chụp giao diện thực tế"
          onClick={() => setLightboxShot(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                {lightboxShot.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxShot(null)}
                aria-label="Đóng cửa sổ xem ảnh"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto bg-slate-100 p-2 sm:p-4">
              <img
                src={lightboxShot.src}
                alt={lightboxShot.alt}
                className="mx-auto w-full rounded-lg border border-slate-200 object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
