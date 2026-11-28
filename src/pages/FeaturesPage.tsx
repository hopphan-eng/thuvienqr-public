import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { CtaBanner } from '../components/CtaBanner';
import { FEATURE_GROUPS } from '../data/siteContent';
import { usePageMeta } from '../hooks/usePageMeta';

export function FeaturesPage() {
  usePageMeta({
    title: 'Tính năng Thư viện QR THCS',
    description:
      'Chi tiết 7 nhóm tính năng cốt lõi của sản phẩm Thư viện QR THCS thuộc Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
  });

  return (
    <div>
      <PageHero
        icon={Layers}
        badge="Chi tiết tính năng • Sản phẩm Thư viện QR THCS"
        title="Các nhóm tính năng cốt lõi của Thư viện QR THCS"
        description="Tổng hợp 7 nhóm tính năng của sản phẩm Thư viện QR THCS thuộc Hệ sinh thái phần mềm giáo dục – Phan Hợp, từ quản lý bản sao sách, thẻ bạn đọc, quét mã QR đến báo cáo và AI Thủ thư."
      >
        <div className="mb-4">
          <Link
            to="/products/thu-vien-qr-thcs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay lại trang giới thiệu Thư viện QR THCS
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {FEATURE_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50"
            >
              {group.title}
            </a>
          ))}
        </div>
      </PageHero>

      {/* Visual overview banner */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Đồng bộ dữ liệu thư viện
            </span>
            <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
              Kết nối xuyên suốt từ kho sách vật lý đến số liệu quản lý
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Mỗi nhóm tính năng đảm nhận một khâu nghiệp vụ rõ ràng nhưng dùng chung dữ liệu định
              danh sách và thẻ bạn đọc. Nhờ đó, thông tin mượn – trả, quá hạn và thống kê luôn
              thống nhất mà không cần nhập liệu lặp lại.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/40 p-2">
              <img
                src="/images/books-management.jpg"
                alt="Minh họa số hóa danh mục sách, gắn mã QR và thống kê trên máy tính"
                className="aspect-16/9 w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7 Feature Groups */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-6">
          {FEATURE_GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <article
                key={group.id}
                id={group.id}
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-colors hover:border-blue-200 sm:p-8"
              >
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {group.badge}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl">
                      {group.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {group.summary}
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
                      <h3 className="text-sm font-semibold text-slate-900">Chức năng chính</h3>
                      <ul className="mt-3 space-y-2.5">
                        {group.capabilities.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                      <h3 className="text-sm font-semibold text-blue-900">Lợi ích mang lại</h3>
                      <ul className="mt-3 space-y-2.5">
                        {group.benefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2.5 text-sm text-slate-700"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CtaBanner
        title="Muốn hình dung trực quan cách vận hành các tính năng này?"
        description="Tham khảo phòng trải nghiệm nghiệp vụ thủ thư hoặc xem hướng dẫn sử dụng theo từng vai trò trong nhà trường."
        primaryLabel="Đến trang Dùng thử"
        primaryTo="/demo"
        secondaryLabel="Xem hướng dẫn sử dụng"
        secondaryTo="/guide"
      />
    </div>
  );
}
