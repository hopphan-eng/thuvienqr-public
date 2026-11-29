const VIDEO_TYPE_META = {
  guide: {
    label: 'Video hướng dẫn',
    defaultName: 'Video hướng dẫn sử dụng phần mềm',
    step2Tip:
      'Bấm "Quay màn hình máy tính" để ghi thao tác thật, hoặc chọn ảnh chụp màn hình có sẵn cho từng phần.',
    sampleNarration:
      'Xin chào quý thầy cô. Trong phần này, chúng ta sẽ cùng xem từng bước thao tác trực tiếp trên màn hình rất nhanh gọn và dễ thực hiện.',
  },
  slideshow: {
    label: 'Video từ hình ảnh',
    defaultName: 'Video trình chiếu hình ảnh giáo dục',
    step2Tip:
      'Chọn hình ảnh có sẵn trên máy cho từng phần, sau đó dùng nút Lên / Xuống để sắp xếp thứ tự trình chiếu.',
    sampleNarration:
      'Mời quý thầy cô và các em học sinh cùng theo dõi những hình ảnh tiêu biểu được tổng hợp trong nội dung hôm nay.',
  },
  lesson: {
    label: 'Video bài giảng',
    defaultName: 'Video bài giảng điện tử',
    step2Tip:
      'Chia bài học thành từng phần nhỏ bên trái, nhập tiêu đề, nội dung tóm tắt và chèn hình minh họa cho từng phần.',
    sampleNarration:
      'Chào mừng các em đến với bài học hôm nay. Chúng ta hãy cùng tìm hiểu nội dung trọng tâm của phần này qua các ví dụ trực quan.',
  },
  intro: {
    label: 'Video giới thiệu',
    defaultName: 'Giới thiệu phần mềm giáo dục PhanHop Edu',
    step2Tip:
      'Chọn ảnh chụp giao diện phần mềm hoặc hoạt động trường học cho từng phần. Các phần mở đầu và kết thúc đã có trang chữ tự động.',
    sampleNarration:
      'PhanHop Edu mang đến giải pháp công nghệ giáo dục thiết thực, dễ sử dụng, đồng hành cùng thầy cô và nhà trường trên toàn quốc.',
  },
};

const THEME_PREVIEW_STYLES = {
  'blue-edu': { bg: '#eff6ff', accent: '#2563eb' },
  'emerald-fresh': { bg: '#ecfdf5', accent: '#059669' },
  'warm-amber': { bg: '#fffbeb', accent: '#d97706' },
  'slate-modern': { bg: '#f1f5f9', accent: '#1e293b' },
};

const state = {
  auth: {
    authMode: 'local',
    authenticated: true,
    googleOAuthConfigured: false,
    user: null,
  },
  view: 'home', // 'home' | 'wizard'
  step: 1,
  selectedVideoType: 'intro',
  aiCategories: [],
  selectedCategoryId: 'auto',
  aiStatus: null,
  templates: [],
  projects: [],
  project: null,
  exportsList: [],
  selectedSceneId: null,
  previewIndex: 0,
  autoSaveTimer: null,
  screenRecorder: null,
  screenChunks: [],
  screenStream: null,
  micRecorder: null,
  micChunks: [],
  micStream: null,
  exportPollTimer: null,
};

const $ = (id) => document.getElementById(id);

function isImageFileName(name) {
  return typeof name === 'string' && /\.(png|jpe?g|webp)$/i.test(name);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showAlert(message, type = 'info') {
  const box = $('alert-box');
  box.textContent = message;
  box.className = `alert alert-${type}`;
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideAlert() {
  $('alert-box').classList.add('hidden');
}

function friendlyErrorMessage(rawMessage) {
  const text = String(rawMessage || '').trim();
  if (!text) return 'Có sự cố xảy ra. Vui lòng thử lại sau ít giây.';
  if (/Failed to fetch|NetworkError/i.test(text)) {
    return 'Không kết nối được tới Video Studio trên máy. Vui lòng kiểm tra xem cửa sổ chạy Video Studio còn mở không.';
  }
  return text
    .replace(/FFmpeg|FFprobe/gi, 'bộ xử lý video')
    .replace(/Edge[\s-]?TTS/gi, 'dịch vụ giọng đọc tiếng Việt')
    .replace(/HTTP \d+/gi, 'lỗi kết nối');
}

const API_BASE_URL = (() => {
  const fromWindow =
    typeof window !== 'undefined' && typeof window.VIDEO_STUDIO_API_BASE_URL === 'string'
      ? window.VIDEO_STUDIO_API_BASE_URL
      : '';
  const fromQuery =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('apiBase') || ''
      : '';
  const raw = (fromWindow || fromQuery || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(raw) ? raw : '';
})();

function apiUrl(pathname) {
  return `${API_BASE_URL}${pathname}`;
}

async function apiJson(url, options = {}) {
  const res = await fetch(apiUrl(url), {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && state.auth.authMode === 'online') {
    state.auth.authenticated = false;
    state.auth.user = null;
    renderAuthUi(data.error || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại bằng Google.');
  }
  if (!res.ok) {
    throw new Error(friendlyErrorMessage(data.error || 'Không xử lý được yêu cầu.'));
  }
  return data;
}

function mediaUrl(folder, fileName) {
  if (!state.project || !fileName) return '';
  return apiUrl(`/api/projects/${encodeURIComponent(state.project.id)}/media/${folder}/${encodeURIComponent(fileName)}?t=${Date.now()}`);
}

function getSelectedScene() {
  if (!state.project || !Array.isArray(state.project.scenes)) return null;
  return (
    state.project.scenes.find((s) => s.id === state.selectedSceneId) ||
    state.project.scenes[0] ||
    null
  );
}

/* ==================== KIỂM TRA SẴN SÀNG THÂN THIỆN ==================== */
async function loadHealth() {
  const badge = $('system-ready-badge');
  try {
    const h = await apiJson('/api/health');
    if (h.ffmpegAvailable && h.edgeTtsAvailable) {
      badge.textContent = '✓ Sẵn sàng tạo video & giọng đọc tiếng Việt';
      badge.className = 'status-pill status-ok';
    } else if (h.ffmpegAvailable) {
      badge.textContent = '✓ Sẵn sàng tạo video (giọng đọc dùng thu âm hoặc tải file)';
      badge.className = 'status-pill pill-warn';
    } else {
      badge.textContent = 'Chưa đủ thành phần tạo video — vui lòng khởi động lại Video Studio';
      badge.className = 'status-pill pill-warn';
    }
  } catch {
    badge.textContent = 'Không kiểm tra được trạng thái hệ thống';
    badge.className = 'status-pill pill-warn';
  }
}

function originLabel(origin) {
  if (origin === 'ollama-ai') return 'AI cục bộ (Ollama)';
  if (origin === 'offline-rules') return 'Bộ gợi ý nhanh offline';
  if (origin === 'user-edited') return 'Bạn đã chỉnh sửa';
  return '';
}

async function loadAiStatus() {
  const badge = $('ai-engine-badge');
  try {
    const status = await apiJson('/api/ai/status');
    state.aiStatus = status;
    state.aiCategories = status.categories || [];
    badge.textContent = status.ollama?.available
      ? `✨ ${status.activeLabel}`
      : `⚡ ${status.activeLabel}`;
    badge.className = status.ollama?.available ? 'status-pill status-ok' : 'status-pill pill-blue';
    renderAiCategoryChips();
  } catch {
    badge.textContent = '⚡ Chế độ gợi ý nhanh offline';
    badge.className = 'status-pill pill-blue';
  }
}

function renderAiCategoryChips() {
  const container = $('ai-category-chips');
  if (!container || !state.aiCategories.length) return;

  container.innerHTML = state.aiCategories
    .map((cat) => {
      const active = state.selectedCategoryId === cat.id;
      return `<button type="button" class="cat-chip ${active ? 'active' : ''}" data-cat-id="${escapeHtml(cat.id)}" title="${escapeHtml(cat.shortDesc)}">${escapeHtml(cat.name)}</button>`;
    })
    .join('');

  container.querySelectorAll('[data-cat-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.catId;
      if (state.selectedCategoryId === id) {
        state.selectedCategoryId = 'auto';
        $('ai-selected-category-label').textContent = 'Tự động nhận diện';
      } else {
        state.selectedCategoryId = id;
        const picked = state.aiCategories.find((c) => c.id === id);
        $('ai-selected-category-label').textContent = picked ? picked.name : 'Tự động nhận diện';
        const promptInput = $('ai-prompt-input');
        if (picked?.defaultPrompt && !promptInput.value.trim()) {
          promptInput.value = picked.defaultPrompt;
        }
      }
      renderAiCategoryChips();
    });
  });
}

async function handleGenerateScriptFromPrompt() {
  const promptText = ($('ai-prompt-input').value || '').trim();
  if (promptText.length < 5) {
    showAlert('Bạn hãy mô tả ngắn gọn ý tưởng video muốn tạo (ít nhất 5 ký tự), hoặc bấm chọn 1 trong 14 nhóm gợi ý.', 'warn');
    $('ai-prompt-input').focus();
    return;
  }

  const targetDurationSec = Number($('ai-duration-select').value) || 120;
  const btn = $('btn-ai-generate-script');
  btn.disabled = true;
  btn.textContent = 'Đang phân tích & viết kịch bản...';
  showAlert('Đang tạo kịch bản và chia các phần cho video của bạn...', 'info');

  try {
    const script = await apiJson('/api/ai/generate-script', {
      method: 'POST',
      body: JSON.stringify({
        prompt: promptText,
        categoryId: state.selectedCategoryId || 'auto',
        targetDurationSec,
        mode: 'auto',
      }),
    });

    const created = await apiJson('/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: script.title,
        videoType: script.videoType || 'intro',
        videoCategory: script.categoryId,
        prompt: promptText,
        voice: script.analysis?.voice || 'vi-VN-HoaiMyNeural',
        generationSource: script.generationSource,
        presentationTheme: 'blue-edu',
        transitionEffect: 'fade',
        scenes: script.scenes,
      }),
    });

    state.project = created.project;
    state.exportsList = created.exportsList || [];
    state.selectedSceneId = state.project.scenes?.[0]?.id || null;
    state.previewIndex = 0;

    updateStep1Selection(state.project.videoType || 'intro');
    $('wizard-project-name').value = state.project.name || '';
    $('wizard-project-label').textContent = state.project.name || 'Dự án mới';
    $('autosave-status').textContent = 'Đã lưu';

    showWizardView(2);
    const noticeExtra = script.fallbackNotice ? ` (${script.fallbackNotice})` : '';
    showAlert(
      `Đã tạo xong kịch bản ${state.project.scenes.length} phần — ${script.sourceLabel}.${noticeExtra}`,
      'success',
    );
  } catch (err) {
    showAlert(`Không tạo được kịch bản: ${friendlyErrorMessage(err.message)}`, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '✨ Tạo kịch bản ngay';
  }
}

async function handleRegenerateSelectedScene() {
  const scene = getSelectedScene();
  if (!state.project || !scene) return;

  await saveProjectNow(true);
  const btn2 = $('btn-regen-scene-step2');
  const btn3 = $('btn-regen-scene-step3');
  if (btn2) btn2.disabled = true;
  if (btn3) btn3.disabled = true;
  showAlert(`Đang viết lại riêng "${scene.title}" (các phần khác được giữ nguyên)...`, 'info');

  try {
    const data = await apiJson(
      `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/regenerate`,
      {
        method: 'POST',
        body: JSON.stringify({ mode: 'auto' }),
      },
    );
    state.project = data.project;
    renderSceneLists();
    renderSelectedSceneStep2();
    renderSelectedSceneStep3();
    showAlert(
      `Đã tạo lại riêng phần "${data.scene.title}" (${data.sourceLabel}). Các phần khác không bị thay đổi.`,
      'success',
    );
  } catch (err) {
    showAlert(`Không tạo lại được phần này: ${friendlyErrorMessage(err.message)}`, 'error');
  } finally {
    if (btn2) btn2.disabled = false;
    if (btn3) btn3.disabled = false;
  }
}

/* ==================== CHUYỂN MÀN HÌNH & BƯỚC ==================== */
function showHomeView() {
  state.view = 'home';
  $('home-view').classList.remove('hidden');
  $('wizard-view').classList.add('hidden');
  $('autosave-status').classList.add('hidden');
  hideAlert();
  loadTemplatesAndProjects().catch(() => {});
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showWizardView(step = 1) {
  state.view = 'wizard';
  $('home-view').classList.add('hidden');
  $('wizard-view').classList.remove('hidden');
  $('autosave-status').classList.remove('hidden');
  goToStep(step);
}

function updateStep1Selection(videoType) {
  state.selectedVideoType = VIDEO_TYPE_META[videoType] ? videoType : 'intro';
  document.querySelectorAll('#step1-type-choices [data-choice-type]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.choiceType === state.selectedVideoType);
  });

  const meta = VIDEO_TYPE_META[state.selectedVideoType];
  if (!state.project) {
    $('wizard-project-name').value = meta.defaultName;
  }
  $('wizard-type-badge').textContent = meta.label;
  $('step2-guide-text').textContent = meta.step2Tip;
}

function goToStep(targetStep) {
  const stepNum = Math.min(7, Math.max(1, Number(targetStep) || 1));

  if (stepNum > 1 && !state.project) {
    showAlert('Vui lòng đặt tên video và nhấn "Tiếp tục sang Bước 2" để khởi tạo dự án trước.', 'warn');
    return;
  }

  state.step = stepNum;
  hideAlert();

  for (let i = 1; i <= 7; i += 1) {
    const panel = $(`step-panel-${i}`);
    if (panel) panel.classList.toggle('hidden', i !== stepNum);
  }

  document.querySelectorAll('#wizard-stepper .step-item').forEach((item) => {
    const num = Number(item.dataset.step);
    item.classList.toggle('active', num === stepNum);
    item.classList.toggle('done', num < stepNum && Boolean(state.project));
  });

  if (stepNum === 2) {
    renderSceneLists();
    renderSelectedSceneStep2();
  } else if (stepNum === 3) {
    renderSceneLists();
    renderSelectedSceneStep3();
  } else if (stepNum === 4) {
    renderStep4Controls();
    renderSubtitlesTable();
  } else if (stepNum === 5) {
    renderStep5Preview();
  } else if (stepNum === 7) {
    renderStep7Result();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==================== TẢI MẪU & DỰ ÁN ĐÃ LƯU ==================== */
async function loadTemplatesAndProjects() {
  const [{ templates }, { projects }] = await Promise.all([
    apiJson('/api/templates'),
    apiJson('/api/projects'),
  ]);
  state.templates = templates || [];
  state.projects = projects || [];

  const select = $('template-select');
  select.innerHTML = state.templates
    .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`)
    .join('');

  renderHomeProjectList();
}

function renderHomeProjectList() {
  const container = $('home-project-list');
  if (!state.projects.length) {
    container.innerHTML =
      '<p class="muted">Bạn chưa có dự án nào được lưu. Hãy chọn 1 trong 4 loại video ở trên và bấm <strong>Bắt đầu</strong>.</p>';
    return;
  }

  container.innerHTML = state.projects
    .map((p) => {
      const updated = p.updatedAt ? new Date(p.updatedAt).toLocaleString('vi-VN') : '';
      return `
        <div class="saved-project-card">
          <div>
            <div class="saved-project-title">${escapeHtml(p.name)}</div>
            <div class="saved-project-meta" style="margin-top: 6px;">
              <span>${p.sceneCount || 0} phần</span>
              <span>•</span>
              <span>${p.exportCount || 0} video MP4 đã tạo</span>
              ${updated ? `<span>• Lưu lúc ${escapeHtml(updated)}</span>` : ''}
            </div>
          </div>
          <button type="button" class="btn btn-outline btn-sm btn-open-saved" data-open-project="${escapeHtml(p.id)}">
            Mở dự án này →
          </button>
        </div>
      `;
    })
    .join('');

  container.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProject(btn.dataset.openProject));
  });
}

async function openProject(projectId, initialStep = 2) {
  hideAlert();
  try {
    const data = await apiJson(`/api/projects/${encodeURIComponent(projectId)}`);
    state.project = data.project;
    state.exportsList = data.exportsList || [];
    state.selectedSceneId = state.project.scenes?.[0]?.id || null;
    state.previewIndex = 0;

    updateStep1Selection(state.project.videoType || 'intro');
    $('wizard-project-name').value = state.project.name || '';
    $('wizard-project-label').textContent = state.project.name || 'Dự án của bạn';
    $('autosave-status').textContent = 'Đã lưu';

    showWizardView(initialStep);
  } catch (err) {
    showAlert(`Không mở được dự án: ${friendlyErrorMessage(err.message)}`, 'error');
  }
}

function scheduleAutoSave() {
  if (!state.project || state.ttsInFlight) return;
  $('autosave-status').textContent = 'Đang lưu...';
  clearTimeout(state.autoSaveTimer);
  state.autoSaveTimer = setTimeout(() => saveProjectNow(true), 700);
}

async function saveProjectNow(silent = false) {
  if (!state.project || state.ttsInFlight) return;
  clearTimeout(state.autoSaveTimer);
  try {
    const { project } = await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}`, {
      method: 'PUT',
      body: JSON.stringify(state.project),
    });
    state.project = project;
    $('wizard-project-label').textContent = project.name || 'Dự án của bạn';
    $('autosave-status').textContent = `Đã lưu lúc ${new Date().toLocaleTimeString('vi-VN')}`;
    if (!silent) showAlert('Đã lưu dự án thành công.', 'success');
  } catch (err) {
    $('autosave-status').textContent = 'Chưa lưu được';
    showAlert(`Không lưu được dự án: ${friendlyErrorMessage(err.message)}`, 'error');
  }
}

/* ==================== DANH SÁCH PHẦN (BƯỚC 2 & BƯỚC 3) ==================== */
function buildSceneListHtml() {
  if (!state.project) return '';
  return state.project.scenes
    .map((scene, idx) => {
      const active = scene.id === state.selectedSceneId;
      const visualTag = scene.clipFile
        ? isImageFileName(scene.clipFile)
          ? '<span class="pill pill-ok">Đã có ảnh</span>'
          : '<span class="pill pill-ok">Đã có video</span>'
        : '<span class="pill pill-blue">Trang chữ tự động</span>';
      const voiceTag = scene.audioFile
        ? `<span class="pill pill-ok">Có giọng đọc</span>`
        : '<span class="pill pill-neutral">Chưa có giọng</span>';
      return `
        <button type="button" class="list-item ${active ? 'active' : ''}" data-scene-id="${escapeHtml(scene.id)}">
          <div class="list-item-title">${idx + 1}. ${escapeHtml(scene.title || 'Phần chưa đặt tên')}</div>
          <div class="list-item-meta">${visualTag}${voiceTag}</div>
        </button>
      `;
    })
    .join('');
}

function renderSceneLists() {
  const html = buildSceneListHtml();
  ['scene-list', 'step3-scene-list'].forEach((listId) => {
    const el = $(listId);
    if (!el) return;
    el.innerHTML = html;
    el.querySelectorAll('[data-scene-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedSceneId = btn.dataset.sceneId;
        renderSceneLists();
        renderSelectedSceneStep2();
        renderSelectedSceneStep3();
      });
    });
  });
}

function renderSelectedSceneStep2() {
  const scene = getSelectedScene();
  if (!scene) return;
  const idx = state.project.scenes.findIndex((s) => s.id === scene.id);

  $('scene-badge').textContent = `Phần ${idx + 1} / ${state.project.scenes.length}`;
  const originBadge = $('scene-origin-badge');
  const oLabel = originLabel(scene.aiOrigin);
  if (oLabel) {
    originBadge.textContent = oLabel;
    originBadge.className = `pill ${scene.aiOrigin === 'ollama-ai' ? 'pill-ok' : 'pill-neutral'}`;
    originBadge.classList.remove('hidden');
  } else {
    originBadge.classList.add('hidden');
  }
  $('scene-heading').textContent = scene.title || `Phần ${idx + 1}`;
  $('scene-title-input').value = scene.title || '';
  $('scene-kind-select').value = scene.kind || 'screen';
  $('scene-goal-input').value = scene.goal || '';
  $('scene-visual-idea-input').value = scene.visualIdea || scene.recordingGuide || '';
  $('scene-use-clip-audio').checked = Boolean(scene.useClipAudio);

  $('btn-move-scene-up').disabled = idx <= 0;
  $('btn-move-scene-down').disabled = idx >= state.project.scenes.length - 1;

  const wrap = $('scene-media-preview-wrap');
  const imgEl = $('scene-image-preview');
  const vidEl = $('scene-clip-video');

  if (scene.clipFile && isImageFileName(scene.clipFile)) {
    imgEl.src = mediaUrl('clips', scene.clipFile);
    imgEl.classList.remove('hidden');
    vidEl.classList.add('hidden');
    vidEl.removeAttribute('src');
    $('scene-clip-meta').textContent = `Hình ảnh đã chọn: ${scene.clipFile}`;
    wrap.classList.remove('hidden');
  } else if (scene.clipFile) {
    vidEl.src = mediaUrl('clips', scene.clipFile);
    vidEl.classList.remove('hidden');
    imgEl.classList.add('hidden');
    imgEl.removeAttribute('src');
    $('scene-clip-meta').textContent = `Video đã lưu: ${scene.clipFile}${scene.clipDuration ? ` • Thời lượng ${scene.clipDuration} giây` : ''}`;
    wrap.classList.remove('hidden');
  } else {
    imgEl.classList.add('hidden');
    vidEl.classList.add('hidden');
    wrap.classList.add('hidden');
  }
}

function renderSelectedSceneStep3() {
  const scene = getSelectedScene();
  if (!scene) return;
  const idx = state.project.scenes.findIndex((s) => s.id === scene.id);

  $('step3-scene-badge').textContent = `Phần ${idx + 1} / ${state.project.scenes.length}`;
  $('step3-scene-heading').textContent = scene.title || `Phần ${idx + 1}`;
  $('scene-narration-input').value = scene.narration || '';
  $('voice-select').value = state.project.voice || 'vi-VN-HoaiMyNeural';
  $('rate-select').value = state.project.speechRate || '+0%';

  const audioWrap = $('audio-preview-wrap');
  const audioEl = $('scene-audio-player');
  if (scene.audioFile) {
    audioEl.src = mediaUrl('audio', scene.audioFile);
    $('scene-audio-meta').textContent = `Đã có giọng đọc${scene.audioDuration ? ` • Thời lượng khoảng ${scene.audioDuration} giây` : ''}. Bấm nút Phát ở trên để nghe thử.`;
    audioWrap.classList.remove('hidden');
  } else {
    audioEl.removeAttribute('src');
    audioWrap.classList.add('hidden');
  }
}

/* ==================== UPLOAD HÌNH ẢNH / CLIP / QUAY MÀN HÌNH ==================== */
async function uploadSceneMedia(file) {
  const scene = getSelectedScene();
  if (!state.project || !scene || !file) return;

  const lower = file.name.toLowerCase();
  const extMatch = lower.match(/\.(mp4|webm|png|jpg|jpeg|webp)$/);
  if (!extMatch) {
    showAlert('Định dạng tệp chưa hỗ trợ. Vui lòng chọn ảnh PNG/JPG/WebP hoặc video MP4/WebM.', 'warn');
    return;
  }

  const ext = `.${extMatch[1]}`;
  showAlert('Đang tải tệp lên dự án...', 'info');
  try {
    const res = await fetch(
      apiUrl(`/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/clip`),
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-file-ext': ext,
        },
        body: file,
      },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(friendlyErrorMessage(data.error));

    state.project = data.project;
    renderSceneLists();
    renderSelectedSceneStep2();
    showAlert(
      isImageFileName(data.scene?.clipFile)
        ? 'Đã thêm hình ảnh cho phần này thành công!'
        : 'Đã lưu đoạn video cho phần này thành công!',
      'success',
    );
  } catch (err) {
    showAlert(`Không tải được tệp: ${friendlyErrorMessage(err.message)}`, 'error');
  }
}

async function startScreenRecording() {
  const scene = getSelectedScene();
  if (!state.project || !scene) return;
  if (!navigator.mediaDevices?.getDisplayMedia) {
    showAlert('Trình duyệt hiện tại không hỗ trợ quay màn hình. Bạn hãy dùng Chrome hoặc Edge trên máy tính.', 'warn');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 30 },
      audio: true,
    });

    state.screenStream = stream;
    state.screenChunks = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : 'video/webm';

    const recorder = new MediaRecorder(stream, { mimeType });
    state.screenRecorder = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) state.screenChunks.push(ev.data);
    };

    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(state.screenChunks, { type: 'video/webm' });
      $('rec-controls').classList.add('hidden');
      $('btn-rec-start').disabled = false;

      if (blob.size > 0) {
        const file = new File([blob], `${scene.id}.webm`, { type: 'video/webm' });
        await uploadSceneMedia(file);
      }
    };

    recorder.start(500);
    $('btn-rec-start').disabled = true;
    $('rec-controls').classList.remove('hidden');
    $('btn-rec-pause').disabled = false;
    $('btn-rec-resume').disabled = true;
    $('btn-rec-stop').disabled = false;
    $('rec-status').textContent = 'Đang quay màn hình... Hãy thực hiện thao tác trên màn hình rồi bấm "Dừng & Lưu".';
  } catch (err) {
    showAlert(
      err?.name === 'NotAllowedError'
        ? 'Bạn đã hủy chọn màn hình quay. Bấm lại "Quay màn hình máy tính" khi sẵn sàng.'
        : `Không bắt đầu quay màn hình được: ${friendlyErrorMessage(err.message)}`,
      'warn',
    );
  }
}

/* ==================== GIỌNG ĐỌC TIẾNG VIỆT, MICRO & AUDIO ==================== */
async function generateTtsForScene() {
  const scene = getSelectedScene();
  if (!state.project || !scene || state.ttsInFlight) return;

  const text = ($('scene-narration-input').value || '').trim();
  if (!text) {
    showAlert('Bạn chưa nhập lời thuyết minh cho phần này. Hãy gõ vài câu hoặc bấm "Chèn lời thuyết minh mẫu".', 'warn');
    $('scene-narration-input').focus();
    return;
  }

  clearTimeout(state.autoSaveTimer);
  state.ttsInFlight = true;

  const voice = $('voice-select').value;
  const rate = $('rate-select').value;
  state.project.voice = voice;
  state.project.speechRate = rate;
  scene.narration = text;

  const btn = $('btn-generate-tts');
  btn.disabled = true;
  btn.textContent = 'Đang tạo giọng đọc...';
  showAlert('Đang tạo giọng đọc tiếng Việt, vui lòng chờ vài giây...', 'info');

  try {
    const data = await apiJson(
      `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/tts`,
      {
        method: 'POST',
        body: JSON.stringify({ text, voice, rate }),
      },
    );
    state.project = data.project;
    renderSceneLists();
    renderSelectedSceneStep3();
    showAlert('Đã tạo giọng đọc tiếng Việt thành công! Bạn có thể bấm nút Phát để nghe thử ngay.', 'success');
  } catch (err) {
    showAlert(
      `${friendlyErrorMessage(err.message)} Mẹo khắc phục: Kiểm tra kết nối Internet hoặc dùng nút "Tự thu âm bằng micro" / "Tải file ghi âm có sẵn".`,
      'error',
    );
  } finally {
    state.ttsInFlight = false;
    btn.disabled = false;
    btn.textContent = '🔊 Tạo giọng đọc tiếng Việt';
  }
}

async function generateAllTtsForProject() {
  if (!state.project || state.ttsInFlight) return;

  clearTimeout(state.autoSaveTimer);
  await saveProjectNow(true);

  const voice = $('voice-select').value || state.project.voice || 'vi-VN-HoaiMyNeural';
  const rate = $('rate-select').value || state.project.speechRate || '+0%';
  const targets = (state.project.scenes || []).filter(
    (s) => typeof s.narration === 'string' && s.narration.trim().length > 0 && !s.audioFile,
  );

  if (targets.length === 0) {
    showAlert('Tất cả các phần có lời thuyết minh đều đã có giọng đọc hợp lệ.', 'info');
    return;
  }

  state.ttsInFlight = true;
  const btnAll = $('btn-generate-all-tts');
  const btnOne = $('btn-generate-tts');
  const statusEl = $('batch-tts-status');
  btnAll.disabled = true;
  btnOne.disabled = true;
  statusEl.classList.remove('hidden');

  let okCount = 0;
  const failures = [];

  try {
    for (let i = 0; i < targets.length; i += 1) {
      const s = targets[i];
      statusEl.textContent = `Đang tạo giọng đọc tiếng Việt (${i + 1}/${targets.length}): ${s.title}...`;
      try {
        const data = await apiJson(
          `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(s.id)}/tts`,
          {
            method: 'POST',
            body: JSON.stringify({ text: s.narration, voice, rate }),
          },
        );
        state.project = data.project;
        okCount += 1;
        renderSceneLists();
        renderSelectedSceneStep3();
      } catch (err) {
        failures.push(`"${s.title}": ${friendlyErrorMessage(err.message)}`);
      }
    }

    if (failures.length === 0) {
      statusEl.textContent = `✓ Đã tạo giọng đọc thành công cho ${okCount}/${targets.length} phần.`;
      showAlert(`Đã tạo giọng đọc tiếng Việt xong cho tất cả ${okCount} phần còn thiếu!`, 'success');
    } else {
      statusEl.textContent = `Hoàn tất ${okCount}/${targets.length} phần; lỗi ${failures.length} phần.`;
      showAlert(`Có ${failures.length} phần chưa tạo được giọng đọc: ${failures.join(' | ')}`, 'error');
    }
  } finally {
    state.ttsInFlight = false;
    btnAll.disabled = false;
    btnOne.disabled = false;
  }
}

async function uploadSceneAudio(file) {
  const scene = getSelectedScene();
  if (!state.project || !scene || !file) return;
  const extMatch = file.name.toLowerCase().match(/\.(mp3|wav|m4a|webm)$/);
  const ext = extMatch ? `.${extMatch[1]}` : '.mp3';

  showAlert('Đang lưu tệp ghi âm...', 'info');
  try {
    const res = await fetch(
      apiUrl(`/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/audio`),
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/octet-stream', 'x-file-ext': ext },
        body: file,
      },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(friendlyErrorMessage(data.error));
    state.project = data.project;
    renderSceneLists();
    renderSelectedSceneStep3();
    showAlert('Đã lưu giọng đọc cho phần này thành công!', 'success');
  } catch (err) {
    showAlert(`Không lưu được tệp ghi âm: ${friendlyErrorMessage(err.message)}`, 'error');
  }
}

async function startMicRecording() {
  const scene = getSelectedScene();
  if (!state.project || !scene) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    showAlert('Trình duyệt không hỗ trợ thu âm micro. Bạn hãy tải file ghi âm có sẵn.', 'warn');
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.micStream = stream;
    state.micChunks = [];
    const recorder = new MediaRecorder(stream);
    state.micRecorder = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) state.micChunks.push(e.data);
    };
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      $('btn-mic-start').disabled = false;
      $('btn-mic-stop').classList.add('hidden');
      $('btn-mic-stop').disabled = true;
      const blob = new Blob(state.micChunks, { type: 'audio/webm' });
      if (blob.size > 0) {
        await uploadSceneAudio(new File([blob], `${scene.id}.webm`, { type: 'audio/webm' }));
      }
    };

    recorder.start(300);
    $('btn-mic-start').disabled = true;
    $('btn-mic-stop').classList.remove('hidden');
    $('btn-mic-stop').disabled = false;
    showAlert('Đang thu âm bằng micro... Hãy đọc lời thuyết minh rồi bấm "Dừng & Lưu thu âm".', 'info');
  } catch {
    showAlert('Không mở được micro. Vui lòng cấp quyền micro cho trình duyệt hoặc tải file ghi âm có sẵn.', 'warn');
  }
}

/* ==================== BƯỚC 4: MẪU TRÌNH BÀY, NHẠC NỀN & PHỤ ĐỀ ==================== */
function renderStep4Controls() {
  if (!state.project) return;
  const activeTheme = state.project.presentationTheme || 'blue-edu';
  document.querySelectorAll('#theme-choices [data-theme]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === activeTheme);
  });

  $('transition-select').value = state.project.transitionEffect || 'fade';
  $('project-burn-subtitles').checked = state.project.burnSubtitles !== false;

  const volPct = Math.round((state.project.bgmVolume ?? 0.14) * 100);
  $('bgm-volume-range').value = String(volPct);
  $('bgm-volume-label').textContent = `${volPct}%`;
  $('bgm-status').textContent = state.project.bgmFile
    ? `Đang dùng nhạc nền: ${state.project.bgmFile}`
    : 'Chưa chọn nhạc nền.';
}

function renderSubtitlesTable() {
  const tbody = $('subtitle-tbody');
  const cues = state.project?.subtitles || [];
  if (!cues.length) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="muted" style="text-align:center;padding:16px;">Chưa có dòng phụ đề nào. Bấm <strong>Tạo phụ đề tự động</strong> ở trên để tạo nhanh từ lời thuyết minh.</td></tr>';
    return;
  }

  tbody.innerHTML = cues
    .map(
      (cue, idx) => `
      <tr data-sub-idx="${idx}">
        <td>${idx + 1}</td>
        <td><input type="number" step="0.1" min="0" value="${Number(cue.start || 0)}" data-sub-field="start" /></td>
        <td><input type="number" step="0.1" min="0" value="${Number(cue.end || 0)}" data-sub-field="end" /></td>
        <td><textarea rows="2" data-sub-field="text">${escapeHtml(cue.text || '')}</textarea></td>
        <td><button type="button" class="btn btn-danger-outline btn-sm" data-del-sub="${idx}">Xóa</button></td>
      </tr>
    `,
    )
    .join('');

  tbody.querySelectorAll('[data-sub-field]').forEach((input) => {
    input.addEventListener('change', (e) => {
      const tr = e.target.closest('tr');
      const idx = Number(tr.dataset.subIdx);
      const field = e.target.dataset.subField;
      if (!state.project.subtitles[idx]) return;
      state.project.subtitles[idx][field] =
        field === 'text' ? e.target.value : Number.parseFloat(e.target.value) || 0;
    });
  });

  tbody.querySelectorAll('[data-del-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delSub);
      state.project.subtitles.splice(idx, 1);
      renderSubtitlesTable();
    });
  });
}

/* ==================== BƯỚC 5: XEM TRƯỚC VIDEO ==================== */
function renderStep5Preview() {
  if (!state.project) return;
  const scenes = state.project.scenes || [];
  if (!scenes.length) return;

  state.previewIndex = Math.min(Math.max(0, state.previewIndex), scenes.length - 1);
  const scene = scenes[state.previewIndex];
  const theme = THEME_PREVIEW_STYLES[state.project.presentationTheme] || THEME_PREVIEW_STYLES['blue-edu'];

  // Checklist trạng thái dễ hiểu (không chặn tạo video)
  const withVisual = scenes.filter((s) => s.clipFile).length;
  const withVoice = scenes.filter((s) => s.audioFile).length;
  const hasSubs = (state.project.subtitles || []).length > 0;

  $('preview-checklist').innerHTML = [
    `<span class="pill pill-ok">Tổng cộng: ${scenes.length} phần</span>`,
    `<span class="pill ${withVisual > 0 ? 'pill-ok' : 'pill-blue'}">${withVisual} phần có hình/video (${scenes.length - withVisual} trang chữ tự động)</span>`,
    `<span class="pill ${withVoice > 0 ? 'pill-ok' : 'pill-warn'}">${withVoice}/${scenes.length} phần đã có giọng đọc</span>`,
    `<span class="pill ${hasSubs ? 'pill-ok' : 'pill-neutral'}">${hasSubs ? 'Đã có phụ đề tiếng Việt' : 'Phụ đề sẽ tự tạo khi xuất'}</span>`,
  ].join('');

  // Hiển thị khung xem trước
  const stage = $('preview-stage');
  const slideCard = $('preview-slide-card');
  const imgEl = $('preview-stage-img');
  const vidEl = $('preview-stage-video');
  const subEl = $('preview-stage-subtitle');
  const audioEl = $('preview-stage-audio');

  stage.style.background = theme.bg;
  slideCard.style.borderTopColor = theme.accent;

  if (scene.clipFile && isImageFileName(scene.clipFile)) {
    slideCard.classList.add('hidden');
    vidEl.classList.add('hidden');
    vidEl.removeAttribute('src');
    imgEl.src = mediaUrl('clips', scene.clipFile);
    imgEl.classList.remove('hidden');
  } else if (scene.clipFile) {
    slideCard.classList.add('hidden');
    imgEl.classList.add('hidden');
    vidEl.src = mediaUrl('clips', scene.clipFile);
    vidEl.classList.remove('hidden');
  } else {
    imgEl.classList.add('hidden');
    vidEl.classList.add('hidden');
    vidEl.removeAttribute('src');
    slideCard.classList.remove('hidden');
    $('preview-slide-title').textContent = scene.title || `Phần ${state.previewIndex + 1}`;
    $('preview-slide-body').textContent =
      scene.goal || scene.narration || 'Trang trình bày tự động của Video Studio – PhanHop Edu.';
  }

  const cue = (state.project.subtitles || []).find((c) => c.sceneId === scene.id);
  const subText = cue?.text || (scene.narration ? scene.narration.slice(0, 90) : '');
  if (state.project.burnSubtitles !== false && subText) {
    subEl.textContent = subText;
    subEl.classList.remove('hidden');
  } else {
    subEl.classList.add('hidden');
  }

  if (scene.audioFile) {
    audioEl.src = mediaUrl('audio', scene.audioFile);
    audioEl.classList.remove('hidden');
  } else {
    audioEl.removeAttribute('src');
    audioEl.classList.add('hidden');
  }

  $('preview-counter').textContent = `Phần ${state.previewIndex + 1} / ${scenes.length}: ${scene.title || ''}`;
  $('btn-preview-prev').disabled = state.previewIndex <= 0;
  $('btn-preview-next').disabled = state.previewIndex >= scenes.length - 1;

  const typeLabel = VIDEO_TYPE_META[state.project.videoType]?.label || 'Video giáo dục';
  $('preview-summary-list').innerHTML = `
    <li><strong>Tên video:</strong> ${escapeHtml(state.project.name)}</li>
    <li><strong>Loại video:</strong> ${escapeHtml(typeLabel)}</li>
    <li><strong>Số phần:</strong> ${scenes.length} phần</li>
    <li><strong>Phụ đề tiếng Việt:</strong> ${state.project.burnSubtitles !== false ? 'Có hiển thị trên video' : 'Không hiển thị'}</li>
    <li><strong>Nhạc nền:</strong> ${state.project.bgmFile ? escapeHtml(state.project.bgmFile) : 'Không dùng nhạc nền'}</li>
    <li><strong>Chế độ xuất:</strong> Miễn phí • MP4 Full HD (16:9)</li>
  `;
}

/* ==================== BƯỚC 6 & 7: TẠO VIDEO & TẢI MP4 ==================== */
async function startExportMp4() {
  if (!state.project) return;
  await saveProjectNow(true);

  const autoGenerateVoice = $('export-auto-voice') ? $('export-auto-voice').checked : true;
  const btn = $('btn-export-mp4');
  btn.disabled = true;
  btn.textContent = 'Đang tạo video...';
  $('export-progress-wrap').classList.remove('hidden');
  $('export-progress-bar').style.width = '5%';
  $('export-progress-text').textContent = autoGenerateVoice
    ? 'Đang kiểm tra và tự động tạo giọng đọc tiếng Việt cho các phần...'
    : 'Đang chuẩn bị ghép các phần thành video MP4...';

  try {
    await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}/export`, {
      method: 'POST',
      body: JSON.stringify({ autoGenerateVoice }),
    });

    clearInterval(state.exportPollTimer);
    state.exportPollTimer = setInterval(async () => {
      try {
        const { job } = await apiJson(
          `/api/projects/${encodeURIComponent(state.project.id)}/export/status`,
        );
        $('export-progress-bar').style.width = `${Math.max(5, job.progress || 0)}%`;
        $('export-progress-text').textContent = friendlyErrorMessage(job.message || 'Đang xử lý video...');

        if (job.status === 'completed') {
          clearInterval(state.exportPollTimer);
          btn.disabled = false;
          btn.textContent = '▶ Tạo video';

          const refreshed = await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}`);
          state.project = refreshed.project;
          state.exportsList = refreshed.exportsList || [];

          const summaryBox = $('export-summary-info');
          if (summaryBox && job.probe) {
            const durText = job.probe.duration ? `${job.probe.duration.toFixed(1)} giây` : '';
            const info = job.audioSummary || {
              voicedSceneCount: (state.project.scenes || []).filter((s) => Boolean(s.audioFile)).length,
              hasBgm: Boolean(state.project.bgmFile),
              hasClipAudio: (state.project.scenes || []).some((s) => s.clipFile && s.useClipAudio),
              hasRealAudio:
                (state.project.scenes || []).some((s) => Boolean(s.audioFile)) ||
                Boolean(state.project.bgmFile),
            };
            let audioText = 'Không có giọng thuyết minh (video im lặng)';
            if (info.hasRealAudio) {
              if (info.voicedSceneCount > 0 && info.hasBgm) {
                audioText = 'Có giọng thuyết minh & nhạc nền';
              } else if (info.voicedSceneCount > 0) {
                audioText = 'Có giọng thuyết minh tiếng Việt';
              } else if (info.hasBgm) {
                audioText = 'Chỉ có nhạc nền (chưa có giọng đọc)';
              } else if (info.hasClipAudio) {
                audioText = 'Chỉ có âm thanh gốc của video';
              }
            }
            summaryBox.textContent = `✓ Video MP4 Full HD (${job.probe.width || 1920}×${job.probe.height || 1080}) • Thời lượng ${durText} • ${audioText}`;
            summaryBox.classList.remove('hidden');
          }

          showAlert('Tạo video MP4 thành công! Bạn có thể xem lại và tải về máy ngay.', 'success');
          goToStep(7);
        } else if (job.status === 'failed') {
          clearInterval(state.exportPollTimer);
          btn.disabled = false;
          btn.textContent = '▶ Tạo video';
          showAlert(
            `Không tạo được video: ${friendlyErrorMessage(job.error)}. Vui lòng kiểm tra lại nội dung các phần rồi thử lại.`,
            'error',
          );
        }
      } catch {
        // Bỏ qua lỗi tạm khi đang chờ
      }
    }, 1000);
  } catch (err) {
    btn.disabled = false;
    btn.textContent = '▶ Tạo video';
    showAlert(`Không bắt đầu tạo video được: ${friendlyErrorMessage(err.message)}`, 'error');
  }
}

function renderStep7Result() {
  const emptyBox = $('step7-empty');
  const wrap = $('export-player-wrap');
  if (!state.project || !state.exportsList.length) {
    emptyBox.classList.remove('hidden');
    wrap.classList.add('hidden');
    return;
  }

  emptyBox.classList.add('hidden');
  wrap.classList.remove('hidden');

  const latest = state.exportsList[0];
  const latestUrl = mediaUrl('exports', latest);
  $('export-video-player').src = latestUrl;
  const dlBtn = $('btn-download-latest-mp4');
  dlBtn.href = latestUrl;
  dlBtn.download = latest;

  $('export-files-list').innerHTML = state.exportsList
    .map((file, i) => {
      const url = mediaUrl('exports', file);
      return `
        <div class="export-file-row">
          <span>${i === 0 ? '★ Bản mới nhất: ' : ''}${escapeHtml(file)}</span>
          <a class="btn btn-outline btn-sm" href="${url}" download="${escapeHtml(file)}">Tải về máy</a>
        </div>
      `;
    })
    .join('');
}

/* ==================== GẮN SỰ KIỆN ==================== */
function bindEvents() {
  // Điều hướng trên cùng
  $('btn-brand-home').addEventListener('click', showHomeView);
  $('btn-nav-home').addEventListener('click', showHomeView);
  $('btn-back-home').addEventListener('click', showHomeView);
  $('btn-step1-back').addEventListener('click', showHomeView);

  $('btn-nav-projects').addEventListener('click', () => {
    showHomeView();
    setTimeout(() => {
      $('saved-projects-section').scrollIntoView({ behavior: 'smooth' });
    }, 60);
  });

  $('btn-toggle-guide').addEventListener('click', () => {
    $('guide-panel').classList.toggle('hidden');
  });
  $('btn-close-guide').addEventListener('click', () => {
    $('guide-panel').classList.add('hidden');
  });

  $('btn-select-free-mode').addEventListener('click', () => {
    showAlert('Bạn đang sử dụng Chế độ miễn phí với đầy đủ tính năng cơ bản và xuất video MP4 Full HD.', 'success');
  });

  $('btn-refresh-projects').addEventListener('click', () => {
    loadTemplatesAndProjects().then(() => showAlert('Đã cập nhật danh sách dự án đã lưu.', 'info'));
  });

  // Trợ lý AI G10.1: Tạo kịch bản từ prompt & Tạo lại riêng 1 cảnh
  $('btn-ai-generate-script').addEventListener('click', handleGenerateScriptFromPrompt);
  $('btn-regen-scene-step2').addEventListener('click', handleRegenerateSelectedScene);
  $('btn-regen-scene-step3').addEventListener('click', handleRegenerateSelectedScene);

  // 4 nút "Bắt đầu" trên Trang chủ
  document.querySelectorAll('[data-start-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.project = null;
      state.exportsList = [];
      state.selectedSceneId = null;
      updateStep1Selection(btn.dataset.startType);
      $('wizard-project-label').textContent = 'Dự án mới';
      showWizardView(1);
    });
  });

  // Chọn loại video ở Bước 1
  document.querySelectorAll('#step1-type-choices [data-choice-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateStep1Selection(btn.dataset.choiceType);
      if (state.project) {
        state.project.videoType = state.selectedVideoType;
        scheduleAutoSave();
      }
    });
  });

  // Bước 1 -> Bước 2 (tạo dự án mới nếu chưa có, hoặc cập nhật tên nếu đã mở)
  $('btn-step1-next').addEventListener('click', async () => {
    const name = ($('wizard-project-name').value || '').trim();
    if (!name) {
      showAlert('Vui lòng nhập tên cho video của bạn trước khi tiếp tục.', 'warn');
      $('wizard-project-name').focus();
      return;
    }

    if (state.project) {
      state.project.name = name;
      state.project.videoType = state.selectedVideoType;
      await saveProjectNow(true);
      goToStep(2);
      return;
    }

    const templateId = $('template-select').value;
    try {
      showAlert('Đang khởi tạo dự án mới...', 'info');
      const data = await apiJson('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name,
          templateId,
          videoType: state.selectedVideoType,
          presentationTheme: 'blue-edu',
          transitionEffect: 'fade',
        }),
      });
      state.project = data.project;
      state.exportsList = data.exportsList || [];
      state.selectedSceneId = state.project.scenes?.[0]?.id || null;
      $('wizard-project-label').textContent = state.project.name;
      $('autosave-status').textContent = 'Đã lưu';
      goToStep(2);
    } catch (err) {
      showAlert(`Không tạo được dự án: ${friendlyErrorMessage(err.message)}`, 'error');
    }
  });

  // Thanh Stepper & nút chuyển bước
  document.querySelectorAll('#wizard-stepper .step-item button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stepNum = Number(btn.closest('.step-item').dataset.step);
      goToStep(stepNum);
    });
  });

  document.querySelectorAll('[data-goto-step]').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(Number(btn.dataset.gotoStep)));
  });

  $('btn-save-now').addEventListener('click', () => saveProjectNow(false));

  // Bước 2: Quản lý phần (thêm, xóa, đổi thứ tự, sửa nội dung)
  $('btn-add-scene').addEventListener('click', () => {
    if (!state.project) return;
    const nextNum = state.project.scenes.length + 1;
    const newScene = {
      id: `scene-${Date.now().toString(36)}`,
      title: `Phần ${nextNum}`,
      kind: state.selectedVideoType === 'lesson' ? 'title-card' : 'screen',
      goal: '',
      recordingGuide: '',
      narration: '',
      estimatedSeconds: 8,
      clipFile: null,
      audioFile: null,
      audioDuration: null,
    };
    state.project.scenes.push(newScene);
    state.selectedSceneId = newScene.id;
    renderSceneLists();
    renderSelectedSceneStep2();
    scheduleAutoSave();
  });

  $('btn-move-scene-up').addEventListener('click', () => {
    const scene = getSelectedScene();
    if (!scene) return;
    const idx = state.project.scenes.findIndex((s) => s.id === scene.id);
    if (idx <= 0) return;
    [state.project.scenes[idx - 1], state.project.scenes[idx]] = [
      state.project.scenes[idx],
      state.project.scenes[idx - 1],
    ];
    renderSceneLists();
    renderSelectedSceneStep2();
    scheduleAutoSave();
  });

  $('btn-move-scene-down').addEventListener('click', () => {
    const scene = getSelectedScene();
    if (!scene) return;
    const idx = state.project.scenes.findIndex((s) => s.id === scene.id);
    if (idx < 0 || idx >= state.project.scenes.length - 1) return;
    [state.project.scenes[idx], state.project.scenes[idx + 1]] = [
      state.project.scenes[idx + 1],
      state.project.scenes[idx],
    ];
    renderSceneLists();
    renderSelectedSceneStep2();
    scheduleAutoSave();
  });

  $('btn-delete-scene').addEventListener('click', () => {
    if (!state.project || state.project.scenes.length <= 1) {
      showAlert('Video cần có ít nhất 1 phần nội dung.', 'warn');
      return;
    }
    const scene = getSelectedScene();
    state.project.scenes = state.project.scenes.filter((s) => s.id !== scene.id);
    state.selectedSceneId = state.project.scenes[0]?.id || null;
    renderSceneLists();
    renderSelectedSceneStep2();
    scheduleAutoSave();
  });

  $('scene-title-input').addEventListener('input', (e) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene.title = e.target.value;
    $('scene-heading').textContent = scene.title || 'Phần nội dung';
    renderSceneLists();
    scheduleAutoSave();
  });

  $('scene-kind-select').addEventListener('change', (e) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene.kind = e.target.value;
    scheduleAutoSave();
  });

  $('scene-goal-input').addEventListener('input', (e) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene.goal = e.target.value;
    scene.aiOrigin = 'user-edited';
    scheduleAutoSave();
  });

  $('scene-visual-idea-input').addEventListener('input', (e) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene.visualIdea = e.target.value;
    scene.recordingGuide = e.target.value;
    scene.aiOrigin = 'user-edited';
    scheduleAutoSave();
  });

  $('scene-use-clip-audio').addEventListener('change', (e) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene.useClipAudio = e.target.checked;
    scheduleAutoSave();
  });

  $('input-upload-image').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) uploadSceneMedia(file);
    e.target.value = '';
  });

  $('input-upload-clip').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) uploadSceneMedia(file);
    e.target.value = '';
  });

  // Quay màn hình
  $('btn-rec-start').addEventListener('click', startScreenRecording);
  $('btn-rec-pause').addEventListener('click', () => {
    if (state.screenRecorder?.state === 'recording') {
      state.screenRecorder.pause();
      $('btn-rec-pause').disabled = true;
      $('btn-rec-resume').disabled = false;
      $('rec-status').textContent = 'Đã tạm dừng quay.';
    }
  });
  $('btn-rec-resume').addEventListener('click', () => {
    if (state.screenRecorder?.state === 'paused') {
      state.screenRecorder.resume();
      $('btn-rec-pause').disabled = false;
      $('btn-rec-resume').disabled = true;
      $('rec-status').textContent = 'Đang tiếp tục quay màn hình...';
    }
  });
  $('btn-rec-stop').addEventListener('click', () => {
    if (state.screenRecorder && state.screenRecorder.state !== 'inactive') {
      state.screenRecorder.stop();
    }
  });

  // Bước 3: Lời thuyết minh & Giọng đọc
  $('scene-narration-input').addEventListener('input', (e) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene.narration = e.target.value;
    scheduleAutoSave();
  });

  $('btn-insert-sample-narration').addEventListener('click', () => {
    const scene = getSelectedScene();
    if (!scene) return;
    const sample = VIDEO_TYPE_META[state.project?.videoType || 'intro']?.sampleNarration || '';
    scene.narration = sample;
    $('scene-narration-input').value = sample;
    scheduleAutoSave();
    showAlert('Đã chèn lời thuyết minh mẫu. Bạn có thể sửa lại theo ý mình rồi bấm "Tạo giọng đọc tiếng Việt".', 'info');
  });

  $('voice-select').addEventListener('change', (e) => {
    if (!state.project) return;
    state.project.voice = e.target.value;
    scheduleAutoSave();
  });

  $('rate-select').addEventListener('change', (e) => {
    if (!state.project) return;
    state.project.speechRate = e.target.value;
    scheduleAutoSave();
  });

  $('btn-generate-tts').addEventListener('click', generateTtsForScene);
  $('btn-generate-all-tts').addEventListener('click', generateAllTtsForProject);
  $('btn-mic-start').addEventListener('click', startMicRecording);
  $('btn-mic-stop').addEventListener('click', () => {
    if (state.micRecorder && state.micRecorder.state !== 'inactive') {
      state.micRecorder.stop();
    }
  });
  $('input-upload-audio').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) uploadSceneAudio(file);
    e.target.value = '';
  });

  // Bước 4: Mẫu trình bày, hiệu ứng, nhạc nền, phụ đề
  document.querySelectorAll('#theme-choices [data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.project) return;
      state.project.presentationTheme = btn.dataset.theme;
      renderStep4Controls();
      scheduleAutoSave();
    });
  });

  $('transition-select').addEventListener('change', (e) => {
    if (!state.project) return;
    state.project.transitionEffect = e.target.value;
    scheduleAutoSave();
  });

  $('bgm-volume-range').addEventListener('input', (e) => {
    if (!state.project) return;
    const pct = Number(e.target.value);
    $('bgm-volume-label').textContent = `${pct}%`;
    state.project.bgmVolume = Number((pct / 100).toFixed(2));
    scheduleAutoSave();
  });

  $('input-upload-bgm').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!state.project || !file) return;
    const extMatch = file.name.toLowerCase().match(/\.(mp3|wav|m4a)$/);
    const ext = extMatch ? `.${extMatch[1]}` : '.mp3';
    try {
      const res = await fetch(apiUrl(`/api/projects/${encodeURIComponent(state.project.id)}/bgm`), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/octet-stream', 'x-file-ext': ext },
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(friendlyErrorMessage(data.error));
      state.project = data.project;
      renderStep4Controls();
      showAlert('Đã thêm nhạc nền cho video thành công!', 'success');
    } catch (err) {
      showAlert(`Không tải được nhạc nền: ${friendlyErrorMessage(err.message)}`, 'error');
    }
  });

  $('project-burn-subtitles').addEventListener('change', (e) => {
    if (!state.project) return;
    state.project.burnSubtitles = e.target.checked;
    scheduleAutoSave();
  });

  $('btn-generate-subtitles').addEventListener('click', async () => {
    if (!state.project) return;
    await saveProjectNow(true);
    try {
      const data = await apiJson(
        `/api/projects/${encodeURIComponent(state.project.id)}/subtitles/generate`,
        { method: 'POST', body: JSON.stringify({}) },
      );
      state.project = data.project;
      renderSubtitlesTable();
      showAlert(`Đã tạo ${data.subtitles.length} dòng phụ đề tiếng Việt tự động.`, 'success');
    } catch (err) {
      showAlert(`Không tạo được phụ đề: ${friendlyErrorMessage(err.message)}`, 'error');
    }
  });

  $('btn-add-subtitle').addEventListener('click', () => {
    if (!state.project) return;
    const list = state.project.subtitles || [];
    const lastEnd = list.length ? Number(list[list.length - 1].end || 0) : 0;
    list.push({
      id: `sub-${Date.now().toString(36)}`,
      sceneId: state.selectedSceneId || state.project.scenes?.[0]?.id || 'scene-01',
      start: Number(lastEnd.toFixed(1)),
      end: Number((lastEnd + 3).toFixed(1)),
      text: 'Nhập nội dung phụ đề...',
    });
    state.project.subtitles = list;
    renderSubtitlesTable();
  });

  $('btn-save-subtitles').addEventListener('click', async () => {
    if (!state.project) return;
    try {
      const data = await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}/subtitles`, {
        method: 'PUT',
        body: JSON.stringify({ subtitles: state.project.subtitles || [] }),
      });
      state.project = data.project;
      showAlert('Đã lưu phụ đề tiếng Việt thành công!', 'success');
    } catch (err) {
      showAlert(`Không lưu được phụ đề: ${friendlyErrorMessage(err.message)}`, 'error');
    }
  });

  // Bước 5: Xem trước
  $('btn-preview-prev').addEventListener('click', () => {
    state.previewIndex = Math.max(0, state.previewIndex - 1);
    renderStep5Preview();
  });
  $('btn-preview-next').addEventListener('click', () => {
    state.previewIndex = Math.min((state.project?.scenes?.length || 1) - 1, state.previewIndex + 1);
    renderStep5Preview();
  });

  // Bước 6 & 7: Tạo video & Quản lý dự án
  $('btn-export-mp4').addEventListener('click', startExportMp4);
  $('btn-create-another').addEventListener('click', showHomeView);

  $('btn-delete-project').addEventListener('click', async () => {
    if (!state.project) return;
    if (!window.confirm(`Bạn có chắc muốn xóa dự án "${state.project.name}"?`)) return;
    try {
      await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}`, { method: 'DELETE' });
      state.project = null;
      state.exportsList = [];
      showHomeView();
      showAlert('Đã xóa dự án thành công.', 'info');
    } catch (err) {
      showAlert(`Không xóa được dự án: ${friendlyErrorMessage(err.message)}`, 'error');
    }
  });
}

/* ==================== XÁC THỰC CHẾ ĐỘ TRỰC TUYẾN (G11.5b.2) ==================== */
function getAuthErrorFromUrl() {
  const code = new URLSearchParams(window.location.search).get('authError');
  if (!code) return '';
  const map = {
    oauth_not_configured: 'Máy chủ chưa cấu hình Google OAuth 2.0. Vui lòng liên hệ quản trị viên.',
    invalid_state: 'Phiên xác thực Google không hợp lệ hoặc đã hết hạn. Vui lòng bấm đăng nhập lại.',
    account_locked: 'Tài khoản của bạn hiện đang bị tạm khóa. Vui lòng liên hệ quản trị viên PhanHop Edu.',
    google_verify_failed: 'Không thể xác minh tài khoản Google lúc này. Vui lòng thử lại sau ít giây.',
  };
  return map[code] || 'Đăng nhập Google không thành công. Vui lòng thử lại.';
}

function renderAuthUi(customNotice = '') {
  const gate = $('auth-gate');
  const homeView = $('home-view');
  const wizardView = $('wizard-view');
  const userBadge = $('auth-user-badge');
  const logoutBtn = $('btn-auth-logout');
  const noticeBox = $('auth-gate-notice');
  const loginBtn = $('btn-google-login');

  if (state.auth.authMode !== 'online') {
    gate.classList.add('hidden');
    userBadge.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    return;
  }

  loginBtn.href = apiUrl('/api/auth/google');

  if (state.auth.authenticated && state.auth.user) {
    gate.classList.add('hidden');
    homeView.classList.toggle('hidden', state.view !== 'home');
    wizardView.classList.toggle('hidden', state.view !== 'wizard');
    userBadge.textContent = state.auth.user.displayName || state.auth.user.email || 'Giáo viên';
    userBadge.title = state.auth.user.email || '';
    userBadge.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    return;
  }

  homeView.classList.add('hidden');
  wizardView.classList.add('hidden');
  userBadge.classList.add('hidden');
  logoutBtn.classList.add('hidden');
  gate.classList.remove('hidden');

  const msg =
    customNotice ||
    getAuthErrorFromUrl() ||
    (!state.auth.googleOAuthConfigured
      ? 'Máy chủ trực tuyến hiện chưa khai báo thông tin Google OAuth (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET). Vui lòng liên hệ quản trị viên.'
      : '');
  if (msg) {
    noticeBox.textContent = msg;
    noticeBox.classList.remove('hidden');
  } else {
    noticeBox.classList.add('hidden');
  }
  if (!state.auth.googleOAuthConfigured) {
    loginBtn.classList.add('hidden');
  } else {
    loginBtn.classList.remove('hidden');
  }
}

async function loadAuthState() {
  try {
    const res = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    state.auth = {
      authMode: data.authMode === 'online' ? 'online' : 'local',
      authenticated: Boolean(data.authenticated),
      googleOAuthConfigured: Boolean(data.googleOAuthConfigured),
      user: data.user || null,
    };
  } catch {
    state.auth = { authMode: 'local', authenticated: true, googleOAuthConfigured: false, user: null };
  }
  renderAuthUi();
}

async function handleLogout() {
  try {
    await fetch(apiUrl('/api/auth/logout'), { method: 'POST', credentials: 'include' });
  } catch {
    // bỏ qua lỗi mạng khi đăng xuất
  }
  state.auth.authenticated = false;
  state.auth.user = null;
  state.project = null;
  state.projects = [];
  state.exportsList = [];
  renderAuthUi('Bạn đã đăng xuất an toàn khỏi Video tạo bài giảng.');
}

async function init() {
  bindEvents();
  const logoutBtn = $('btn-auth-logout');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
  await loadAuthState();
  await Promise.all([loadHealth(), loadAiStatus()]);
  if (state.auth.authMode === 'local' || state.auth.authenticated) {
    await loadTemplatesAndProjects();
  }
}

init().catch((err) => {
  showAlert(`Không khởi tạo được Video Studio: ${friendlyErrorMessage(err.message)}`, 'error');
});
