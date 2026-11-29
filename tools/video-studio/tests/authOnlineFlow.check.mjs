import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import test from 'node:test';
import { validateUploadedFileMagic } from '../middleware/fileValidation.mjs';

const SERVER_PATH = path.resolve(import.meta.dirname, '..', 'server.mjs');

function base64Url(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8')
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function createFakeIdToken(claims) {
  return `${base64Url({ alg: 'RS256', typ: 'JWT' })}.${base64Url(claims)}.fake-sig`;
}

function extractCookiesMap(setCookieHeaders) {
  const map = {};
  const list = Array.isArray(setCookieHeaders) ? setCookieHeaders : setCookieHeaders ? [setCookieHeaders] : [];
  for (const raw of list) {
    const first = String(raw).split(';')[0];
    const eq = first.indexOf('=');
    if (eq > 0) {
      map[first.slice(0, eq).trim()] = first.slice(eq + 1).trim();
    }
  }
  return map;
}

function startMockGoogleServer({ clientId }) {
  const issuedCodes = new Map();
  let nextProfile = {
    sub: 'google-sub-teacher-a',
    email: 'giaovien.a@example.com',
    name: 'Cô Giáo A',
    email_verified: true,
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    if (req.method === 'POST' && url.pathname === '/token') {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const params = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
      const code = params.get('code');
      const codeVerifier = params.get('code_verifier');
      const rec = issuedCodes.get(code);
      if (!rec) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'invalid_grant' }));
        return;
      }
      const expectedChallenge = crypto
        .createHash('sha256')
        .update(String(codeVerifier || ''))
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
      if (expectedChallenge !== rec.codeChallenge) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'pkce_mismatch' }));
        return;
      }

      const accessToken = `mock-access-${code}`;
      const idToken = createFakeIdToken({
        iss: 'https://accounts.google.com',
        aud: clientId,
        sub: rec.profile.sub,
        email: rec.profile.email,
        email_verified: rec.profile.email_verified,
        nonce: rec.nonce,
        exp: Math.floor(Date.now() / 1000) + 600,
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ access_token: accessToken, id_token: idToken }));
      return;
    }

    if (req.method === 'GET' && url.pathname === '/userinfo') {
      const auth = String(req.headers.authorization || '');
      const code = auth.replace(/^Bearer mock-access-/, '');
      const rec = issuedCodes.get(code);
      if (!rec) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'unauthorized' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(rec.profile));
      return;
    }

    res.writeHead(404);
    res.end();
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        setNextProfile(profile) {
          nextProfile = profile;
        },
        registerCode(code, { nonce, codeChallenge }) {
          issuedCodes.set(code, { nonce, codeChallenge, profile: { ...nextProfile } });
        },
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

async function waitForHealth(baseUrl, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`${baseUrl}/api/health`);
      if (r.ok) return await r.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Server không phản hồi /api/health');
}

test('1. Kiểm tra chữ ký tệp (Magic Bytes): chấp nhận media thật, từ chối tệp giả mạo', () => {
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  const validMp3 = Buffer.from([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00]); // ID3
  const validWav = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt ', 'latin1');
  const validMp4 = Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32]);
  const fakeHtmlAsPng = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');
  const fakeExeAsMp4 = Buffer.from('MZ\x90\x00\x03\x00\x00\x00fake-exe-payload', 'latin1');

  assert.equal(validateUploadedFileMagic(validPng, '.png', 'clip').ok, true);
  assert.equal(validateUploadedFileMagic(validMp4, '.mp4', 'clip').ok, true);
  assert.equal(validateUploadedFileMagic(validMp3, '.mp3', 'audio').ok, true);
  assert.equal(validateUploadedFileMagic(validWav, '.wav', 'bgm').ok, true);

  assert.equal(validateUploadedFileMagic(fakeHtmlAsPng, '.png', 'clip').ok, false);
  assert.equal(validateUploadedFileMagic(fakeExeAsMp4, '.mp4', 'clip').ok, false);
  assert.equal(validateUploadedFileMagic(fakeHtmlAsPng, '.mp3', 'audio').ok, false);
});

test('2. Luồng Google OAuth 2.0 (mock), cookie HttpOnly 12h, CSRF, đăng xuất thu hồi phiên, khóa tài khoản & quota riêng từng giáo viên', async () => {
  const tempWorkspace = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-oauth-online-'));
  const port = 4331;
  const baseUrl = `http://127.0.0.1:${port}`;
  const clientId = 'mock-google-client-id';
  const mockGoogle = await startMockGoogleServer({ clientId });

  const child = spawn('node', [SERVER_PATH], {
    env: {
      ...process.env,
      PORT: String(port),
      VIDEO_STUDIO_WORKSPACE_DIR: tempWorkspace,
      AUTH_MODE: 'online',
      AUTH_TOKEN_SECRET: 'super-secret-phanhop-g115b2-key-2026',
      SESSION_TTL_SEC: '43200',
      ADMIN_EMAILS: 'admin@phanhopedu.vn',
      GOOGLE_CLIENT_ID: clientId,
      GOOGLE_CLIENT_SECRET: 'mock-google-client-secret',
      GOOGLE_REDIRECT_URI: `${baseUrl}/api/auth/google/callback`,
      GOOGLE_AUTH_URL: `${mockGoogle.baseUrl}/auth`,
      GOOGLE_TOKEN_URL: `${mockGoogle.baseUrl}/token`,
      GOOGLE_USERINFO_URL: `${mockGoogle.baseUrl}/userinfo`,
      VIDEO_STUDIO_MAX_USER_MB: '1', // 1 MB để kiểm thử quota riêng từng tài khoản
      CORS_ALLOWED_ORIGINS: baseUrl,
    },
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  async function loginAsMockUser(profile, codeName) {
    mockGoogle.setNextProfile(profile);
    const startResp = await fetch(`${baseUrl}/api/auth/google`, { redirect: 'manual' });
    assert.equal(startResp.status, 302);
    const loc = new URL(startResp.headers.get('location'));
    const state = loc.searchParams.get('state');
    const nonce = loc.searchParams.get('nonce');
    const codeChallenge = loc.searchParams.get('code_challenge');
    assert.ok(state && nonce && codeChallenge);

    const startCookies = extractCookiesMap(startResp.headers.getSetCookie());
    assert.ok(startCookies.phanhop_vs_oauth);

    mockGoogle.registerCode(codeName, { nonce, codeChallenge });

    const cbResp = await fetch(
      `${baseUrl}/api/auth/google/callback?code=${encodeURIComponent(codeName)}&state=${encodeURIComponent(state)}`,
      {
        redirect: 'manual',
        headers: { Cookie: `phanhop_vs_oauth=${startCookies.phanhop_vs_oauth}` },
      },
    );
    assert.equal(cbResp.status, 302);
    assert.equal(cbResp.headers.get('location'), '/');

    const setCookies = cbResp.headers.getSetCookie();
    const sessionHeader = setCookies.find((c) => c.startsWith('phanhop_vs_session='));
    assert.ok(sessionHeader, 'Phải đặt cookie phanhop_vs_session');
    assert.match(sessionHeader, /HttpOnly/i);
    assert.match(sessionHeader, /SameSite=Lax/i);
    assert.match(sessionHeader, /Max-Age=43200/i);

    const cookieMap = extractCookiesMap(setCookies);
    return `phanhop_vs_session=${cookieMap.phanhop_vs_session}`;
  }

  try {
    const health = await waitForHealth(baseUrl);
    assert.equal(health.authMode, 'online');
    assert.equal(health.googleOAuthConfigured, true);

    // A. Từ chối callback khi state sai (chống Login CSRF)
    const badCb = await fetch(`${baseUrl}/api/auth/google/callback?code=abc&state=tampered`, {
      redirect: 'manual',
    });
    assert.equal(badCb.status, 302);
    assert.equal(badCb.headers.get('location'), '/?authError=invalid_state');

    // B. Đăng nhập Giáo viên A, Giáo viên B và Quản trị viên
    const cookieA = await loginAsMockUser(
      { sub: 'sub-teacher-a', email: 'giaovien.a@gmail.com', name: 'Cô Lan', email_verified: true },
      'code-a',
    );
    const cookieB = await loginAsMockUser(
      { sub: 'sub-teacher-b', email: 'giaovien.b@gmail.com', name: 'Thầy Minh', email_verified: true },
      'code-b',
    );
    const cookieAdmin = await loginAsMockUser(
      { sub: 'sub-admin', email: 'admin@phanhopedu.vn', name: 'Quản trị viên', email_verified: true },
      'code-admin',
    );

    const meA = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookieA } })).json();
    assert.equal(meA.authenticated, true);
    assert.equal(meA.user.role, 'user');
    assert.equal(meA.user.email, 'giaovien.a@gmail.com');

    const meAdmin = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookieAdmin } })).json();
    assert.equal(meAdmin.user.role, 'admin');

    // C. Chống CSRF Origin cho request POST dùng cookie từ nguồn lạ
    const csrfRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: {
        Cookie: cookieA,
        Origin: 'https://evil-site.example',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'CSRF test' }),
    });
    assert.equal(csrfRes.status, 403);

    // D. Giáo viên A và B tạo dự án riêng, kiểm tra cô lập & chống tải tệp giả mạo
    const projARes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Bài giảng của cô Lan', ownerId: 'gia-mao-owner' }),
    });
    assert.equal(projARes.status, 201);
    const projA = (await projARes.json()).project;
    assert.equal(projA.ownerId, meA.user.ownerId);

    const projBRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { Cookie: cookieB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Bài giảng của thầy Minh' }),
    });
    assert.equal(projBRes.status, 201);
    const projB = (await projBRes.json()).project;

    // B không xem được dự án của A
    const crossRead = await fetch(`${baseUrl}/api/projects/${projA.id}`, {
      headers: { Cookie: cookieB },
    });
    assert.equal(crossRead.status, 403);

    // Tải tệp HTML giả danh PNG bị chặn 400
    const sceneA = projA.scenes[0].id;
    const fakeUpload = await fetch(`${baseUrl}/api/projects/${projA.id}/scenes/${sceneA}/clip`, {
      method: 'POST',
      headers: {
        Cookie: cookieA,
        'Content-Type': 'application/octet-stream',
        'x-file-ext': '.png',
      },
      body: Buffer.from('<html>not a png</html>'),
    });
    assert.equal(fakeUpload.status, 400);

    // E. Quota riêng từng giáo viên: A tải ảnh PNG 900KB (gần đầy 1MB) rồi tải thêm 200KB bị chặn 413,
    // nhưng B vẫn tải được ảnh PNG 300KB bình thường!
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const bigPngA = Buffer.concat([pngHeader, Buffer.alloc(900 * 1024, 1)]);
    const upA1 = await fetch(`${baseUrl}/api/projects/${projA.id}/scenes/${sceneA}/clip`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/octet-stream', 'x-file-ext': '.png' },
      body: bigPngA,
    });
    assert.equal(upA1.status, 200);

    const overPngA = Buffer.concat([pngHeader, Buffer.alloc(200 * 1024, 2)]);
    const upA2 = await fetch(`${baseUrl}/api/projects/${projA.id}/scenes/${projA.scenes[1].id}/clip`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/octet-stream', 'x-file-ext': '.png' },
      body: overPngA,
    });
    assert.equal(upA2.status, 413, 'Tài khoản A vượt quota 1MB phải bị chặn 413');

    const normalPngB = Buffer.concat([pngHeader, Buffer.alloc(300 * 1024, 3)]);
    const upB = await fetch(`${baseUrl}/api/projects/${projB.id}/scenes/${projB.scenes[0].id}/clip`, {
      method: 'POST',
      headers: { Cookie: cookieB, 'Content-Type': 'application/octet-stream', 'x-file-ext': '.png' },
      body: normalPngB,
    });
    assert.equal(upB.status, 200, 'Quota của A tuyệt đối không được chặn B');

    // F. Đăng xuất thu hồi ngay phiên cũ (tokenVersion tăng)
    const logoutA = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieA },
    });
    assert.equal(logoutA.status, 200);
    const replayA = await fetch(`${baseUrl}/api/projects`, {
      headers: { Cookie: cookieA },
    });
    assert.equal(replayA.status, 401, 'Cookie cũ sau khi đăng xuất phải bị thu hồi ngay lập tức');

    // G. Quản trị viên khóa tài khoản B → B bị chặn ngay lập tức (403 ACCOUNT_LOCKED)
    const meB = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookieB } })).json();
    const lockRes = await fetch(`${baseUrl}/api/admin/users/${meB.user.ownerId}/status`, {
      method: 'POST',
      headers: { Cookie: cookieAdmin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'locked' }),
    });
    assert.equal(lockRes.status, 200);

    const blockedB = await fetch(`${baseUrl}/api/projects`, {
      headers: { Cookie: cookieB },
    });
    assert.equal(blockedB.status, 403, 'Tài khoản bị khóa phải bị chặn ngay lập tức');
  } finally {
    child.kill('SIGTERM');
    await mockGoogle.close();
    await fs.rm(tempWorkspace, { recursive: true, force: true }).catch(() => {});
  }
});
