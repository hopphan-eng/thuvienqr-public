import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Grid,
  HeartHandshake,
  Lightbulb,
  PlayCircle,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { ProductCard } from '../components/ProductCard';
import { CtaBanner } from '../components/CtaBanner';
import { VideoShowcaseCard } from '../components/VideoShowcaseCard';
import { BRAND } from '../data/ecosystemContent';
import { getSortedProducts } from '../data/products';
import { ECOSYSTEM_INTRO_VIDEO } from '../data/videos';
import { usePageMeta } from '../hooks/usePageMeta';

const HERO_HIGHLIGHTS = ['Dễ sử dụng', 'Hiệu quả', 'Có sản phẩm miễn phí'];

const PHANHOP_VALUES = [
  {
    icon: Wrench,
    title: 'Thiết thực',
    description:
      'Mỗi phần mềm tập trung giải quyết đúng một bài toán cụ thể trong công tác quản lý và dạy học tại trường THCS.',
  },
  {
    icon: CheckCircle2,
    title: 'Dễ sử dụng',
    description:
      'Giao diện tiếng Việt sáng, gọn, trực quan giúp giáo viên, thủ thư và học sinh làm quen nhanh chóng.',
  },
  {
    icon: HeartHandshake,
    title: 'Hỗ trợ giáo dục',
    description:
      'Đồng hành cùng nhà trường trong chuyển đổi số từng bước, ưu tiên sự thân thiện và an toàn dữ liệu.',
  },
  {
    icon: Lightbulb,
    title: 'Không ngừng đổi mới',
    description:
      'Liên tục lắng nghe góp ý từ thực tế giảng dạy để hoàn thiện sản phẩm hiện có và mở rộng công cụ mới.',
  },
];

export function HomePage() {
  usePageMeta({
    title: 'PhanHop Edu | Công nghệ đồng hành cùng giáo dục',
    description:
      'PhanHop Edu – Giải pháp phần mềm hiện đại, thiết thực dành cho giáo viên, học sinh và nhà trường. Công nghệ đồng hành cùng giáo dục.',
  });

  const allProducts = getSortedProducts();

  return (
    <div>
      {/* B. Banner chính */}
      <section className="relative overflow-hidden border-b border-blue-100/90 bg-gradient-to-br from-blue-50/90 via-white to-teal-50/50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-teal-200/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-blue-200/35 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-700 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                Education Technology • {BRAND.fullName}
              </span>

              <h1 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
                <span className="bg-gradient-to-r from-blue-700 to-teal-600 bg-clip-text text-transparent">
                  {BRAND.fullName}
                </span>{' '}
                – Công nghệ đồng hành cùng giáo dục.
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Giải pháp phần mềm hiện đại, thiết thực dành cho giáo viên, học sinh và nhà trường.
              </p>

              {/* 3 điểm nổi bật */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                {HERO_HIGHLIGHTS.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs sm:text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>

              {/* Hai nút CTA chính */}
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#products-showcase"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:from-blue-700 hover:to-teal-700"
                >
                  <Grid className="h-4 w-4" aria-hidden="true" />
                  Khám phá ngay
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#video-showcase"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-6 py-3.5 text-sm font-semibold text-blue-700 shadow-xs transition-colors hover:bg-blue-50"
                >
                  <PlayCircle className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  Xem video giới thiệu
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl border border-blue-100/90 bg-white p-3 shadow-xl shadow-blue-900/8">
                <img
                  src="/images/ecosystem-hero.jpg"
                  alt="Minh họa PhanHop Edu kết nối các phần mềm giáo dục hiện đại cho nhà trường"
                  className="aspect-16/10 w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Khu vực 5 sản phẩm trực quan (ảnh giao diện thật) */}
      <section
        id="products-showcase"
        className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            align="left"
            badge="Hệ sinh thái sản phẩm"
            title="5 phần mềm giáo dục của PhanHop Edu"
            description="Mỗi sản phẩm giải quyết một nhu cầu cụ thể trong nhà trường, hiển thị ảnh chụp giao diện thực tế và trạng thái hoạt động minh bạch."
          />
          <Link
            to="/products"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-xs transition-colors hover:bg-blue-50"
          >
            Lọc theo lĩnh vực
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {allProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* D. Khu vực video giới thiệu */}
      <section
        id="video-showcase"
        className="scroll-mt-20 border-y border-blue-100 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            badge="Video giới thiệu"
            title="Tìm hiểu trực quan về PhanHop Edu"
            description="Khung video tỷ lệ 16:9 giới thiệu tổng quan hệ sinh thái và cách áp dụng từng phần mềm trong hoạt động dạy học, quản lý."
          />
          <div className="mt-10">
            <VideoShowcaseCard video={ECOSYSTEM_INTRO_VIDEO} />
          </div>
        </div>
      </section>

      {/* E. Khu vực giới thiệu PhanHop Edu */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white p-3 shadow-lg shadow-blue-900/5">
              <img
                src="/images/books-management.jpg"
                alt="Minh họa công nghệ giáo dục thân thiện và hiện đại của PhanHop Edu"
                loading="lazy"
                className="aspect-16/10 w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <SectionHeader
              align="left"
              badge="Về PhanHop Edu"
              title="Đồng hành thiết thực cùng giáo viên, học sinh và nhà trường"
              description="PhanHop Edu phát triển các phần mềm giáo dục độc lập, gọn nhẹ và sát thực tế giảng dạy tại trường THCS – giúp thầy cô tiết kiệm thời gian và tạo hứng thú học tập cho học sinh."
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {PHANHOP_VALUES.map((value) => {
                const Icon = value.icon;
                return (
                  <div
                    key={value.title}
                    className="rounded-2xl border border-blue-100/90 bg-white p-5 shadow-xs transition-colors hover:border-teal-200"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-heading text-sm font-bold text-slate-900">
                        {value.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {value.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-7">
              <Link
                to="/ecosystem"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-xs transition-colors hover:bg-blue-50"
              >
                <Compass className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Tìm hiểu thêm về PhanHop Edu
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <CtaBanner
        title="Sẵn sàng trải nghiệm các sản phẩm của PhanHop Edu?"
        description="Mở Phòng trải nghiệm Thư viện QR THCS trên dữ liệu mô phỏng hoặc liên hệ trực tiếp để trao đổi về nhu cầu áp dụng tại nhà trường."
        primaryLabel="Trải nghiệm ngay"
        primaryTo="/demo"
        secondaryLabel="Liên hệ trao đổi"
        secondaryTo="/contact"
      />
    </div>
  );
}
