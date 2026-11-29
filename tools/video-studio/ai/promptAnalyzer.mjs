import { getCategoryById, VIDEO_CATEGORIES } from './videoCategories.mjs';

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

function detectDurationSeconds(promptText, requestedDurationSec) {
  if (Number.isFinite(requestedDurationSec) && requestedDurationSec >= 30 && requestedDurationSec <= 300) {
    return Math.round(requestedDurationSec);
  }

  const lower = promptText.toLowerCase();
  const minMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:phút|phut|min)/i);
  if (minMatch) {
    const mins = Number.parseFloat(minMatch[1].replace(',', '.'));
    if (Number.isFinite(mins) && mins > 0) {
      return Math.min(300, Math.max(30, Math.round(mins * 60)));
    }
  }

  const secMatch = lower.match(/(\d+)\s*(?:giây|giay|sec|s\b)/i);
  if (secMatch) {
    const secs = Number.parseInt(secMatch[1], 10);
    if (Number.isFinite(secs) && secs >= 20) {
      return Math.min(300, Math.max(30, secs));
    }
  }

  return 120; // Mặc định 2 phút
}

function detectCategory(promptText, requestedCategoryId) {
  if (requestedCategoryId && requestedCategoryId !== 'auto') {
    return getCategoryById(requestedCategoryId);
  }

  const normPrompt = stripAccents(promptText);
  let best = null;
  let bestScore = 0;

  for (const cat of VIDEO_CATEGORIES) {
    if (!cat.keywords?.length) continue;
    let score = 0;
    for (const kw of cat.keywords) {
      if (normPrompt.includes(stripAccents(kw))) {
        score += kw.length > 6 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }

  return best || getCategoryById('other');
}

function detectAudience(promptText) {
  const norm = stripAccents(promptText);
  if (/hoc sinh|lop \d|thcs|thpt|tieu hoc/.test(norm)) return 'Học sinh và giáo viên';
  if (/giao vien|thay co|nha truong/.test(norm)) return 'Giáo viên và cán bộ nhà trường';
  if (/khach hang|nguoi mua|san pham|cua hang/.test(norm)) return 'Khách hàng tiềm năng';
  if (/nhan vien|doanh nghiep|noi bo/.test(norm)) return 'Đội ngũ nhân sự và đối tác';
  if (/gia dinh|bo me|con cai|ban be/.test(norm)) return 'Gia đình và bạn bè';
  return 'Người xem phổ thông';
}

function detectTone(promptText) {
  const norm = stripAccents(promptText);
  if (/vui ve|hai huoc|soi dong|nang dong/.test(norm)) return 'Vui vẻ, sinh động';
  if (/trang trong|chuyen nghiep|bao cao/.test(norm)) return 'Trang trọng, chuyên nghiệp';
  if (/am ap|cam dong|ky niem|gia dinh/.test(norm)) return 'Ấm áp, gần gũi';
  return 'Rõ ràng, thân thiện, dễ hiểu';
}

function detectVoice(promptText) {
  const norm = stripAccents(promptText);
  if (/(giong\s+doc\s+nam|giong\s+nam|nam\s+minh|thuyet\s+minh\s+nam)/.test(norm)) {
    return 'vi-VN-NamMinhNeural';
  }
  return 'vi-VN-HoaiMyNeural';
}

function extractCleanTopic(promptText) {
  const cleaned = String(promptText || '')
    .replace(/\s+/g, ' ')
    .trim();

  const stripped = cleaned
    .replace(/^(hãy\s+)?(tạo|làm|viết|dựng)\s+(giúp\s+tôi\s+)?(một\s+)?(video|clip)\s*/i, '')
    .replace(/^(ngắn\s+)?(\d+(?:[.,]\d+)?\s*(phút|phut|giây|giay)\s*)?/i, '')
    .replace(/^(bài\s+giảng|hướng\s+dẫn|giới\s+thiệu|quảng\s+cáo|thuyết\s+trình|kể\s+chuyện)\s*(về|cho)?\s*/i, '')
    .trim();

  const base = stripped.length >= 6 ? stripped : cleaned;
  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
  return capitalized.slice(0, 90);
}

/**
 * Phân tích yêu cầu bằng tiếng Việt tự nhiên thành cấu trúc đầu vào cho bộ sinh kịch bản.
 */
export function analyzePrompt({
  prompt,
  categoryId = 'auto',
  targetDurationSec = null,
  requestedSceneCount = null,
}) {
  const rawPrompt = String(prompt || '').replace(/\s+/g, ' ').trim();
  const category = detectCategory(rawPrompt, categoryId);
  const durationSec = detectDurationSeconds(rawPrompt, targetDurationSec);

  let sceneCount;
  if (Number.isFinite(requestedSceneCount)) {
    sceneCount = Math.min(10, Math.max(4, Math.round(requestedSceneCount)));
  } else if (durationSec <= 45) {
    sceneCount = 4;
  } else if (durationSec <= 90) {
    sceneCount = 5;
  } else if (durationSec <= 150) {
    sceneCount = 6;
  } else if (durationSec <= 220) {
    sceneCount = 8;
  } else {
    sceneCount = 9;
  }

  return {
    rawPrompt,
    topic: extractCleanTopic(rawPrompt),
    categoryId: category.id,
    categoryName: category.name,
    defaultVideoType: category.defaultVideoType,
    audience: detectAudience(rawPrompt),
    tone: detectTone(rawPrompt),
    voice: detectVoice(rawPrompt),
    targetDurationSec: durationSec,
    sceneCount,
  };
}
