#!/usr/bin/env node
/**
 * Kiểm thử xác minh máy chủ Video Studio Online sau khi triển khai HTTPS + Docker + R2 + Google OAuth.
 * Cách chạy: node tools/video-studio/deploy/oracle-arm64/verify-online.mjs https://studio.example.com
 */

const baseUrl = String(process.argv[2] || '').trim().replace(/\/+$/, '');
if (!/^https:\/\//i.test(baseUrl)) {
  console.error('Vui lòng truyền URL HTTPS hợp lệ. Ví dụ: node verify-online.mjs https://studio.example.com');
  process.exit(1);
}

async function main() {
  console.log(`Đang kiểm tra máy chủ Online: ${baseUrl}`);

  const healthResp = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://phanhopedu.vercel.app' },
  });
  const health = await healthResp.json();
  const acao = healthResp.headers.get('access-control-allow-origin');

  console.log('1. /api/health:', JSON.stringify({
    status: healthResp.status,
    ok: health.ok,
    platform: health.platform,
    docker: health.docker,
    authMode: health.authMode,
    googleOAuthConfigured: health.googleOAuthConfigured,
    storageDriver: health.storageDriver,
    ttsDriver: health.ttsDriver,
    piperModelAvailable: health.piper?.modelAvailable,
    ffmpegAvailable: health.ffmpegAvailable,
    ffprobeAvailable: health.ffprobeAvailable,
    corsForPhanHopEdu: acao,
  }, null, 2));

  const unauthResp = await fetch(`${baseUrl}/api/projects`);
  console.log('2. Chặn chưa đăng nhập (/api/projects): HTTP', unauthResp.status, unauthResp.status === 401 ? '(PASS)' : '(FAIL)');

  const meResp = await fetch(`${baseUrl}/api/auth/me`);
  const me = await meResp.json();
  console.log('3. /api/auth/me:', JSON.stringify(me));

  const checks = [
    healthResp.status === 200 && health.ok === true,
    health.docker === true,
    health.authMode === 'online',
    health.googleOAuthConfigured === true,
    health.ffmpegAvailable === true && health.ffprobeAvailable === true,
    health.piper?.modelAvailable === true,
    acao === 'https://phanhopedu.vercel.app',
    unauthResp.status === 401,
  ];

  if (checks.every(Boolean)) {
    console.log('\n>>> KẾT QUẢ HẠ TẦNG ONLINE: SẴN SÀNG KIỂM THỬ ĐĂNG NHẬP GOOGLE & XUẤT MP4 THẬT!');
  } else {
    console.error('\n>>> CÓ HẠNG MỤC CHƯA ĐẠT — vui lòng kiểm tra lại cấu hình .env hoặc log Docker.');
    process.exit(2);
  }
}

main().catch((err) => {
  console.error('Lỗi kết nối máy chủ Online:', err.message);
  process.exit(1);
});
