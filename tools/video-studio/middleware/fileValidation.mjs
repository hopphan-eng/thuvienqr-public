/**
 * Kiểm tra nội dung thực tế của tệp tải lên bằng magic bytes (không chỉ tin phần mở rộng).
 * Chống tải lên tệp giả mạo (HTML/JS/EXE đổi đuôi thành .png/.mp4/.mp3).
 */

function startsWithBytes(buf, bytes, offset = 0) {
  if (!Buffer.isBuffer(buf) || buf.length < offset + bytes.length) return false;
  for (let i = 0; i < bytes.length; i += 1) {
    if (buf[offset + i] !== bytes[i]) return false;
  }
  return true;
}

function isPng(buf) {
  return startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
}

function isJpeg(buf) {
  return startsWithBytes(buf, [0xff, 0xd8, 0xff]);
}

function isWebp(buf) {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

function isIsoBmff(buf) {
  // MP4 / M4A / MOV: hộp 'ftyp' ở offset 4
  return buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
}

function isWebm(buf) {
  // EBML header: 1A 45 DF A3
  return startsWithBytes(buf, [0x1a, 0x45, 0xdf, 0xa3]);
}

function isWav(buf) {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  );
}

function isMp3(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 3) return false;
  // ID3v2 tag
  if (buf.subarray(0, 3).toString('ascii') === 'ID3') return true;
  // MPEG audio frame sync (11 bit 1 liên tiếp: 0xFF và (byte1 & 0xE0) === 0xE0)
  return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
}

export function validateUploadedFileMagic(buffer, ext, kind) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
    return { ok: false, error: 'Tệp tải lên quá nhỏ hoặc không hợp lệ.' };
  }

  const safeExt = String(ext || '').toLowerCase();

  if (kind === 'clip') {
    if (safeExt === '.png' && isPng(buffer)) return { ok: true, detected: 'image/png' };
    if ((safeExt === '.jpg' || safeExt === '.jpeg') && isJpeg(buffer)) return { ok: true, detected: 'image/jpeg' };
    if (safeExt === '.webp' && isWebp(buffer)) return { ok: true, detected: 'image/webp' };
    if (safeExt === '.mp4' && isIsoBmff(buffer)) return { ok: true, detected: 'video/mp4' };
    if (safeExt === '.webm' && isWebm(buffer)) return { ok: true, detected: 'video/webm' };
    return {
      ok: false,
      error: `Nội dung tệp không khớp định dạng ${safeExt} hợp lệ (kiểm tra chữ ký tệp thất bại). Vui lòng chọn đúng tệp ảnh PNG/JPG/WebP hoặc video MP4/WebM.`,
    };
  }

  if (kind === 'audio' || kind === 'bgm') {
    if (safeExt === '.mp3' && isMp3(buffer)) return { ok: true, detected: 'audio/mpeg' };
    if (safeExt === '.wav' && isWav(buffer)) return { ok: true, detected: 'audio/wav' };
    if (safeExt === '.m4a' && isIsoBmff(buffer)) return { ok: true, detected: 'audio/mp4' };
    if (safeExt === '.webm' && kind === 'audio' && isWebm(buffer)) return { ok: true, detected: 'audio/webm' };
    return {
      ok: false,
      error: `Nội dung tệp âm thanh không khớp định dạng ${safeExt} hợp lệ (kiểm tra chữ ký tệp thất bại). Vui lòng chọn đúng tệp MP3, WAV hoặc M4A.`,
    };
  }

  return { ok: false, error: 'Loại tệp tải lên không được hỗ trợ.' };
}
