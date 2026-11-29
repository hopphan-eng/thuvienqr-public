import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
import {
  assertKeyBelongsToProject,
  buildProjectStorageKey,
  createStorageAdapter,
  LocalStorageAdapter,
  normalizeStorageKey,
  R2StorageAdapter,
  runTtlCleanup,
  validateR2Config,
} from '../storage/index.mjs';

async function streamToBuffer(readable) {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

/**
 * S3Client giả lập trong bộ nhớ để kiểm thử R2StorageAdapter không cần khóa thật hay gọi mạng.
 */
function createMockS3Client({ failOnCommand = null, delayMs = 0 } = {}) {
  const store = new Map(); // key -> { body: Buffer, contentType, metadata, lastModified, etag }
  const multipartUploads = new Map(); // uploadId -> { key, contentType, parts: Map<number, Buffer> }
  const sentCommands = [];
  let uploadSeq = 0;

  return {
    store,
    sentCommands,
    async send(command, { abortSignal } = {}) {
      const name = command.constructor.name;
      sentCommands.push(name);

      if (delayMs > 0) {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, delayMs);
          if (abortSignal) {
            abortSignal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer);
                const err = new Error('The operation was aborted');
                err.name = 'AbortError';
                reject(err);
              },
              { once: true },
            );
          }
        });
      }

      if (failOnCommand && failOnCommand === name) {
        throw new Error(`Mock S3 network failure on ${name}`);
      }

      const input = command.input || {};

      if (name === 'HeadObjectCommand') {
        const obj = store.get(input.Key);
        if (!obj) {
          const err = new Error('NotFound');
          err.name = 'NotFound';
          err.$metadata = { httpStatusCode: 404 };
          throw err;
        }
        return {
          ContentLength: obj.body.length,
          ContentType: obj.contentType,
          ETag: obj.etag,
          Metadata: obj.metadata,
        };
      }

      if (name === 'PutObjectCommand') {
        const body = Buffer.isBuffer(input.Body) ? input.Body : Buffer.from(input.Body || '');
        const etag = `"mock-${body.length}-${Date.now()}"`;
        store.set(input.Key, {
          body,
          contentType: input.ContentType || 'application/octet-stream',
          metadata: input.Metadata || {},
          lastModified: new Date(),
          etag,
        });
        return { ETag: etag };
      }

      if (name === 'CreateMultipartUploadCommand') {
        uploadSeq += 1;
        const uploadId = `mp-${uploadSeq}`;
        multipartUploads.set(uploadId, {
          key: input.Key,
          contentType: input.ContentType || 'application/octet-stream',
          parts: new Map(),
        });
        return { UploadId: uploadId };
      }

      if (name === 'UploadPartCommand') {
        const mp = multipartUploads.get(input.UploadId);
        if (!mp) throw new Error('Invalid UploadId');
        mp.parts.set(input.PartNumber, Buffer.from(input.Body));
        return { ETag: `"part-${input.PartNumber}"` };
      }

      if (name === 'CompleteMultipartUploadCommand') {
        const mp = multipartUploads.get(input.UploadId);
        if (!mp) throw new Error('Invalid UploadId');
        const ordered = [...mp.parts.entries()]
          .sort((a, b) => a[0] - b[0])
          .map(([, buf]) => buf);
        const fullBody = Buffer.concat(ordered);
        const etag = `"mp-complete-${fullBody.length}"`;
        store.set(mp.key, {
          body: fullBody,
          contentType: mp.contentType,
          metadata: {},
          lastModified: new Date(),
          etag,
        });
        multipartUploads.delete(input.UploadId);
        return { ETag: etag };
      }

      if (name === 'AbortMultipartUploadCommand') {
        multipartUploads.delete(input.UploadId);
        return {};
      }

      if (name === 'GetObjectCommand') {
        const obj = store.get(input.Key);
        if (!obj) {
          const err = new Error('NoSuchKey');
          err.name = 'NoSuchKey';
          err.$metadata = { httpStatusCode: 404 };
          throw err;
        }
        let slice = obj.body;
        if (input.Range) {
          const m = input.Range.match(/^bytes=(\d+)-(\d+)$/);
          if (m) {
            slice = obj.body.subarray(Number(m[1]), Number(m[2]) + 1);
          }
        }
        return {
          Body: Readable.from([slice]),
          ContentLength: slice.length,
          ContentType: obj.contentType,
        };
      }

      if (name === 'ListObjectsV2Command') {
        const prefix = input.Prefix || '';
        const Contents = [];
        for (const [key, obj] of store.entries()) {
          if (!prefix || key.startsWith(prefix)) {
            Contents.push({
              Key: key,
              Size: obj.body.length,
              LastModified: obj.lastModified,
              ETag: obj.etag,
            });
          }
        }
        return { Contents, IsTruncated: false };
      }

      if (name === 'DeleteObjectCommand') {
        store.delete(input.Key);
        return {};
      }

      if (name === 'DeleteObjectsCommand') {
        for (const obj of input.Delete?.Objects || []) {
          store.delete(obj.Key);
        }
        return { Deleted: input.Delete?.Objects || [] };
      }

      throw new Error(`Unhandled mock command: ${name}`);
    },
  };
}

test('1. Bảo mật khóa lưu trữ: chặn path traversal và ghi đè chéo dự án', () => {
  assert.equal(
    buildProjectStorageKey('proj-a', 'clips', 'scene-1.webm'),
    'projects/proj-a/clips/scene-1.webm',
  );
  assert.throws(() => normalizeStorageKey('../secret.txt'));
  assert.throws(() => normalizeStorageKey('projects/proj-a/../../etc/passwd'));
  assert.throws(() => assertKeyBelongsToProject('projects/proj-b/clips/s1.webm', 'proj-a'));
  assert.equal(
    assertKeyBelongsToProject('projects/proj-a/exports/out.mp4', 'proj-a'),
    'projects/proj-a/exports/out.mp4',
  );
});

test('2. LocalStorageAdapter: CRUD, bỏ qua file không đổi, stream HTTP Range và thống kê quota', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-local-test-'));
  try {
    const adapter = new LocalStorageAdapter({
      workspaceRoot: tempRoot,
      maxUserBytes: 100,
      quotaWarnRatio: 0.5,
    });

    const key = buildProjectStorageKey('demo-1', 'clips', 'scene-1.mp4');
    const payload = Buffer.from('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ');

    const first = await adapter.putBuffer(key, payload);
    assert.equal(first.skipped, false);
    assert.equal(first.sizeBytes, payload.length);

    // Ghi lại cùng nội dung -> bỏ qua upload thừa
    const second = await adapter.putBuffer(key, payload);
    assert.equal(second.skipped, true);

    assert.equal(await adapter.exists(key), true);
    assert.deepEqual(await adapter.getBuffer(key), payload);

    // Stream byte range
    const partial = await adapter.getStream(key, 'bytes=0-9');
    assert.equal(partial.isPartial, true);
    assert.equal(partial.start, 0);
    assert.equal(partial.end, 9);
    const partialBuf = await streamToBuffer(partial.stream);
    assert.equal(partialBuf.toString('utf8'), '0123456789');

    // Invalid range -> 416
    await assert.rejects(() => adapter.getStream(key, 'bytes=999-1000'), (err) => err.statusCode === 416);

    // Local không phát hành signed URL
    assert.equal(await adapter.getSignedDownloadUrl(key), null);

    // Thống kê dung lượng & cảnh báo gần chạm hạn mức (62 / 100 >= 0.5)
    const stats = await adapter.getUsageStats('projects');
    assert.equal(stats.fileCount, 1);
    assert.equal(stats.totalBytes, payload.length);
    assert.equal(stats.nearQuotaWarning, true);

    // Xóa theo prefix
    const del = await adapter.deletePrefix('projects/demo-1');
    assert.equal(del.deletedCount, 1);
    assert.equal(await adapter.exists(key), false);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});

test('3. R2StorageAdapter (mock): upload, bỏ qua file không đổi, stream, signed URL, multipart >= 10MB và xóa', async () => {
  const mockClient = createMockS3Client();
  const r2 = new R2StorageAdapter({
    bucketName: 'phanhop-video-private',
    client: mockClient,
    signedUrlGenerator: async (_client, cmd, opts) =>
      `https://signed.r2.example/${cmd.input.Bucket}/${cmd.input.Key}?expires=${opts.expiresIn}`,
  });

  const key = buildProjectStorageKey('qr-thcs', 'project.json');
  const data = Buffer.from(JSON.stringify({ id: 'qr-thcs', name: 'Thư viện QR' }));

  const put1 = await r2.putBuffer(key, data);
  assert.equal(put1.skipped, false);

  // Cùng SHA-256 -> bỏ qua PutObject
  const put2 = await r2.putBuffer(key, data);
  assert.equal(put2.skipped, true);

  // Đọc & stream range
  assert.deepEqual(await r2.getBuffer(key), data);
  const ranged = await r2.getStream(key, 'bytes=0-4');
  assert.equal(ranged.isPartial, true);
  assert.equal((await streamToBuffer(ranged.stream)).toString('utf8'), '{"id"');

  // Signed URL ngắn hạn cho bucket private
  const signed = await r2.getSignedDownloadUrl(key, 600);
  assert.match(signed, /^https:\/\/signed\.r2\.example\/phanhop-video-private\/projects\/qr-thcs\/project\.json\?expires=600$/);

  // Multipart upload cho tệp >= 10 MB (tạo tệp tạm 10.5 MB)
  const tempBigFile = path.join(os.tmpdir(), `vs-big-${Date.now()}.mp4`);
  try {
    const bigBuf = Buffer.alloc(10 * 1024 * 1024 + 512 * 1024, 0x41);
    await fs.writeFile(tempBigFile, bigBuf);

    const mpKey = buildProjectStorageKey('qr-thcs', 'exports', 'video-final.mp4');
    const mpRes = await r2.putFile(mpKey, tempBigFile);
    assert.equal(mpRes.multipart, true);
    assert.equal(
      mockClient.sentCommands.filter((c) => c === 'UploadPartCommand').length,
      2,
    );
    assert.ok(mockClient.sentCommands.includes('CreateMultipartUploadCommand'));
    assert.ok(mockClient.sentCommands.includes('CompleteMultipartUploadCommand'));
    assert.equal(mockClient.store.get(mpKey).body.length, bigBuf.length);
  } finally {
    await fs.rm(tempBigFile, { force: true });
  }

  // Xóa toàn bộ prefix dự án
  const deleted = await r2.deletePrefix('projects/qr-thcs');
  assert.equal(deleted.deletedCount, 2);
  assert.equal(await r2.exists(key), false);
});

test('4. R2StorageAdapter (mock): xử lý lỗi mạng và timeout rõ ràng', async () => {
  const failingClient = createMockS3Client({ failOnCommand: 'PutObjectCommand' });
  const r2Fail = new R2StorageAdapter({
    bucketName: 'test-bucket',
    client: failingClient,
  });
  await assert.rejects(
    () => r2Fail.putBuffer('projects/p1/project.json', Buffer.from('{}')),
    /Mock S3 network failure/,
  );

  const slowClient = createMockS3Client({ delayMs: 200 });
  const r2Timeout = new R2StorageAdapter({
    bucketName: 'test-bucket',
    timeoutMs: 30,
    client: slowClient,
  });
  await assert.rejects(
    () => r2Timeout.exists('projects/p1/project.json'),
    /Hết thời gian kết nối Cloudflare R2/,
  );
});

test('5. Fallback an toàn khi STORAGE_DRIVER=r2 nhưng thiếu biến môi trường', async () => {
  const check = validateR2Config({ accountId: '', accessKeyId: '', secretAccessKey: '', bucketName: '' });
  assert.equal(check.valid, false);
  assert.equal(check.missing.length, 4);

  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-fallback-test-'));
  try {
    const res = createStorageAdapter({
      driver: 'r2',
      workspaceRoot: tempRoot,
      r2Config: {},
    });
    assert.equal(res.adapter.driver, 'local');
    assert.equal(res.fallbackUsed, true);
    assert.match(res.warning, /STORAGE_DRIVER=r2/);

    assert.throws(() =>
      createStorageAdapter({
        driver: 'r2',
        workspaceRoot: tempRoot,
        r2Config: {},
        strictR2: true,
      }),
    );
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});

test('6. TTL 14 ngày: mặc định dry-run không xóa dữ liệu, bỏ qua dự án chưa xác minh chủ sở hữu', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-ttl-test-'));
  try {
    const adapter = new LocalStorageAdapter({ workspaceRoot: tempRoot });
    const now = new Date('2026-11-30T00:00:00.000Z');
    const oldDate = new Date('2026-11-01T00:00:00.000Z').toISOString(); // 29 ngày trước
    const recentDate = new Date('2026-11-25T00:00:00.000Z').toISOString(); // 5 ngày trước

    // Dự án 1: quá hạn 14 ngày, ĐÃ xác minh chủ sở hữu
    await adapter.putBuffer(
      'projects/old-verified/project.json',
      Buffer.from(JSON.stringify({ id: 'old-verified', name: 'Cũ đã xác minh', updatedAt: oldDate, ownerVerified: true })),
    );
    await adapter.putBuffer('projects/old-verified/exports/v1.mp4', Buffer.from('fake-mp4-bytes'));

    // Dự án 2: quá hạn 14 ngày, CHƯA xác minh chủ sở hữu -> phải bỏ qua
    await adapter.putBuffer(
      'projects/old-unverified/project.json',
      Buffer.from(JSON.stringify({ id: 'old-unverified', name: 'Cũ chưa xác minh', updatedAt: oldDate })),
    );

    // Dự án 3: còn hạn (< 14 ngày)
    await adapter.putBuffer(
      'projects/active-proj/project.json',
      Buffer.from(JSON.stringify({ id: 'active-proj', name: 'Đang hoạt động', updatedAt: recentDate, ownerVerified: true })),
    );

    // Lần 1: Dry-run mặc định -> KHÔNG xóa bất kỳ tệp nào
    const dryReport = await runTtlCleanup(adapter, { ttlDays: 14, referenceDate: now });
    assert.equal(dryReport.dryRun, true);
    assert.equal(dryReport.scannedProjects, 3);
    assert.equal(dryReport.expiredProjects.length, 1);
    assert.equal(dryReport.expiredProjects[0].projectId, 'old-verified');
    assert.equal(dryReport.skippedUnverifiedOwner.length, 1);
    assert.equal(dryReport.skippedUnverifiedOwner[0].projectId, 'old-unverified');
    assert.equal(dryReport.deletedCount, 0);
    assert.equal(await adapter.exists('projects/old-verified/exports/v1.mp4'), true);

    // Lần 2: Thực thi xóa (dryRun=false && confirmedByAdmin=true) -> chỉ xóa old-verified
    const execReport = await runTtlCleanup(adapter, {
      ttlDays: 14,
      referenceDate: now,
      dryRun: false,
      confirmedByAdmin: true,
    });
    assert.equal(execReport.dryRun, false);
    assert.equal(execReport.deletedCount, 2);
    assert.equal(await adapter.exists('projects/old-verified/exports/v1.mp4'), false);
    assert.equal(await adapter.exists('projects/old-unverified/project.json'), true);
    assert.equal(await adapter.exists('projects/active-proj/project.json'), true);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});

test('7. R2StorageAdapter (mock): tự động retry khi lỗi mạng tạm thời, không retry 404', async () => {
  let putAttempts = 0;
  const baseClient = createMockS3Client();
  const flakyClient = {
    async send(command, opts) {
      if (command.constructor.name === 'PutObjectCommand') {
        putAttempts += 1;
        if (putAttempts === 1) {
          throw new Error('Transient network ECONNRESET');
        }
      }
      return baseClient.send(command, opts);
    },
  };

  const r2 = new R2StorageAdapter({
    bucketName: 'retry-test-bucket',
    client: flakyClient,
    maxRetries: 2,
    retryDelayMs: 15,
  });

  const res = await r2.putBuffer('projects/retry-1/project.json', Buffer.from('{"ok":true}'));
  assert.equal(res.skipped, false);
  assert.equal(putAttempts, 2);
  assert.equal(await r2.exists('projects/retry-1/project.json'), true);
  assert.equal(await r2.exists('projects/retry-1/missing.mp4'), false);
});

test('8. Script TTL CLI (scripts/runTtlJob.mjs): mặc định dry-run và từ chối xóa nếu thiếu --confirm-admin', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-ttl-cli-'));
  const scriptPath = path.resolve(__dirname, '../scripts/runTtlJob.mjs');
  try {
    const adapter = new LocalStorageAdapter({ workspaceRoot: tempRoot });
    const oldDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    await adapter.putBuffer(
      'projects/expired-cli/project.json',
      Buffer.from(JSON.stringify({ id: 'expired-cli', name: 'Quá hạn', updatedAt: oldDate, ownerVerified: true })),
    );

    // Chạy chỉ với --execute (thiếu --confirm-admin) -> vẫn ép dryRun: true, KHÔNG xóa
    const { stdout } = await execFileAsync(process.execPath, [scriptPath, '--execute'], {
      env: { ...process.env, VIDEO_STUDIO_WORKSPACE_DIR: tempRoot, STORAGE_DRIVER: 'local' },
    });
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.dryRun, true);
    assert.equal(parsed.deletedCount, 0);
    assert.equal(parsed.expiredProjects.length, 1);
    assert.equal(await adapter.exists('projects/expired-cli/project.json'), true);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});
