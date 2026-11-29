FROM node:22-bookworm-slim

# Cài đặt FFmpeg, Python 3, pip, thư viện runtime ARM64/x86_64 cho ONNX/Piper, Piper TTS, edge-tts, curl và font tiếng Việt
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    python3-pip \
    libgomp1 \
    libatomic1 \
    fonts-noto-core \
    fonts-dejavu-core \
    curl \
    ca-certificates \
  && pip3 install --no-cache-dir --break-system-packages piper-tts edge-tts \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

# Tạo user không có quyền root
RUN groupadd --gid 1001 studio \
  && useradd --uid 1001 --gid studio --create-home --shell /bin/bash studio

WORKDIR /app

# Tạo thư mục workspace và thư mục chứa model Piper (gắn qua volume, KHÔNG tự tải model khi khởi chạy)
RUN mkdir -p /data/workspace /data/models \
  && chown -R studio:studio /data/workspace /data/models /app

# Cài đặt thư viện Node.js phục vụ lưu trữ Cloudflare R2 (AWS S3 SDK)
COPY --chown=studio:studio package.json package-lock.json ./
RUN npm ci --omit=dev && chown -R studio:studio /app/node_modules

# Chỉ sao chép đầy đủ mã nguồn runtime của Video Studio (không đưa workspace, media, .env hay bí mật vào image)
COPY --chown=studio:studio config.mjs defaultScripts.mjs renderVideo.mjs server.mjs tts.py tts_piper_worker.py THIRD_PARTY_NOTICES.md ./
COPY --chown=studio:studio ai ./ai
COPY --chown=studio:studio auth ./auth
COPY --chown=studio:studio middleware ./middleware
COPY --chown=studio:studio scripts ./scripts
COPY --chown=studio:studio storage ./storage
COPY --chown=studio:studio tts ./tts
COPY --chown=studio:studio ui ./ui

ENV NODE_ENV=production \
  DOCKER=true \
  HOST=0.0.0.0 \
  PORT=4321 \
  STORAGE_DRIVER=local \
  USE_SYSTEM_FFMPEG=true \
  PYTHON_BIN=python3 \
  TTS_DRIVER=piper \
  PIPER_MODEL_PATH=/data/models/vi_VN-vais1000-medium.onnx \
  PIPER_IDLE_TIMEOUT_MS=300000 \
  VIDEO_STUDIO_WORKSPACE_DIR=/data/workspace

USER studio

EXPOSE 4321

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -fsS "http://127.0.0.1:${PORT}/api/health" || exit 1

CMD ["node", "server.mjs"]
