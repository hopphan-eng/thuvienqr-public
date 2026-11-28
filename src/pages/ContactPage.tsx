import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Info,
  Mail,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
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
      'Trang liên hệ và trao đổi thông tin về các sản phẩm trong Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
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
        description="Nếu nhà trường hoặc thầy cô quan tâm đến bất kỳ sản phẩm nào trong hệ sinh thái Phan Hợp, vui lòng tham khảo biểu mẫu bên dưới. Lưu ý: biểu mẫu hiện ở chế độ giao diện minh họa và chưa kết nối máy chủ."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Prominent Connection Notice */}
        <div
          role="note"
          className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Thông báo: Biểu mẫu liên hệ chưa được kết nối máy chủ
              </p>
              <p className="mt-1 leading-relaxed text-amber-900">
                Trang này hiện chỉ hiển thị giao diện biểu mẫu liên hệ. Khi nhấn nút gửi, hệ thống{' '}
                <strong>không gửi dữ liệu lên máy chủ</strong> và không lưu trữ thông tin bạn nhập.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-slate-900">Biểu mẫu gửi thông tin trao đổi</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Nhập thử các trường thông tin cơ bản để xem bố cục biểu mẫu liên hệ dự kiến.
            </p>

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
                  placeholder="Mô tả nhu cầu tìm hiểu, số lượng đầu sách dự kiến hoặc câu hỏi của nhà trường..."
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
                      Biểu mẫu chưa được kết nối — Dữ liệu chưa được gửi đi
                    </p>
                    <p className="mt-1 leading-relaxed text-blue-800">
                      Cảm ơn bạn đã kiểm thử giao diện liên hệ. Hiện tại chức năng tiếp nhận dữ
                      liệu từ máy chủ chưa được tích hợp trong phiên bản giới thiệu này.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Info Column */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">Thông tin kênh liên hệ chính thức</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Địa chỉ đơn vị, hộp thư điện tử và số điện thoại hỗ trợ chính thức sẽ được công bố
                và cập nhật tại mục này khi hoàn tất thông tin triển khai.
              </p>

              <div className="mt-5 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 p-4 text-xs leading-relaxed text-blue-900">
                Website không hiển thị thông tin liên hệ giả định nhằm đảm bảo tính chính xác cho
                các trường học và thầy cô khi tra cứu.
              </div>
            </div>

            <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">Nội dung nhà trường có thể trao đổi</h2>
              <ul className="mt-4 space-y-3">
                {[
                  'Tìm hiểu chi tiết về các sản phẩm trong Hệ sinh thái phần mềm giáo dục – Phan Hợp.',
                  'Trao đổi nhu cầu áp dụng Thư viện QR THCS, EduTHCS, trò chơi giáo dục hoặc nền tảng học tập số tại trường.',
                  'Đóng góp ý kiến hoàn thiện sản phẩm và đề xuất các công cụ giáo dục hữu ích cho nhà trường.',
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
