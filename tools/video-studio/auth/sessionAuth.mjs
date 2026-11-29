import crypto from 'node:crypto';

const SAFE_OWNER_PATTERN = /^[a-zA-Z0-9._:@-]{2,80}$/;
const ALLOWED_ROLES = new Set(['user', 'admin']);

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function signHmacSha256(data, secret) {
  return base64UrlEncode(crypto.createHmac('sha256', secret).update(data).digest());
}

/**
 * Tạo token ký HS256 chuẩn JWT (dùng cho cấp phiên phía server và kiểm thử bảo mật).
 */
export function issueSignedAuthToken(
  {
    sub,
    role = 'user',
    ttlSec = 43200,
    issuer = 'phanhop-edu',
    audience = 'video-studio',
    tv = undefined,
    email = undefined,
    name = undefined,
  },
  secret,
) {
  if (!secret || String(secret).length < 16) {
    throw new Error('AUTH_TOKEN_SECRET phải có tối thiểu 16 ký tự.');
  }
  if (!sub || !SAFE_OWNER_PATTERN.test(String(sub))) {
    throw new Error('Mã định danh người dùng (sub) không hợp lệ.');
  }
  const safeRole = ALLOWED_ROLES.has(role) ? role : 'user';
  const nowSec = Math.floor(Date.now() / 1000);

  const claims = {
    sub: String(sub),
    role: safeRole,
    iss: issuer,
    aud: audience,
    iat: nowSec,
    exp: nowSec + Math.round(ttlSec),
  };
  if (Number.isInteger(tv) && tv > 0) claims.tv = tv;
  if (typeof email === 'string' && email.trim()) claims.email = email.trim().toLowerCase();
  if (typeof name === 'string' && name.trim()) claims.name = name.trim().slice(0, 120);

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify(claims));

  const signingInput = `${header}.${payload}`;
  const signature = signHmacSha256(signingInput, secret);
  return `${signingInput}.${signature}`;
}

/**
 * Xác thực token HS256 ở phía server bằng timingSafeEqual.
 */
export function verifySignedAuthToken(
  token,
  { secret, issuer = 'phanhop-edu', audience = 'video-studio', nowMs = Date.now() } = {},
) {
  if (!secret || String(secret).length < 16) {
    return {
      ok: false,
      code: 'SERVER_AUTH_MISCONFIGURED',
      error: 'Máy chủ chế độ online chưa cấu hình AUTH_TOKEN_SECRET hợp lệ.',
    };
  }

  if (typeof token !== 'string' || !token.trim()) {
    return {
      ok: false,
      code: 'MISSING_TOKEN',
      error: 'Vui lòng đăng nhập từ PhanHop Edu để sử dụng Video Studio Online.',
    };
  }

  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    return {
      ok: false,
      code: 'INVALID_TOKEN',
      error: 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.',
    };
  }

  const [headerB64, payloadB64, sigB64] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8'));
  } catch {
    return {
      ok: false,
      code: 'MALFORMED_TOKEN',
      error: 'Phiên đăng nhập bị lỗi định dạng. Vui lòng đăng nhập lại.',
    };
  }

  if (header?.alg !== 'HS256') {
    return {
      ok: false,
      code: 'UNSUPPORTED_ALG',
      error: 'Thuật toán xác thực phiên không được hỗ trợ.',
    };
  }

  const expectedSig = signHmacSha256(`${headerB64}.${payloadB64}`, secret);
  const actualBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return {
      ok: false,
      code: 'INVALID_SIGNATURE',
      error: 'Chữ ký phiên đăng nhập không hợp lệ.',
    };
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (!Number.isFinite(payload?.exp) || payload.exp <= nowSec) {
    return {
      ok: false,
      code: 'TOKEN_EXPIRED',
      error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại trên PhanHop Edu.',
    };
  }

  if (issuer && payload.iss !== issuer) {
    return {
      ok: false,
      code: 'INVALID_ISSUER',
      error: 'Nguồn cấp phiên đăng nhập không hợp lệ.',
    };
  }

  if (audience && payload.aud !== audience) {
    return {
      ok: false,
      code: 'INVALID_AUDIENCE',
      error: 'Phiên đăng nhập không dành cho Video Studio.',
    };
  }

  if (typeof payload.sub !== 'string' || !SAFE_OWNER_PATTERN.test(payload.sub)) {
    return {
      ok: false,
      code: 'INVALID_SUBJECT',
      error: 'Thông tin tài khoản trong phiên đăng nhập không hợp lệ.',
    };
  }

  const role = ALLOWED_ROLES.has(payload.role) ? payload.role : 'user';
  return {
    ok: true,
    ownerId: payload.sub,
    role,
    exp: payload.exp,
    tokenVersion: Number.isInteger(payload.tv) ? payload.tv : null,
    email: typeof payload.email === 'string' ? payload.email : null,
    name: typeof payload.name === 'string' ? payload.name : null,
  };
}

export function extractCookieValue(req, cookieName) {
  const cookieHeader = String(req?.headers?.cookie || '');
  if (!cookieHeader) return '';
  const cookies = cookieHeader.split(';');
  for (const part of cookies) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === cookieName) {
      try {
        return decodeURIComponent(rest.join('=').trim());
      } catch {
        return rest.join('=').trim();
      }
    }
  }
  return '';
}

function extractTokenFromRequest(req) {
  const authHeader = String(req?.headers?.authorization || '').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return { token: authHeader.slice(7).trim(), source: 'bearer' };
  }

  const fromCookie = extractCookieValue(req, 'phanhop_vs_session');
  if (fromCookie) {
    return { token: fromCookie, source: 'cookie' };
  }

  return { token: '', source: null };
}

/**
 * Xác định danh tính người dùng phía server.
 * TUYỆT ĐỐI KHÔNG đọc hay tin tưởng header x-owner-id hoặc body.ownerId từ trình duyệt.
 */
export function resolveAuthContext(req, authConfig = {}) {
  const mode = String(authConfig.mode || 'local').trim().toLowerCase() === 'online' ? 'online' : 'local';

  if (mode === 'local') {
    return {
      mode: 'local',
      isLocal: true,
      authenticated: true,
      ownerId: 'local-owner',
      role: 'admin',
      tokenSource: 'local',
      tokenVersion: null,
      email: null,
      displayName: 'Máy tính cá nhân (Local)',
      error: null,
      code: null,
    };
  }

  const { token, source } = extractTokenFromRequest(req);
  const verified = verifySignedAuthToken(token, {
    secret: authConfig.tokenSecret,
    issuer: authConfig.issuer || 'phanhop-edu',
    audience: authConfig.audience || 'video-studio',
  });

  if (!verified.ok) {
    return {
      mode: 'online',
      isLocal: false,
      authenticated: false,
      ownerId: null,
      role: null,
      tokenSource: source,
      tokenVersion: null,
      email: null,
      displayName: null,
      error: verified.error,
      code: verified.code,
    };
  }

  return {
    mode: 'online',
    isLocal: false,
    authenticated: true,
    ownerId: verified.ownerId,
    role: verified.role,
    tokenSource: source,
    tokenVersion: verified.tokenVersion,
    email: verified.email,
    displayName: verified.name,
    error: null,
    code: null,
  };
}

/**
 * Đối chiếu phiên đã verify JWT với UserStore (kiểm tra khóa tài khoản & thu hồi tokenVersion).
 */
export async function validateAuthAgainstUserStore(authContext, userStore) {
  if (!authContext?.authenticated || authContext.isLocal || !userStore) {
    return authContext;
  }

  const user = await userStore.getUserByOwnerId(authContext.ownerId);
  if (!user) {
    // Tương thích ngược với token kiểm thử/tích hợp chưa ghi trong UserStore khi không mang claim tv
    if (authContext.tokenVersion === null) {
      return authContext;
    }
    return {
      ...authContext,
      authenticated: false,
      statusCode: 401,
      code: 'USER_NOT_FOUND',
      error: 'Tài khoản không còn tồn tại. Vui lòng đăng nhập lại.',
    };
  }

  if (user.status === 'locked') {
    return {
      ...authContext,
      authenticated: false,
      statusCode: 403,
      code: 'ACCOUNT_LOCKED',
      error: 'Tài khoản của bạn hiện đang bị tạm khóa. Vui lòng liên hệ quản trị viên PhanHop Edu.',
    };
  }

  if (authContext.tokenVersion !== null && authContext.tokenVersion !== user.tokenVersion) {
    return {
      ...authContext,
      authenticated: false,
      statusCode: 401,
      code: 'SESSION_REVOKED',
      error: 'Phiên đăng nhập đã được đăng xuất hoặc thu hồi. Vui lòng đăng nhập lại.',
    };
  }

  return {
    ...authContext,
    role: user.role || authContext.role,
    email: user.email || authContext.email,
    displayName: user.displayName || authContext.displayName,
  };
}

/**
 * Kiểm tra quyền truy cập một dự án theo chính sách phân quyền rõ ràng:
 * - Chế độ local: cho phép toàn quyền trên máy cá nhân.
 * - Chế độ online:
 *   + Người dùng thông thường (user): CHỈ được đọc/sửa/xóa/xuất dự án của chính mình (project.ownerId === auth.ownerId).
 *   + Quản trị viên (admin): được phép đọc/quản trị theo chính sách quản trị (vẫn bắt buộc đã xác thực token hợp lệ).
 */
export function canAccessProject(auth, project, action = 'read') {
  if (!auth?.authenticated) return false;
  if (auth.isLocal) return true;
  if (!project || typeof project !== 'object') return false;

  if (project.ownerId && project.ownerId === auth.ownerId) {
    return true;
  }

  if (auth.role === 'admin' && (action === 'read' || action === 'delete' || action === 'admin')) {
    return true;
  }

  return false;
}
