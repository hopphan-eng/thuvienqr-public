import fs from 'node:fs/promises';
import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import {
  computeSha256Hex,
  inferContentType,
  normalizeStorageKey,
  parseHttpByteRange,
} from './storageInterface.mjs';

export class LocalStorageAdapter {
  constructor({ workspaceRoot, maxUserBytes = 2048 * 1024 * 1024, quotaWarnRatio = 0.8 }) {
    this.driver = 'local';
    this.workspaceRoot = path.resolve(workspaceRoot);
    this.maxUserBytes = maxUserBytes;
    this.quotaWarnRatio = quotaWarnRatio;
  }

  _resolveKeyPath(key) {
    const safeKey = normalizeStorageKey(key);
    const resolved = path.resolve(this.workspaceRoot, ...safeKey.split('/'));
    if (resolved !== this.workspaceRoot && !resolved.startsWith(this.workspaceRoot + path.sep)) {
      throw new Error('Đường dẫn lưu trữ cục bộ nằm ngoài thư mục workspace cho phép.');
    }
    return { safeKey, fullPath: resolved };
  }

  async exists(key) {
    const { fullPath } = this._resolveKeyPath(key);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  async putBuffer(key, buffer, options = {}) {
    const { safeKey, fullPath } = this._resolveKeyPath(key);
    const incomingHash = computeSha256Hex(buffer);

    if (options.skipIfUnchanged !== false) {
      try {
        const existing = await fs.readFile(fullPath);
        if (computeSha256Hex(existing) === incomingHash) {
          return { key: safeKey, sizeBytes: existing.length, etag: incomingHash, skipped: true };
        }
      } catch {
        // Chưa tồn tại tệp cũ
      }
    }

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return { key: safeKey, sizeBytes: buffer.length, etag: incomingHash, skipped: false };
  }

  async putFile(key, localFilePath) {
    const { safeKey, fullPath } = this._resolveKeyPath(key);
    const resolvedSrc = path.resolve(localFilePath);
    const stat = await fs.stat(resolvedSrc);

    if (resolvedSrc !== fullPath) {
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.copyFile(resolvedSrc, fullPath);
    }

    return { key: safeKey, sizeBytes: stat.size, etag: null, skipped: false };
  }

  async getBuffer(key) {
    const { fullPath } = this._resolveKeyPath(key);
    return fs.readFile(fullPath);
  }

  async getStream(key, rangeHeader = null) {
    const { safeKey, fullPath } = this._resolveKeyPath(key);
    const stat = statSync(fullPath);
    const contentType = inferContentType(safeKey);
    const parsedRange = parseHttpByteRange(rangeHeader, stat.size);

    if (parsedRange?.invalid) {
      const err = new Error('Phạm vi byte yêu cầu không hợp lệ.');
      err.statusCode = 416;
      err.totalSize = stat.size;
      throw err;
    }

    if (parsedRange) {
      return {
        stream: createReadStream(fullPath, { start: parsedRange.start, end: parsedRange.end }),
        sizeBytes: stat.size,
        start: parsedRange.start,
        end: parsedRange.end,
        isPartial: true,
        contentType,
      };
    }

    return {
      stream: createReadStream(fullPath),
      sizeBytes: stat.size,
      start: 0,
      end: Math.max(0, stat.size - 1),
      isPartial: false,
      contentType,
    };
  }

  async downloadToFile(key, localDestPath) {
    const { fullPath } = this._resolveKeyPath(key);
    const resolvedDest = path.resolve(localDestPath);
    if (resolvedDest !== fullPath) {
      await fs.mkdir(path.dirname(resolvedDest), { recursive: true });
      await fs.copyFile(fullPath, resolvedDest);
    }
  }

  async deleteKey(key) {
    const { fullPath } = this._resolveKeyPath(key);
    await fs.rm(fullPath, { force: true });
  }

  async deletePrefix(prefix) {
    const safePrefix = normalizeStorageKey(prefix);
    const items = await this.listPrefix(safePrefix);
    const { fullPath } = this._resolveKeyPath(safePrefix);
    await fs.rm(fullPath, { recursive: true, force: true });
    return {
      deletedCount: items.length,
      deletedKeys: items.map((item) => item.key),
    };
  }

  async listPrefix(prefix = '') {
    const cleanPrefix = prefix ? normalizeStorageKey(prefix) : '';
    const rootTarget = cleanPrefix
      ? this._resolveKeyPath(cleanPrefix).fullPath
      : this.workspaceRoot;

    const results = [];
    const walk = async (dirPath) => {
      let entries;
      try {
        entries = await fs.readdir(dirPath, { withFileTypes: true });
      } catch {
        return;
      }

      for (const entry of entries) {
        const entryFull = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
          if (entry.name === '.tmp-render') continue;
          await walk(entryFull);
        } else if (entry.isFile()) {
          const st = await fs.stat(entryFull);
          const relKey = path.relative(this.workspaceRoot, entryFull).replace(/\\/g, '/');
          results.push({
            key: relKey,
            sizeBytes: st.size,
            lastModified: st.mtime.toISOString(),
          });
        }
      }
    };

    await walk(rootTarget);
    return results;
  }

  async getSignedDownloadUrl() {
    return null;
  }

  async getUsageStats(prefix = 'projects') {
    const files = await this.listPrefix(prefix);
    const totalBytes = files.reduce((sum, item) => sum + item.sizeBytes, 0);
    const usageRatio = this.maxUserBytes > 0 ? totalBytes / this.maxUserBytes : 0;
    return {
      driver: this.driver,
      totalBytes,
      fileCount: files.length,
      maxUserBytes: this.maxUserBytes,
      usagePercent: Number((usageRatio * 100).toFixed(2)),
      nearQuotaWarning: usageRatio >= this.quotaWarnRatio,
    };
  }
}
