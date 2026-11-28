export type VideoSourceType = 'none' | 'mp4' | 'youtube';

export type VideoStatus = 'preparing' | 'ready';

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  posterImage: string;
  posterAlt: string;
  status: VideoStatus;
  sourceType: VideoSourceType;
  mp4Url?: string;
  youtubeId?: string;
  durationHint?: string;
  badgeLabel?: string;
}
