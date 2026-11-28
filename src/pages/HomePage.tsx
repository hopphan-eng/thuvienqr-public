import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Grid,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { ProductCard } from '../components/ProductCard';
import { CtaBanner } from '../components/CtaBanner';
import { BRAND, ECOSYSTEM_BENEFITS, ECOSYSTEM_PILLARS } from '../data/ecosystemContent';
import { getDevelopingProducts, getFeaturedProducts } from '../data/products';
import { usePageMeta } from '../hooks/usePageMeta';

export function HomePage() {
  usePageMeta({
    title: 'Hệ sinh thái phần mềm giáo dục – Phan Hợp | Công nghệ đồng hành cùng giáo dục',
    description:
      'Cổng thông tin trung tâm của Hệ sinh thái phần mềm giáo dục – Phan Hợp. Công nghệ đồng hành cùng giáo dục.',
  });

  const featuredProducts = getFeaturedProducts();
  const developingProducts = getDevelopingProducts();

  return (
    <div>
      {/* 1. Banner chính giới thiệu Hệ sinh thái */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-b from-blue-50 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {BRAND.tagline}
              </span>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.18]">
                Hệ sinh thái phần mềm giáo dục –{' '}
                <span className="text-blue-600">{BRAND.shortName}</span>
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Cổng thông tin trung tâm giới thiệu, kết nối và định hướng phát triển các sản phẩm
                phần mềm giáo dục độc lập phục vụ quản lý thư viện, học tập số, kiểm tra đánh giá,
                trò chơi giáo dục và thực hành lập trình.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  <Grid className="h-4 w-4" aria-hidden="true" />
                  Khám phá danh mục sản phẩm
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/ecosystem"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Giới thiệu hệ sinh thái
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 border-t border-blue-100 pt-6 sm:grid-cols-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  Cổng thông tin tập trung
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  Sản phẩm vận hành độc lập
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  Sẵn sàng mở rộng lâu dài
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white p-2.5 shadow-lg shadow-blue-900/5">
                <img
                  src="/images/ecosystem-hero.jpg"
                  alt="Minh họa Hệ sinh thái phần mềm giáo dục Phan Hợp kết nối các sản phẩm giáo dục số"
                  className="aspect-16/10 w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Thông điệp thương hiệu & Giới thiệu tổng quan hệ sinh thái */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeader
          badge="Định hướng phát triển"
          title="Công nghệ đồng hành cùng giáo dục"
          description="Phan Hợp định vị là thương hiệu chung của toàn bộ hệ sinh thái. Mỗi phần mềm giải quyết một nhu cầu cụ thể trong nhà trường, vận hành độc lập nhưng được kết nối thống nhất tại cổng thông tin này."
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ECOSYSTEM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all hover:border-blue-200 hover:shadow-sm"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Danh mục các phần mềm nổi bật */}
      <section className="border-y border-blue-100 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeader
              align="left"
              badge="Danh mục sản phẩm nổi bật"
              title="Các phần mềm giáo dục đã có website và ứng dụng"
              description="Mỗi sản phẩm được triển khai độc lập với chức năng chuyên biệt, giúp giáo viên, học sinh và nhà trường lựa chọn công cụ phù hợp."
            />
            <Link
              to="/products"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              Xem toàn bộ sản phẩm
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Khu vực sản phẩm mới hoặc đang phát triển */}
      {developingProducts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/80 via-white to-white p-6 shadow-xs sm:p-10">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  Đang phát triển &amp; Mở rộng
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Sản phẩm đang tiếp tục hoàn thiện
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  Hệ sinh thái Phan Hợp liên tục nghiên cứu và phát triển thêm các công cụ giáo
                  dục mới. Các sản phẩm dưới đây đang trong giai đoạn hoàn thiện trước khi mở truy
                  cập công khai rộng rãi.
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                Xem tất cả trạng thái
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {developingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}

              <div className="flex flex-col justify-between rounded-2xl border border-dashed border-blue-200 bg-white/80 p-6">
                <div>
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Định hướng mở rộng
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    Sẵn sàng bổ sung phần mềm mới
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Danh mục sản phẩm được thiết kế theo cấu trúc dữ liệu tập trung, cho phép tích
                    hợp thêm các sản phẩm giáo dục mới thuộc nhiều lĩnh vực trong tương lai.
                  </p>
                </div>
                <Link
                  to="/ecosystem"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  Tìm hiểu kiến trúc hệ sinh thái
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Lợi ích đối với giáo viên, học sinh và nhà trường */}
      <section className="border-t border-blue-100 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            badge="Giá trị mang lại"
            title="Lợi ích thiết thực đối với giáo viên, học sinh và nhà trường"
            description="Hướng đến việc hỗ trợ các hoạt động dạy học, kiểm tra, quản lý và tự học bằng những phần mềm gọn nhẹ, dễ tiếp cận."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {ECOSYSTEM_BENEFITS.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.audience}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 transition-colors hover:border-blue-200"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{group.audience}</h3>
                      <p className="mt-0.5 text-xs font-medium text-blue-700">{group.subtitle}</p>
                    </div>
                  </div>
                  <ul className="mt-5 space-y-2.5 border-t border-slate-200/80 pt-4">
                    {group.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-slate-600">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Khu vực mời trải nghiệm và liên hệ */}
      <CtaBanner
        title="Đồng hành cùng Hệ sinh thái phần mềm giáo dục – Phan Hợp"
        description="Khám phá danh mục sản phẩm đang có, xem hướng dẫn sử dụng hoặc gửi thông tin trao đổi về nhu cầu áp dụng tại nhà trường."
        primaryLabel="Khám phá sản phẩm"
        primaryTo="/products"
        secondaryLabel="Liên hệ trao đổi"
        secondaryTo="/contact"
      />
    </div>
  );
}
