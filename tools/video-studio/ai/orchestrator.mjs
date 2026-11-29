import { generateScriptOffline, regenerateSceneOffline } from './offlineScriptGenerator.mjs';
import {
  detectOllamaStatus,
  generateScriptWithOllama,
  PREFERRED_QWEN_MODELS,
  regenerateSceneWithOllama,
} from './ollamaProvider.mjs';
import { analyzePrompt } from './promptAnalyzer.mjs';
import { validateGeneratedScript, validateSingleScene } from './scriptValidator.mjs';
import { VIDEO_CATEGORIES } from './videoCategories.mjs';

export { VIDEO_CATEGORIES };

/**
 * Kiểm tra trạng thái bộ não AI cục bộ (Ollama + danh sách 14 nhóm gợi ý).
 */
export async function getAiAssistantStatus(ollamaConfig = {}, fetchImpl = fetch) {
  const ollama = await detectOllamaStatus({
    baseUrl: ollamaConfig.baseUrl,
    healthTimeoutMs: ollamaConfig.healthTimeoutMs,
    preferredModels: ollamaConfig.preferredModels || PREFERRED_QWEN_MODELS,
    fetchImpl,
  });

  return {
    freeModeDefault: true,
    paidApiEnabled: false,
    ollama,
    activeMode: ollama.available ? 'ollama-ai' : 'offline-rules',
    activeLabel: ollama.available
      ? `AI cục bộ sẵn sàng (Ollama – ${ollama.selectedModel})`
      : 'Chế độ gợi ý nhanh offline (không cần cài thêm phần mềm)',
    categories: VIDEO_CATEGORIES.map(({ id, name, shortDesc, defaultPrompt, defaultVideoType }) => ({
      id,
      name,
      shortDesc,
      defaultPrompt,
      defaultVideoType,
    })),
  };
}

/**
 * Điều phối tạo kịch bản hoàn chỉnh từ prompt tiếng Việt:
 * - Ưu tiên Ollama + Qwen2.5 cục bộ nếu phát hiện có sẵn và mode !== 'offline'.
 * - Tự động fallback về bộ sinh offline nếu không có Ollama, timeout, lỗi kết nối hoặc JSON không hợp lệ.
 */
export async function orchestrateScriptGeneration({
  prompt,
  categoryId = 'auto',
  targetDurationSec = null,
  requestedSceneCount = null,
  mode = 'auto', // 'auto' | 'offline' | 'ollama'
  maxPromptChars = 1500,
  maxDurationSec = 300,
  ollamaConfig = {},
  fetchImpl = fetch,
}) {
  const trimmedPrompt = String(prompt || '').trim();
  if (trimmedPrompt.length < 5) {
    throw new Error('Vui lòng mô tả ý tưởng video dài ít nhất 5 ký tự.');
  }
  if (trimmedPrompt.length > maxPromptChars) {
    throw new Error(`Mô tả ý tưởng quá dài (tối đa ${maxPromptChars} ký tự).`);
  }

  const analysis = analyzePrompt({
    prompt: trimmedPrompt,
    categoryId,
    targetDurationSec,
    requestedSceneCount,
  });

  let fallbackNotice = null;

  if (mode !== 'offline') {
    const status = await detectOllamaStatus({
      baseUrl: ollamaConfig.baseUrl,
      healthTimeoutMs: ollamaConfig.healthTimeoutMs,
      preferredModels: ollamaConfig.preferredModels || PREFERRED_QWEN_MODELS,
      fetchImpl,
    });

    if (status.available && status.selectedModel) {
      try {
        const rawOllama = await generateScriptWithOllama({
          analysis,
          model: status.selectedModel,
          baseUrl: ollamaConfig.baseUrl,
          timeoutMs: ollamaConfig.generateTimeoutMs,
          fetchImpl,
        });

        const validated = validateGeneratedScript(rawOllama, {
          analysis,
          generationSource: 'ollama-ai',
          maxDurationSec,
        });

        return {
          ...validated,
          modelUsed: status.selectedModel,
          sourceLabel: `Tạo bởi AI cục bộ (Ollama – ${status.selectedModel})`,
          fallbackUsed: false,
          fallbackNotice: null,
          analysis,
        };
      } catch (err) {
        fallbackNotice = `AI cục bộ chưa phản hồi hợp lệ (${err.message}). Đã tự động dùng bộ tạo kịch bản nhanh offline để bạn tiếp tục ngay.`;
      }
    } else if (mode === 'ollama') {
      fallbackNotice = `${status.reason || 'Chưa phát hiện Ollama cục bộ.'} Đã tự động chuyển sang bộ tạo kịch bản nhanh offline.`;
    }
  }

  const rawOffline = generateScriptOffline(analysis);
  const validatedOffline = validateGeneratedScript(rawOffline, {
    analysis,
    generationSource: 'offline-rules',
    maxDurationSec,
  });

  return {
    ...validatedOffline,
    modelUsed: null,
    sourceLabel: 'Tạo bởi Bộ gợi ý nhanh offline (Quy tắc & Mẫu)',
    fallbackUsed: Boolean(fallbackNotice),
    fallbackNotice,
    analysis,
  };
}

/**
 * Tạo lại riêng nội dung 1 cảnh mà không ảnh hưởng tới bất kỳ cảnh nào khác.
 */
export async function orchestrateSingleSceneRegeneration({
  project,
  sceneIndex,
  instruction = '',
  mode = 'auto',
  ollamaConfig = {},
  fetchImpl = fetch,
}) {
  const existing = project?.scenes?.[sceneIndex];
  if (!existing) {
    throw new Error('Không tìm thấy phần cần tạo lại.');
  }

  let candidate = null;
  let generationSource = 'offline-rules';
  let modelUsed = null;
  let fallbackNotice = null;

  if (mode !== 'offline') {
    const status = await detectOllamaStatus({
      baseUrl: ollamaConfig.baseUrl,
      healthTimeoutMs: ollamaConfig.healthTimeoutMs,
      preferredModels: ollamaConfig.preferredModels || PREFERRED_QWEN_MODELS,
      fetchImpl,
    });

    if (status.available && status.selectedModel) {
      try {
        const raw = await regenerateSceneWithOllama({
          project,
          sceneIndex,
          instruction,
          model: status.selectedModel,
          baseUrl: ollamaConfig.baseUrl,
          timeoutMs: ollamaConfig.generateTimeoutMs,
          fetchImpl,
        });
        candidate = validateSingleScene(raw, sceneIndex, {
          aiOrigin: 'ollama-ai',
          defaultKind: existing.kind || 'title-card',
        });
        generationSource = 'ollama-ai';
        modelUsed = status.selectedModel;
      } catch (err) {
        fallbackNotice = `AI cục bộ chưa tạo lại được cảnh này (${err.message}). Đã dùng bộ tạo nhanh offline.`;
      }
    }
  }

  if (!candidate) {
    const seed = Date.now() + sceneIndex;
    const rawOffline = regenerateSceneOffline({
      project,
      sceneIndex,
      instruction,
      variantSeed: seed,
    });
    candidate = validateSingleScene(rawOffline, sceneIndex, {
      aiOrigin: 'offline-rules',
      defaultKind: existing.kind || 'title-card',
    });
  }

  // Bảo toàn 100% mã cảnh và các tệp media đã tải lên của cảnh đang sửa
  const mergedScene = {
    ...existing,
    title: candidate.title,
    goal: candidate.goal,
    recordingGuide: candidate.recordingGuide,
    visualIdea: candidate.visualIdea,
    narration: candidate.narration,
    estimatedSeconds: candidate.estimatedSeconds,
    aiOrigin: generationSource,
  };

  return {
    scene: mergedScene,
    generationSource,
    modelUsed,
    sourceLabel:
      generationSource === 'ollama-ai'
        ? `Viết lại bởi AI cục bộ (Ollama – ${modelUsed})`
        : 'Viết lại bởi Bộ gợi ý nhanh offline (Quy tắc & Mẫu)',
    fallbackNotice,
  };
}
