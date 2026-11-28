import { Link } from 'react-router-dom';
import { ArrowRight, Mail, PlayCircle } from 'lucide-react';

interface CtaBannerProps {
  title: string;
  description: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

export function CtaBanner({
  title,
  description,
  primaryLabel = 'Vào phòng trải nghiệm',
  primaryTo = '/demo',
  secondaryLabel = 'Liên hệ tìm hiểu',
  secondaryTo = '/contact',
}: CtaBannerProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-teal-600 px-6 py-10 text-white shadow-xl shadow-blue-900/10 sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-teal-300/20 blur-2xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blue-50 sm:text-base">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={primaryTo}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-xs transition-colors hover:bg-blue-50"
            >
              <PlayCircle className="h-4 w-4 text-teal-600" aria-hidden="true" />
              {primaryLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={secondaryTo}
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
