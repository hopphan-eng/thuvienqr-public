import crypto from 'node:crypto';
import path from 'node:path';

const SAFE_KEY_SEGMENT = /^[a-zA-Z0-9._-]{1,140}$/;

/**
 * Chuẩn hóa và kiểm tra khóa lưu trữ (POSIX-style, không cho phép path traversal).
 */
export function normalizeStorageKey(rawKey) {
  if (typeof rawKey !== 'string' || !rawKey.trim()) {
    throw new Error('Khóa lưu trữ không hợp lệ.');
  }

  const normalized = rawKey.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!normalized || normalized.includes('..')) {
    throw new Error(`Khóa lưu trữ không an toàn: ${rawKey}`);
  }

  const segments = normalized.split('/');
  for (const seg of segments) {
    if (!SAFE_KEY_SEGMENT.test(seg) || seg === '.' || seg === '..') {
      throw new Error(`Thành phần khóa lưu trữ không hợp lệ: ${seg}`);
    }
  }

  return segments.join('/');
}

/**
 * Đảm bảo khóa lưu trữ nằm đúng phạm vi của một dự án duy nhất (chống truy cập chéo dự án).
 */
export function buildProjectStorageKey(projectId, ...relativeSegments) {
  const safeProjectId = normalizeStorageKey(projectId);
  if (safeProjectId.includes('/')) {
    throw new Error('Mã dự án không được chứa dấu phân cách thư mục.');
  }

  const joined = ['projects', safeProjectId, ...relativeSegments].join('/');
  const normalized = normalizeStorageKey(joined);
  const expectedPrefix = `projects/${safeProjectId}/`;
  if (normalized !== `projects/${safeProjectId}` && !normalized.startsWith(expectedPrefix)) {
    throw new Error('Phát hiện truy cập chéo dự án không hợp lệ.');
  }
  return normalized;
}

export function assertKeyBelongsToProject(key, projectId) {
  const normalized = normalizeStorageKey(key);
  const expectedPrefix = `projects/${normalizeStorageKey(projectId)}/`;
  if (!normalized.startsWith(expectedPrefix)) {
    throw new Error(`Khóa ${key} không thuộc phạm vi dự án ${projectId}.`);
  }
  return normalized;
}

export function computeSha256Hex(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function inferContentType(key) {
  const ext = path.extname(key).toLowerCase();
  const map = {
    '.json': 'application/json; charset=utf-8',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.srt': 'text/plain; charset=utf-8',
    '.ass': 'text/plain; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  };
  return map[ext] || 'application/octet-stream';
}

export function parseHttpByteRange(rangeHeader, totalSize) {
  if (!rangeHeader || !rangeHeader.startsWith('bytes=')) {
    return null;
  }
  const [rawStart, rawEnd] = rangeHeader.replace('bytes=', '').split('-');
  const start = Number.parseInt(rawStart, 10);
  const end = rawEnd ? Number.parseInt(rawEnd, 10) : totalSize - 1;

  if (
    Number.isNaN(start) ||
    Number.isNaN(end) ||
    start < 0 ||
    start >= totalSize ||
    end < start ||
    end >= totalSize
  ) {
    return { invalid: true, totalSize };
  }

  return { invalid: false, start, end, totalSize };
}
