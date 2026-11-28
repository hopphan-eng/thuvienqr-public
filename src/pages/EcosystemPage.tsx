import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Blocks,
  CheckCircle2,
  Compass,
  Grid,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SectionHeader } from '../components/SectionHeader';
import { CtaBanner } from '../components/CtaBanner';
import { BRAND, ECOSYSTEM_BENEFITS, ECOSYSTEM_PILLARS } from '../data/ecosystemContent';
import { getSortedProducts } from '../data/products';
import { usePageMeta } from '../hooks/usePageMeta';

export function EcosystemPage() {
  usePageMeta({
    title: 'Giới thiệu hệ sinh thái',
    description:
      'Tìm hiểu định hướng phát triển, kiến trúc sản phẩm độc lập và các giá trị giáo dục của Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
  });

  const products = getSortedProducts();

  return (
    <div>
      <PageHero
        icon={Compass}
        badge="Giới thiệu hệ sinh thái"
        title={BRAND.fullName}
        description="Phan Hợp là thương hiệu chung của hệ sinh thái các phần mềm giáo dục độc lập. Website này đóng vai trò cổng thông tin trung tâm giúp nhà trường, giáo viên và học sinh tiếp cận tập trung toàn bộ sản phẩm."
      >
        <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-xs">
          Thông điệp thương hiệu: {BRAND.tagline}
        </div>
      </PageHero>

      {/* Mô hình tổ chức hệ sinh thái */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Blocks className="h-3.5 w-3.5" aria-hidden="true" />
              Mô hình phát triển độc lập &amp; linh hoạt
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Một cổng thông tin chung cho nhiều phần mềm giáo dục chuyên biệt
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Thay vì gộp mọi nghiệp vụ vào một ứng dụng cồng kềnh, mỗi sản phẩm trong hệ sinh
              thái Phan Hợp được xây dựng như một phần mềm độc lập, có thể sử dụng công nghệ, cơ
              sở dữ liệu, tên miền và kho mã nguồn riêng.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                'Mỗi ứng dụng tập trung giải quyết tốt một nhóm nhu cầu giáo dục cụ thể.',
                'Không bắt buộc dùng chung tài khoản hay cơ sở dữ liệu giữa các sản phẩm.',
                'Dễ dàng bổ sung sản phẩm mới vào danh mục trung tâm mà không phải viết lại website.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/40 p-2.5">
              <img
                src="/images/ecosystem-hero.jpg"
                alt="Minh họa cấu trúc kết nối của Hệ sinh thái phần mềm giáo dục Phan Hợp"
                className="aspect-16/10 w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 trụ cột định hướng */}
      <section className="border-y border-blue-100 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            badge="Nguyên tắc xây dựng"
            title="4 trụ cột định hướng của hệ sinh thái Phan Hợp"
            description="Đặt sự rõ ràng, thực tế và khả năng mở rộng bền vững làm trọng tâm trong từng sản phẩm."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ECOSYSTEM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tổng quan các sản phẩm hiện có */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            align="left"
            badge="Bản đồ sản phẩm hiện tại"
            title="Các sản phẩm thuộc hệ sinh thái Phan Hợp"
            description="Bao gồm các sản phẩm đã có website/ứng dụng và sản phẩm đang tiếp tục phát triển."
          />
          <Link
            to="/products"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <Grid className="h-4 w-4" aria-hidden="true" />
            Mở trang Sản phẩm
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Link
              key={product.id}
              to={product.detailUrl}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:border-blue-200 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  Sản phẩm #{product.displayOrder}
                </span>
                <span className="text-xs font-medium text-slate-500">{product.statusLabel}</span>
              </div>
              <h3 className="mt-2.5 text-base font-bold text-slate-900 group-hover:text-blue-700">
                {product.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {product.shortDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Giá trị theo đối tượng */}
      <section className="border-t border-blue-100 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            badge="Đối tượng phục vụ"
            title="Hướng tới cộng đồng giáo dục"
            description="Mỗi sản phẩm được thiết kế xoay quanh nhu cầu thực tế của giáo viên, học sinh và nhà trường."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {ECOSYSTEM_BENEFITS.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.audience}
                  className="rounded-2xl border border-blue-100 bg-slate-50/70 p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{group.audience}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{group.subtitle}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 text-sm text-blue-950">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong>Cam kết thông tin minh bạch:</strong> Website chỉ giới thiệu các sản phẩm
                và tính năng có căn cứ thực tế, nêu rõ trạng thái đang hoạt động hay đang phát
                triển và không đưa ra số liệu thống kê hoặc cam kết thương mại chưa được xác nhận.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Khám phá chi tiết từng phần mềm trong hệ sinh thái"
        description="Xem danh mục sản phẩm theo lĩnh vực hoặc gửi thông tin trao đổi với đội ngũ phát triển."
        primaryLabel="Xem danh mục sản phẩm"
        primaryTo="/products"
        secondaryLabel="Liên hệ trao đổi"
        secondaryTo="/contact"
      />
    </div>
  );
}
