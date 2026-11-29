import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
  UploadPartCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  computeSha256Hex,
  inferContentType,
  normalizeStorageKey,
  parseHttpByteRange,
} from './storageInterface.mjs';

const MULTIPART_THRESHOLD_BYTES = 10 * 1024 * 1024; // 10 MB
const MULTIPART_PART_BYTES = 8 * 1024 * 1024; // 8 MB (>= 5 MB minimum for S3/R2)

export function validateR2Config(cfg) {
  const missing = [];
  if (!cfg.accountId && !cfg.endpoint) missing.push('R2_ACCOUNT_ID hoặc R2_ENDPOINT');
  if (!cfg.accessKeyId) missing.push('R2_ACCESS_KEY_ID');
  if (!cfg.secretAccessKey) missing.push('R2_SECRET_ACCESS_KEY');
  if (!cfg.bucketName) missing.push('R2_BUCKET_NAME');
  return { valid: missing.length === 0, missing };
}

export class R2StorageAdapter {
  constructor({
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    endpoint,
    region = 'auto',
    timeoutMs = 30000,
    maxRetries = 2,
    retryDelayMs = 250,
    maxUserBytes = 2048 * 1024 * 1024,
    quotaWarnRatio = 0.8,
    client = null,
    signedUrlGenerator = null,
  }) {
    this.driver = 'r2';
    this.bucketName = bucketName;
    this.timeoutMs = timeoutMs;
    this.maxRetries = Math.max(0, Number(maxRetries) || 0);
    this.retryDelayMs = Math.max(10, Number(retryDelayMs) || 250);
    this.maxUserBytes = maxUserBytes;
    this.quotaWarnRatio = quotaWarnRatio;
    this.signedUrlGenerator = signedUrlGenerator || getSignedUrl;

    if (client) {
      this.client = client;
    } else {
      const check = validateR2Config({ accountId, accessKeyId, secretAccessKey, bucketName, endpoint });
      if (!check.valid) {
        throw new Error(`Thiếu cấu hình Cloudflare R2: ${check.missing.join(', ')}.`);
      }

      const resolvedEndpoint =
        endpoint?.trim() || `https://${accountId.trim()}.r2.cloudflarestorage.com`;

      this.client = new S3Client({
        region: region || 'auto',
        endpoint: resolvedEndpoint,
        forcePathStyle: true,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
    }
  }

  _isRetryableError(err) {
    const status = err?.$metadata?.httpStatusCode;
    if (status === 400 || status === 401 || status === 403 || status === 404) return false;
    if (err?.name === 'NotFound' || err?.name === 'NoSuchKey') return false;
    if (status === 429 || (status >= 500 && status < 600)) return true;
    const msg = String(err?.message || '');
    return /network|timeout|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|transient|503|502/i.test(msg);
  }

  async _send(command, timeoutMs = this.timeoutMs) {
    let attempt = 0;
    while (true) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await this.client.send(command, { abortSignal: controller.signal });
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          throw new Error(`Hết thời gian kết nối Cloudflare R2 (${Math.round(timeoutMs / 1000)}s).`);
        }
        if (attempt < this.maxRetries && this._isRetryableError(err)) {
          attempt += 1;
          await new Promise((r) => setTimeout(r, this.retryDelayMs * attempt));
          continue;
        }
        throw err;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  async _headObject(safeKey) {
    try {
      return await this._send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: safeKey,
        }),
      );
    } catch (err) {
      const status = err?.$metadata?.httpStatusCode;
      if (status === 404 || err?.name === 'NotFound' || err?.name === 'NoSuchKey') {
        return null;
      }
      throw err;
    }
  }

  async exists(key) {
    const safeKey = normalizeStorageKey(key);
    const head = await this._headObject(safeKey);
    return Boolean(head);
  }

  async putBuffer(key, buffer, options = {}) {
    const safeKey = normalizeStorageKey(key);
    const contentType = options.contentType || inferContentType(safeKey);
    const sha256 = computeSha256Hex(buffer);

    if (options.skipIfUnchanged !== false) {
      const existing = await this._headObject(safeKey);
      if (existing?.Metadata?.sha256 === sha256) {
        return {
          key: safeKey,
          sizeBytes: buffer.length,
          etag: existing.ETag || sha256,
          skipped: true,
        };
      }
    }

    const res = await this._send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: safeKey,
        Body: buffer,
        ContentType: contentType,
        Metadata: { sha256 },
      }),
    );

    return {
      key: safeKey,
      sizeBytes: buffer.length,
      etag: res?.ETag || sha256,
      skipped: false,
    };
  }

  async putFile(key, localFilePath, options = {}) {
    const safeKey = normalizeStorageKey(key);
    const stat = await fs.stat(localFilePath);
    const contentType = options.contentType || inferContentType(safeKey);

    if (stat.size < MULTIPART_THRESHOLD_BYTES) {
      const buffer = await fs.readFile(localFilePath);
      return this.putBuffer(safeKey, buffer, { ...options, contentType });
    }

    // Multipart upload cho tệp video lớn (>= 10 MB)
    const createRes = await this._send(
      new CreateMultipartUploadCommand({
        Bucket: this.bucketName,
        Key: safeKey,
        ContentType: contentType,
      }),
    );
    const uploadId = createRes.UploadId;
    const completedParts = [];
    const handle = await fs.open(localFilePath, 'r');

    try {
      let partNumber = 1;
      let offset = 0;

      while (offset < stat.size) {
        const chunkLen = Math.min(MULTIPART_PART_BYTES, stat.size - offset);
        const chunkBuf = Buffer.allocUnsafe(chunkLen);
        await handle.read(chunkBuf, 0, chunkLen, offset);

        const partRes = await this._send(
          new UploadPartCommand({
            Bucket: this.bucketName,
            Key: safeKey,
            UploadId: uploadId,
            PartNumber: partNumber,
            Body: chunkBuf,
          }),
          Math.max(this.timeoutMs, 60000),
        );

        completedParts.push({ PartNumber: partNumber, ETag: partRes.ETag });
        offset += chunkLen;
        partNumber += 1;
      }

      const doneRes = await this._send(
        new CompleteMultipartUploadCommand({
          Bucket: this.bucketName,
          Key: safeKey,
          UploadId: uploadId,
          MultipartUpload: { Parts: completedParts },
        }),
      );

      return {
        key: safeKey,
        sizeBytes: stat.size,
        etag: doneRes?.ETag || null,
        skipped: false,
        multipart: true,
      };
    } catch (err) {
      if (uploadId) {
        await this._send(
          new AbortMultipartUploadCommand({
            Bucket: this.bucketName,
            Key: safeKey,
            UploadId: uploadId,
          }),
        ).catch(() => {});
      }
      throw err;
    } finally {
      await handle.close();
    }
  }

  async getBuffer(key) {
    const safeKey = normalizeStorageKey(key);
    const res = await this._send(
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: safeKey,
      }),
    );

    if (res.Body && typeof res.Body.transformToByteArray === 'function') {
      const bytes = await res.Body.transformToByteArray();
      return Buffer.from(bytes);
    }

    const chunks = [];
    for await (const chunk of res.Body) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  async getStream(key, rangeHeader = null) {
    const safeKey = normalizeStorageKey(key);
    const head = await this._headObject(safeKey);
    if (!head) {
      const err = new Error('Không tìm thấy tệp trên Cloudflare R2.');
      err.statusCode = 404;
      throw err;
    }

    const totalSize = Number(head.ContentLength || 0);
    const contentType = head.ContentType || inferContentType(safeKey);
    const parsedRange = parseHttpByteRange(rangeHeader, totalSize);

    if (parsedRange?.invalid) {
      const err = new Error('Phạm vi byte yêu cầu không hợp lệ.');
      err.statusCode = 416;
      err.totalSize = totalSize;
      throw err;
    }

    const res = await this._send(
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: safeKey,
        ...(parsedRange ? { Range: `bytes=${parsedRange.start}-${parsedRange.end}` } : {}),
      }),
    );

    return {
      stream: res.Body,
      sizeBytes: totalSize,
      start: parsedRange ? parsedRange.start : 0,
      end: parsedRange ? parsedRange.end : Math.max(0, totalSize - 1),
      isPartial: Boolean(parsedRange),
      contentType,
    };
  }

  async downloadToFile(key, localDestPath) {
    const { stream } = await this.getStream(key);
    await fs.mkdir(path.dirname(path.resolve(localDestPath)), { recursive: true });
    await pipeline(stream, createWriteStream(localDestPath));
  }

  async deleteKey(key) {
    const safeKey = normalizeStorageKey(key);
    await this._send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: safeKey,
      }),
    );
  }

  async listPrefix(prefix = '') {
    const cleanPrefix = prefix ? `${normalizeStorageKey(prefix)}/` : '';
    const items = [];
    let continuationToken = undefined;

    do {
      const res = await this._send(
        new ListObjectsV2Command({
          Bucket: this.bucketName,
          Prefix: cleanPrefix || undefined,
          ContinuationToken: continuationToken,
        }),
      );

      for (const obj of res.Contents || []) {
        if (!obj.Key) continue;
        items.push({
          key: obj.Key,
          sizeBytes: Number(obj.Size || 0),
          lastModified: obj.LastModified ? new Date(obj.LastModified).toISOString() : null,
        });
      }

      continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (continuationToken);

    return items;
  }

  async deletePrefix(prefix) {
    const items = await this.listPrefix(prefix);
    if (items.length === 0) {
      return { deletedCount: 0, deletedKeys: [] };
    }

    // Xóa theo lô tối đa 1000 object mỗi lần theo chuẩn S3
    for (let i = 0; i < items.length; i += 1000) {
      const batch = items.slice(i, i + 1000).map((item) => ({ Key: item.key }));
      await this._send(
        new DeleteObjectsCommand({
          Bucket: this.bucketName,
          Delete: { Objects: batch, Quiet: true },
        }),
      );
    }

    return {
      deletedCount: items.length,
      deletedKeys: items.map((item) => item.key),
    };
  }

  /**
   * Tạo URL ký số thời hạn ngắn (mặc định 5 phút) cho bucket riêng tư.
   */
  async getSignedDownloadUrl(key, expiresInSec = 300) {
    const safeKey = normalizeStorageKey(key);
    const boundedTtl = Math.min(900, Math.max(60, Number(expiresInSec) || 300));
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: safeKey,
    });
    return this.signedUrlGenerator(this.client, command, { expiresIn: boundedTtl });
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
