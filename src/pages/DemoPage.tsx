import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Database,
  ExternalLink,
  Info,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { DEMO_PREVIEW_ITEMS } from '../data/siteContent';
import { CATEGORY_LABELS, getSortedProducts } from '../data/products';

export function DemoPage() {
  const [showStatusNotice, setShowStatusNotice] = useState(false);
  const accessibleProducts = getSortedProducts().filter(
    (product) => product.allowExternalAccess && product.websiteUrl,
  );

  return (
    <div>
      <PageHero
        icon={PlayCircle}
        badge="Trải nghiệm hệ sinh thái"
        title="Trải nghiệm sản phẩm trong Hệ sinh thái Phan Hợp"
        description="Khám phá trực tiếp các ứng dụng đã sẵn sàng truy cập hoặc tìm hiểu thông tin về phòng trải nghiệm nghiệp vụ thủ thư mô phỏng độc lập của sản phẩm Thư viện QR THCS."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Khu vực 1: Truy cập nhanh các sản phẩm đã có website/ứng dụng */}
        <div>
          <SectionHeader
            align="left"
            badge="Ứng dụng đã sẵn sàng truy cập"
            title="Trải nghiệm trực tiếp các sản phẩm đang hoạt động"
            description="Mỗi phần mềm chạy trên địa chỉ web độc lập. Chọn sản phẩm bạn quan tâm để mở ứng dụng tương ứng hoặc xem phần giới thiệu chi tiết."
          />

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {accessibleProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-colors hover:border-blue-200"
              >
                <div>
                  <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{product.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {product.shortDescription}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  {product.websiteUrl && (
                    <a
                      href={product.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:text-sm"
                    >
                      {product.primaryCtaLabel}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <Link
                    to={product.detailUrl}
                    className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 sm:text-sm"
                  >
                    {product.detailCtaLabel}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Khu vực 2: Giới thiệu Phòng trải nghiệm nghiệp vụ thủ thư (Thư viện QR THCS) */}
        <div className="mt-16 border-t border-blue-100 pt-14">
          <div className="grid items-center gap-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                Môi trường dữ liệu mô phỏng độc lập • Thư viện QR THCS
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Phòng trải nghiệm nghiệp vụ thủ thư (đang chuẩn bị)
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Riêng với sản phẩm <strong>Thư viện QR THCS</strong>, cổng thông tin sẽ tích hợp
                một <strong>môi trường dữ liệu mô phỏng độc lập</strong> giúp thủ thư và nhà trường
                thao tác thử quy trình mượn – trả mã QR mà không cần tài khoản hay dữ liệu thật.
              </p>

              <div className="mt-5 space-y-2.5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 text-sm text-slate-700">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>Không kết nối cơ sở dữ liệu thật của trường học.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>Không yêu cầu đăng nhập tài khoản hay cung cấp thông tin cá nhân.</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowStatusNotice(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  Bắt đầu trải nghiệm
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <Link
                  to="/guide"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Xem hướng dẫn trước
                </Link>
              </div>

              {showStatusNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"
                >
                  <div className="flex items-start gap-3">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">
                        Phòng trải nghiệm nghiệp vụ Thư viện QR sẽ được triển khai ở giai đoạn tiếp
                        theo
                      </p>
                      <p className="mt-1 leading-relaxed text-blue-800">
                        Ở giai đoạn hiện tại, chức năng mô phỏng nghiệp vụ thủ thư chưa được xây
                        dựng. Bạn có thể tham khảo chi tiết{' '}
                        <Link to="/features" className="font-semibold underline hover:text-blue-950">
                          7 nhóm tính năng Thư viện QR THCS
                        </Link>{' '}
                        hoặc mở các sản phẩm đang hoạt động phía trên.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/40 p-2.5">
                <img
                  src="/images/demo-workspace-preview.jpg"
                  alt="Minh họa giao diện phòng trải nghiệm nghiệp vụ thủ thư trên máy tính và máy tính bảng"
                  className="aspect-16/9 w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_PREVIEW_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
