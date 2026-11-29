/**
 * Bộ giới hạn tần suất yêu cầu (Sliding-Window Rate Limiter) theo cả IP và tài khoản (ownerId).
 * Không cần thư viện ngoài, tự dọn bộ nhớ định kỳ.
 */
export class RateLimiter {
  constructor() {
    this.buckets = new Map();
    this.lastCleanupMs = Date.now();
  }

  _pruneIfNeeded(nowMs, maxWindowMs) {
    if (nowMs - this.lastCleanupMs < 60000) return;
    this.lastCleanupMs = nowMs;
    for (const [key, timestamps] of this.buckets.entries()) {
      const kept = timestamps.filter((ts) => nowMs - ts < maxWindowMs);
      if (kept.length === 0) {
        this.buckets.delete(key);
      } else {
        this.buckets.set(key, kept);
      }
    }
  }

  /**
   * Kiểm tra và ghi nhận 1 lượt gọi cho danh sách khóa (ví dụ ip + ownerId).
   */
  consume(keys, { limit, windowMs, nowMs = Date.now() }) {
    if (!Number.isFinite(limit) || limit <= 0) {
      return { allowed: true, remaining: Infinity, retryAfterSec: 0 };
    }

    this._pruneIfNeeded(nowMs, Math.max(windowMs, 60000));
    const uniqueKeys = [...new Set((keys || []).filter(Boolean))];

    for (const key of uniqueKeys) {
      const list = (this.buckets.get(key) || []).filter((ts) => nowMs - ts < windowMs);
      if (list.length >= limit) {
        const oldest = list[0];
        const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
        this.buckets.set(key, list);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSec,
          limitedKey: key,
        };
      }
    }

    let minRemaining = limit;
    for (const key of uniqueKeys) {
      const list = (this.buckets.get(key) || []).filter((ts) => nowMs - ts < windowMs);
      list.push(nowMs);
      this.buckets.set(key, list);
      minRemaining = Math.min(minRemaining, Math.max(0, limit - list.length));
    }

    return {
      allowed: true,
      remaining: minRemaining,
      retryAfterSec: 0,
    };
  }
}

export function extractClientIp(req) {
  const xff = String(req?.headers?.['x-forwarded-for'] || '').trim();
  if (xff) {
    return xff.split(',')[0].trim();
  }
  return req?.socket?.remoteAddress || '127.0.0.1';
}
