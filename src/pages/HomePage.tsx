import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Gift,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Play,
  PlayCircle,
  RefreshCw,
  Rocket,
  ThumbsUp,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { BRAND } from '../data/ecosystemContent';
import { getSortedProducts } from '../data/products';
import { ECOSYSTEM_INTRO_VIDEO } from '../data/videos';
import { usePageMeta } from '../hooks/usePageMeta';

const HERO_HIGHLIGHTS = [
  { icon: Rocket, label: 'Dễ sử dụng' },
  { icon: BarChart3, label: 'Hiệu quả' },
  { icon: Gift, label: 'Có sản phẩm miễn phí' },
];

const WHY_VALUES = [
  { icon: Lightbulb, label: 'Thiết thực', color: 'text-emerald-600' },
  { icon: ThumbsUp, label: 'Dễ sử dụng', color: 'text-[#1D63DC]' },
  { icon: HeartHandshake, label: 'Hỗ trợ giáo dục', color: 'text-[#1D63DC]' },
  { icon: RefreshCw, label: 'Không ngừng đổi mới', color: 'text-sky-600' },
];

export function HomePage() {
  usePageMeta({
    title: 'PhanHop Edu | Công nghệ đồng hành cùng giáo dục',
    description:
      'PhanHop Edu – Giải pháp phần mềm hiện đại, thiết thực dành cho giáo viên, học sinh và nhà trường. Công nghệ đồng hành cùng giáo dục.',
  });

  const allProducts = getSortedProducts();

  return (
    <div className="bg-[#F8FAFD]">
      {/* 1. HERO BANNER (bám sát mẫu thiết kế) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#EAF4FF] via-[#F6FAFF] to-[#E5F6FD]">
        {/* Left organic sky-blue wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 480"
          fill="none"
          className="pointer-events-none absolute -left-16 top-0 hidden h-full w-56 opacity-70 lg:block"
        >
          <path
            d="M0 0H120C90 95 190 160 150 265C110 370 185 420 130 480H0V0Z"
            fill="url(#heroWaveLeft)"
          />
          <defs>
            <linearGradient id="heroWaveLeft" x1="0" y1="0" x2="180" y2="480" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>

        {/* Subtle decorative dot matrix */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[44%] top-6 hidden h-28 w-24 opacity-30 lg:block"
          style={{
            backgroundImage: 'radial-gradient(#3B82F6 2px, transparent 2px)',
            backgroundSize: '14px 14px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left content */}
            <div className="lg:col-span-6">
              <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.9rem] lg:leading-[1.14]">
                <span className="text-[#0F294A]">{BRAND.fullName}</span>{' '}
                <span className="text-[#2563EB]">–</span>
                <span className="block text-[#1D5CD6]">Công nghệ đồng hành</span>
                <span className="block text-[#1D5CD6]">
                  cùng <span className="text-[#22A7E5]">giáo dục.</span>
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-700 sm:text-lg">
                Giải pháp phần mềm hiện đại, thiết thực dành cho giáo viên, học sinh và nhà trường.
              </p>

              {/* 3 inline icon highlights */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5">
                {HERO_HIGHLIGHTS.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800"
                  >
                    <Icon className="h-4 w-4 text-[#1D63DC]" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>

              {/* 2 pill CTA buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#products-showcase"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1D63DC] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-[#1552BD]"
                >
                  Khám phá ngay
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#video-showcase"
                  className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-[#1D63DC] shadow-xs transition-colors hover:border-[#1D63DC] hover:bg-blue-50"
                >
                  <PlayCircle className="h-4 w-4 text-[#1D63DC]" aria-hidden="true" />
                  Xem video giới thiệu
                </a>
              </div>
            </div>

            {/* Right classroom visual */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-white shadow-xl shadow-blue-900/10 lg:rounded-l-[42px]">
                <img
                  src="/images/hero-vietnamese-classroom.jpg"
                  alt="Giáo viên và học sinh Việt Nam cùng học tập trên máy tính trong thư viện hiện đại"
                  className="aspect-16/10 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KHU VỰC 5 SẢN PHẨM TIÊU BIỂU (5 cột trên desktop) */}
      <section
        id="products-showcase"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="hidden h-px w-16 bg-gradient-to-r from-transparent to-blue-300 sm:block"
          />
          <h2 className="text-center font-heading text-xl font-extrabold text-[#0F294A] sm:text-2xl">
            {allProducts.length} Sản phẩm tiêu biểu của {BRAND.fullName}
          </h2>
          <span
            aria-hidden="true"
            className="hidden h-px w-16 bg-gradient-to-l from-transparent to-blue-300 sm:block"
          />
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="compact" />
          ))}
        </div>
      </section>

      {/* 3. HÀNG GIỮA: VIDEO GIỚI THIỆU (TRÁI) + VÌ SAO CHỌN PHANHOP EDU & 4 GIÁ TRỊ (PHẢI) */}
      <section
        id="video-showcase"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8"
      >
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Compact Video Showcase Card matching mockup */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-5 lg:col-span-5">
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#2B7DE9] via-[#1CA5C8] to-[#20B99A] sm:w-52">
              <img
                src={ECOSYSTEM_INTRO_VIDEO.posterImage}
                alt={ECOSYSTEM_INTRO_VIDEO.posterAlt}
                loading="lazy"
                className="h-full w-full object-cover opacity-55 mix-blend-luminosity"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-blue-950/50 via-transparent to-transparent">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#1D63DC] shadow-md ring-4 ring-white/30"
                >
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-1 flex-col justify-center sm:mt-0">
              <p className="font-heading text-sm font-bold text-[#0F294A]">Video giới thiệu</p>
              <h2 className="font-heading text-xl font-extrabold text-[#1D63DC]">
                {BRAND.fullName}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Video giới thiệu đang được chuẩn bị.
              </p>
              <div className="mt-3.5">
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63DC] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1552BD]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Xem thêm
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Vì sao chọn PhanHop Edu + 4 Icon Tiles */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:flex-row md:items-center lg:col-span-7">
            <div className="md:w-5/12">
              <h2 className="font-heading text-xl font-extrabold text-[#0F294A]">
                Vì sao chọn {BRAND.fullName}?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Chúng tôi mang đến giải pháp công nghệ giáo dục thiết thực, dễ sử dụng và luôn
                đồng hành cùng cộng đồng giáo dục Việt Nam.
              </p>
              <div className="mt-4">
                <Link
                  to="/ecosystem"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D63DC] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1552BD]"
                >
                  Tìm hiểu thêm
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:w-7/12">
              {WHY_VALUES.map(({ icon: Icon, label, color }) => (
                <div
                  key={label}
                  className="flex flex-col items-center justify-center rounded-xl border border-blue-100/80 bg-[#F4F9FF] px-2.5 py-4 text-center transition-colors hover:border-teal-200 hover:bg-blue-50/70"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-xs">
                    <Icon className={`h-5 w-5 ${color}`} aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 text-xs font-semibold leading-tight text-[#0F294A]">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. THANH CTA GRADIENT XANH NGỌC – XANH DƯƠNG */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#27B89A] via-[#21A5C5] to-[#2377E2] px-6 py-4 text-white shadow-md shadow-blue-900/10 sm:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs sm:flex">
                <GraduationCap className="h-5 w-5 text-white" aria-hidden="true" />
              </span>
              <p className="font-heading text-base font-bold tracking-tight sm:text-lg">
                {BRAND.fullName} – Cùng bạn kiến tạo tương lai giáo dục số!
              </p>
            </div>
            <Link
              to="/demo"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#1D63DC] shadow-sm transition-colors hover:bg-blue-50 sm:text-sm"
            >
              Trải nghiệm ngay
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
