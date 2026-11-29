import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import {
  LIMITS,
  PIPER_CONFIG,
  PYTHON_BIN,
  resolveFfmpegBinaries,
} from '../config.mjs';

function runFfmpegWavToMp3(ffmpegPath, wavPath, mp3Path, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      ffmpegPath,
      ['-y', '-i', wavPath, '-c:a', 'libmp3lame', '-b:a', '128k', mp3Path],
      { windowsHide: true },
    );
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill('SIGKILL');
        reject(new Error('Chuyển đổi WAV sang MP3 vượt quá thời gian cho phép.'));
      }
    }, timeoutMs);

    child.stderr.on('data', (c) => {
      stderr += c.toString();
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code === 0) resolve();
      else reject(new Error(stderr.trim() || `FFmpeg chuyển MP3 thất bại (mã ${code}).`));
    });
  });
}

/**
 * Quản lý duy nhất 1 tiến trình Piper TTS giữ sẵn model trong RAM.
 * - Không tự tải model khi khởi chạy.
 * - Xếp hàng tuần tự các yêu cầu để không nhân bản RAM hay xung đột.
 * - Tự giải phóng RAM sau thời gian rảnh (idleTimeoutMs).
 */
export class PiperWorkerManager {
  constructor({
    pythonBin = PYTHON_BIN,
    workerScript = PIPER_CONFIG.workerScript,
    modelPath = PIPER_CONFIG.modelPath,
    idleTimeoutMs = PIPER_CONFIG.idleTimeoutMs,
    requestTimeoutMs = LIMITS.ttsTimeoutMs,
  } = {}) {
    this.pythonBin = pythonBin;
    this.workerScript = workerScript;
    this.modelPath = modelPath;
    this.idleTimeoutMs = idleTimeoutMs;
    this.requestTimeoutMs = requestTimeoutMs;

    this.child = null;
    this.rl = null;
    this.readyPromise = null;
    this.idleTimer = null;
    this.loadCount = 0;
    this.lastLoadMs = null;
    this.reqSeq = 0;
    this.activeResolver = null;
    this.queueTail = Promise.resolve();
  }

  isModelAvailable() {
    return Boolean(this.modelPath && existsSync(this.modelPath));
  }

  getStatus() {
    return {
      modelAvailable: this.isModelAvailable(),
      modelPath: this.modelPath,
      workerRunning: Boolean(this.child && !this.child.killed && this.child.exitCode === null),
      loadCount: this.loadCount,
      lastLoadMs: this.lastLoadMs,
      attribution: 'Piper TTS (MIT) • VAIS-1000 Vietnamese Speech Synthesis Corpus (CC BY 4.0)',
    };
  }

  _resetIdleTimer() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (this.idleTimeoutMs > 0) {
      this.idleTimer = setTimeout(() => {
        this.shutdown();
      }, this.idleTimeoutMs);
      if (typeof this.idleTimer.unref === 'function') {
        this.idleTimer.unref();
      }
    }
  }

  shutdown() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }
    if (this.child && this.child.exitCode === null) {
      try {
        this.child.kill('SIGTERM');
      } catch {
        // bỏ qua
      }
    }
    this.child = null;
    this.readyPromise = null;
  }

  async _ensureWorkerReady() {
    if (!this.isModelAvailable()) {
      throw new Error(
        `Chưa có tệp model Piper tiếng Việt tại "${this.modelPath}". Hệ thống không tự tải model; vui lòng cấu hình PIPER_MODEL_PATH hợp lệ.`,
      );
    }

    if (this.readyPromise && this.child && this.child.exitCode === null) {
      return this.readyPromise;
    }

    this.shutdown();

    this.readyPromise = new Promise((resolve, reject) => {
      const child = spawn(this.pythonBin, [this.workerScript, '--model', this.modelPath], {
        windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      this.child = child;
      this.rl = readline.createInterface({ input: child.stdout });

      let readySettled = false;
      let stderrBuf = '';

      const startupTimer = setTimeout(() => {
        if (!readySettled) {
          readySettled = true;
          this.shutdown();
          reject(new Error('Khởi tạo Piper TTS worker vượt quá thời gian cho phép.'));
        }
      }, Math.max(this.requestTimeoutMs, 45000));

      child.stderr.on('data', (chunk) => {
        stderrBuf += chunk.toString();
      });

      child.on('error', (err) => {
        clearTimeout(startupTimer);
        if (!readySettled) {
          readySettled = true;
          reject(new Error(`Không khởi chạy được Piper TTS worker: ${err.message}`));
        } else if (this.activeResolver) {
          const { reject: rej } = this.activeResolver;
          this.activeResolver = null;
          rej(new Error(`Piper TTS worker gặp lỗi: ${err.message}`));
        }
        this.shutdown();
      });

      child.on('close', (code) => {
        clearTimeout(startupTimer);
        if (!readySettled) {
          readySettled = true;
          reject(
            new Error(
              stderrBuf.trim() || `Piper TTS worker dừng đột ngột khi khởi tạo (mã ${code}).`,
            ),
          );
        } else if (this.activeResolver) {
          const { reject: rej } = this.activeResolver;
          this.activeResolver = null;
          rej(new Error(stderrBuf.trim() || `Piper TTS worker dừng đột ngột (mã ${code}).`));
        }
        this.child = null;
        this.readyPromise = null;
      });

      this.rl.on('line', (line) => {
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          return;
        }

        if (!readySettled && Object.prototype.hasOwnProperty.call(msg, 'ready')) {
          clearTimeout(startupTimer);
          readySettled = true;
          if (msg.ready) {
            this.loadCount += 1;
            this.lastLoadMs = msg.loadMs ?? null;
            this._resetIdleTimer();
            resolve(msg);
          } else {
            this.shutdown();
            reject(new Error(msg.error || 'Không thể khởi tạo Piper TTS worker.'));
          }
          return;
        }

        if (this.activeResolver && msg.id === this.activeResolver.id) {
          const { resolve: res, reject: rej, timer } = this.activeResolver;
          clearTimeout(timer);
          this.activeResolver = null;
          this._resetIdleTimer();
          if (msg.ok) {
            res(msg);
          } else {
            rej(new Error(msg.error || 'Piper TTS tổng hợp thất bại.'));
          }
        }
      });
    });

    return this.readyPromise;
  }

  /**
   * Tổng hợp văn bản tiếng Việt sang MP3 (tuần tự hóa để không nhân bản RAM).
   */
  synthesizeToMp3({ text, rate = '+0%', outputMp3Path }) {
    const task = this.queueTail.then(() => this._runSingleSynthesis({ text, rate, outputMp3Path }));
    this.queueTail = task.catch(() => {});
    return task;
  }

  async _runSingleSynthesis({ text, rate, outputMp3Path }) {
    const cleanText = String(text || '').trim();
    if (!cleanText) {
      throw new Error('Lời thuyết minh không được để trống.');
    }

    await this._ensureWorkerReady();

    const tempWav = path.join(
      os.tmpdir(),
      `vs-piper-${Date.now()}-${Math.random().toString(36).slice(2)}.wav`,
    );

    try {
      this.reqSeq += 1;
      const reqId = `piper-${this.reqSeq}`;

      const synthMeta = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          if (this.activeResolver?.id === reqId) {
            this.activeResolver = null;
            this.shutdown();
            reject(new Error('Tạo giọng đọc Piper TTS vượt quá thời gian cho phép.'));
          }
        }, this.requestTimeoutMs);

        this.activeResolver = { id: reqId, resolve, reject, timer };
        this.child.stdin.write(
          `${JSON.stringify({ id: reqId, text: cleanText, outputWav: tempWav, rate })}\n`,
          'utf8',
        );
      });

      const { ffmpegPath } = await resolveFfmpegBinaries();
      await fs.mkdir(path.dirname(outputMp3Path), { recursive: true });
      await runFfmpegWavToMp3(ffmpegPath, tempWav, outputMp3Path, 30000);

      const st = await fs.stat(outputMp3Path);
      if (st.size <= 0) {
        await fs.rm(outputMp3Path, { force: true }).catch(() => {});
        throw new Error('Tệp MP3 chuyển đổi từ Piper bị rỗng.');
      }

      return {
        mp3Bytes: st.size,
        wavBytes: synthMeta.wavBytes,
        durationSec: synthMeta.durationSec,
        synthMs: synthMeta.synthMs,
        workerLoadCount: this.loadCount,
      };
    } finally {
      await fs.rm(tempWav, { force: true }).catch(() => {});
    }
  }
}

export const defaultPiperManager = new PiperWorkerManager();

process.on('exit', () => {
  defaultPiperManager.shutdown();
});
