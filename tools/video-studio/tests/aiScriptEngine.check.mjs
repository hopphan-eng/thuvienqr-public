import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { VIDEO_CATEGORIES } from '../ai/videoCategories.mjs';
import { analyzePrompt } from '../ai/promptAnalyzer.mjs';
import { extractJsonFromModelText, validateGeneratedScript } from '../ai/scriptValidator.mjs';
import { selectPreferredQwenModel } from '../ai/ollamaProvider.mjs';
import {
  getAiAssistantStatus,
  orchestrateScriptGeneration,
  orchestrateSingleSceneRegeneration,
} from '../ai/orchestrator.mjs';

function startMockOllamaServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

test('1. Thư viện 14 nhóm nhu cầu & phân tích prompt tiếng Việt tự nhiên', () => {
  assert.equal(VIDEO_CATEGORIES.length, 14);

  const a1 = analyzePrompt({
    prompt: 'Tạo video bài giảng 2 phút về Định lý Pythagore cho học sinh lớp 8 dễ hiểu',
  });
  assert.equal(a1.categoryId, 'lesson');
  assert.equal(a1.targetDurationSec, 120);
  assert.ok(a1.sceneCount >= 4 && a1.sceneCount <= 10);
  assert.match(a1.audience, /Học sinh/);

  const a2 = analyzePrompt({
    prompt: 'Làm clip ngắn 45 giây chia sẻ hành trình du lịch Đà Lạt cùng gia đình',
  });
  assert.equal(a2.categoryId, 'travel');
  assert.equal(a2.targetDurationSec, 45);
  assert.equal(a2.sceneCount, 4);
});

test('2. Kiểm soát JSON đầu ra: trích xuất, chuẩn hóa 4-10 cảnh và từ chối dữ liệu lỗi', () => {
  const fenced = '```json\n{"title":"Test","scenes":[]}\n```';
  assert.deepEqual(extractJsonFromModelText(fenced), { title: 'Test', scenes: [] });

  // Từ chối khi < 4 cảnh
  assert.throws(
    () =>
      validateGeneratedScript({
        title: 'Quá ít cảnh',
        scenes: [
          { title: 'C1', displayText: 'D1', narration: 'Lời thuyết minh mẫu đủ dài cho cảnh 1', visualIdea: 'Ảnh 1' },
        ],
      }),
    /tối thiểu 4 cảnh/,
  );

  // Từ chối khi JSON hỏng hoàn toàn
  assert.throws(() => extractJsonFromModelText('đây không phải json hợp lệ'));

  // Cân bằng tổng thời lượng <= 300s
  const valid = validateGeneratedScript({
    title: 'Bài giảng mẫu',
    scenes: Array.from({ length: 10 }, (_, i) => ({
      title: `Cảnh ${i + 1}`,
      displayText: `Nội dung ${i + 1}`,
      narration: `Lời thuyết minh tiếng Việt đầy đủ cho cảnh số ${i + 1}.`,
      visualIdea: `Ảnh minh họa ${i + 1}`,
      estimatedSeconds: 45,
    })),
  });
  assert.equal(valid.scenes.length, 10);
  assert.ok(valid.estimatedDurationSec <= 300);
});

test('3. Thứ tự ưu tiên tự động phát hiện model Qwen2.5 (7b -> 3b -> 1.5b, không tự tải)', () => {
  assert.equal(
    selectPreferredQwenModel(['llama3.2:latest', 'qwen2.5:1.5b', 'qwen2.5:7b', 'qwen2.5:3b']),
    'qwen2.5:7b',
  );
  assert.equal(
    selectPreferredQwenModel(['qwen2.5:1.5b', 'qwen2.5:3b']),
    'qwen2.5:3b',
  );
  assert.equal(
    selectPreferredQwenModel(['mistral:7b', 'qwen2.5:1.5b']),
    'qwen2.5:1.5b',
  );
  assert.equal(selectPreferredQwenModel(['llama3.2:3b', 'gemma2:2b']), null);
});

test('4. Sinh kịch bản offline hoàn toàn (không cần Ollama, không cần Internet)', async () => {
  const result = await orchestrateScriptGeneration({
    prompt: 'Tạo video 2 phút giới thiệu câu lạc bộ đọc sách cuối tuần cho học sinh',
    mode: 'auto',
    ollamaConfig: { baseUrl: 'http://127.0.0.1:1', healthTimeoutMs: 200 },
  });

  assert.equal(result.generationSource, 'offline-rules');
  assert.equal(result.modelUsed, null);
  assert.ok(result.scenes.length >= 4 && result.scenes.length <= 10);
  for (const s of result.scenes) {
    assert.ok(s.title.length >= 2);
    assert.ok(s.goal.length >= 2);
    assert.ok(s.narration.length >= 10);
    assert.ok(s.visualIdea.length >= 5);
    assert.equal(s.aiOrigin, 'offline-rules');
  }
});

test('5. Ollama (mock HTTP): sinh kịch bản thành công với Qwen2.5 và gắn nhãn ollama-ai', async () => {
  const mock = await startMockOllamaServer((req, res) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ models: [{ name: 'qwen2.5:3b' }, { name: 'qwen2.5:7b' }] }));
      return;
    }
    if (req.url === '/api/generate') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          response: JSON.stringify({
            title: 'Khám phá Hệ Mặt Trời',
            summary: 'Video khoa học ngắn gọn về 8 hành tinh.',
            scenes: [
              { title: 'Mở đầu', displayText: 'Hệ Mặt Trời kỳ thú', narration: 'Chào mừng các em đến với hành trình khám phá Hệ Mặt Trời.', visualIdea: 'Ảnh toàn cảnh Hệ Mặt Trời', estimatedSeconds: 12 },
              { title: 'Mặt Trời', displayText: 'Ngôi sao trung tâm', narration: 'Mặt Trời nằm ở trung tâm và cung cấp ánh sáng cho toàn bộ hành tinh.', visualIdea: 'Ảnh Mặt Trời rực rỡ', estimatedSeconds: 14 },
              { title: 'Các hành tinh đất đá', displayText: 'Sao Thủy, Kim, Trái Đất, Hỏa', narration: 'Bốn hành tinh gần Mặt Trời nhất có bề mặt đá rắn chắc, trong đó có Trái Đất.', visualIdea: 'Sơ đồ 4 hành tinh vòng trong', estimatedSeconds: 16 },
              { title: 'Tổng kết', displayText: 'Ghi nhớ kiến thức', narration: 'Cảm ơn các em đã cùng khám phá Hệ Mặt Trời trong bài học hôm nay.', visualIdea: 'Trang tổng kết PhanHop Edu', estimatedSeconds: 10 },
            ],
          }),
        }),
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });

  try {
    const status = await getAiAssistantStatus({ baseUrl: mock.baseUrl, healthTimeoutMs: 1000 });
    assert.equal(status.ollama.available, true);
    assert.equal(status.ollama.selectedModel, 'qwen2.5:7b');

    const result = await orchestrateScriptGeneration({
      prompt: 'Tạo video 1 phút khám phá Hệ Mặt Trời cho học sinh',
      ollamaConfig: { baseUrl: mock.baseUrl, healthTimeoutMs: 1000, generateTimeoutMs: 5000 },
    });
    assert.equal(result.generationSource, 'ollama-ai');
    assert.equal(result.modelUsed, 'qwen2.5:7b');
    assert.equal(result.fallbackUsed, false);
    assert.equal(result.scenes.length, 4);
    assert.equal(result.scenes[0].aiOrigin, 'ollama-ai');
  } finally {
    await mock.close();
  }
});

test('6. Ollama (mock HTTP): tự động fallback sang offline khi JSON lỗi hoặc timeout', async () => {
  const badJsonServer = await startMockOllamaServer((req, res) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ models: [{ name: 'qwen2.5:1.5b' }] }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ response: 'KHONG PHAI JSON HOP LE {{{' }));
  });

  const slowServer = await startMockOllamaServer((req, res) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ models: [{ name: 'qwen2.5:1.5b' }] }));
      return;
    }
    // Cố tình chậm hơn generateTimeoutMs
    setTimeout(() => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ response: '{}' }));
    }, 300);
  });

  try {
    const rBad = await orchestrateScriptGeneration({
      prompt: 'Tạo video 1 phút hướng dẫn phân loại rác tại trường học',
      ollamaConfig: { baseUrl: badJsonServer.baseUrl, healthTimeoutMs: 1000, generateTimeoutMs: 2000 },
    });
    assert.equal(rBad.generationSource, 'offline-rules');
    assert.equal(rBad.fallbackUsed, true);
    assert.ok(rBad.fallbackNotice);

    const rTimeout = await orchestrateScriptGeneration({
      prompt: 'Tạo video 1 phút hướng dẫn phân loại rác tại trường học',
      ollamaConfig: { baseUrl: slowServer.baseUrl, healthTimeoutMs: 1000, generateTimeoutMs: 40 },
    });
    assert.equal(rTimeout.generationSource, 'offline-rules');
    assert.equal(rTimeout.fallbackUsed, true);
    assert.match(rTimeout.fallbackNotice, /thời gian chờ/);
  } finally {
    await badJsonServer.close();
    await slowServer.close();
  }
});

test('7. Tạo lại riêng 1 cảnh: bảo toàn tuyệt đối các cảnh khác và giữ nguyên tệp media của cảnh đang sửa', async () => {
  const project = {
    id: 'test-proj',
    name: 'Bài giảng mẫu',
    prompt: 'Giới thiệu quang hợp ở thực vật',
    scenes: [
      { id: 'scene-01', title: 'Mở đầu', kind: 'title-card', goal: 'G1', narration: 'Lời cảnh 1 giữ nguyên hoàn toàn.', visualIdea: 'V1', clipFile: 'scene-01.png', audioFile: 'scene-01.mp3', audioDuration: 5.1, estimatedSeconds: 8 },
      { id: 'scene-02', title: 'Cơ chế quang hợp', kind: 'title-card', goal: 'G2 cũ', narration: 'Lời cảnh 2 cũ trước khi tạo lại.', visualIdea: 'V2 cũ', clipFile: 'scene-02.png', audioFile: 'scene-02.mp3', audioDuration: 6.2, estimatedSeconds: 12 },
      { id: 'scene-03', title: 'Kết thúc', kind: 'outro-card', goal: 'G3', narration: 'Lời cảnh 3 giữ nguyên hoàn toàn.', visualIdea: 'V3', clipFile: null, audioFile: null, audioDuration: null, estimatedSeconds: 8 },
    ],
  };

  const beforeScene1 = JSON.stringify(project.scenes[0]);
  const beforeScene3 = JSON.stringify(project.scenes[2]);

  const res = await orchestrateSingleSceneRegeneration({
    project,
    sceneIndex: 1,
    instruction: 'Viết ngắn gọn dễ nhớ cho học sinh lớp 6',
    mode: 'offline',
  });

  // Cảnh 2 được viết lại nhưng giữ nguyên id, clipFile, audioFile
  assert.equal(res.scene.id, 'scene-02');
  assert.equal(res.scene.clipFile, 'scene-02.png');
  assert.equal(res.scene.audioFile, 'scene-02.mp3');
  assert.equal(res.scene.audioDuration, 6.2);
  assert.notEqual(res.scene.narration, 'Lời cảnh 2 cũ trước khi tạo lại.');

  // Cảnh 1 và Cảnh 3 không hề bị thay đổi
  assert.equal(JSON.stringify(project.scenes[0]), beforeScene1);
  assert.equal(JSON.stringify(project.scenes[2]), beforeScene3);
});
