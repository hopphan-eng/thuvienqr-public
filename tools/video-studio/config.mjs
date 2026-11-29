import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseRatio(value, fallback) {
  const parsed = Number.parseFloat(String(value ?? ''));
  return Number.isFinite(parsed) && parsed > 0 && parsed <= 1 ? parsed : fallback;
}

function parseOriginList(raw, fallbackList) {
  if (!raw || !raw.trim()) return fallbackList;
  return raw
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter((item) => item.length > 0 && item !== '*');
}

export const IS_WINDOWS = process.platform === 'win32';
export const IS_LINUX = process.platform === 'linux';
export const IS_DOCKER = process.env.DOCKER === 'true';

export const PORT = parsePositiveInt(process.env.PORT, 4321);
export const HOST = process.env.HOST?.trim() || (IS_DOCKER ? '0.0.0.0' : '127.0.0.1');

export const UI_DIR = path.join(__dirname, 'ui');
export const TTS_SCRIPT = path.join(__dirname, 'tts.py');

export const WORKSPACE_ROOT = process.env.VIDEO_STUDIO_WORKSPACE_DIR
  ? path.resolve(process.env.VIDEO_STUDIO_WORKSPACE_DIR)
  : path.join(__dirname, 'workspace');

export const PROJECTS_ROOT = path.join(WORKSPACE_ROOT, 'projects');
export const TTS_CACHE_ROOT = path.join(WORKSPACE_ROOT, 'tts-cache');

export const PYTHON_BIN = process.env.PYTHON_BIN?.trim() || (IS_WINDOWS ? 'python' : 'python3');

const DEFAULT_LOCAL_ORIGINS = [
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
];

export const CORS_ALLOWED_ORIGINS = parseOriginList(
  process.env.CORS_ALLOWED_ORIGINS,
  DEFAULT_LOCAL_ORIGINS,
);

export const LIMITS = {
  maxJsonBytes: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_JSON_MB, 5) * 1024 * 1024,
  maxClipBytes: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_CLIP_MB, 150) * 1024 * 1024,
  maxAudioBytes: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_AUDIO_MB, 30) * 1024 * 1024,
  maxProjectBytes: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_PROJECT_MB, 500) * 1024 * 1024,
  maxUserBytes: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_USER_MB, 2048) * 1024 * 1024,
  quotaWarnRatio: parseRatio(process.env.VIDEO_STUDIO_QUOTA_WARN_RATIO, 0.8),
  maxProjectsPerUser: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_PROJECTS_PER_USER, 20),
  maxScenesPerProject: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_SCENES, 15),
  maxVideoDurationSec: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_DURATION_SEC, 300),
  ttsTimeoutMs: parsePositiveInt(process.env.VIDEO_STUDIO_TTS_TIMEOUT_MS, 45000),
  renderTimeoutMs: parsePositiveInt(process.env.VIDEO_STUDIO_RENDER_TIMEOUT_MS, 600000),
  maxConcurrentRenders: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_CONCURRENT_RENDERS, 1),
  maxRenderQueueLength: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_RENDER_QUEUE, 10),
};

export const AUTH_MODE = (process.env.AUTH_MODE || 'local').trim().toLowerCase() === 'online' ? 'online' : 'local';

const rawTtsDriver = (
  process.env.TTS_DRIVER || (IS_DOCKER || AUTH_MODE === 'online' ? 'piper' : 'auto')
)
  .trim()
  .toLowerCase();

export const TTS_DRIVER = ['piper', 'edge', 'auto'].includes(rawTtsDriver) ? rawTtsDriver : 'auto';

export const PIPER_CONFIG = {
  modelPath:
    process.env.PIPER_MODEL_PATH?.trim() ||
    path.join(WORKSPACE_ROOT, 'piper-test', 'vi_VN-vais1000-medium.onnx'),
  hasExplicitModelPath: Boolean(process.env.PIPER_MODEL_PATH?.trim()),
  workerScript: path.join(__dirname, 'tts_piper_worker.py'),
  idleTimeoutMs: parsePositiveInt(process.env.PIPER_IDLE_TIMEOUT_MS, 300000),
};

export const AUTH_CONFIG = {
  mode: AUTH_MODE,
  tokenSecret: process.env.AUTH_TOKEN_SECRET?.trim() || '',
  issuer: process.env.AUTH_TOKEN_ISSUER?.trim() || 'phanhop-edu',
  audience: process.env.AUTH_TOKEN_AUDIENCE?.trim() || 'video-studio',
  sessionTtlSec: parsePositiveInt(process.env.SESSION_TTL_SEC, 43200), // Mặc định 12 giờ
};

export const ADMIN_EMAILS = new Set(
  String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean),
);

export const USERS_STORE_PATH = path.join(WORKSPACE_ROOT, 'auth', 'users.json');

export const GOOGLE_OAUTH_CONFIG = {
  clientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() || '',
  redirectUri: process.env.GOOGLE_REDIRECT_URI?.trim() || '',
  authUrl: process.env.GOOGLE_AUTH_URL?.trim() || 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: process.env.GOOGLE_TOKEN_URL?.trim() || 'https://oauth2.googleapis.com/token',
  userinfoUrl:
    process.env.GOOGLE_USERINFO_URL?.trim() || 'https://openidconnect.googleapis.com/v1/userinfo',
};

export const RATE_LIMITS = {
  apiPerMin: parsePositiveInt(process.env.RATE_LIMIT_API_PER_MIN, 120),
  aiPerHour: parsePositiveInt(process.env.RATE_LIMIT_AI_PER_HOUR, 30),
  ttsPerHour: parsePositiveInt(process.env.RATE_LIMIT_TTS_PER_HOUR, 120),
  exportPerHour: parsePositiveInt(process.env.RATE_LIMIT_EXPORT_PER_HOUR, 10),
};

export const STORAGE_DRIVER = (process.env.STORAGE_DRIVER || 'local').trim().toLowerCase();

export const R2_CONFIG = {
  accountId: process.env.R2_ACCOUNT_ID?.trim() || '',
  accessKeyId: process.env.R2_ACCESS_KEY_ID?.trim() || '',
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY?.trim() || '',
  bucketName: process.env.R2_BUCKET_NAME?.trim() || '',
  endpoint: process.env.R2_ENDPOINT?.trim() || '',
  region: process.env.R2_REGION?.trim() || 'auto',
  timeoutMs: parsePositiveInt(process.env.R2_TIMEOUT_MS, 30000),
};

export const TTL_DAYS = parsePositiveInt(process.env.VIDEO_STUDIO_TTL_DAYS, 14);

export const KEEP_SINGLE_EXPORT =
  process.env.VIDEO_STUDIO_KEEP_SINGLE_EXPORT === 'true' ||
  (process.env.VIDEO_STUDIO_KEEP_SINGLE_EXPORT !== 'false' && STORAGE_DRIVER === 'r2');

export const OLLAMA_CONFIG = {
  baseUrl: process.env.OLLAMA_BASE_URL?.trim() || 'http://127.0.0.1:11434',
  preferredModels: ['qwen2.5:7b', 'qwen2.5:3b', 'qwen2.5:1.5b'],
  healthTimeoutMs: parsePositiveInt(process.env.OLLAMA_HEALTH_TIMEOUT_MS, 1500),
  generateTimeoutMs: parsePositiveInt(process.env.OLLAMA_GENERATE_TIMEOUT_MS, 45000),
  maxPromptChars: parsePositiveInt(process.env.VIDEO_STUDIO_MAX_PROMPT_CHARS, 1500),
};

export const DEMO_ROOM_URL =
  process.env.VIDEO_STUDIO_DEMO_URL?.trim() || 'http://localhost:5173/demo/thuvien-qr';

/**
 * Tách cấu hình font Windows và Linux (hỗ trợ đầy đủ dấu tiếng Việt).
 */
export function resolveFontConfig() {
  const envRegular = process.env.VIDEO_STUDIO_FONT_REGULAR?.trim();
  const envBold = process.env.VIDEO_STUDIO_FONT_BOLD?.trim();

  if (envRegular && envBold && existsSync(envRegular) && existsSync(envBold)) {
    return {
      regular: envRegular,
      bold: envBold,
      assFontName: process.env.VIDEO_STUDIO_ASS_FONT?.trim() || 'Noto Sans',
    };
  }

  if (IS_WINDOWS) {
    const segoeReg = 'C:/Windows/Fonts/segoeui.ttf';
    const segoeBold = 'C:/Windows/Fonts/segoeuib.ttf';
    const arialReg = 'C:/Windows/Fonts/arial.ttf';
    const arialBold = 'C:/Windows/Fonts/arialbd.ttf';
    return {
      regular: existsSync(segoeReg) ? segoeReg : arialReg,
      bold: existsSync(segoeBold) ? segoeBold : arialBold,
      assFontName: 'Arial',
    };
  }

  // Linux / Docker: ưu tiên Noto Sans, dự phòng DejaVu Sans
  const linuxCandidates = [
    {
      regular: '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf',
      bold: '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
      assFontName: 'Noto Sans',
    },
    {
      regular: '/usr/share/fonts/opentype/noto/NotoSans-Regular.ttf',
      bold: '/usr/share/fonts/opentype/noto/NotoSans-Bold.ttf',
      assFontName: 'Noto Sans',
    },
    {
      regular: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
      bold: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
      assFontName: 'DejaVu Sans',
    },
  ];

  for (const candidate of linuxCandidates) {
    if (existsSync(candidate.regular) && existsSync(candidate.bold)) {
      return candidate;
    }
  }

  return linuxCandidates[linuxCandidates.length - 1];
}

let cachedBinariesPromise = null;

/**
 * Tách cấu hình FFmpeg/FFprobe:
 * - Linux/Docker (hoặc USE_SYSTEM_FFMPEG=true): dùng ffmpeg/ffprobe hệ thống.
 * - Windows local: tiếp tục dùng ffmpeg-static và ffprobe-static.
 */
export async function resolveFfmpegBinaries() {
  if (cachedBinariesPromise) {
    return cachedBinariesPromise;
  }

  cachedBinariesPromise = (async () => {
    if (process.env.FFMPEG_PATH || process.env.FFPROBE_PATH) {
      return {
        ffmpegPath: process.env.FFMPEG_PATH || 'ffmpeg',
        ffprobePath: process.env.FFPROBE_PATH || 'ffprobe',
        source: 'env',
      };
    }

    const useSystem =
      process.env.USE_SYSTEM_FFMPEG === 'true' || (IS_LINUX && process.env.USE_SYSTEM_FFMPEG !== 'false');

    if (useSystem) {
      return {
        ffmpegPath: 'ffmpeg',
        ffprobePath: 'ffprobe',
        source: 'system',
      };
    }

    try {
      const ffmpegMod = await import('ffmpeg-static');
      const ffprobeMod = await import('ffprobe-static');
      return {
        ffmpegPath: ffmpegMod.default || 'ffmpeg',
        ffprobePath: ffprobeMod.default?.path || 'ffprobe',
        source: 'npm-static',
      };
    } catch {
      return {
        ffmpegPath: 'ffmpeg',
        ffprobePath: 'ffprobe',
        source: 'system-fallback',
      };
    }
  })();

  return cachedBinariesPromise;
}

/**
 * Điểm chờ tích hợp xác thực ở giai đoạn sau.
 * Lưu ý bảo mật: KHÔNG tin tưởng bất kỳ header ownerId nào do trình duyệt tự gửi.
 */
export function resolveRequestAuthContext(_req) {
  return {
    mode: IS_DOCKER ? 'container-unauthenticated-stage-9-1' : 'local-single-workspace',
    authenticated: false,
    principalId: null,
  };
}
