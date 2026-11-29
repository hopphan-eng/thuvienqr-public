const ALLOWED_SCENE_KINDS = new Set(['title-card', 'screen', 'outro-card']);

function cleanText(value, maxLen) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Trích xuất đối tượng JSON từ chuỗi phản hồi của mô hình AI (xử lý cả trường hợp có markdown fence).
 */
export function extractJsonFromModelText(rawText) {
  if (typeof rawText === 'object' && rawText !== null) {
    return rawText;
  }

  const text = String(rawText || '').trim();
  if (!text) {
    throw new Error('Phản hồi từ mô hình AI rỗng.');
  }

  // Thử parse trực tiếp trước
  try {
    return JSON.parse(text);
  } catch {
    // Bỏ markdown code fence nếu có
  }

  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // Tiếp tục tìm cặp dấu ngoặc nhọn ngoài cùng
    }
  }

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const candidate = text.slice(firstBrace, lastBrace + 1);
    return JSON.parse(candidate);
  }

  throw new Error('Không tìm thấy dữ liệu JSON hợp lệ trong phản hồi AI.');
}

/**
 * Chuẩn hóa và kiểm tra chặt cấu trúc 1 cảnh.
 */
export function validateSingleScene(rawScene, index, { aiOrigin = 'offline-rules', defaultKind = 'title-card' } = {}) {
  if (!rawScene || typeof rawScene !== 'object') {
    throw new Error(`Cảnh thứ ${index + 1} không hợp lệ.`);
  }

  const title = cleanText(rawScene.title, 100);
  const goal = cleanText(rawScene.displayText ?? rawScene.goal, 220);
  const narration = cleanText(rawScene.narration, 600);
  const visualIdea = cleanText(rawScene.visualIdea ?? rawScene.recordingGuide, 220);

  if (title.length < 2) {
    throw new Error(`Cảnh thứ ${index + 1} thiếu tiêu đề hợp lệ.`);
  }
  if (narration.length < 10) {
    throw new Error(`Cảnh thứ ${index + 1} có lời thuyết minh quá ngắn.`);
  }

  const rawKind = String(rawScene.kind || defaultKind).trim();
  const kind = ALLOWED_SCENE_KINDS.has(rawKind) ? rawKind : defaultKind;
  const rawSeconds = Number(rawScene.estimatedSeconds);
  const estimatedSeconds = Number.isFinite(rawSeconds)
    ? Math.min(45, Math.max(4, Math.round(rawSeconds)))
    : 12;

  return {
    id: `scene-${String(index + 1).padStart(2, '0')}`,
    title,
    kind,
    goal: goal || title,
    recordingGuide: visualIdea || 'Chọn hình ảnh minh họa phù hợp hoặc giữ trang chữ tự động.',
    visualIdea: visualIdea || 'Trang trình bày chữ rõ ràng kèm hình ảnh minh họa phù hợp chủ đề.',
    narration,
    estimatedSeconds,
    useClipAudio: false,
    clipFile: null,
    audioFile: null,
    audioDuration: null,
    aiOrigin,
  };
}

/**
 * Kiểm tra chặt kịch bản hoàn chỉnh (4–10 cảnh, tổng thời lượng <= maxDurationSec).
 */
export function validateGeneratedScript(
  rawPayload,
  {
    analysis,
    generationSource = 'offline-rules',
    maxDurationSec = 300,
    minScenes = 4,
    maxScenes = 10,
  } = {},
) {
  const parsed = extractJsonFromModelText(rawPayload);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.scenes)) {
    throw new Error('Kịch bản không có danh sách cảnh (scenes) hợp lệ.');
  }

  if (parsed.scenes.length < minScenes) {
    throw new Error(`Kịch bản chỉ có ${parsed.scenes.length} cảnh (yêu cầu tối thiểu ${minScenes} cảnh).`);
  }

  const trimmedScenes = parsed.scenes.slice(0, maxScenes);
  const normalizedScenes = trimmedScenes.map((scene, idx) => {
    const defaultKind =
      idx === 0
        ? 'title-card'
        : idx === trimmedScenes.length - 1
          ? 'outro-card'
          : analysis?.defaultVideoType === 'guide'
            ? 'screen'
            : 'title-card';
    return validateSingleScene(scene, idx, { aiOrigin: generationSource, defaultKind });
  });

  // Cân bằng tổng thời lượng để không vượt quá giới hạn renderVideo.mjs (300s)
  let totalSec = normalizedScenes.reduce((sum, s) => sum + s.estimatedSeconds, 0);
  if (totalSec > maxDurationSec) {
    const ratio = (maxDurationSec - 5) / totalSec;
    for (const s of normalizedScenes) {
      s.estimatedSeconds = Math.max(4, Math.floor(s.estimatedSeconds * ratio));
    }
    totalSec = normalizedScenes.reduce((sum, s) => sum + s.estimatedSeconds, 0);
  }

  const projectTitle = cleanText(parsed.title || analysis?.topic || 'Video mới', 100);
  const summary = cleanText(
    parsed.summary ||
      `Kịch bản ${normalizedScenes.length} phần cho chủ đề "${analysis?.topic || projectTitle}".`,
    260,
  );

  return {
    title: projectTitle,
    summary,
    categoryId: analysis?.categoryId || 'other',
    categoryName: analysis?.categoryName || 'Các loại video khác (Tự do)',
    videoType: analysis?.defaultVideoType || 'intro',
    audience: cleanText(parsed.audience || analysis?.audience || 'Người xem phổ thông', 80),
    tone: cleanText(parsed.tone || analysis?.tone || 'Rõ ràng, thân thiện', 80),
    estimatedDurationSec: totalSec,
    generationSource,
    scenes: normalizedScenes,
  };
}
