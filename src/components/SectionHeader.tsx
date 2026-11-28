interface SectionHeaderProps {
  badge?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  badge,
  title,
  description,
  align = 'center',
}: SectionHeaderProps) {
  const isCentered = align === 'center';

  return (
    <div className={isCentered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl text-left'}>
      {badge && (
        <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-teal-700">
          {badge}
        </span>
      )}
      <h2 className="mt-3.5 font-heading text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem] lg:leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base leading-relaxed text-slate-600">{description}</p>
      )}
    </div>
  );
}
