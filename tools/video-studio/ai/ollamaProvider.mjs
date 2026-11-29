import { extractJsonFromModelText } from './scriptValidator.mjs';

export const PREFERRED_QWEN_MODELS = ['qwen2.5:7b', 'qwen2.5:3b', 'qwen2.5:1.5b'];

async function fetchWithTimeout(url, options, timeoutMs, fetchImpl = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === 'AbortError' || controller.signal.aborted) {
      throw new Error(`Ollama vượt quá thời gian chờ (${Math.round(timeoutMs / 1000)} giây).`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tự động phát hiện model Qwen2.5 có sẵn trên máy theo đúng thứ tự ưu tiên:
 * qwen2.5:7b -> qwen2.5:3b -> qwen2.5:1.5b.
 * Không tự động tải model.
 */
export function selectPreferredQwenModel(installedModelNames = [], preferredList = PREFERRED_QWEN_MODELS) {
  const normalized = installedModelNames.map((name) => String(name || '').trim()).filter(Boolean);
  for (const preferred of preferredList) {
    const exact = normalized.find((m) => m.toLowerCase() === preferred.toLowerCase());
    if (exact) return exact;
    const prefixMatch = normalized.find((m) => m.toLowerCase().startsWith(`${preferred.toLowerCase()}-`));
    if (prefixMatch) return prefixMatch;
  }
  return null;
}

/**
 * Kiểm tra Ollama cục bộ có đang chạy và có sẵn model Qwen2.5 phù hợp hay không.
 */
export async function detectOllamaStatus({
  baseUrl = 'http://127.0.0.1:11434',
  healthTimeoutMs = 1500,
  preferredModels = PREFERRED_QWEN_MODELS,
  fetchImpl = fetch,
} = {}) {
  const cleanBase = String(baseUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
  try {
    const res = await fetchWithTimeout(`${cleanBase}/api/tags`, { method: 'GET' }, healthTimeoutMs, fetchImpl);
    if (!res.ok) {
      return {
        available: false,
        running: false,
        selectedModel: null,
        installedModels: [],
        reason: `Ollama cục bộ phản hồi mã lỗi ${res.status}.`,
      };
    }

    const data = await res.json();
    const installedModels = Array.isArray(data?.models)
      ? data.models.map((m) => String(m?.name || '')).filter(Boolean)
      : [];
    const selectedModel = selectPreferredQwenModel(installedModels, preferredModels);

    if (!selectedModel) {
      return {
        available: false,
        running: true,
        selectedModel: null,
        installedModels,
        reason: 'Ollama đang chạy nhưng chưa có model qwen2.5:7b, qwen2.5:3b hoặc qwen2.5:1.5b.',
      };
    }

    return {
      available: true,
      running: true,
      selectedModel,
      installedModels,
      reason: null,
    };
  } catch (err) {
    return {
      available: false,
      running: false,
      selectedModel: null,
      installedModels: [],
      reason: err?.message || 'Chưa phát hiện Ollama đang chạy trên máy.',
    };
  }
}

function buildFullScriptPrompt(analysis) {
  return [
    'Bạn là trợ lý sáng tạo kịch bản video tiếng Việt chuyên nghiệp, dễ hiểu cho người phổ thông.',
    `Yêu cầu gốc của người dùng: "${analysis.rawPrompt}"`,
    `Nhóm video: ${analysis.categoryName}. Đối tượng xem: ${analysis.audience}. Giọng điệu: ${analysis.tone}.`,
    `Hãy tạo kịch bản gồm đúng ${analysis.sceneCount} cảnh (từ 4 đến 10 cảnh), tổng thời lượng khoảng ${analysis.targetDurationSec} giây.`,
    'Trả về DUY NHẤT một đối tượng JSON hợp lệ theo đúng cấu trúc sau (không thêm giải thích ngoài JSON):',
    JSON.stringify({
      title: 'Tên video ngắn gọn tiếng Việt',
      summary: 'Tóm tắt 1-2 câu tiếng Việt',
      scenes: [
        {
          title: 'Tiêu đề cảnh ngắn gọn',
          displayText: '1-2 câu ngắn hiển thị trên khung hình',
          narration: 'Lời thuyết minh tiếng Việt tự nhiên, rõ ràng (20-50 từ)',
          visualIdea: 'Gợi ý hình ảnh hoặc cảnh quay minh họa dễ thực hiện',
          kind: 'title-card hoặc screen hoặc outro-card',
          estimatedSeconds: 15,
        },
      ],
    }),
  ].join('\n');
}

function buildSingleScenePrompt({ project, sceneIndex, instruction }) {
  const prev = project.scenes[sceneIndex - 1];
  const current = project.scenes[sceneIndex];
  const next = project.scenes[sceneIndex + 1];

  return [
    'Bạn là trợ lý viết lại 1 cảnh kịch bản video tiếng Việt, giữ mạch liền lạc với các cảnh khác.',
    `Tên video: "${project.name}". Ý tưởng gốc: "${project.prompt || project.name}".`,
    prev ? `Cảnh liền trước: "${prev.title}"` : 'Đây là cảnh mở đầu.',
    `Cảnh hiện tại cần viết lại (Phần ${sceneIndex + 1}): "${current.title}" — lời cũ: "${current.narration || ''}"`,
    next ? `Cảnh liền sau: "${next.title}"` : 'Đây là cảnh kết thúc.',
    instruction ? `Yêu cầu điều chỉnh thêm: "${instruction}"` : 'Hãy viết lại theo cách diễn đạt mới, tự nhiên và cuốn hút hơn.',
    'Trả về DUY NHẤT một đối tượng JSON hợp lệ:',
    JSON.stringify({
      title: 'Tiêu đề cảnh mới',
      displayText: 'Nội dung ngắn hiển thị trên khung hình',
      narration: 'Lời thuyết minh tiếng Việt mới (20-50 từ)',
      visualIdea: 'Ý tưởng hình ảnh minh họa mới',
      estimatedSeconds: current.estimatedSeconds || 14,
    }),
  ].join('\n');
}

export async function generateScriptWithOllama({
  analysis,
  model,
  baseUrl = 'http://127.0.0.1:11434',
  timeoutMs = 45000,
  fetchImpl = fetch,
}) {
  const cleanBase = String(baseUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
  const res = await fetchWithTimeout(
    `${cleanBase}/api/generate`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: buildFullScriptPrompt(analysis),
        format: 'json',
        stream: false,
        options: { temperature: 0.7 },
      }),
    },
    timeoutMs,
    fetchImpl,
  );

  if (!res.ok) {
    throw new Error(`Ollama trả về lỗi HTTP ${res.status}.`);
  }

  const payload = await res.json();
  return extractJsonFromModelText(payload?.response);
}

export async function regenerateSceneWithOllama({
  project,
  sceneIndex,
  instruction = '',
  model,
  baseUrl = 'http://127.0.0.1:11434',
  timeoutMs = 45000,
  fetchImpl = fetch,
}) {
  const cleanBase = String(baseUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
  const res = await fetchWithTimeout(
    `${cleanBase}/api/generate`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: buildSingleScenePrompt({ project, sceneIndex, instruction }),
        format: 'json',
        stream: false,
        options: { temperature: 0.8 },
      }),
    },
    timeoutMs,
    fetchImpl,
  );

  if (!res.ok) {
    throw new Error(`Ollama trả về lỗi HTTP ${res.status}.`);
  }

  const payload = await res.json();
  return extractJsonFromModelText(payload?.response);
}
