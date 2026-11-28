import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface PageHeroProps {
  icon: LucideIcon;
  badge: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageHero({ icon: Icon, badge, title, description, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-blue-100/90 bg-gradient-to-br from-blue-50/90 via-white to-teal-50/50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-teal-100/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-10 h-60 w-60 rounded-full bg-blue-100/50 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1 text-xs font-semibold text-teal-700 shadow-xs">
            <Icon className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            {badge}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {description}
          </p>
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </section>
  );
}
