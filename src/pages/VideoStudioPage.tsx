import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Film,
  Laptop,
  Mic,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Subtitles,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

type ConnectionState = 'unconfigured' | 'checking' | 'connected' | 'unreachable';

const WORKFLOW_HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Nhập ý tưởng tiếng Việt',
    desc: 'Mô tả bài giảng bằng ngôn ngữ tự nhiên ("Bạn muốn tạo video gì?") kèm 14 nhóm nhu cầu gợi ý.',
  },
  {
    icon: Film,
    title: 'Tự chia cảnh & thêm hình ảnh',
    desc: 'Tự động tạo kịch bản 4–10 phần; dễ dàng chèn ảnh có sẵn, quay màn hình hoặc sửa riêng từng phần.',
  },
  {
    icon: Mic,
    title: 'Giọng đọc tiếng Việt miễn phí',
    desc: 'Hỗ trợ giọng đọc tiếng Việt miễn phí (ưu tiên Piper TTS offline ổn định cho bản trực tuyến), thu âm micro hoặc tải file ghi âm.',
  },
  {
    icon: Subtitles,
    title: 'Phụ đề & Xuất MP4 Full HD',
    desc: 'Tự tạo phụ đề tiếng Việt, thêm nhạc nền nhẹ nhàng và xuất video MP4 1920×1080 không gắn phí ẩn.',
  },
];

function getConfiguredApiBaseUrl(): string {
  const raw = import.meta.env.VITE_VIDEO_STUDIO_API_BASE_URL;
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\/+$/, '');
}

export function VideoStudioPage() {
  const apiBaseUrl = getConfiguredApiBaseUrl();
  const [status, setStatus] = useState<ConnectionState>(
    apiBaseUrl ? 'checking' : 'unconfigured',
  );
  const [statusDetail, setStatusDetail] = useState<string>('');
  const [backendAuthMode, setBackendAuthMode] = useState<'local' | 'online' | null>(null);
  const [checkNonce, setCheckNonce] = useState(0);

  usePageMeta({
    title: 'Video tạo bài giảng',
    description:
      'Công cụ tạo video bài giảng miễn phí 100% tiếng Việt thuộc hệ sinh thái PhanHop Edu.',
  });

  useEffect(() => {
    if (!apiBaseUrl) {
      setStatus('unconfigured');
      setStatusDetail('');
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    setStatus('checking');
    fetch(`${apiBaseUrl}/api/health`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Máy chủ phản hồi mã ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setStatus(data?.ok ? 'connected' : 'unreachable');
          setBackendAuthMode(data?.authMode === 'online' ? 'online' : 'local');
          setStatusDetail(
            data?.ok
              ? 'Máy chủ xử lý video trực tuyến đã sẵn sàng.'
              : 'Máy chủ chưa sẵn sàng nhận yêu cầu.',
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('unreachable');
          setStatusDetail(
            'Không thể kết nối tới máy chủ xử lý video trực tuyến lúc này. Máy chủ có thể đang tạm nghỉ hoặc bảo trì.',
          );
        }
      })
      .finally(() => {
        clearTimeout(timer);
      });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [apiBaseUrl, checkNonce]);

  return (
    <div className="bg-gradient-to-b from-[#EEF5FF] via-white to-white">
      {/* Header khu vực sản phẩm */}
      <section className="border-b border-blue-100">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/products/video-tao-bai-giang"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 transition-colors hover:text-blue-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Xem thông tin sản phẩm
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Chế độ miễn phí mặc định • Không cần API key
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#0F294A] sm:text-3xl">
                Video tạo bài giảng – PhanHop Edu
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Giúp giáo viên nhập ý tưởng bằng tiếng Việt, tự động tạo kịch bản, thêm hình ảnh,
                giọng đọc tiếng Việt, phụ đề và xuất video bài giảng MP4 hoàn chỉnh.
              </p>
            </div>

            {status === 'connected' && apiBaseUrl && (
              <a
                href={apiBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1D63DC] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1552BD]"
              >
                Mở toàn màn hình
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Khu vực trạng thái kết nối & không gian ứng dụng */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {status === 'connected' && apiBaseUrl ? (
          backendAuthMode === 'online' ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    {statusDetail || 'Máy chủ Video tạo bài giảng đã sẵn sàng.'}
                  </div>
                  <h2 className="mt-4 font-heading text-xl font-bold text-[#0F294A]">
                    Mở không gian Video tạo bài giảng (Đăng nhập bằng Google)
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Để đảm bảo đăng nhập Google và cookie bảo mật hoạt động ổn định trên mọi trình
                    duyệt (Chrome, Edge, Safari), công cụ được mở trực tiếp ở tab mới thay vì nhúng
                    trong khung iframe.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={apiBaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D63DC] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1552BD]"
                    >
                      Mở Video tạo bài giảng ở tab mới
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setCheckNonce((n) => n + 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Kiểm tra lại kết nối
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
                  <img
                    src="/images/screenshots/video-tao-bai-giang-real.png"
                    alt="Ảnh chụp giao diện thật công cụ Video tạo bài giảng PhanHop Edu"
                    className="aspect-16/10 w-full rounded-xl object-cover object-top"
                  />
                  <p className="mt-3 px-1 text-xs leading-relaxed text-slate-600">
                    Mỗi giáo viên có tài khoản Google và không gian lưu trữ dự án, giọng đọc tiếng
                    Việt và video MP4 riêng biệt.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-lg shadow-blue-900/5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs font-medium text-blue-800">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  {statusDetail || 'Đã kết nối máy chủ Video tạo bài giảng.'}
                </span>
                <button
                  type="button"
                  onClick={() => setCheckNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Kiểm tra lại
                </button>
              </div>
              <iframe
                title="Video tạo bài giảng – PhanHop Edu"
                src={apiBaseUrl}
                allow="display-capture; microphone"
                className="h-[82vh] min-h-[680px] w-full border-0 bg-white"
              />
            </div>
          )
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Thông báo trung thực khi máy chủ Online chưa được cấu hình / chưa kết nối */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-6 shadow-xs">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-6 w-6 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-heading text-lg font-bold text-amber-950">
                      {status === 'checking'
                        ? 'Đang kiểm tra kết nối máy chủ xử lý video...'
                        : status === 'unreachable'
                          ? 'Máy chủ xử lý video trực tuyến hiện chưa phản hồi'
                          : 'Bản trực tuyến đang chờ kết nối máy chủ xử lý video'}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-amber-900/90">
                      {status === 'checking'
                        ? 'Vui lòng chờ trong giây lát để kiểm tra trạng thái sẵn sàng của hệ thống.'
                        : status === 'unreachable'
                          ? statusDetail
                          : 'Công cụ Video tạo bài giảng cần một máy chủ xử lý video riêng (tạo giọng đọc tiếng Việt và dựng MP4 Full HD). Hệ thống chưa cấu hình địa chỉ máy chủ trực tuyến nên các nút tạo video trực tuyến tạm thời chưa khả dụng.'}
                    </p>

                    {apiBaseUrl && status !== 'checking' && (
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => setCheckNonce((n) => n + 1)}
                          className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100/60"
                        >
                          <RefreshCw className="h-4 w-4" aria-hidden="true" />
                          Thử kết nối lại
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Hướng dẫn sử dụng phiên bản cục bộ Windows đã hoàn thiện */}
              <div className="mt-5 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
                <div className="flex items-center gap-2 text-[#0F294A]">
                  <Laptop className="h-5 w-5 text-[#1D63DC]" aria-hidden="true" />
                  <h3 className="font-heading text-base font-bold">
                    Trải nghiệm đầy đủ ngay trên máy tính Windows (Miễn phí 100%)
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Toàn bộ tính năng tạo kịch bản từ prompt tiếng Việt, giọng đọc tiếng Việt, chèn
                  hình ảnh, quay màn hình, phụ đề và xuất MP4 Full HD đã hoạt động ổn định ở phiên
                  bản chạy cục bộ trên Windows.
                </p>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
                  <li>Mở thư mục dự án PhanHop Edu trên máy tính Windows.</li>
                  <li>
                    Chạy lệnh <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">npm run video-studio</code>.
                  </li>
                  <li>
                    Mở trình duyệt tại địa chỉ{' '}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800">http://localhost:4321</code> để bắt đầu tạo video bài giảng.
                  </li>
                </ol>
              </div>
            </div>

            {/* Ảnh giao diện thật của Video tạo bài giảng */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
                <img
                  src="/images/screenshots/video-tao-bai-giang-real.png"
                  alt="Ảnh chụp giao diện thật công cụ Video tạo bài giảng PhanHop Edu"
                  className="aspect-16/10 w-full rounded-xl object-cover object-top"
                />
                <p className="mt-3 px-1 text-xs leading-relaxed text-slate-600">
                  Giao diện thật của công cụ <strong>Video tạo bài giảng</strong> (100% tiếng Việt,
                  nhập ý tưởng tự do, 14 nhóm nhu cầu gợi ý và quy trình 7 bước trực quan).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 4 điểm nổi bật của công cụ */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D63DC]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 font-heading text-sm font-bold text-[#0F294A]">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
