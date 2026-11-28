import type { LucideIcon } from 'lucide-react';

interface PlaceholderSection {
  title: string;
  description: string;
}

interface PagePlaceholderProps {
  icon: LucideIcon;
  badge: string;
  title: string;
  routePath: string;
  summary: string;
  sections: PlaceholderSection[];
}

export function PagePlaceholder({
  icon: Icon,
  badge,
  title,
  routePath,
  summary,
  sections,
}: PagePlaceholderProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {badge}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs text-slate-600">
            Đường dẫn: {routePath}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">{summary}</p>

        <div className="mt-6 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-4 py-3 text-sm text-blue-800">
          Đây là nội dung giữ chỗ (placeholder) thuộc <strong>Giai đoạn 1</strong> nhằm xác nhận
          cấu trúc trang, bố cục dùng chung và hệ thống định tuyến.
        </div>
      </section>

      <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-colors hover:border-blue-200"
          >
            <div className="mb-3 h-2 w-10 rounded-full bg-blue-600/80" />
            <h2 className="text-base font-semibold text-slate-900">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{section.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
