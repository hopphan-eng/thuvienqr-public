import crypto from 'node:crypto';

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const padded = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export function isGoogleOAuthConfigured(oauthConfig) {
  return Boolean(oauthConfig?.clientId && oauthConfig?.clientSecret && oauthConfig?.redirectUri);
}

/**
 * Tạo gói dữ liệu PKCE + state + nonce chống Login CSRF và Replay Attack.
 */
export function createOAuthChallenge() {
  const state = base64UrlEncode(crypto.randomBytes(24));
  const nonce = base64UrlEncode(crypto.randomBytes(24));
  const codeVerifier = base64UrlEncode(crypto.randomBytes(32));
  const codeChallenge = base64UrlEncode(
    crypto.createHash('sha256').update(codeVerifier).digest(),
  );
  return { state, nonce, codeVerifier, codeChallenge };
}

/**
 * Ký/xác thực cookie tạm lưu state + nonce + codeVerifier trong 5 phút.
 */
export function signOAuthStateCookie(payload, secret) {
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + 300,
    }),
  );
  const sig = base64UrlEncode(crypto.createHmac('sha256', secret).update(body).digest());
  return `${body}.${sig}`;
}

export function verifyOAuthStateCookie(rawCookie, secret) {
  if (!rawCookie || !secret) return null;
  const parts = String(rawCookie).split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = base64UrlEncode(crypto.createHmac('sha256', secret).update(body).digest());
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(base64UrlDecode(body).toString('utf8'));
    if (!Number.isFinite(parsed?.exp) || parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildGoogleAuthorizeUrl(oauthConfig, { state, nonce, codeChallenge }) {
  const url = new URL(oauthConfig.authUrl);
  url.searchParams.set('client_id', oauthConfig.clientId);
  url.searchParams.set('redirect_uri', oauthConfig.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('prompt', 'select_account');
  return url.toString();
}

function decodeJwtPayload(jwtToken) {
  const parts = String(jwtToken || '').split('.');
  if (parts.length !== 3) {
    throw new Error('id_token từ Google không đúng định dạng JWT.');
  }
  return JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));
}

/**
 * Trao đổi authorization code lấy token từ Google (kèm PKCE code_verifier),
 * kiểm tra iss, aud, exp, nonce, email_verified và đối chiếu với userinfo endpoint.
 */
export async function exchangeGoogleCodeForUser({
  code,
  codeVerifier,
  expectedNonce,
  oauthConfig,
  nowMs = Date.now(),
}) {
  const form = new URLSearchParams({
    code: String(code),
    client_id: oauthConfig.clientId,
    client_secret: oauthConfig.clientSecret,
    redirect_uri: oauthConfig.redirectUri,
    grant_type: 'authorization_code',
    code_verifier: String(codeVerifier),
  });

  const tokenResp = await fetch(oauthConfig.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  const tokenData = await tokenResp.json().catch(() => ({}));
  if (!tokenResp.ok || !tokenData.access_token || !tokenData.id_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || 'Không thể trao đổi mã xác thực với Google.',
    );
  }

  const claims = decodeJwtPayload(tokenData.id_token);
  const validIssuers = new Set(['https://accounts.google.com', 'accounts.google.com']);
  if (!validIssuers.has(claims.iss)) {
    throw new Error('Nguồn phát hành id_token (issuer) không hợp lệ.');
  }
  if (claims.aud !== oauthConfig.clientId) {
    throw new Error('Đối tượng id_token (audience) không khớp cấu hình ứng dụng.');
  }
  const nowSec = Math.floor(nowMs / 1000);
  if (!Number.isFinite(claims.exp) || claims.exp <= nowSec) {
    throw new Error('id_token từ Google đã hết hạn.');
  }
  if (expectedNonce && claims.nonce !== expectedNonce) {
    throw new Error('Giá trị nonce xác thực không khớp (nghi ngờ tấn công phát lại).');
  }
  if (claims.email_verified !== true) {
    throw new Error('Tài khoản Google chưa xác minh địa chỉ email.');
  }

  // Đối chiếu trực tiếp với userinfo endpoint bằng access_token (xác thực qua TLS trực tiếp tới Google)
  const userResp = await fetch(oauthConfig.userinfoUrl, {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile = await userResp.json().catch(() => ({}));
  if (!userResp.ok || !profile.sub || profile.sub !== claims.sub) {
    throw new Error('Không thể đối chiếu thông tin tài khoản từ Google.');
  }
  if (profile.email_verified !== true || !profile.email) {
    throw new Error('Email tài khoản Google chưa được xác minh hợp lệ.');
  }

  return {
    sub: String(profile.sub),
    email: String(profile.email).trim().toLowerCase(),
    name: String(profile.name || profile.email).trim(),
    picture: typeof profile.picture === 'string' ? profile.picture : '',
  };
}
