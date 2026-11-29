import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  canAccessProject,
  issueSignedAuthToken,
  resolveAuthContext,
  verifySignedAuthToken,
} from '../auth/sessionAuth.mjs';
import { RateLimiter } from '../middleware/rateLimit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.resolve(__dirname, '../server.mjs');
const TEST_SECRET = 'phanhop-edu-test-secret-key-2026-secure';

async function startStudioInstance(envOverrides = {}) {
  const tempWorkspace = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-g112-'));
  const port = 4400 + Math.floor(Math.random() * 500);
  const child = spawn(process.execPath, [SERVER_PATH], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      VIDEO_STUDIO_WORKSPACE_DIR: tempWorkspace,
      STORAGE_DRIVER: 'local',
      ...envOverrides,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let i = 0; i < 40; i += 1) {
    try {
      const r = await fetch(`${baseUrl}/api/templates`);
      if (r.ok) {
        ready = true;
        break;
      }
    } catch {
      // chờ server lắng nghe
    }
    await new Promise((r) => setTimeout(r, 150));
  }

  if (!ready) {
    child.kill('SIGKILL');
    await fs.rm(tempWorkspace, { recursive: true, force: true }).catch(() => {});
    throw new Error('Không khởi động được Video Studio test instance.');
  }

  return {
    baseUrl,
    async stop() {
      child.kill('SIGKILL');
      await new Promise((r) => setTimeout(r, 200));
      await fs.rm(tempWorkspace, { recursive: true, force: true }).catch(() => {});
    },
  };
}

test('1. Xác thực token HS256: hợp lệ, hết hạn, sai chữ ký, thiếu token và chế độ local', () => {
  const validToken = issueSignedAuthToken({ sub: 'teacher-a', role: 'user', ttlSec: 600 }, TEST_SECRET);
  const okRes = verifySignedAuthToken(validToken, { secret: TEST_SECRET });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.ownerId, 'teacher-a');
  assert.equal(okRes.role, 'user');

  // Token hết hạn
  const expiredToken = issueSignedAuthToken({ sub: 'teacher-a', role: 'user', ttlSec: -10 }, TEST_SECRET);
  const expRes = verifySignedAuthToken(expiredToken, { secret: TEST_SECRET });
  assert.equal(expRes.ok, false);
  assert.equal(expRes.code, 'TOKEN_EXPIRED');

  // Sai chữ ký
  const tampered = validToken.slice(0, -3) + 'xyz';
  const badSig = verifySignedAuthToken(tampered, { secret: TEST_SECRET });
  assert.equal(badSig.ok, false);
  assert.equal(badSig.code, 'INVALID_SIGNATURE');

  // Thiếu token
  const missing = verifySignedAuthToken('', { secret: TEST_SECRET });
  assert.equal(missing.ok, false);
  assert.equal(missing.code, 'MISSING_TOKEN');

  // Chế độ local không đòi token
  const localAuth = resolveAuthContext({ headers: {} }, { mode: 'local' });
  assert.equal(localAuth.authenticated, true);
  assert.equal(localAuth.isLocal, true);

  // Phân quyền user vs admin
  const userA = { authenticated: true, isLocal: false, ownerId: 'user-a', role: 'user' };
  const admin = { authenticated: true, isLocal: false, ownerId: 'admin-1', role: 'admin' };
  assert.equal(canAccessProject(userA, { ownerId: 'user-a' }, 'write'), true);
  assert.equal(canAccessProject(userA, { ownerId: 'user-b' }, 'read'), false);
  assert.equal(canAccessProject(admin, { ownerId: 'user-b' }, 'read'), true);
});

test('2. RateLimiter theo IP và tài khoản: chặn khi vượt ngưỡng và trả retryAfterSec', () => {
  const limiter = new RateLimiter();
  const t0 = 1_700_000_000_000;
  assert.equal(limiter.consume(['ip:1.1.1.1', 'user:a'], { limit: 2, windowMs: 60000, nowMs: t0 }).allowed, true);
  assert.equal(limiter.consume(['ip:1.1.1.1', 'user:a'], { limit: 2, windowMs: 60000, nowMs: t0 + 1000 }).allowed, true);

  const blocked = limiter.consume(['ip:1.1.1.1', 'user:a'], { limit: 2, windowMs: 60000, nowMs: t0 + 2000 });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 58);

  // Sau khi hết cửa sổ thời gian -> cho phép lại
  assert.equal(limiter.consume(['ip:1.1.1.1', 'user:a'], { limit: 2, windowMs: 60000, nowMs: t0 + 61000 }).allowed, true);
});

test('3. Bảo mật AUTH_MODE=online: cô lập A/B, chặn giả mạo ownerId, phân quyền admin, CORS & giới hạn tài nguyên', async () => {
  const inst = await startStudioInstance({
    AUTH_MODE: 'online',
    AUTH_TOKEN_SECRET: TEST_SECRET,
    CORS_ALLOWED_ORIGINS: 'https://phanhopedu.vercel.app',
    VIDEO_STUDIO_MAX_PROJECTS_PER_USER: '2',
    VIDEO_STUDIO_MAX_AUDIO_MB: '1',
    RATE_LIMIT_AI_PER_HOUR: '2',
  });

  try {
    const tokenA = issueSignedAuthToken({ sub: 'user-a', role: 'user', ttlSec: 600 }, TEST_SECRET);
    const tokenB = issueSignedAuthToken({ sub: 'user-b', role: 'user', ttlSec: 600 }, TEST_SECRET);
    const tokenAdmin = issueSignedAuthToken({ sub: 'admin-phanhop', role: 'admin', ttlSec: 600 }, TEST_SECRET);
    const tokenExpired = issueSignedAuthToken({ sub: 'user-a', role: 'user', ttlSec: -5 }, TEST_SECRET);

    // 3.1 Không token / token sai / token hết hạn -> 401
    assert.equal((await fetch(`${inst.baseUrl}/api/projects`)).status, 401);
    assert.equal(
      (await fetch(`${inst.baseUrl}/api/projects`, { headers: { Authorization: 'Bearer invalid.tok.en' } })).status,
      401,
    );
    assert.equal(
      (await fetch(`${inst.baseUrl}/api/projects`, { headers: { Authorization: `Bearer ${tokenExpired}` } })).status,
      401,
    );
    assert.equal((await fetch(`${inst.baseUrl}/api/admin/ttl-preview`, { method: 'POST' })).status, 401);

    // 3.2 User A tạo dự án kèm cố tình giả mạo header x-owner-id và body.ownerId -> server phải gán user-a
    const createA = await fetch(`${inst.baseUrl}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
        'x-owner-id': 'user-b',
      },
      body: JSON.stringify({ name: 'Du an cua A', ownerId: 'user-b', templateId: 'blank' }),
    });
    assert.equal(createA.status, 201);
    const dataA = await createA.json();
    const pidA = dataA.project.id;
    assert.equal(dataA.project.ownerId, 'user-a');

    // User A tải lên 1 ảnh nhỏ
    const uploadA = await fetch(`${inst.baseUrl}/api/projects/${pidA}/scenes/scene-01/clip`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/octet-stream',
        'x-file-ext': '.png',
      },
      body: Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        Buffer.from('png-isolation-test-payload'),
      ]),
    });
    assert.equal(uploadA.status, 200);

    // 3.3 User B KHÔNG thể thấy, đọc, sửa, xóa, tải media hay xuất dự án của User A
    const listB = await (
      await fetch(`${inst.baseUrl}/api/projects`, { headers: { Authorization: `Bearer ${tokenB}` } })
    ).json();
    assert.equal(listB.projects.length, 0);

    assert.equal(
      (await fetch(`${inst.baseUrl}/api/projects/${pidA}`, { headers: { Authorization: `Bearer ${tokenB}` } })).status,
      403,
    );
    assert.equal(
      (
        await fetch(`${inst.baseUrl}/api/projects/${pidA}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
          body: JSON.stringify({ name: 'Hack' }),
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await fetch(`${inst.baseUrl}/api/projects/${pidA}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${tokenB}` },
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await fetch(`${inst.baseUrl}/api/projects/${pidA}/media/clips/scene-01.png`, {
          headers: { Authorization: `Bearer ${tokenB}` },
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await fetch(`${inst.baseUrl}/api/projects/${pidA}/export`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
          body: '{}',
        })
      ).status,
      403,
    );

    // 3.4 Phân quyền admin: user thường bị chặn 403, admin có token hợp lệ được phép
    assert.equal(
      (
        await fetch(`${inst.baseUrl}/api/admin/ttl-preview`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenA}` },
        })
      ).status,
      403,
    );
    const adminTtl = await fetch(`${inst.baseUrl}/api/admin/ttl-preview`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenAdmin}` },
    });
    assert.equal(adminTtl.status, 200);

    // 3.5 CORS: chặn nguồn lạ 403, cho phép phanhopedu.vercel.app
    const evilCors = await fetch(`${inst.baseUrl}/api/templates`, {
      headers: { Origin: 'https://evil-site.example' },
    });
    assert.equal(evilCors.status, 403);
    const okCors = await fetch(`${inst.baseUrl}/api/templates`, {
      headers: { Origin: 'https://phanhopedu.vercel.app' },
    });
    assert.equal(okCors.status, 200);
    assert.equal(okCors.headers.get('access-control-allow-origin'), 'https://phanhopedu.vercel.app');

    // 3.6 Giới hạn số dự án mỗi tài khoản (maxProjectsPerUser = 2)
    const createA2 = await fetch(`${inst.baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ name: 'Du an 2', templateId: 'blank' }),
    });
    assert.equal(createA2.status, 201);
    const createA3 = await fetch(`${inst.baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ name: 'Du an 3 vuot han muc', templateId: 'blank' }),
    });
    assert.equal(createA3.status, 403);

    // 3.7 Rate limit tạo kịch bản AI (limit = 2/giờ -> lần 3 trả 429)
    for (let i = 0; i < 2; i += 1) {
      const r = await fetch(`${inst.baseUrl}/api/ai/generate-script`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ prompt: 'Tạo video 30 giây giới thiệu thư viện trường học', mode: 'offline' }),
      });
      assert.equal(r.status, 200);
    }
    const aiBlocked = await fetch(`${inst.baseUrl}/api/ai/generate-script`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ prompt: 'Tạo video 30 giây giới thiệu thư viện trường học', mode: 'offline' }),
    });
    assert.equal(aiBlocked.status, 429);
    assert.ok(aiBlocked.headers.get('retry-after'));

    // 3.8 Giới hạn dung lượng tải lên (VIDEO_STUDIO_MAX_AUDIO_MB = 1 MB -> gửi 1.2 MB bị chặn)
    const bigAudio = Buffer.alloc(1.2 * 1024 * 1024, 0x42);
    const uploadTooBig = await fetch(`${inst.baseUrl}/api/projects/${pidA}/scenes/scene-01/audio`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        'Content-Type': 'application/octet-stream',
        'x-file-ext': '.mp3',
      },
      body: bigAudio,
    });
    assert.ok(uploadTooBig.status >= 400);
  } finally {
    await inst.stop();
  }
});

test('4. Hồi quy AUTH_MODE=local trên Windows: hoạt động bình thường không cần đăng nhập', async () => {
  const inst = await startStudioInstance({ AUTH_MODE: 'local' });
  try {
    const res = await fetch(`${inst.baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Du an Local Windows', templateId: 'blank' }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.project.ownerId, 'local-owner');
  } finally {
    await inst.stop();
  }
});
