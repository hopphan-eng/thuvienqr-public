import { useState } from 'react';
import { Clock, Play, Video } from 'lucide-react';
import type { VideoItem } from '../types/video';

interface VideoShowcaseCardProps {
  video: VideoItem;
  compact?: boolean;
}

export function VideoShowcaseCard({ video, compact = false }: VideoShowcaseCardProps) {
  const [isActivated, setIsActivated] = useState(false);

  const hasReadyMp4 =
    video.status === 'ready' && video.sourceType === 'mp4' && Boolean(video.mp4Url);
  const hasReadyYoutube =
    video.status === 'ready' && video.sourceType === 'youtube' && Boolean(video.youtubeId);
  const isPlayable = hasReadyMp4 || hasReadyYoutube;

  return (
    <div
      className={[
        'overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-xs',
        compact ? 'p-5 sm:p-6' : 'p-5 sm:p-8',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            {video.badgeLabel || 'Video giới thiệu'}
          </span>
          {!isPlayable && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Đang chuẩn bị
            </span>
          )}
        </div>

        {video.durationHint && (
          <span className="text-xs font-medium text-slate-500">{video.durationHint}</span>
        )}
      </div>

      <h3 className="mt-3 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
        {video.title}
      </h3>
      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">{video.description}</p>

      {/* 16:9 Responsive Video Frame */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-blue-100 bg-slate-900 shadow-inner">
        {isActivated && hasReadyMp4 && video.mp4Url ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={video.posterImage}
            src={video.mp4Url}
            className="aspect-video w-full bg-slate-950 object-contain"
          />
        ) : isActivated && hasReadyYoutube && video.youtubeId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?rel=0`}
            title={video.title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="aspect-video w-full border-0"
          />
        ) : (
          <div className="relative aspect-video w-full overflow-hidden">
            <img
              src={video.posterImage}
              alt={video.posterAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/45 to-blue-950/35"
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              {isPlayable ? (
                <button
                  type="button"
                  onClick={() => setIsActivated(true)}
                  aria-label={`Phát video: ${video.title}`}
                  className="group flex cursor-pointer flex-col items-center gap-3 focus:outline-none"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg ring-4 ring-white/30 transition-transform group-hover:scale-105 group-hover:bg-blue-500 sm:h-20 sm:w-20">
                    <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-slate-900/80 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-xs sm:text-sm">
                    Nhấn để mở trình phát video
                  </span>
                </button>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white ring-2 ring-white/40 backdrop-blur-xs sm:h-20 sm:w-20"
                  >
                    <Play className="ml-1 h-7 w-7 sm:h-8 sm:w-8" />
                  </span>
                  <span className="rounded-full border border-white/25 bg-slate-950/75 px-4 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-xs sm:text-sm">
                    Video giới thiệu đang được chuẩn bị
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
