import { getCategoryById } from './videoCategories.mjs';

function buildStepLabels(category, targetCount) {
  const base = category.blueprints?.[0] || [
    'Mở đầu giới thiệu chủ đề',
    'Bối cảnh & Lý do quan trọng',
    'Nội dung trọng tâm 1',
    'Nội dung trọng tâm 2',
    'Ví dụ minh họa thực tế',
    'Tổng kết & Lời chào',
  ];

  const count = Math.min(10, Math.max(4, targetCount));
  if (count === base.length) return [...base];
  if (count < base.length) {
    // Luôn giữ cảnh mở đầu và cảnh kết thúc
    const middleNeeded = count - 2;
    return [base[0], ...base.slice(1, 1 + middleNeeded), base[base.length - 1]];
  }

  const result = [base[0], ...base.slice(1, base.length - 1)];
  let extraIdx = 1;
  while (result.length < count - 1) {
    result.push(`Điểm nổi bật bổ sung ${extraIdx}`);
    extraIdx += 1;
  }
  result.push(base[base.length - 1]);
  return result;
}

function buildSceneContent(label, idx, total, analysis) {
  const topic = analysis.topic;
  const audience = analysis.audience.toLowerCase();

  if (idx === 0) {
    return {
      title: `${label}: ${topic}`.slice(0, 96),
      displayText: `${topic} — Dành cho ${audience}.`,
      narration: `Xin chào quý vị và các bạn. Hôm nay chúng ta sẽ cùng khám phá nội dung "${topic}" theo cách trình bày ngắn gọn, trực quan và dễ áp dụng ngay.`,
      visualIdea: `Trang mở đầu nổi bật với tiêu đề "${topic}" và hình ảnh đại diện rõ nét.`,
      kind: 'title-card',
    };
  }

  if (idx === total - 1) {
    return {
      title: label,
      displayText: `Cảm ơn bạn đã theo dõi nội dung về ${topic}.`,
      narration: `Hy vọng những chia sẻ vừa rồi về "${topic}" sẽ mang lại giá trị thiết thực cho ${audience}. Cảm ơn bạn đã theo dõi và hẹn gặp lại ở những video tiếp theo.`,
      visualIdea: `Trang kết thúc gọn gàng kèm lời cảm ơn và thông tin liên hệ của bạn.`,
      kind: 'outro-card',
    };
  }

  const isGuide = analysis.defaultVideoType === 'guide';
  return {
    title: label,
    displayText: `${label} trong chủ đề "${topic}".`,
    narration: isGuide
      ? `Ở phần "${label}", bạn thực hiện lần lượt từng thao tác cơ bản liên quan đến ${topic}. Hãy quan sát kỹ vị trí các nút chính trên màn hình để áp dụng nhanh chóng và chính xác.`
      : `Tiếp theo, chúng ta cùng tìm hiểu "${label}" của chủ đề ${topic}. Đây là điểm quan trọng giúp ${audience} nắm rõ bản chất và dễ dàng liên hệ với thực tế.`,
    visualIdea: isGuide
      ? `Quay màn hình thao tác thật hoặc ảnh chụp rõ bước "${label}" cho ${topic}.`
      : `Hình ảnh minh họa trực quan cho ý "${label}" gắn với ${topic} (có thể dùng ảnh có sẵn hoặc trang chữ tự động).`,
    kind: isGuide ? 'screen' : 'title-card',
  };
}

/**
 * Bộ sinh kịch bản dự phòng offline 100% tiếng Việt (không cần Internet, không cần Ollama).
 */
export function generateScriptOffline(analysis) {
  const category = getCategoryById(analysis.categoryId);
  const labels = buildStepLabels(category, analysis.sceneCount);
  const secPerScene = Math.max(6, Math.min(35, Math.round(analysis.targetDurationSec / labels.length)));

  const scenes = labels.map((label, idx) => {
    const content = buildSceneContent(label, idx, labels.length, analysis);
    return {
      ...content,
      estimatedSeconds: secPerScene,
    };
  });

  return {
    title: analysis.topic,
    summary: `Kịch bản ${scenes.length} phần (${analysis.categoryName}) dành cho ${analysis.audience}, tổng thời lượng dự kiến khoảng ${secPerScene * scenes.length} giây.`,
    audience: analysis.audience,
    tone: analysis.tone,
    scenes,
  };
}

/**
 * Viết lại riêng 1 cảnh bằng bộ quy tắc offline với góc nhìn mới (không ảnh hưởng các cảnh khác).
 */
export function regenerateSceneOffline({ project, sceneIndex, instruction = '', variantSeed = 0 }) {
  const current = project.scenes[sceneIndex];
  const topic = project.prompt || project.name || 'chủ đề video';
  const customNote = String(instruction || '').trim();

  const angles = [
    {
      prefix: 'Điểm nhấn dễ nhớ',
      narration: `Một góc nhìn ngắn gọn hơn cho phần "${current.title}": khi tìm hiểu về ${topic}, điều quan trọng nhất là nắm chắc ý chính rồi áp dụng ngay vào tình huống quen thuộc hằng ngày.`,
      visual: `Ảnh minh họa cận cảnh hoặc biểu đồ ngắn gọn làm nổi bật ý "${current.title}".`,
    },
    {
      prefix: 'Minh họa thực tế',
      narration: `Để phần "${current.title}" sinh động hơn, hãy cùng liên hệ trực tiếp với thực tế xung quanh chủ đề ${topic}. Cách tiếp cận này giúp người xem dễ hiểu và nhớ lâu hơn.`,
      visual: `Hình ảnh ví dụ đời sống hoặc ảnh chụp màn hình thao tác thật cho phần "${current.title}".`,
    },
    {
      prefix: 'Tóm lược súc tích',
      narration: `Tóm gọn phần "${current.title}" của chủ đề ${topic}: chỉ cần tập trung vào đúng mục tiêu cốt lõi, loại bỏ chi tiết rườm rà để người xem nắm bắt ngay trong vài giây.`,
      visual: `Trang trình bày sạch sẽ với 2–3 gạch đầu dòng ngắn gọn cho "${current.title}".`,
    },
  ];

  const picked = angles[Math.abs(variantSeed) % angles.length];
  const narration = customNote
    ? `${picked.narration} (${customNote.slice(0, 120)}).`
    : picked.narration;

  return {
    title: current.title,
    displayText: customNote
      ? `${current.title} — ${customNote.slice(0, 100)}`
      : `${picked.prefix}: ${current.title}`,
    narration,
    visualIdea: customNote ? `Minh họa bám sát yêu cầu: ${customNote.slice(0, 120)}.` : picked.visual,
    estimatedSeconds: current.estimatedSeconds || 12,
  };
}
