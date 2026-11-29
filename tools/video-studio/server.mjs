import crypto from 'node:crypto';
import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import {
  ADMIN_EMAILS,
  AUTH_CONFIG,
  CORS_ALLOWED_ORIGINS,
  DEMO_ROOM_URL,
  GOOGLE_OAUTH_CONFIG,
  HOST,
  IS_DOCKER,
  KEEP_SINGLE_EXPORT,
  LIMITS,
  OLLAMA_CONFIG,
  PIPER_CONFIG,
  PORT,
  PROJECTS_ROOT,
  PYTHON_BIN,
  R2_CONFIG,
  RATE_LIMITS,
  resolveFfmpegBinaries,
  resolveFontConfig,
  STORAGE_DRIVER,
  TTL_DAYS,
  TTS_CACHE_ROOT,
  TTS_DRIVER,
  TTS_SCRIPT,
  UI_DIR,
  USERS_STORE_PATH,
  WORKSPACE_ROOT,
} from './config.mjs';
import { defaultPiperManager } from './tts/piperManager.mjs';
import { PRODUCT_TEMPLATES } from './defaultScripts.mjs';
import {
  buildDraftSubtitles,
  probeMedia,
  renderProjectToMp4,
  writeSubtitleFiles,
} from './renderVideo.mjs';
import {
  assertKeyBelongsToProject,
  buildProjectStorageKey,
  createStorageAdapter,
  runTtlCleanup,
} from './storage/index.mjs';
import {
  getAiAssistantStatus,
  orchestrateScriptGeneration,
  orchestrateSingleSceneRegeneration,
} from './ai/orchestrator.mjs';
import {
  canAccessProject,
  extractCookieValue,
  issueSignedAuthToken,
  resolveAuthContext,
  validateAuthAgainstUserStore,
} from './auth/sessionAuth.mjs';
import { UserStore } from './auth/userStore.mjs';
import {
  buildGoogleAuthorizeUrl,
  createOAuthChallenge,
  exchangeGoogleCodeForUser,
  isGoogleOAuthConfigured,
  signOAuthStateCookie,
  verifyOAuthStateCookie,
} from './auth/googleOAuth.mjs';
import { extractClientIp, RateLimiter } from './middleware/rateLimit.mjs';
import { validateUploadedFileMagic } from './middleware/fileValidation.mjs';

const ID_PATTERN = /^[a-z0-9][a-z0-9-_]{1,64}$/;
const FILE_NAME_PATTERN = /^[a-zA-Z0-9._-]{1,120}$/;
const ALLOWED_MEDIA_FOLDERS = new Set(['clips', 'audio', 'subtitles', 'exports']);

const {
  adapter: storage,
  fallbackUsed: storageFallbackUsed,
  warning: storageWarning,
} = createStorageAdapter({
  driver: STORAGE_DRIVER,
  workspaceRoot: WORKSPACE_ROOT,
  r2Config: R2_CONFIG,
  maxUserBytes: LIMITS.maxUserBytes,
  quotaWarnRatio: LIMITS.quotaWarnRatio,
});

const exportJobs = new Map();
const inFlightSceneTts = new Map();
const rateLimiter = new RateLimiter();
const userStore = new UserStore({ filePath: USERS_STORE_PATH, adminEmails: ADMIN_EMAILS });
const renderQueue = [];
let activeRenderCount = 0;

function isHttpsRequest(req) {
  const xfProto = String(req?.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (xfProto === 'https') return true;
  if (req?.socket?.encrypted) return true;
  return Boolean(GOOGLE_OAUTH_CONFIG.redirectUri?.startsWith('https://'));
}

function buildCookieHeader(name, value, { maxAge = 0, httpOnly = true, sameSite = 'Lax', secure = false } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', `Max-Age=${Math.max(0, Math.round(maxAge))}`, `SameSite=${sameSite}`];
  if (httpOnly) parts.push('HttpOnly');
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function isOriginAllowedForCsrf(req) {
  const origin = String(req?.headers?.origin || '').trim().replace(/\/+$/, '');
  if (!origin) return true;
  const host = String(req?.headers?.host || '').trim();
  const sameHostHttp = host ? `http://${host}` : '';
  const sameHostHttps = host ? `https://${host}` : '';
  if (origin === sameHostHttp || origin === sameHostHttps) return true;
  return CORS_ALLOWED_ORIGINS.includes(origin);
}

function isSafeId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function isSafeFileName(value) {
  return typeof value === 'string' && FILE_NAME_PATTERN.test(value) && !value.includes('..');
}

function resolveInside(rootDir, ...segments) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, ...segments);
  if (resolvedTarget !== resolvedRoot && !resolvedTarget.startsWith(resolvedRoot + path.sep)) {
    throw new Error('Đường dẫn không hợp lệ (ngoài thư mục cho phép).');
  }
  return resolvedTarget;
}

function slugifyId(text) {
  const ascii = (text || 'du-an')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Date.now().toString(36).slice(-4);
  return `${ascii || 'du-an'}-${suffix}`;
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return { allowed: true };

  const normalized = origin.trim().replace(/\/+$/, '');
  if (CORS_ALLOWED_ORIGINS.includes(normalized)) {
    res.setHeader('Access-Control-Allow-Origin', normalized);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-file-ext');
    return { allowed: true };
  }

  return { allowed: false, origin: normalized };
}

function enforceRateLimit(res, keys, { limit, windowMs, actionLabel }) {
  const check = rateLimiter.consume(keys, { limit, windowMs });
  if (!check.allowed) {
    res.setHeader('Retry-After', String(check.retryAfterSec));
    sendJson(res, 429, {
      error: `Bạn thao tác ${actionLabel} quá nhanh (vượt giới hạn ${limit} lượt). Vui lòng thử lại sau ${check.retryAfterSec} giây.`,
      retryAfterSec: check.retryAfterSec,
    });
    return false;
  }
  return true;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = LIMITS.maxJsonBytes) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error(`Dữ liệu gửi lên vượt quá giới hạn ${Math.round(maxBytes / (1024 * 1024))} MB.`);
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

async function readRawBody(req, maxBytes) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error(`Tệp tải lên vượt quá giới hạn ${Math.round(maxBytes / (1024 * 1024))} MB.`);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function getDirectorySizeBytes(dirPath) {
  let total = 0;
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        total += await getDirectorySizeBytes(fullPath);
      } else if (entry.isFile()) {
        const st = await fs.stat(fullPath);
        total += st.size;
      }
    }
  } catch {
    return 0;
  }
  return total;
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.srt': 'text/plain; charset=utf-8',
    '.ass': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
  };
  return map[ext] || 'application/octet-stream';
}

function streamFileWithRange(req, res, filePath) {
  const stat = statSync(filePath);
  const contentType = getContentType(filePath);
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = Number.parseInt(parts[0], 10);
    const end = parts[1] ? Number.parseInt(parts[1], 10) : stat.size - 1;
    if (Number.isNaN(start) || start >= stat.size || end >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
    });
    createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Length': stat.size,
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  });
  createReadStream(filePath).pipe(res);
}

function runCommandWithTimeout(binary, args, timeoutMs = 15000) {
  return new Promise((resolve) => {
    const child = spawn(binary, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    let done = false;

    const timer =
      timeoutMs > 0
        ? setTimeout(() => {
            if (!done) {
              done = true;
              child.kill('SIGKILL');
              resolve({
                ok: false,
                output: `Tác vụ vượt quá thời gian cho phép (${Math.round(timeoutMs / 1000)}s).`,
              });
            }
          }, timeoutMs)
        : null;

    child.stdout.on('data', (c) => {
      stdout += c.toString();
    });
    child.stderr.on('data', (c) => {
      stderr += c.toString();
    });
    child.on('error', (err) => {
      if (timer) clearTimeout(timer);
      if (!done) {
        done = true;
        resolve({ ok: false, output: err?.message || '' });
      }
    });
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      if (done) return;
      done = true;
      resolve({ ok: code === 0, output: (stdout || stderr).trim() });
    });
  });
}

async function checkDemoServerReachable() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const resp = await fetch(DEMO_ROOM_URL, { signal: controller.signal });
    clearTimeout(timer);
    return resp.ok;
  } catch {
    return false;
  }
}

async function ensureProjectDirs(projectDir) {
  await fs.mkdir(path.join(projectDir, 'clips'), { recursive: true });
  await fs.mkdir(path.join(projectDir, 'audio'), { recursive: true });
  await fs.mkdir(path.join(projectDir, 'subtitles'), { recursive: true });
  await fs.mkdir(path.join(projectDir, 'exports'), { recursive: true });
}

async function getProjectUsageBytes(projectId) {
  const items = await storage.listPrefix(buildProjectStorageKey(projectId));
  return items.reduce((sum, item) => sum + item.sizeBytes, 0);
}

async function getOwnerUsageBytes(ownerId) {
  const allFiles = await storage.listPrefix('projects');
  const ownedIds = new Set();
  for (const item of allFiles) {
    const m = item.key.match(/^projects\/([^/]+)\/project\.json$/);
    if (!m || !isSafeId(m[1])) continue;
    try {
      const buf = await storage.getBuffer(item.key);
      const proj = JSON.parse(buf.toString('utf8'));
      if (proj.ownerId === ownerId) ownedIds.add(m[1]);
    } catch {
      // bỏ qua
    }
  }
  return allFiles
    .filter((item) => ownedIds.has(item.key.split('/')[1]))
    .reduce((sum, item) => sum + item.sizeBytes, 0);
}

async function checkQuotaBeforeWrite(projectId, incomingBytes, authContext = null) {
  const [projectBytes, userTotalBytes] = await Promise.all([
    getProjectUsageBytes(projectId),
    authContext && !authContext.isLocal && authContext.ownerId
      ? getOwnerUsageBytes(authContext.ownerId)
      : storage.getUsageStats('projects').then((s) => s.totalBytes),
  ]);

  if (projectBytes + incomingBytes > LIMITS.maxProjectBytes) {
    return {
      ok: false,
      statusCode: 413,
      error: `Dự án vượt quá dung lượng tối đa (${Math.round(LIMITS.maxProjectBytes / (1024 * 1024))} MB).`,
    };
  }

  if (userTotalBytes + incomingBytes > LIMITS.maxUserBytes) {
    return {
      ok: false,
      statusCode: 413,
      error: `Tổng dung lượng lưu trữ của tài khoản đã vượt quá hạn mức (${Math.round(LIMITS.maxUserBytes / (1024 * 1024))} MB). Vui lòng xóa bớt dự án cũ.`,
    };
  }

  const nextRatio = (userTotalBytes + incomingBytes) / LIMITS.maxUserBytes;
  const quotaWarning =
    nextRatio >= LIMITS.quotaWarnRatio
      ? `Dung lượng lưu trữ đã đạt ${Math.round(nextRatio * 100)}% hạn mức. Nên dọn dẹp dự án cũ để tránh gián đoạn.`
      : null;

  return { ok: true, quotaWarning };
}

async function probeBufferSafely(buffer, ext) {
  const tempFile = path.join(os.tmpdir(), `vs-probe-${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  try {
    await fs.writeFile(tempFile, buffer);
    const info = await probeMedia(tempFile);
    return Number(info.duration.toFixed(2));
  } catch {
    return null;
  } finally {
    await fs.rm(tempFile, { force: true }).catch(() => {});
  }
}

async function loadProjectJson(projectId) {
  if (!isSafeId(projectId)) {
    throw new Error('Mã dự án không hợp lệ.');
  }
  const projectDir = resolveInside(PROJECTS_ROOT, projectId);
  const jsonKey = assertKeyBelongsToProject(buildProjectStorageKey(projectId, 'project.json'), projectId);
  const rawBuffer = await storage.getBuffer(jsonKey);
  const project = JSON.parse(rawBuffer.toString('utf8'));

  const exportPrefix = buildProjectStorageKey(projectId, 'exports');
  let exportsList = [];
  try {
    const items = await storage.listPrefix(exportPrefix);
    exportsList = items
      .map((item) => path.posix.basename(item.key))
      .filter((f) => f.endsWith('.mp4'))
      .sort()
      .reverse();
  } catch {
    exportsList = [];
  }

  return { project, projectDir, exportsList };
}

async function saveProjectJson(projectId, project) {
  if (!isSafeId(projectId)) {
    throw new Error('Mã dự án không hợp lệ.');
  }
  if (Array.isArray(project.scenes) && project.scenes.length > LIMITS.maxScenesPerProject) {
    throw new Error(
      `Số lượng cảnh vượt quá giới hạn cho phép (${LIMITS.maxScenesPerProject} cảnh/dự án).`,
    );
  }
  if (storage.driver === 'local') {
    const projectDir = resolveInside(PROJECTS_ROOT, projectId);
    await ensureProjectDirs(projectDir);
  }
  const updated = {
    ...project,
    id: projectId,
    updatedAt: new Date().toISOString(),
  };
  const jsonKey = assertKeyBelongsToProject(buildProjectStorageKey(projectId, 'project.json'), projectId);
  await storage.putBuffer(jsonKey, Buffer.from(JSON.stringify(updated, null, 2), 'utf8'), {
    contentType: 'application/json; charset=utf-8',
    skipIfUnchanged: false,
  });
  return updated;
}

async function pruneOldExportsIfEnabled(projectId, keepFileName) {
  if (!KEEP_SINGLE_EXPORT || !keepFileName) return;
  try {
    const items = await storage.listPrefix(buildProjectStorageKey(projectId, 'exports'));
    for (const item of items) {
      const base = path.posix.basename(item.key);
      if (base.endsWith('.mp4') && base !== keepFileName) {
        const safeKey = assertKeyBelongsToProject(item.key, projectId);
        await storage.deleteKey(safeKey);
      }
    }
  } catch {
    // Không làm gián đoạn kết quả xuất video nếu dọn bản cũ thất bại
  }
}

async function hydrateProjectToTempDir(projectId, project, tempDir) {
  await ensureProjectDirs(tempDir);
  const keysToFetch = [];

  for (const scene of project.scenes || []) {
    if (scene.clipFile && isSafeFileName(scene.clipFile)) {
      keysToFetch.push({
        key: assertKeyBelongsToProject(buildProjectStorageKey(projectId, 'clips', scene.clipFile), projectId),
        dest: resolveInside(tempDir, 'clips', scene.clipFile),
      });
    }
    if (scene.audioFile && isSafeFileName(scene.audioFile)) {
      keysToFetch.push({
        key: assertKeyBelongsToProject(buildProjectStorageKey(projectId, 'audio', scene.audioFile), projectId),
        dest: resolveInside(tempDir, 'audio', scene.audioFile),
      });
    }
  }
  if (project.bgmFile && isSafeFileName(project.bgmFile)) {
    keysToFetch.push({
      key: assertKeyBelongsToProject(buildProjectStorageKey(projectId, 'audio', project.bgmFile), projectId),
      dest: resolveInside(tempDir, 'audio', project.bgmFile),
    });
  }

  for (const entry of keysToFetch) {
    if (await storage.exists(entry.key)) {
      await storage.downloadToFile(entry.key, entry.dest);
    }
  }
}

function getTtsCacheKey(driver, text, voice, rate) {
  const voiceKey =
    driver === 'piper' ? `piper:${path.basename(PIPER_CONFIG.modelPath || 'vi_VN-vais1000-medium.onnx')}` : voice;
  return crypto
    .createHash('sha256')
    .update(`${driver}|${voiceKey}|${rate}|${text.trim()}`)
    .digest('hex');
}

function resolveTtsDriverPlan(requestedDriver) {
  const candidate = String(requestedDriver || TTS_DRIVER || 'auto')
    .trim()
    .toLowerCase();
  const mode = ['piper', 'edge', 'auto'].includes(candidate) ? candidate : 'auto';
  if (mode === 'piper') return ['piper'];
  if (mode === 'edge') return ['edge'];

  // Chế độ auto: Online/Docker hoặc đã chỉ định PIPER_MODEL_PATH thì ưu tiên Piper;
  // Windows local giữ hành vi cũ (edge trước) và dự phòng Piper nếu có sẵn model.
  if (IS_DOCKER || AUTH_CONFIG.mode === 'online' || PIPER_CONFIG.hasExplicitModelPath) {
    return defaultPiperManager.isModelAvailable() ? ['piper', 'edge'] : ['edge'];
  }
  return defaultPiperManager.isModelAvailable() ? ['edge', 'piper'] : ['edge'];
}

async function synthesizeWithEdgeTts({ text, voice, rate, targetPath }) {
  let lastOutput = '';
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const ttsResult = await runCommandWithTimeout(
      PYTHON_BIN,
      [TTS_SCRIPT, '--text', text, '--voice', voice, '--rate', rate, '--output', targetPath],
      LIMITS.ttsTimeoutMs,
    );
    if (ttsResult.ok) {
      try {
        const st = await fs.stat(targetPath);
        if (st.size > 0) {
          return { ok: true };
        }
      } catch {
        // tiếp tục thử lại
      }
    }
    lastOutput = ttsResult.output || 'Dịch vụ giọng đọc edge-tts không phản hồi.';
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, attempt * 1200));
    }
  }
  await fs.rm(targetPath, { force: true }).catch(() => {});
  throw new Error(
    lastOutput ||
      'Không thể tạo giọng đọc tiếng Việt bằng edge-tts lúc này. Bạn có thể thử lại hoặc thu âm trực tiếp / tải file ghi âm thay thế.',
  );
}

function normalizeVoice(voice, fallback = 'vi-VN-HoaiMyNeural') {
  if (voice === 'vi-VN-NamMinhNeural') return 'vi-VN-NamMinhNeural';
  if (voice === 'vi-VN-HoaiMyNeural') return 'vi-VN-HoaiMyNeural';
  return fallback === 'vi-VN-NamMinhNeural' ? 'vi-VN-NamMinhNeural' : 'vi-VN-HoaiMyNeural';
}

function normalizeRate(rate, fallback = '+0%') {
  if (typeof rate === 'string' && /^[+-]\d{1,2}%$/.test(rate)) return rate;
  return typeof fallback === 'string' && /^[+-]\d{1,2}%$/.test(fallback) ? fallback : '+0%';
}

async function hasValidSceneAudio(projectId, scene) {
  if (!scene?.audioFile || !isSafeFileName(scene.audioFile)) return false;
  const audioKey = assertKeyBelongsToProject(
    buildProjectStorageKey(projectId, 'audio', scene.audioFile),
    projectId,
  );
  if (!(await storage.exists(audioKey))) return false;
  if (storage.driver === 'local') {
    try {
      const fullPath = resolveInside(PROJECTS_ROOT, projectId, 'audio', scene.audioFile);
      const st = await fs.stat(fullPath);
      return st.size > 0;
    } catch {
      return false;
    }
  }
  const items = await storage.listPrefix(audioKey);
  const exact = items.find((i) => i.key === audioKey);
  return Boolean(exact && exact.sizeBytes > 0);
}

/**
 * Tạo giọng đọc tiếng Việt cho 1 cảnh (hỗ trợ TTS_DRIVER=piper|edge|auto,
 * chống yêu cầu trùng lặp, cache SHA-256 theo driver, xác thực tệp MP3 thật và lưu an toàn).
 */
async function synthesizeSceneTts({
  projectId,
  sceneId,
  text,
  voice,
  rate,
  skipIfValid = false,
  ttsDriver = null,
}) {
  const flightKey = `${projectId}:${sceneId}`;
  if (inFlightSceneTts.has(flightKey)) {
    return inFlightSceneTts.get(flightKey);
  }

  const runPromise = (async () => {
    const { project, projectDir } = await loadProjectJson(projectId);
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) {
      const err = new Error('Không tìm thấy cảnh yêu cầu.');
      err.statusCode = 404;
      throw err;
    }

    const cleanText = String(text ?? scene.narration ?? '').trim();
    if (!cleanText) {
      const err = new Error('Lời thuyết minh không được để trống.');
      err.statusCode = 400;
      throw err;
    }

    const safeVoice = normalizeVoice(voice, project.voice);
    const safeRate = normalizeRate(rate, project.speechRate);

    if (skipIfValid && (await hasValidSceneAudio(projectId, scene))) {
      return {
        project,
        scene,
        cached: true,
        skipped: true,
        driverUsed: null,
        quotaWarning: null,
      };
    }

    const fileName = `${sceneId}.mp3`;
    const isLocal = storage.driver === 'local';
    const targetPath = isLocal
      ? resolveInside(projectDir, 'audio', fileName)
      : path.join(os.tmpdir(), `vs-tts-${projectId}-${sceneId}-${Date.now()}.mp3`);

    if (isLocal) {
      await ensureProjectDirs(projectDir);
    }

    await fs.mkdir(TTS_CACHE_ROOT, { recursive: true });
    const driverPlan = resolveTtsDriverPlan(ttsDriver);

    let cached = false;
    let driverUsed = null;
    const attemptErrors = [];

    try {
      for (const driver of driverPlan) {
        const cacheKey = getTtsCacheKey(driver, cleanText, safeVoice, safeRate);
        const cachedPath = resolveInside(TTS_CACHE_ROOT, `${cacheKey}.mp3`);

        try {
          const cachedStat = await fs.stat(cachedPath);
          if (cachedStat.size > 0) {
            await fs.copyFile(cachedPath, targetPath);
            cached = true;
            driverUsed = driver;
            break;
          }
        } catch {
          // chưa có cache cho driver này
        }

        try {
          if (driver === 'piper') {
            await defaultPiperManager.synthesizeToMp3({
              text: cleanText,
              rate: safeRate,
              outputMp3Path: targetPath,
            });
          } else {
            await synthesizeWithEdgeTts({
              text: cleanText,
              voice: safeVoice,
              rate: safeRate,
              targetPath,
            });
          }

          const producedStat = await fs.stat(targetPath);
          if (producedStat.size <= 0) {
            await fs.rm(targetPath, { force: true }).catch(() => {});
            throw new Error(`Tệp âm thanh từ ${driver} bị rỗng.`);
          }

          // Kiểm tra tệp âm thanh thật bằng ffprobe trước khi chấp nhận
          const probeInfo = await probeMedia(targetPath);
          if (probeInfo.hasAudio === false || !Number.isFinite(probeInfo.duration) || probeInfo.duration <= 0) {
            await fs.rm(targetPath, { force: true }).catch(() => {});
            throw new Error(`Tệp âm thanh từ ${driver} không có luồng âm thanh hợp lệ.`);
          }

          try {
            await fs.copyFile(targetPath, cachedPath);
          } catch {
            // Không làm hỏng luồng chính nếu lưu cache thất bại
          }

          driverUsed = driver;
          break;
        } catch (err) {
          await fs.rm(targetPath, { force: true }).catch(() => {});
          attemptErrors.push(`[${driver}] ${err?.message || 'Lỗi tạo giọng đọc.'}`);
        }
      }

      if (!driverUsed) {
        const err = new Error(
          attemptErrors.join(' | ') ||
            'Không thể tạo giọng đọc tiếng Việt lúc này. Bạn có thể thử lại hoặc thu âm trực tiếp / tải file ghi âm thay thế.',
        );
        err.statusCode = 502;
        throw err;
      }

      const audioStat = await fs.stat(targetPath);
      if (audioStat.size <= 0) {
        await fs.rm(targetPath, { force: true }).catch(() => {});
        const err = new Error('Tệp âm thanh tạo ra bị rỗng.');
        err.statusCode = 502;
        throw err;
      }

      const quota = await checkQuotaBeforeWrite(projectId, audioStat.size);
      if (!quota.ok) {
        const err = new Error(quota.error);
        err.statusCode = quota.statusCode;
        throw err;
      }

      if (!isLocal) {
        const audioKey = assertKeyBelongsToProject(
          buildProjectStorageKey(projectId, 'audio', fileName),
          projectId,
        );
        await storage.putFile(audioKey, targetPath, { contentType: 'audio/mpeg' });
      }

      let audioDuration = null;
      try {
        const info = await probeMedia(targetPath);
        audioDuration = Number(info.duration.toFixed(2));
      } catch {
        audioDuration = null;
      }

      // Đọc lại bản mới nhất của project.json ngay trước khi lưu để tránh race condition
      const latest = await loadProjectJson(projectId);
      const latestScene = latest.project.scenes.find((s) => s.id === sceneId);
      if (!latestScene) {
        const err = new Error('Cảnh đã bị xóa trong lúc đang tạo giọng đọc.');
        err.statusCode = 404;
        throw err;
      }

      latest.project.voice = safeVoice;
      latest.project.speechRate = safeRate;
      latestScene.narration = cleanText;
      latestScene.audioFile = fileName;
      latestScene.audioDuration = audioDuration;

      const saved = await saveProjectJson(projectId, latest.project);
      return {
        project: saved,
        scene: latestScene,
        cached,
        skipped: false,
        driverUsed,
        quotaWarning: quota.quotaWarning,
      };
    } finally {
      if (!isLocal) {
        await fs.rm(targetPath, { force: true }).catch(() => {});
      }
    }
  })();

  inFlightSceneTts.set(flightKey, runPromise);
  try {
    return await runPromise;
  } finally {
    inFlightSceneTts.delete(flightKey);
  }
}

function pumpRenderQueue() {
  while (activeRenderCount < LIMITS.maxConcurrentRenders && renderQueue.length > 0) {
    const task = renderQueue.shift();
    if (!task) break;
    activeRenderCount += 1;

    const { projectId, projectDir, job, autoGenerateVoice = true } = task;
    job.status = 'running';
    job.progress = 3;
    job.message = 'Đang khởi động tiến trình xuất video MP4...';

    (async () => {
      let { project } = await loadProjectJson(projectId);

      // Nếu bật tự động tạo giọng đọc: hoàn tất & xác nhận toàn bộ file âm thanh hợp lệ trước khi render
      if (autoGenerateVoice !== false) {
        const missingScenes = [];
        for (const s of project.scenes || []) {
          const hasText = typeof s.narration === 'string' && s.narration.trim().length > 0;
          if (hasText && !(await hasValidSceneAudio(projectId, s))) {
            missingScenes.push(s);
          }
        }

        if (missingScenes.length > 0) {
          for (let i = 0; i < missingScenes.length; i += 1) {
            const targetScene = missingScenes[i];
            job.progress = 4 + Math.round(((i + 1) / missingScenes.length) * 18);
            job.message = `Đang tự động tạo giọng đọc tiếng Việt (${i + 1}/${missingScenes.length}): ${targetScene.title}...`;
            try {
              const ttsRes = await synthesizeSceneTts({
                projectId,
                sceneId: targetScene.id,
                text: targetScene.narration,
                voice: project.voice,
                rate: project.speechRate,
                skipIfValid: true,
              });
              project = ttsRes.project;
            } catch (err) {
              throw new Error(
                `Không tạo được giọng đọc cho phần "${targetScene.title}": ${err?.message || 'Lỗi TTS'}. Đã dừng xuất video để tránh tạo video im lặng.`,
              );
            }

            // Xác nhận tệp âm thanh vừa tạo thực sự tồn tại & hợp lệ
            const updatedScene = project.scenes.find((s) => s.id === targetScene.id);
            if (!(await hasValidSceneAudio(projectId, updatedScene))) {
              throw new Error(
                `Không xác nhận được tệp âm thanh hợp lệ cho phần "${targetScene.title}". Đã dừng xuất video để tránh tạo video im lặng.`,
              );
            }
          }
        }
      }

      let renderWorkDir = projectDir;
      let isTempDir = false;

      if (storage.driver !== 'local') {
        renderWorkDir = await fs.mkdtemp(path.join(os.tmpdir(), `vs-render-${projectId}-`));
        isTempDir = true;
        job.message = 'Đang tải nguyên liệu dự án từ kho lưu trữ...';
        await hydrateProjectToTempDir(projectId, project, renderWorkDir);
      }

      try {
        const result = await renderProjectToMp4({
          project,
          projectDir: renderWorkDir,
          onProgress: (progress, message) => {
            const scaled = autoGenerateVoice !== false ? Math.min(95, 22 + Math.round(progress * 0.73)) : progress;
            job.progress = Math.max(job.progress, scaled);
            job.message = message;
          },
        });

        if (autoGenerateVoice !== false && result.probe && result.probe.hasAudio === false) {
          throw new Error('Video MP4 tạo ra không có luồng âm thanh hợp lệ (kiểm tra bằng ffprobe).');
        }

        if (isTempDir) {
          job.progress = 96;
          job.message = 'Đang tải video MP4 hoàn chỉnh lên kho lưu trữ trực tuyến...';
          const mp4LocalPath = resolveInside(renderWorkDir, 'exports', result.outputFileName);
          const mp4Key = assertKeyBelongsToProject(
            buildProjectStorageKey(projectId, 'exports', result.outputFileName),
            projectId,
          );
          await storage.putFile(mp4Key, mp4LocalPath, { contentType: 'video/mp4' });

          for (const subFile of ['captions.srt', 'captions.ass']) {
            const subLocalPath = resolveInside(renderWorkDir, 'subtitles', subFile);
            try {
              await fs.access(subLocalPath);
              const subKey = assertKeyBelongsToProject(
                buildProjectStorageKey(projectId, 'subtitles', subFile),
                projectId,
              );
              await storage.putFile(subKey, subLocalPath);
            } catch {
              // Bỏ qua nếu không có tệp phụ đề
            }
          }
        }

        await pruneOldExportsIfEnabled(projectId, result.outputFileName);

        let voicedSceneCount = 0;
        for (const s of project.scenes || []) {
          if (await hasValidSceneAudio(projectId, s)) {
            voicedSceneCount += 1;
          }
        }
        const hasBgm =
          Boolean(project.bgmFile && isSafeFileName(project.bgmFile)) &&
          (await storage.exists(
            assertKeyBelongsToProject(buildProjectStorageKey(projectId, 'audio', project.bgmFile), projectId),
          ));
        const hasClipAudio = Boolean(
          (project.scenes || []).some(
            (s) => s.clipFile && s.useClipAudio && !/\.(png|jpe?g|webp)$/i.test(s.clipFile),
          ),
        );
        const hasRealAudio =
          result.probe?.hasAudio !== false && (voicedSceneCount > 0 || hasBgm || hasClipAudio);

        job.status = 'completed';
        job.progress = 100;
        job.message = `Hoàn tất xuất video: ${result.outputFileName}`;
        job.outputFileName = result.outputFileName;
        job.probe = result.probe;
        job.audioSummary = {
          voicedSceneCount,
          totalScenes: (project.scenes || []).length,
          hasBgm,
          hasClipAudio,
          hasRealAudio,
        };
      } finally {
        if (isTempDir) {
          await fs.rm(renderWorkDir, { recursive: true, force: true }).catch(() => {});
        }
      }
    })()
      .catch((err) => {
        job.status = 'failed';
        job.error = err?.message || 'Xuất video thất bại.';
        job.message = `Lỗi xuất video: ${job.error}`;
      })
      .finally(() => {
        activeRenderCount = Math.max(0, activeRenderCount - 1);
        exportJobs.set(projectId, job);
        pumpRenderQueue();
      });
  }
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method || 'GET';

  const cors = applyCors(req, res);
  if (!cors.allowed) {
    return sendJson(res, 403, {
      error: `Nguồn truy cập (${cors.origin}) không nằm trong danh sách CORS cho phép.`,
    });
  }
  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Xác thực danh tính phía server (local hoặc online HS256 token + UserStore — không tin ownerId từ trình duyệt)
  const rawAuthContext = resolveAuthContext(req, AUTH_CONFIG);
  const authContext = await validateAuthAgainstUserStore(rawAuthContext, userStore);
  const clientIp = extractClientIp(req);
  const baseLimitKeys = [
    `api:ip:${clientIp}`,
    authContext.authenticated && authContext.ownerId ? `api:user:${authContext.ownerId}` : null,
  ];
  if (!enforceRateLimit(res, baseLimitKeys, { limit: RATE_LIMITS.apiPerMin, windowMs: 60000, actionLabel: 'gửi yêu cầu' })) {
    return;
  }

  // Chống CSRF cho yêu cầu thay đổi dữ liệu xác thực bằng cookie trong chế độ Online
  if (
    !authContext.isLocal &&
    authContext.tokenSource === 'cookie' &&
    ['POST', 'PUT', 'DELETE'].includes(method) &&
    !isOriginAllowedForCsrf(req)
  ) {
    return sendJson(res, 403, {
      error: 'Nguồn yêu cầu không hợp lệ (bảo vệ chống CSRF).',
      code: 'CSRF_ORIGIN_REJECTED',
    });
  }

  if (method === 'GET' && pathname === '/api/auth/me') {
    return sendJson(res, 200, {
      authMode: AUTH_CONFIG.mode,
      authenticated: authContext.authenticated,
      googleOAuthConfigured: isGoogleOAuthConfigured(GOOGLE_OAUTH_CONFIG),
      code: authContext.code || null,
      error: authContext.authenticated ? null : authContext.error || null,
      user: authContext.authenticated
        ? {
            ownerId: authContext.ownerId,
            email: authContext.email,
            displayName: authContext.displayName || authContext.email || authContext.ownerId,
            role: authContext.role,
          }
        : null,
    });
  }

  if (method === 'GET' && pathname === '/api/auth/google') {
    if (AUTH_CONFIG.mode !== 'online') {
      return sendJson(res, 400, { error: 'Chế độ cục bộ (local) không cần đăng nhập Google.' });
    }
    if (!isGoogleOAuthConfigured(GOOGLE_OAUTH_CONFIG) || !AUTH_CONFIG.tokenSecret || AUTH_CONFIG.tokenSecret.length < 16) {
      return sendJson(res, 503, {
        error: 'Máy chủ chưa cấu hình đầy đủ Google OAuth 2.0 hoặc khóa phiên bảo mật.',
        code: 'OAUTH_NOT_CONFIGURED',
      });
    }

    const challenge = createOAuthChallenge();
    const signedState = signOAuthStateCookie(
      {
        state: challenge.state,
        nonce: challenge.nonce,
        codeVerifier: challenge.codeVerifier,
      },
      AUTH_CONFIG.tokenSecret,
    );
    const authorizeUrl = buildGoogleAuthorizeUrl(GOOGLE_OAUTH_CONFIG, challenge);
    const secureCookie = isHttpsRequest(req);

    res.writeHead(302, {
      Location: authorizeUrl,
      'Set-Cookie': buildCookieHeader('phanhop_vs_oauth', signedState, {
        maxAge: 300,
        httpOnly: true,
        sameSite: 'Lax',
        secure: secureCookie,
      }),
      'Cache-Control': 'no-store',
    });
    res.end();
    return;
  }

  if (method === 'GET' && pathname === '/api/auth/google/callback') {
    const secureCookie = isHttpsRequest(req);
    const clearOAuthCookie = buildCookieHeader('phanhop_vs_oauth', '', {
      maxAge: 0,
      httpOnly: true,
      sameSite: 'Lax',
      secure: secureCookie,
    });

    if (AUTH_CONFIG.mode !== 'online' || !isGoogleOAuthConfigured(GOOGLE_OAUTH_CONFIG)) {
      res.writeHead(302, {
        Location: '/?authError=oauth_not_configured',
        'Set-Cookie': clearOAuthCookie,
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    }

    const oauthError = url.searchParams.get('error');
    const code = url.searchParams.get('code');
    const returnedState = url.searchParams.get('state');
    const rawStateCookie = extractCookieValue(req, 'phanhop_vs_oauth');
    const storedChallenge = verifyOAuthStateCookie(rawStateCookie, AUTH_CONFIG.tokenSecret);

    if (oauthError || !code || !returnedState || !storedChallenge || storedChallenge.state !== returnedState) {
      res.writeHead(302, {
        Location: '/?authError=invalid_state',
        'Set-Cookie': clearOAuthCookie,
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    }

    try {
      const googleUser = await exchangeGoogleCodeForUser({
        code,
        codeVerifier: storedChallenge.codeVerifier,
        expectedNonce: storedChallenge.nonce,
        oauthConfig: GOOGLE_OAUTH_CONFIG,
      });

      const userRecord = await userStore.upsertGoogleUser(googleUser);
      if (userRecord.status === 'locked') {
        res.writeHead(302, {
          Location: '/?authError=account_locked',
          'Set-Cookie': clearOAuthCookie,
          'Cache-Control': 'no-store',
        });
        res.end();
        return;
      }

      const sessionToken = issueSignedAuthToken(
        {
          sub: userRecord.ownerId,
          role: userRecord.role,
          ttlSec: AUTH_CONFIG.sessionTtlSec,
          issuer: AUTH_CONFIG.issuer,
          audience: AUTH_CONFIG.audience,
          tv: userRecord.tokenVersion,
          email: userRecord.email,
          name: userRecord.displayName,
        },
        AUTH_CONFIG.tokenSecret,
      );

      const sessionCookie = buildCookieHeader('phanhop_vs_session', sessionToken, {
        maxAge: AUTH_CONFIG.sessionTtlSec,
        httpOnly: true,
        sameSite: 'Lax',
        secure: secureCookie,
      });

      res.writeHead(302, {
        Location: '/',
        'Set-Cookie': [clearOAuthCookie, sessionCookie],
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    } catch {
      res.writeHead(302, {
        Location: '/?authError=google_verify_failed',
        'Set-Cookie': clearOAuthCookie,
        'Cache-Control': 'no-store',
      });
      res.end();
      return;
    }
  }

  if (method === 'POST' && pathname === '/api/auth/logout') {
    if (authContext.authenticated && !authContext.isLocal && authContext.ownerId) {
      await userStore.bumpTokenVersion(authContext.ownerId);
    }
    const clearSessionCookie = buildCookieHeader('phanhop_vs_session', '', {
      maxAge: 0,
      httpOnly: true,
      sameSite: 'Lax',
      secure: isHttpsRequest(req),
    });
    res.setHeader('Set-Cookie', clearSessionCookie);
    return sendJson(res, 200, { ok: true, message: 'Đã đăng xuất và thu hồi phiên làm việc.' });
  }

  if (method === 'GET' && pathname === '/api/health') {
    const [binaries, pyVer, edgeVer, demoReachable] = await Promise.all([
      resolveFfmpegBinaries(),
      runCommandWithTimeout(PYTHON_BIN, ['--version'], 10000),
      runCommandWithTimeout(PYTHON_BIN, ['-m', 'edge_tts', '--version'], 20000),
      checkDemoServerReachable(),
    ]);

    const ffmpegCheck = await runCommandWithTimeout(binaries.ffmpegPath, ['-version'], 5000);
    const ffprobeCheck = await runCommandWithTimeout(binaries.ffprobePath, ['-version'], 5000);
    const fonts = resolveFontConfig();

    return sendJson(res, 200, {
      ok: true,
      platform: process.platform,
      docker: IS_DOCKER,
      host: HOST,
      port: PORT,
      authMode: AUTH_CONFIG.mode,
      googleOAuthConfigured: isGoogleOAuthConfigured(GOOGLE_OAUTH_CONFIG),
      storageDriver: storage.driver,
      storageFallbackUsed,
      storageWarning,
      ttlDays: TTL_DAYS,
      keepSingleExport: KEEP_SINGLE_EXPORT,
      nodeVersion: process.version,
      ffmpegAvailable: ffmpegCheck.ok,
      ffprobeAvailable: ffprobeCheck.ok,
      ffmpegSource: binaries.source,
      pythonAvailable: pyVer.ok,
      pythonVersion: pyVer.output,
      ttsDriver: TTS_DRIVER,
      piper: defaultPiperManager.getStatus(),
      edgeTtsAvailable: edgeVer.ok,
      edgeTtsVersion: edgeVer.output,
      assFontName: fonts.assFontName,
      activeRenders: activeRenderCount,
      queuedRenders: renderQueue.length,
      limits: {
        maxClipMb: Math.round(LIMITS.maxClipBytes / (1024 * 1024)),
        maxAudioMb: Math.round(LIMITS.maxAudioBytes / (1024 * 1024)),
        maxProjectMb: Math.round(LIMITS.maxProjectBytes / (1024 * 1024)),
        maxUserMb: Math.round(LIMITS.maxUserBytes / (1024 * 1024)),
        quotaWarnRatio: LIMITS.quotaWarnRatio,
        maxProjectsPerUser: LIMITS.maxProjectsPerUser,
        maxScenesPerProject: LIMITS.maxScenesPerProject,
        maxVideoDurationSec: LIMITS.maxVideoDurationSec,
        maxConcurrentRenders: LIMITS.maxConcurrentRenders,
        maxRenderQueueLength: LIMITS.maxRenderQueueLength,
      },
      demoRoomReachable: demoReachable,
      demoRoomUrl: DEMO_ROOM_URL,
    });
  }

  if (method === 'GET' && pathname === '/api/ai/status') {
    const aiStatus = await getAiAssistantStatus(OLLAMA_CONFIG);
    return sendJson(res, 200, aiStatus);
  }

  if (method === 'GET' && pathname === '/api/templates') {
    return sendJson(res, 200, { templates: PRODUCT_TEMPLATES });
  }

  // Từ đây trở đi: mọi API dữ liệu, AI tạo kịch bản, TTS, lưu trữ, xuất video và quản trị đều bắt buộc đã xác thực
  if (!authContext.authenticated) {
    return sendJson(res, authContext.statusCode || 401, {
      error: authContext.error || 'Vui lòng đăng nhập để sử dụng Video Studio Online.',
      code: authContext.code || 'UNAUTHORIZED',
    });
  }

  if (method === 'GET' && pathname === '/api/admin/users') {
    if (authContext.role !== 'admin') {
      return sendJson(res, 403, { error: 'Chỉ quản trị viên mới có quyền xem danh sách tài khoản.' });
    }
    const users = await userStore.listUsers();
    return sendJson(res, 200, { users });
  }

  const adminUserStatusMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/status$/);
  if (method === 'POST' && adminUserStatusMatch) {
    if (authContext.role !== 'admin') {
      return sendJson(res, 403, { error: 'Chỉ quản trị viên mới có quyền khóa hoặc mở khóa tài khoản.' });
    }
    const targetOwnerId = decodeURIComponent(adminUserStatusMatch[1]);
    const body = await readJsonBody(req);
    const nextStatus = body.status === 'locked' ? 'locked' : 'active';
    const updated = await userStore.setUserStatus(targetOwnerId, nextStatus);
    if (!updated) {
      return sendJson(res, 404, { error: 'Không tìm thấy tài khoản yêu cầu.' });
    }
    return sendJson(res, 200, {
      ok: true,
      user: {
        ownerId: updated.ownerId,
        email: updated.email,
        displayName: updated.displayName,
        role: updated.role,
        status: updated.status,
      },
    });
  }

  if (method === 'GET' && pathname === '/api/storage/stats') {
    if (authContext.role === 'admin') {
      const usage = await storage.getUsageStats('projects');
      return sendJson(res, 200, {
        driver: storage.driver,
        fallbackUsed: storageFallbackUsed,
        warning: storageWarning,
        ttlDays: TTL_DAYS,
        keepSingleExport: KEEP_SINGLE_EXPORT,
        scope: 'all',
        ...usage,
      });
    }

    // Người dùng thường chỉ xem dung lượng các dự án thuộc quyền sở hữu của mình
    const allFiles = await storage.listPrefix('projects');
    const ownedIds = new Set();
    for (const item of allFiles) {
      const m = item.key.match(/^projects\/([^/]+)\/project\.json$/);
      if (!m || !isSafeId(m[1])) continue;
      try {
        const buf = await storage.getBuffer(item.key);
        const proj = JSON.parse(buf.toString('utf8'));
        if (canAccessProject(authContext, proj, 'read')) ownedIds.add(m[1]);
      } catch {
        // bỏ qua
      }
    }
    const ownedFiles = allFiles.filter((item) => ownedIds.has(item.key.split('/')[1]));
    const totalBytes = ownedFiles.reduce((sum, f) => sum + f.sizeBytes, 0);
    const ratio = LIMITS.maxUserBytes > 0 ? totalBytes / LIMITS.maxUserBytes : 0;
    return sendJson(res, 200, {
      driver: storage.driver,
      fallbackUsed: storageFallbackUsed,
      warning: storageWarning,
      ttlDays: TTL_DAYS,
      keepSingleExport: KEEP_SINGLE_EXPORT,
      scope: 'owner',
      totalBytes,
      fileCount: ownedFiles.length,
      maxUserBytes: LIMITS.maxUserBytes,
      usagePercent: Number((ratio * 100).toFixed(2)),
      nearQuotaWarning: ratio >= LIMITS.quotaWarnRatio,
    });
  }

  if (method === 'POST' && pathname === '/api/admin/ttl-preview') {
    if (authContext.role !== 'admin') {
      return sendJson(res, 403, { error: 'Chỉ quản trị viên mới có quyền xem trước lịch dọn dữ liệu hệ thống.' });
    }
    const report = await runTtlCleanup(storage, {
      ttlDays: TTL_DAYS,
      dryRun: true,
      confirmedByAdmin: false,
    });
    return sendJson(res, 200, report);
  }

  if (method === 'POST' && pathname === '/api/ai/generate-script') {
    const aiLimitKeys = [`ai:ip:${clientIp}`, `ai:user:${authContext.ownerId}`];
    if (!enforceRateLimit(res, aiLimitKeys, { limit: RATE_LIMITS.aiPerHour, windowMs: 3600000, actionLabel: 'tạo kịch bản' })) {
      return;
    }
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { error: err?.message || 'Dữ liệu gửi lên không phải JSON hợp lệ.' });
    }

    try {
      const result = await orchestrateScriptGeneration({
        prompt: body.prompt,
        categoryId: body.categoryId || 'auto',
        targetDurationSec: body.targetDurationSec ? Number(body.targetDurationSec) : null,
        requestedSceneCount: body.sceneCount ? Number(body.sceneCount) : null,
        mode: body.mode || 'auto',
        maxPromptChars: OLLAMA_CONFIG.maxPromptChars,
        maxDurationSec: LIMITS.maxVideoDurationSec,
        ollamaConfig: OLLAMA_CONFIG,
      });
      return sendJson(res, 200, result);
    } catch (err) {
      return sendJson(res, 400, { error: err?.message || 'Không thể tạo kịch bản từ yêu cầu này.' });
    }
  }

  if (method === 'GET' && pathname === '/api/projects') {
    const allFiles = await storage.listPrefix('projects');
    const projectIds = new Set();
    const exportCounts = new Map();

    for (const item of allFiles) {
      const matchJson = item.key.match(/^projects\/([^/]+)\/project\.json$/);
      if (matchJson && isSafeId(matchJson[1])) {
        projectIds.add(matchJson[1]);
        continue;
      }
      const matchExport = item.key.match(/^projects\/([^/]+)\/exports\/[^/]+\.mp4$/);
      if (matchExport && isSafeId(matchExport[1])) {
        exportCounts.set(matchExport[1], (exportCounts.get(matchExport[1]) || 0) + 1);
      }
    }

    const projects = [];
    for (const pid of projectIds) {
      try {
        const buf = await storage.getBuffer(
          assertKeyBelongsToProject(buildProjectStorageKey(pid, 'project.json'), pid),
        );
        const project = JSON.parse(buf.toString('utf8'));
        if (!canAccessProject(authContext, project, 'read')) {
          continue;
        }
        projects.push({
          id: project.id || pid,
          name: project.name,
          productName: project.productName,
          ownerId: authContext.role === 'admin' ? project.ownerId || null : undefined,
          sceneCount: project.scenes?.length ?? 0,
          exportCount: exportCounts.get(pid) || 0,
          updatedAt: project.updatedAt,
        });
      } catch {
        // Bỏ qua dự án lỗi
      }
    }
    projects.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    return sendJson(res, 200, { projects });
  }

  if (method === 'POST' && pathname === '/api/projects') {
    // Kiểm tra giới hạn số dự án tối đa cho mỗi tài khoản
    if (!authContext.isLocal) {
      const existingFiles = await storage.listPrefix('projects');
      let ownedCount = 0;
      for (const item of existingFiles) {
        if (!/^projects\/[^/]+\/project\.json$/.test(item.key)) continue;
        try {
          const buf = await storage.getBuffer(item.key);
          const proj = JSON.parse(buf.toString('utf8'));
          if (proj.ownerId === authContext.ownerId) ownedCount += 1;
        } catch {
          // bỏ qua
        }
      }
      if (ownedCount >= LIMITS.maxProjectsPerUser) {
        return sendJson(res, 403, {
          error: `Bạn đã đạt giới hạn tối đa ${LIMITS.maxProjectsPerUser} dự án. Vui lòng xóa bớt dự án cũ trước khi tạo mới.`,
        });
      }
    }

    const body = await readJsonBody(req);
    const template =
      PRODUCT_TEMPLATES.find((t) => t.id === body.templateId) ?? PRODUCT_TEMPLATES[0];
    const name = (body.name || template.name).trim();
    const id = slugifyId(body.id || name);
    const now = new Date().toISOString();

    const customScenes =
      Array.isArray(body.scenes) && body.scenes.length > 0
        ? body.scenes.slice(0, LIMITS.maxScenesPerProject).map((s, idx) => ({
            id: isSafeId(s.id) ? s.id : `scene-${String(idx + 1).padStart(2, '0')}`,
            title: String(s.title || `Phần ${idx + 1}`).slice(0, 120),
            kind: ['title-card', 'screen', 'outro-card'].includes(s.kind) ? s.kind : 'title-card',
            goal: String(s.goal || s.displayText || '').slice(0, 240),
            recordingGuide: String(s.recordingGuide || s.visualIdea || '').slice(0, 240),
            visualIdea: String(s.visualIdea || s.recordingGuide || '').slice(0, 240),
            narration: String(s.narration || '').slice(0, 800),
            estimatedSeconds: Number.isFinite(Number(s.estimatedSeconds))
              ? Math.min(45, Math.max(4, Math.round(Number(s.estimatedSeconds))))
              : 12,
            useClipAudio: Boolean(s.useClipAudio),
            clipFile: null,
            audioFile: null,
            audioDuration: null,
            aiOrigin: typeof s.aiOrigin === 'string' ? s.aiOrigin : undefined,
          }))
        : null;

    const newProject = {
      id,
      name,
      // Luôn gán ownerId từ danh tính đã xác thực phía server, không bao giờ tin body.ownerId
      ownerId: authContext.ownerId,
      ownerVerified: true,
      templateId: customScenes ? 'ai-generated' : template.id,
      productName: customScenes ? name : template.productName,
      productUrl: template.productUrl,
      demoUrl: template.demoUrl,
      voice: normalizeVoice(body.voice, 'vi-VN-HoaiMyNeural'),
      speechRate: normalizeRate(body.speechRate, '+0%'),
      bgmFile: null,
      bgmVolume: 0.14,
      burnSubtitles: true,
      videoType: typeof body.videoType === 'string' ? body.videoType : 'intro',
      videoCategory: typeof body.videoCategory === 'string' ? body.videoCategory : undefined,
      prompt: typeof body.prompt === 'string' ? body.prompt.slice(0, OLLAMA_CONFIG.maxPromptChars) : undefined,
      generationSource: typeof body.generationSource === 'string' ? body.generationSource : 'template',
      presentationTheme: typeof body.presentationTheme === 'string' ? body.presentationTheme : 'blue-edu',
      transitionEffect: typeof body.transitionEffect === 'string' ? body.transitionEffect : 'fade',
      createdAt: now,
      updatedAt: now,
      scenes:
        customScenes ||
        template.scenes.map((s) => ({
          ...s,
          clipFile: null,
          audioFile: null,
          audioDuration: null,
        })),
      subtitles: [],
    };

    const saved = await saveProjectJson(id, newProject);
    return sendJson(res, 201, { project: saved, exportsList: [] });
  }

  const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)(?:\/(.*))?$/);
  if (!projectMatch) {
    return sendJson(res, 404, { error: 'Không tìm thấy API yêu cầu.' });
  }

  const projectId = decodeURIComponent(projectMatch[1]);
  const subPath = projectMatch[2] || '';

  if (!isSafeId(projectId)) {
    return sendJson(res, 400, { error: 'Mã dự án không hợp lệ.' });
  }

  // Kiểm tra quyền sở hữu/phân quyền thống nhất cho MỌI API đọc, sửa, xóa, tải lên, TTS và xuất video của dự án
  let authorizedProjectData;
  try {
    authorizedProjectData = await loadProjectJson(projectId);
  } catch {
    return sendJson(res, 404, { error: 'Không tìm thấy dự án yêu cầu.' });
  }
  const requiredAction = method === 'DELETE' ? 'delete' : method === 'GET' ? 'read' : 'write';
  if (!canAccessProject(authContext, authorizedProjectData.project, requiredAction)) {
    return sendJson(res, 403, { error: 'Bạn không có quyền truy cập dự án này.' });
  }

  if (method === 'GET' && subPath === '') {
    const { project, exportsList } = authorizedProjectData;
    return sendJson(res, 200, { project, exportsList });
  }

  if (method === 'PUT' && subPath === '') {
    const body = await readJsonBody(req);
    if (Array.isArray(body.scenes) && body.scenes.length > LIMITS.maxScenesPerProject) {
      return sendJson(res, 400, {
        error: `Số lượng cảnh (${body.scenes.length}) vượt quá giới hạn cho phép (${LIMITS.maxScenesPerProject} cảnh/dự án).`,
      });
    }
    const { project: existing } = authorizedProjectData;
    const existingById = new Map((existing.scenes || []).map((s) => [s.id, s]));
    const allowClearMedia = body.allowClearMedia === true;

    const mergedScenes = Array.isArray(body.scenes)
      ? body.scenes.map((incoming) => {
          const prev = existingById.get(incoming.id);
          if (!prev || allowClearMedia) return incoming;
          return {
            ...incoming,
            // Chống race condition từ AutoSave ghi đè null lên tệp media/audio vừa được tạo
            audioFile: incoming.audioFile ?? prev.audioFile ?? null,
            audioDuration: incoming.audioFile ? incoming.audioDuration : (incoming.audioDuration ?? prev.audioDuration ?? null),
            clipFile: incoming.clipFile ?? prev.clipFile ?? null,
            clipDuration: incoming.clipFile ? incoming.clipDuration : (incoming.clipDuration ?? prev.clipDuration ?? null),
          };
        })
      : existing.scenes;

    const merged = {
      ...existing,
      ...body,
      scenes: mergedScenes,
      id: projectId,
      // Không cho phép client tự sửa ownerId hoặc ownerVerified
      ownerId: existing.ownerId || authContext.ownerId,
      ownerVerified: existing.ownerVerified ?? true,
    };
    const saved = await saveProjectJson(projectId, merged);
    return sendJson(res, 200, { project: saved });
  }

  if (method === 'DELETE' && subPath === '') {
    await storage.deletePrefix(buildProjectStorageKey(projectId));
    if (storage.driver === 'local') {
      const projectDir = resolveInside(PROJECTS_ROOT, projectId);
      await fs.rm(projectDir, { recursive: true, force: true }).catch(() => {});
    }
    exportJobs.delete(projectId);
    return sendJson(res, 200, { ok: true });
  }

  const regenMatch = subPath.match(/^scenes\/([^/]+)\/regenerate$/);
  if (regenMatch && method === 'POST') {
    const sceneId = decodeURIComponent(regenMatch[1]);
    if (!isSafeId(sceneId)) {
      return sendJson(res, 400, { error: 'Mã cảnh không hợp lệ.' });
    }
    const body = await readJsonBody(req);
    const { project } = await loadProjectJson(projectId);
    const sceneIndex = project.scenes.findIndex((s) => s.id === sceneId);
    if (sceneIndex === -1) {
      return sendJson(res, 404, { error: 'Không tìm thấy cảnh yêu cầu.' });
    }

    const result = await orchestrateSingleSceneRegeneration({
      project,
      sceneIndex,
      instruction: typeof body.instruction === 'string' ? body.instruction.slice(0, 300) : '',
      mode: body.mode || 'auto',
      ollamaConfig: OLLAMA_CONFIG,
    });

    // Chỉ cập nhật đúng 1 cảnh tại sceneIndex, bảo toàn tuyệt đối các cảnh còn lại
    const nextScenes = project.scenes.map((s, idx) => (idx === sceneIndex ? result.scene : s));
    const saved = await saveProjectJson(projectId, {
      ...project,
      scenes: nextScenes,
    });

    return sendJson(res, 200, {
      project: saved,
      scene: result.scene,
      generationSource: result.generationSource,
      sourceLabel: result.sourceLabel,
      fallbackNotice: result.fallbackNotice,
    });
  }

  const sceneMatch = subPath.match(/^scenes\/([^/]+)\/(clip|audio|tts)$/);
  if (sceneMatch && method === 'POST') {
    const sceneId = decodeURIComponent(sceneMatch[1]);
    const action = sceneMatch[2];
    if (!isSafeId(sceneId)) {
      return sendJson(res, 400, { error: 'Mã cảnh không hợp lệ.' });
    }

    const { project, projectDir } = await loadProjectJson(projectId);
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) {
      return sendJson(res, 404, { error: 'Không tìm thấy cảnh yêu cầu.' });
    }

    if (action === 'clip') {
      const extHeader = String(req.headers['x-file-ext'] || '.webm').toLowerCase();
      const allowedClipExts = new Set(['.mp4', '.webm', '.png', '.jpg', '.jpeg', '.webp']);
      const safeExt = allowedClipExts.has(extHeader) ? extHeader : '.webm';
      const isImage = new Set(['.png', '.jpg', '.jpeg', '.webp']).has(safeExt);
      const rawBuffer = await readRawBody(req, LIMITS.maxClipBytes);
      if (rawBuffer.length === 0) {
        return sendJson(res, 400, { error: isImage ? 'Tệp hình ảnh rỗng.' : 'Tệp video rỗng.' });
      }
      const magicCheck = validateUploadedFileMagic(rawBuffer, safeExt, 'clip');
      if (!magicCheck.ok) {
        return sendJson(res, 400, { error: magicCheck.error });
      }
      const quota = await checkQuotaBeforeWrite(projectId, rawBuffer.length, authContext);
      if (!quota.ok) {
        return sendJson(res, quota.statusCode, { error: quota.error });
      }

      const fileName = `${sceneId}${safeExt}`;
      const clipKey = assertKeyBelongsToProject(
        buildProjectStorageKey(projectId, 'clips', fileName),
        projectId,
      );
      await storage.putBuffer(clipKey, rawBuffer);

      let clipDuration = null;
      if (!isImage) {
        if (storage.driver === 'local') {
          try {
            const info = await probeMedia(resolveInside(projectDir, 'clips', fileName));
            clipDuration = Number(info.duration.toFixed(2));
          } catch {
            clipDuration = null;
          }
        } else {
          clipDuration = await probeBufferSafely(rawBuffer, safeExt);
        }
      }

      scene.clipFile = fileName;
      scene.clipDuration = clipDuration;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, scene, quotaWarning: quota.quotaWarning });
    }

    if (action === 'audio') {
      const extHeader = String(req.headers['x-file-ext'] || '.mp3').toLowerCase();
      const allowedExt = new Set(['.mp3', '.wav', '.m4a', '.webm']);
      const safeExt = allowedExt.has(extHeader) ? extHeader : '.mp3';
      const rawBuffer = await readRawBody(req, LIMITS.maxAudioBytes);
      if (rawBuffer.length === 0) {
        return sendJson(res, 400, { error: 'Tệp âm thanh rỗng.' });
      }
      const magicCheck = validateUploadedFileMagic(rawBuffer, safeExt, 'audio');
      if (!magicCheck.ok) {
        return sendJson(res, 400, { error: magicCheck.error });
      }
      const quota = await checkQuotaBeforeWrite(projectId, rawBuffer.length, authContext);
      if (!quota.ok) {
        return sendJson(res, quota.statusCode, { error: quota.error });
      }

      const fileName = `${sceneId}${safeExt}`;
      const audioKey = assertKeyBelongsToProject(
        buildProjectStorageKey(projectId, 'audio', fileName),
        projectId,
      );
      await storage.putBuffer(audioKey, rawBuffer);

      let audioDuration = null;
      if (storage.driver === 'local') {
        try {
          const info = await probeMedia(resolveInside(projectDir, 'audio', fileName));
          audioDuration = Number(info.duration.toFixed(2));
        } catch {
          audioDuration = null;
        }
      } else {
        audioDuration = await probeBufferSafely(rawBuffer, safeExt);
      }

      scene.audioFile = fileName;
      scene.audioDuration = audioDuration;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, scene, quotaWarning: quota.quotaWarning });
    }

    if (action === 'tts') {
      const ttsLimitKeys = [`tts:ip:${clientIp}`, `tts:user:${authContext.ownerId}`];
      if (!enforceRateLimit(res, ttsLimitKeys, { limit: RATE_LIMITS.ttsPerHour, windowMs: 3600000, actionLabel: 'tạo giọng đọc' })) {
        return;
      }
      const body = await readJsonBody(req);
      try {
        const result = await synthesizeSceneTts({
          projectId,
          sceneId,
          text: body.text ?? scene.narration,
          voice: body.voice ?? project.voice,
          rate: body.rate ?? project.speechRate,
          skipIfValid: false,
          ttsDriver: body.ttsDriver ?? null,
        });
        return sendJson(res, 200, {
          project: result.project,
          scene: result.scene,
          cached: result.cached,
          driverUsed: result.driverUsed,
          quotaWarning: result.quotaWarning,
        });
      } catch (err) {
        return sendJson(res, err?.statusCode || 502, {
          error:
            err?.message ||
            'Không thể tạo giọng đọc tiếng Việt lúc này. Bạn có thể thu âm trực tiếp hoặc tải file MP3/WAV thay thế.',
        });
      }
    }
  }

  if (method === 'POST' && subPath === 'tts/generate-all') {
    const ttsLimitKeys = [`tts:ip:${clientIp}`, `tts:user:${authContext.ownerId}`];
    if (!enforceRateLimit(res, ttsLimitKeys, { limit: RATE_LIMITS.ttsPerHour, windowMs: 3600000, actionLabel: 'tạo giọng đọc hàng loạt' })) {
      return;
    }
    const body = await readJsonBody(req);
    const { project } = await loadProjectJson(projectId);
    const safeVoice = normalizeVoice(body.voice, project.voice);
    const safeRate = normalizeRate(body.rate, project.speechRate);

    let latestProject = project;
    let generatedCount = 0;
    let skippedValidCount = 0;
    let skippedEmptyCount = 0;
    const failed = [];

    for (const s of project.scenes || []) {
      const text = String(s.narration || '').trim();
      if (!text) {
        skippedEmptyCount += 1;
        continue;
      }

      if (await hasValidSceneAudio(projectId, s)) {
        skippedValidCount += 1;
        continue;
      }

      try {
        const resTts = await synthesizeSceneTts({
          projectId,
          sceneId: s.id,
          text,
          voice: safeVoice,
          rate: safeRate,
          skipIfValid: true,
        });
        latestProject = resTts.project;
        if (resTts.skipped) {
          skippedValidCount += 1;
        } else {
          generatedCount += 1;
        }
      } catch (err) {
        failed.push({
          sceneId: s.id,
          title: s.title || s.id,
          error: err?.message || 'Lỗi tạo giọng đọc tiếng Việt.',
        });
      }
    }

    const statusCode = failed.length > 0 && generatedCount === 0 && skippedValidCount === 0 ? 502 : 200;
    return sendJson(res, statusCode, {
      project: latestProject,
      generatedCount,
      skippedValidCount,
      skippedEmptyCount,
      failed,
    });
  }

  if (method === 'POST' && subPath === 'bgm') {
    const { project } = await loadProjectJson(projectId);
    const extHeader = String(req.headers['x-file-ext'] || '.mp3').toLowerCase();
    const allowedExt = new Set(['.mp3', '.wav', '.m4a']);
    const safeExt = allowedExt.has(extHeader) ? extHeader : '.mp3';
    const rawBuffer = await readRawBody(req, LIMITS.maxAudioBytes);
    if (rawBuffer.length === 0) {
      return sendJson(res, 400, { error: 'Tệp nhạc nền rỗng.' });
    }
    const magicCheck = validateUploadedFileMagic(rawBuffer, safeExt, 'bgm');
    if (!magicCheck.ok) {
      return sendJson(res, 400, { error: magicCheck.error });
    }
    const quota = await checkQuotaBeforeWrite(projectId, rawBuffer.length, authContext);
    if (!quota.ok) {
      return sendJson(res, quota.statusCode, { error: quota.error });
    }

    const fileName = `bgm${safeExt}`;
    const bgmKey = assertKeyBelongsToProject(
      buildProjectStorageKey(projectId, 'audio', fileName),
      projectId,
    );
    await storage.putBuffer(bgmKey, rawBuffer);
    project.bgmFile = fileName;
    const saved = await saveProjectJson(projectId, project);
    return sendJson(res, 200, { project: saved, quotaWarning: quota.quotaWarning });
  }

  if (method === 'POST' && subPath === 'subtitles/generate') {
    const { project, projectDir } = await loadProjectJson(projectId);
    if (storage.driver === 'local') {
      const cues = await buildDraftSubtitles(project, projectDir);
      await writeSubtitleFiles(projectDir, cues);
      project.subtitles = cues;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, subtitles: cues });
    }

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), `vs-sub-${projectId}-`));
    try {
      await ensureProjectDirs(tempDir);
      const cues = await buildDraftSubtitles(project, tempDir);
      await writeSubtitleFiles(tempDir, cues);
      for (const subFile of ['captions.srt', 'captions.ass']) {
        const subKey = assertKeyBelongsToProject(
          buildProjectStorageKey(projectId, 'subtitles', subFile),
          projectId,
        );
        await storage.putFile(subKey, resolveInside(tempDir, 'subtitles', subFile));
      }
      project.subtitles = cues;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, subtitles: cues });
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  if (method === 'PUT' && subPath === 'subtitles') {
    const body = await readJsonBody(req);
    const cues = Array.isArray(body.subtitles) ? body.subtitles : [];
    const { project, projectDir } = await loadProjectJson(projectId);
    if (storage.driver === 'local') {
      await writeSubtitleFiles(projectDir, cues);
    } else {
      const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), `vs-sub-${projectId}-`));
      try {
        await ensureProjectDirs(tempDir);
        await writeSubtitleFiles(tempDir, cues);
        for (const subFile of ['captions.srt', 'captions.ass']) {
          const subKey = assertKeyBelongsToProject(
            buildProjectStorageKey(projectId, 'subtitles', subFile),
            projectId,
          );
          await storage.putFile(subKey, resolveInside(tempDir, 'subtitles', subFile));
        }
      } finally {
        await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      }
    }
    project.subtitles = cues;
    const saved = await saveProjectJson(projectId, project);
    return sendJson(res, 200, { project: saved, subtitles: cues });
  }

  if (method === 'POST' && subPath === 'export') {
    const exportLimitKeys = [`export:ip:${clientIp}`, `export:user:${authContext.ownerId}`];
    if (!enforceRateLimit(res, exportLimitKeys, { limit: RATE_LIMITS.exportPerHour, windowMs: 3600000, actionLabel: 'xuất video MP4' })) {
      return;
    }
    const existingJob = exportJobs.get(projectId);
    if (existingJob?.status === 'running' || existingJob?.status === 'queued') {
      return sendJson(res, 409, { error: 'Đang có tiến trình xuất video chạy hoặc chờ cho dự án này.' });
    }
    if (renderQueue.length >= LIMITS.maxRenderQueueLength) {
      return sendJson(res, 429, {
        error: `Hàng đợi xuất video hiện đang đầy (${LIMITS.maxRenderQueueLength} video đang chờ). Vui lòng thử lại sau ít phút.`,
      });
    }

    const body = await readJsonBody(req).catch(() => ({}));
    const autoGenerateVoice = body.autoGenerateVoice !== false;
    const { project, projectDir } = await loadProjectJson(projectId);
    const job = {
      status: 'queued',
      progress: 1,
      message:
        activeRenderCount >= LIMITS.maxConcurrentRenders
          ? `Đang xếp hàng chờ xuất video (vị trí ${renderQueue.length + 1})...`
          : autoGenerateVoice
            ? 'Đang kiểm tra và tạo giọng đọc tiếng Việt cho các phần...'
            : 'Đang chuẩn bị xuất video MP4...',
      outputFileName: null,
      probe: null,
      error: null,
    };
    exportJobs.set(projectId, job);
    renderQueue.push({ projectId, project, projectDir, job, autoGenerateVoice });
    pumpRenderQueue();

    return sendJson(res, 202, { job });
  }

  if (method === 'GET' && subPath === 'export/status') {
    const job = exportJobs.get(projectId) || {
      status: 'idle',
      progress: 0,
      message: 'Sẵn sàng xuất video.',
      outputFileName: null,
      probe: null,
      error: null,
    };
    return sendJson(res, 200, { job });
  }

  const mediaMatch = subPath.match(/^media\/([^/]+)\/([^/]+)$/);
  if (method === 'GET' && mediaMatch) {
    const folder = mediaMatch[1];
    const fileName = decodeURIComponent(mediaMatch[2]);
    if (!ALLOWED_MEDIA_FOLDERS.has(folder) || !isSafeFileName(fileName)) {
      return sendJson(res, 400, { error: 'Đường dẫn tệp media không hợp lệ.' });
    }
    const mediaKey = assertKeyBelongsToProject(
      buildProjectStorageKey(projectId, folder, fileName),
      projectId,
    );

    if (url.searchParams.get('signed') === '1' && storage.driver === 'r2') {
      const exists = await storage.exists(mediaKey);
      if (!exists) {
        return sendJson(res, 404, { error: 'Không tìm thấy tệp media.' });
      }
      const signedUrl = await storage.getSignedDownloadUrl(mediaKey, 900);
      return sendJson(res, 200, { url: signedUrl, expiresInSec: 900 });
    }

    try {
      const result = await storage.getStream(mediaKey, req.headers.range || null);
      if (result.isPartial) {
        res.writeHead(206, {
          'Content-Range': `bytes ${result.start}-${result.end}/${result.sizeBytes}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': result.end - result.start + 1,
          'Content-Type': result.contentType,
          'Cache-Control': 'no-store',
        });
      } else {
        res.writeHead(200, {
          'Content-Length': result.sizeBytes,
          'Content-Type': result.contentType,
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'no-store',
        });
      }
      result.stream.on('error', () => {
        if (!res.headersSent) {
          sendJson(res, 500, { error: 'Lỗi khi truyền phát tệp media.' });
        } else {
          res.end();
        }
      });
      result.stream.pipe(res);
      return;
    } catch (err) {
      if (err?.statusCode === 416) {
        res.writeHead(416, { 'Content-Range': `bytes */${err.totalSize ?? 0}` });
        res.end();
        return;
      }
      return sendJson(res, 404, { error: 'Không tìm thấy tệp media.' });
    }
  }

  return sendJson(res, 404, { error: 'Không tìm thấy đường dẫn API.' });
}

async function handleStaticUi(req, res, url) {
  const rawPath = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  let targetPath;
  try {
    targetPath = resolveInside(UI_DIR, rawPath);
  } catch {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    await fs.access(targetPath);
    streamFileWithRange(req, res, targetPath);
  } catch {
    res.writeHead(404);
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      await handleStaticUi(req, res, url);
    }
  } catch (err) {
    sendJson(res, 500, {
      error: err?.message || 'Đã xảy ra lỗi nội bộ trong Video Studio.',
    });
  }
});

await fs.mkdir(PROJECTS_ROOT, { recursive: true });
await fs.mkdir(TTS_CACHE_ROOT, { recursive: true });

server.listen(PORT, HOST, () => {
  console.log(`\n=============================================================`);
  console.log(`  VIDEO STUDIO – PHANHOP EDU (${process.platform}${IS_DOCKER ? ' / Docker' : ' / Local'})`);
  console.log(`  Địa chỉ lắng nghe: http://${HOST}:${PORT}`);
  console.log(`  Chế độ xác thực: ${AUTH_CONFIG.mode.toUpperCase()}`);
  console.log(`  Chế độ lưu trữ: ${storage.driver.toUpperCase()}${storageFallbackUsed ? ' (fallback từ r2 do thiếu cấu hình)' : ''}`);
  console.log(`  Thư mục workspace: ${WORKSPACE_ROOT}`);
  console.log(`  Nhấn Ctrl+C để dừng công cụ.`);
  console.log(`=============================================================\n`);
});
