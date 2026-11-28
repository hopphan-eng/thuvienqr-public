import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Info,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { OFFICIAL_CONTACT } from '../constants/contact';
import { usePageMeta } from '../hooks/usePageMeta';

interface ContactFormState {
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  message: string;
}

const INITIAL_FORM_STATE: ContactFormState = {
  fullName: '',
  organization: '',
  email: '',
  phone: '',
  message: '',
};

export function ContactPage() {
  usePageMeta({
    title: 'Liên hệ',
    description:
      'Kênh liên hệ chính thức qua Email, Điện thoại và Zalo của Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
  });

  const [formData, setFormData] = useState<ContactFormState>(INITIAL_FORM_STATE);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (submittedNotice) {
      setSubmittedNotice(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedNotice(true);
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM_STATE);
    setSubmittedNotice(false);
  };

  return (
    <div>
      <PageHero
        icon={Mail}
        badge="Liên hệ & Trao đổi"
        title="Liên hệ Hệ sinh thái phần mềm giáo dục – Phan Hợp"
        description="Nhà trường, giáo viên và đơn vị quan tâm có thể liên hệ trực tiếp qua Email chính, Email hỗ trợ, Điện thoại hoặc Zalo để trao đổi về từng sản phẩm trong hệ sinh thái."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Official Quick Contact Cards */}
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={OFFICIAL_CONTACT.primaryEmailHref}
            className="group flex flex-col justify-between rounded-2xl border border-blue-200 bg-white p-5 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-blue-700">
                Email chính
              </p>
              <p className="mt-1 break-all text-sm font-bold text-slate-900">
                {OFFICIAL_CONTACT.primaryEmail}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 group-hover:underline">
              Gửi email chính
            </span>
          </a>

          <a
            href={OFFICIAL_CONTACT.supportEmailHref}
            className="group flex flex-col justify-between rounded-2xl border border-blue-200 bg-white p-5 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-sky-700">
                Email hỗ trợ
              </p>
              <p className="mt-1 break-all text-sm font-bold text-slate-900">
                {OFFICIAL_CONTACT.supportEmail}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 group-hover:underline">
              Gửi email hỗ trợ
            </span>
          </a>

          <a
            href={OFFICIAL_CONTACT.phoneHref}
            className="group flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs transition-all hover:border-emerald-400 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Điện thoại trực tiếp
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {OFFICIAL_CONTACT.phoneDisplay}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 group-hover:underline">
              Gọi điện ngay
            </span>
          </a>

          <a
            href={OFFICIAL_CONTACT.zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-blue-200 bg-blue-50/60 p-5 shadow-xs transition-all hover:border-blue-400 hover:bg-blue-50 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-blue-700">
                Zalo hỗ trợ
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {OFFICIAL_CONTACT.phoneRaw}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 group-hover:underline">
              Mở trò chuyện Zalo
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Form (UI-only with explicit notice) */}
          <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-slate-900">Biểu mẫu soạn nội dung trao đổi</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Bạn có thể dùng biểu mẫu dưới đây để chuẩn bị nội dung; để gửi trao đổi trực tiếp,
              vui lòng sử dụng các kênh Email, Điện thoại hoặc Zalo ở phía trên.
            </p>

            <div
              role="note"
              className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 sm:text-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong>Lưu ý:</strong> Biểu mẫu này hiện <strong>chưa kết nối máy chủ</strong>{' '}
                  và không tự gửi dữ liệu đi. Để liên hệ nhanh, vui lòng bấm trực tiếp nút{' '}
                  <strong>Gửi email</strong>, <strong>Gọi điện</strong> hoặc{' '}
                  <strong>Mở trò chuyện Zalo</strong>.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <User className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    Họ tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Nhập họ và tên của bạn"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-organization"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <Building2 className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    Đơn vị <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-organization"
                    name="organization"
                    type="text"
                    required
                    value={formData.organization}
                    onChange={handleChange}
                    placeholder="Tên trường THCS hoặc đơn vị công tác"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <Mail className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Nhập địa chỉ email liên hệ"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <Phone className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    Số điện thoại
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Nhập số điện thoại (không bắt buộc)"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                >
                  <MessageSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  Nội dung <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Mô tả nhu cầu tìm hiểu, sản phẩm quan tâm hoặc câu hỏi của nhà trường..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Gửi thông tin liên hệ
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Làm mới biểu mẫu
                </button>
              </div>
            </form>

            {submittedNotice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
              >
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      Biểu mẫu chưa được kết nối máy chủ — Dữ liệu chưa được gửi đi
                    </p>
                    <p className="mt-1 leading-relaxed text-blue-800">
                      Vui lòng liên hệ trực tiếp qua{' '}
                      <a
                        href={OFFICIAL_CONTACT.primaryEmailHref}
                        className="font-semibold underline"
                      >
                        {OFFICIAL_CONTACT.primaryEmail}
                      </a>
                      ,{' '}
                      <a
                        href={OFFICIAL_CONTACT.supportEmailHref}
                        className="font-semibold underline"
                      >
                        {OFFICIAL_CONTACT.supportEmail}
                      </a>{' '}
                      hoặc Zalo{' '}
                      <a
                        href={OFFICIAL_CONTACT.zaloHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline"
                      >
                        {OFFICIAL_CONTACT.phoneRaw}
                      </a>
                      .
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Info Column */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">Thông tin liên hệ trực tiếp</h2>
              <ul className="mt-4 space-y-3.5 text-sm">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email chính</p>
                    <a
                      href={OFFICIAL_CONTACT.primaryEmailHref}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      {OFFICIAL_CONTACT.primaryEmail}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email hỗ trợ</p>
                    <a
                      href={OFFICIAL_CONTACT.supportEmailHref}
                      className="font-semibold text-sky-700 hover:underline"
                    >
                      {OFFICIAL_CONTACT.supportEmail}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Điện thoại / Zalo</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3">
                      <a
                        href={OFFICIAL_CONTACT.phoneHref}
                        className="font-semibold text-slate-900 hover:text-blue-700"
                      >
                        {OFFICIAL_CONTACT.phoneDisplay}
                      </a>
                      <a
                        href={OFFICIAL_CONTACT.zaloHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        Nhắn Zalo
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">
                Nội dung nhà trường có thể trao đổi
              </h2>
              <ul className="mt-4 space-y-3">
                {[
                  'Tìm hiểu chi tiết về Thư viện QR THCS, Nền tảng học tập số THCS, EduTHCS, Dạy học bằng các trò chơi giáo dục và Scratch HSG.',
                  'Trao đổi phương án triển khai, phân quyền tài khoản và tập huấn sử dụng cho cán bộ thư viện, giáo viên.',
                  'Góp ý hoàn thiện giao diện, bổ sung chủ đề giảng dạy và đề xuất công cụ giáo dục phù hợp thực tế nhà trường.',
                ].map((item) => (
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
          </div>
        </div>
      </section>
    </div>
  );
}
