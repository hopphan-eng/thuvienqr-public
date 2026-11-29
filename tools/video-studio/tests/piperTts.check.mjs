import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import test from 'node:test';
import { PIPER_CONFIG, resolveFfmpegBinaries } from '../config.mjs';
import { probeMedia } from '../renderVideo.mjs';
import { PiperWorkerManager } from '../tts/piperManager.mjs';

function detectMeanVolumeDb(ffmpegPath, filePath) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      ffmpegPath,
      ['-hide_banner', '-i', filePath, '-af', 'volumedetect', '-f', 'null', '-'],
      { windowsHide: true },
    );
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`volumedetect thất bại (mã ${code}): ${stderr}`));
        return;
      }
      const match = stderr.match(/mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
      if (!match) {
        reject(new Error(`Không đọc được mean_volume từ FFmpeg: ${stderr}`));
        return;
      }
      resolve(Number.parseFloat(match[1]));
    });
  });
}

test('PiperWorkerManager báo lỗi tiếng Việt rõ ràng và không tạo file rỗng khi thiếu model', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-piper-missing-'));
  const outputMp3 = path.join(tempDir, 'should-not-exist.mp3');
  const manager = new PiperWorkerManager({
    modelPath: path.join(tempDir, 'non-existent-model.onnx'),
    idleTimeoutMs: 5000,
  });

  try {
    assert.equal(manager.isModelAvailable(), false);
    await assert.rejects(
      () =>
        manager.synthesizeToMp3({
          text: 'Kiểm thử trường hợp thiếu tệp model.',
          rate: '+0%',
          outputMp3Path: outputMp3,
        }),
      /Chưa có tệp model Piper tiếng Việt/i,
    );
    assert.equal(existsSync(outputMp3), false, 'Không được tạo tệp MP3 rỗng khi thiếu model');
  } finally {
    manager.shutdown();
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
});

test(
  'Piper TTS tổng hợp tiếng Việt thật, kiểm tra ffprobe + âm lượng và không nạp lại model qua 3 yêu cầu liên tiếp',
  { skip: !existsSync(PIPER_CONFIG.modelPath) },
  async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vs-piper-real-'));
    const manager = new PiperWorkerManager({
      modelPath: PIPER_CONFIG.modelPath,
      idleTimeoutMs: 30000,
    });

    try {
      const { ffmpegPath } = await resolveFfmpegBinaries();
      const samples = [
        {
          file: path.join(tempDir, 'scene-1.mp3'),
          text: 'Xin chào quý thầy cô và các em học sinh đến với bài giảng trên PhanHop Edu.',
          rate: '+0%',
        },
        {
          file: path.join(tempDir, 'scene-2.mp3'),
          text: 'Hôm nay chúng ta cùng tìm hiểu về định lý Py-ta-go và cách áp dụng vào bài toán thực tế.',
          rate: '+10%',
        },
        {
          file: path.join(tempDir, 'scene-3.mp3'),
          text: 'Hãy ghi nhớ công thức bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông.',
          rate: '-5%',
        },
      ];

      const results = [];
      for (const sample of samples) {
        const res = await manager.synthesizeToMp3({
          text: sample.text,
          rate: sample.rate,
          outputMp3Path: sample.file,
        });
        results.push({ ...sample, ...res });
      }

      for (const item of results) {
        const st = await fs.stat(item.file);
        assert.ok(st.size > 2000, `Tệp MP3 phải có dung lượng thực tế (${st.size} bytes)`);
        assert.equal(item.workerLoadCount, 1, 'Model Piper chỉ được nạp 1 lần duy nhất cho nhiều yêu cầu liên tiếp');

        const info = await probeMedia(item.file);
        assert.equal(info.hasAudio, true, 'ffprobe phải xác nhận có luồng âm thanh');
        assert.equal(info.audioCodec, 'mp3', 'Codec đầu ra phải là mp3');
        assert.ok(info.duration > 1.0, `Thời lượng giọng đọc phải > 1 giây (${info.duration}s)`);

        const meanDb = await detectMeanVolumeDb(ffmpegPath, item.file);
        assert.ok(
          meanDb > -40 && meanDb < -1,
          `Âm lượng trung bình phải là tiếng nói rõ ràng (${meanDb} dB)`,
        );
      }

      const status = manager.getStatus();
      assert.equal(status.loadCount, 1, 'status.loadCount phải đúng bằng 1');
      assert.equal(status.workerRunning, true, 'Worker phải đang giữ model trong RAM');
    } finally {
      manager.shutdown();
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
  },
);
