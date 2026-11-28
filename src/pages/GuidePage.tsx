import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Compass, Info } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { CtaBanner } from '../components/CtaBanner';
import { GUIDE_ROLES, type GuideRoleGroup } from '../data/siteContent';
import { usePageMeta } from '../hooks/usePageMeta';

export function GuidePage() {
  usePageMeta({
    title: 'Hướng dẫn sử dụng',
    description:
      'Hướng dẫn tiếp cận Hệ sinh thái phần mềm giáo dục – Phan Hợp và quy trình sử dụng Thư viện QR THCS theo từng nhóm người dùng.',
  });

  const [selectedRoleId, setSelectedRoleId] = useState<GuideRoleGroup['id']>('librarian');

  const activeRole =
    GUIDE_ROLES.find((role) => role.id === selectedRoleId) ?? GUIDE_ROLES[0];
  const ActiveIcon = activeRole.icon;

  return (
    <div>
      <PageHero
        icon={BookOpen}
        badge="Hướng dẫn sử dụng"
        title="Hướng dẫn tiếp cận Hệ sinh thái Phan Hợp & Sản phẩm"
        description="Hướng dẫn cách tìm kiếm, truy cập các phần mềm trong Hệ sinh thái phần mềm giáo dục – Phan Hợp và tài liệu hướng dẫn chi tiết theo từng nhóm người dùng cho sản phẩm Thư viện QR THCS."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Hướng dẫn chung về Hệ sinh thái */}
        <div className="mb-12 rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5 text-blue-700">
            <Compass className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Cách sử dụng cổng thông tin Hệ sinh thái Phan Hợp
            </h2>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <span className="text-xs font-bold text-blue-700">Bước 1</span>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">
                Chọn sản phẩm theo lĩnh vực
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Vào trang{' '}
                <Link to="/products" className="font-semibold text-blue-700 underline">
                  Sản phẩm
                </Link>{' '}
                và lọc theo nhóm: Thư viện, Học tập, Kiểm tra, Trò chơi giáo dục hoặc Lập trình.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <span className="text-xs font-bold text-blue-700">Bước 2</span>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">
                Xem giới thiệu và trạng thái
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Mở trang chi tiết sản phẩm để nắm rõ mục tiêu, đối tượng sử dụng và trạng thái hiện
                tại trước khi truy cập.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <span className="text-xs font-bold text-blue-700">Bước 3</span>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">
                Mở ứng dụng độc lập
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Nhấn nút truy cập đối với các sản phẩm đã có website/ứng dụng; mỗi sản phẩm vận
                hành độc lập trên địa chỉ riêng.
              </p>
            </div>
          </div>
        </div>

        {/* Hướng dẫn chi tiết theo nhóm người dùng (Thư viện QR THCS) */}
        <div className="mb-6">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Hướng dẫn chi tiết sản phẩm • Thư viện QR THCS
          </span>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
            Hướng dẫn sử dụng Thư viện QR THCS theo từng nhóm người dùng
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Chọn vai trò bên dưới để xem quy trình sử dụng bám sát các nhóm chức năng hiện có.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chọn nhóm người dùng"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUIDE_ROLES.map((group) => {
            const Icon = group.icon;
            const isSelected = group.id === activeRole.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`guide-panel-${group.id}`}
                id={`guide-tab-${group.id}`}
                onClick={() => setSelectedRoleId(group.id)}
                className={[
                  'flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-all',
                  isSelected
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-blue-200 hover:bg-blue-50/50',
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    isSelected ? 'bg-white/15 text-white' : 'bg-blue-50 text-blue-600',
                  ].join(' ')}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-sm font-bold">{group.role}</span>
                  <span
                    className={[
                      'mt-0.5 block text-xs',
                      isSelected ? 'text-blue-100' : 'text-slate-500',
                    ].join(' ')}
                  >
                    {group.steps.length} bước cơ bản
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`guide-panel-${activeRole.id}`}
          aria-labelledby={`guide-tab-${activeRole.id}`}
          className="mt-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-10"
        >
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ActiveIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Hướng dẫn dành cho {activeRole.role}
              </h3>
              <p className="mt-1 text-sm font-medium text-blue-700">{activeRole.tagline}</p>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {activeRole.overview}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {activeRole.steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-900 sm:text-base">
                    {step.title}
                  </h4>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{step.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
              <Info className="h-4 w-4 text-blue-600" aria-hidden="true" />
              Lưu ý khi sử dụng
            </div>
            <ul className="mt-3 space-y-2">
              {activeRole.notes.map((note) => (
                <li key={note} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                    aria-hidden="true"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Cần trao đổi thêm về các sản phẩm trong hệ sinh thái?"
        description="Xem danh mục sản phẩm hoặc gửi câu hỏi qua trang Liên hệ của Hệ sinh thái Phan Hợp."
        primaryLabel="Xem danh mục sản phẩm"
        primaryTo="/products"
        secondaryLabel="Liên hệ trao đổi"
        secondaryTo="/contact"
      />
    </div>
  );
}
