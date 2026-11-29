#!/usr/bin/env bash
set -euo pipefail

# Kịch bản triển khai Video tạo bài giảng – PhanHop Edu trên Oracle Cloud Always Free (Ubuntu ARM64)
# Lưu ý bảo mật: KHÔNG truyền khóa bí mật qua đối số dòng lệnh hay hội thoại; nhập trực tiếp vào .env (chmod 600).

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DATA_ROOT="/srv/phanhop-video-studio"
MODELS_DIR="${DATA_ROOT}/models"
WORKSPACE_DIR="${DATA_ROOT}/workspace"
ENV_FILE="${DEPLOY_DIR}/.env"

echo "=== 1. Kiểm tra kiến trúc hệ thống ==="
ARCH="$(uname -m)"
echo "Kiến trúc CPU: ${ARCH}"

echo "=== 2. Cài đặt Docker & Docker Compose plugin (nếu chưa có) ==="
if ! command -v docker >/dev/null 2>&1; then
  sudo apt-get update
  sudo apt-get install -y ca-certificates curl gnupg
  sudo install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  sudo chmod a+r /etc/apt/keyrings/docker.gpg
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "${VERSION_CODENAME}") stable" | \
    sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
  sudo usermod -aG docker "$USER" || true
fi

echo "=== 3. Mở cổng 80 và 443 trên tường lửa Ubuntu/Oracle Cloud ==="
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT 2>/dev/null || true
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT 2>/dev/null || true
if command -v netfilter-persistent >/dev/null 2>&1; then
  sudo netfilter-persistent save || true
fi

echo "=== 4. Tạo thư mục dữ liệu & tải model Piper đã phê duyệt (vi_VN-vais1000-medium) ==="
sudo mkdir -p "${MODELS_DIR}" "${WORKSPACE_DIR}"
sudo chown -R 1001:1001 "${WORKSPACE_DIR}"

BASE_HF="https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium"
if [ ! -s "${MODELS_DIR}/vi_VN-vais1000-medium.onnx" ]; then
  sudo curl -fL "${BASE_HF}/vi_VN-vais1000-medium.onnx" -o "${MODELS_DIR}/vi_VN-vais1000-medium.onnx"
fi
if [ ! -s "${MODELS_DIR}/vi_VN-vais1000-medium.onnx.json" ]; then
  sudo curl -fL "${BASE_HF}/vi_VN-vais1000-medium.onnx.json" -o "${MODELS_DIR}/vi_VN-vais1000-medium.onnx.json"
fi
if [ ! -s "${MODELS_DIR}/MODEL_CARD.txt" ]; then
  sudo curl -fL "${BASE_HF}/MODEL_CARD" -o "${MODELS_DIR}/MODEL_CARD.txt"
fi
sudo chmod -R a+rX "${MODELS_DIR}"

echo "=== 5. Khởi tạo tệp cấu hình bảo mật .env (chmod 600) ==="
if [ ! -f "${ENV_FILE}" ]; then
  RAND_SECRET="$(openssl rand -hex 32)"
  cat > "${ENV_FILE}" <<EOF
# Tên miền HTTPS trỏ về IP máy chủ này (ví dụ: studio.phanhopedu.vn hoặc <ip>.sslip.io)
STUDIO_DOMAIN=

# Xác thực Online bằng Google OAuth 2.0
AUTH_MODE=online
AUTH_TOKEN_SECRET=${RAND_SECRET}
AUTH_TOKEN_ISSUER=phanhop-edu
AUTH_TOKEN_AUDIENCE=video-studio
SESSION_TTL_SEC=43200
ADMIN_EMAILS=

# Nhập trực tiếp thông tin từ Google Cloud Console (KHÔNG gửi qua chat)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=https://YOUR_STUDIO_DOMAIN/api/auth/google/callback

# CORS cho website PhanHop Edu & chính tên miền Video Studio
CORS_ALLOWED_ORIGINS=https://phanhopedu.vercel.app,https://YOUR_STUDIO_DOMAIN

# Lưu trữ riêng tư Cloudflare R2 (để trống nếu muốn thử nghiệm bước đầu bằng local)
STORAGE_DRIVER=r2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=
R2_REGION=auto

# Giới hạn tài nguyên & kiểm soát chi phí
VIDEO_STUDIO_MAX_PROJECTS_PER_USER=20
VIDEO_STUDIO_MAX_SCENES=15
VIDEO_STUDIO_MAX_DURATION_SEC=300
VIDEO_STUDIO_MAX_CLIP_MB=150
VIDEO_STUDIO_MAX_AUDIO_MB=30
VIDEO_STUDIO_MAX_PROJECT_MB=500
VIDEO_STUDIO_MAX_USER_MB=2048
VIDEO_STUDIO_TTL_DAYS=14
VIDEO_STUDIO_KEEP_SINGLE_EXPORT=true
VIDEO_STUDIO_MAX_CONCURRENT_RENDERS=1
VIDEO_STUDIO_MAX_RENDER_QUEUE=10
EOF
  chmod 600 "${ENV_FILE}"
  echo ""
  echo ">>> Đã tạo ${ENV_FILE} với khóa AUTH_TOKEN_SECRET ngẫu nhiên."
  echo ">>> Vui lòng mở file bằng lệnh: nano ${ENV_FILE}"
  echo ">>> Điền STUDIO_DOMAIN, ADMIN_EMAILS, GOOGLE_CLIENT_ID/SECRET/REDIRECT_URI, CORS_ALLOWED_ORIGINS và R2_* rồi chạy lại kịch bản này."
  exit 0
fi

echo "=== 6. Build & khởi chạy container Docker (Video Studio ARM64 + Caddy HTTPS) ==="
cd "${DEPLOY_DIR}"
sudo docker compose up -d --build
sudo docker compose ps
echo "=== Hoàn tất khởi chạy! Hãy kiểm tra bằng: node verify-online.mjs https://<STUDIO_DOMAIN> ==="
