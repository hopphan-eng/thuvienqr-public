const state = {
  templates: [],
  projects: [],
  project: null,
  exportsList: [],
  selectedSceneId: null,
  activeTab: 'scene',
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

function showAlert(message, type = 'info') {
  const box = $('alert-box');
  box.textContent = message;
  box.className = `alert alert-${type}`;
  box.classList.remove('hidden');
}

function hideAlert() {
  $('alert-box').classList.add('hidden');
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Lỗi máy chủ (HTTP ${res.status})`);
  }
  return data;
}

function getSelectedScene() {
  if (!state.project) return null;
  return (
    state.project.scenes.find((s) => s.id === state.selectedSceneId) ||
    state.project.scenes[0] ||
    null
  );
}

function mediaUrl(folder, fileName) {
  if (!state.project || !fileName) return '';
  return `/api/projects/${encodeURIComponent(state.project.id)}/media/${folder}/${encodeURIComponent(fileName)}?t=${Date.now()}`;
}

async function loadHealth() {
  try {
    const h = await apiJson('/api/health');
    const items = [
      `<span class="pill ${h.ffmpegAvailable ? 'pill-ok' : 'pill-warn'}">FFmpeg: ${h.ffmpegAvailable ? 'Sẵn sàng' : 'Thiếu'}</span>`,
      `<span class="pill ${h.ffprobeAvailable ? 'pill-ok' : 'pill-warn'}">FFprobe: ${h.ffprobeAvailable ? 'Sẵn sàng' : 'Thiếu'}</span>`,
      `<span class="pill ${h.pythonAvailable ? 'pill-ok' : 'pill-warn'}">Python: ${h.pythonAvailable ? h.pythonVersion : 'Chưa có'}</span>`,
      `<span class="pill ${h.edgeTtsAvailable ? 'pill-ok' : 'pill-warn'}">Edge TTS: ${h.edgeTtsAvailable ? 'Sẵn sàng' : 'Chưa cài (dùng thu âm/tải audio)'}</span>`,
      `<span class="pill ${h.demoRoomReachable ? 'pill-ok' : 'pill-warn'}">Phòng trải nghiệm (:5173): ${h.demoRoomReachable ? 'Đang chạy' : 'Chưa khởi động'}</span>`,
    ];
    $('health-items').innerHTML = items.join('');

    const hint = $('demo-room-hint');
    if (!h.demoRoomReachable) {
      hint.innerHTML =
        'Lưu ý: Phòng trải nghiệm tại <code>http://localhost:5173/demo/thuvien-qr</code> chưa chạy. Trước khi quay thao tác thật, hãy mở thêm 1 cửa sổ terminal khác và chạy <code>npm run dev</code>.';
      hint.classList.remove('hidden');
    } else {
      hint.classList.add('hidden');
    }
  } catch (err) {
    $('health-items').textContent = `Không kiểm tra được môi trường: ${err.message}`;
  }
}

async function loadTemplatesAndProjects() {
  const [{ templates }, { projects }] = await Promise.all([
    apiJson('/api/templates'),
    apiJson('/api/projects'),
  ]);
  state.templates = templates;
  state.projects = projects;

  const select = $('template-select');
  select.innerHTML = templates
    .map((t) => `<option value="${t.id}">${t.name}</option>`)
    .join('');

  renderProjectList();
}

function renderProjectList() {
  const container = $('project-list');
  if (state.projects.length === 0) {
    container.innerHTML =
      '<p class="muted">Chưa có dự án nào. Hãy bấm "+ Tạo dự án từ mẫu" ở trên.</p>';
    return;
  }

  container.innerHTML = state.projects
    .map((p) => {
      const isActive = state.project?.id === p.id;
      return `
        <button type="button" class="list-item ${isActive ? 'active' : ''}" data-project-id="${p.id}">
          <div class="list-item-title">${p.name}</div>
          <div class="list-item-meta">
            <span>${p.sceneCount} cảnh</span>
            <span>•</span>
            <span>${p.exportCount} MP4 đã xuất</span>
          </div>
        </button>
      `;
    })
    .join('');

  container.querySelectorAll('[data-project-id]').forEach((btn) => {
    btn.addEventListener('click', () => openProject(btn.dataset.projectId));
  });
}

async function openProject(projectId) {
  hideAlert();
  try {
    const data = await apiJson(`/api/projects/${encodeURIComponent(projectId)}`);
    state.project = data.project;
    state.exportsList = data.exportsList || [];
    state.selectedSceneId = state.project.scenes[0]?.id || null;

    $('empty-state').classList.add('hidden');
    $('project-workspace').classList.remove('hidden');
    $('scenes-card').classList.remove('hidden');

    renderProjectList();
    renderProjectHeader();
    renderSceneList();
    renderSelectedScene();
    renderSubtitlesTable();
    renderExportPanel();
    $('autosave-status').textContent = 'Đã tải dự án';
  } catch (err) {
    showAlert(`Không mở được dự án: ${err.message}`, 'error');
  }
}

function renderProjectHeader() {
  if (!state.project) return;
  $('project-name-input').value = state.project.name || '';
  $('voice-select').value = state.project.voice || 'vi-VN-HoaiMyNeural';
  $('rate-select').value = state.project.speechRate || '+0%';
  $('project-burn-subtitles').checked = state.project.burnSubtitles !== false;

  const volPct = Math.round((state.project.bgmVolume ?? 0.14) * 100);
  $('bgm-volume-range').value = String(volPct);
  $('bgm-volume-label').textContent = `${volPct}%`;
  $('bgm-status').textContent = state.project.bgmFile
    ? `Đang dùng nhạc nền: ${state.project.bgmFile}`
    : 'Chưa có nhạc nền.';
}

function renderSceneList() {
  if (!state.project) return;
  const container = $('scene-list');
  container.innerHTML = state.project.scenes
    .map((scene, idx) => {
      const isActive = scene.id === state.selectedSceneId;
      const clipTag = scene.clipFile
        ? '<span class="pill pill-ok">Có clip</span>'
        : scene.kind !== 'screen'
          ? '<span class="pill pill-blue">Slide tự tạo</span>'
          : '<span class="pill pill-neutral">Chưa quay</span>';
      const audioTag = scene.audioFile
        ? `<span class="pill pill-ok">Audio ${scene.audioDuration ? scene.audioDuration + 's' : ''}</span>`
        : '<span class="pill pill-warn">Chưa có giọng</span>';
      return `
        <button type="button" class="list-item ${isActive ? 'active' : ''}" data-scene-id="${scene.id}">
          <div class="list-item-title">${idx + 1}. ${scene.title}</div>
          <div class="list-item-meta">${clipTag}${audioTag}</div>
        </button>
      `;
    })
    .join('');

  container.querySelectorAll('[data-scene-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedSceneId = btn.dataset.sceneId;
      renderSceneList();
      renderSelectedScene();
    });
  });
}

function renderSelectedScene() {
  const scene = getSelectedScene();
  if (!scene) return;
  const idx = state.project.scenes.findIndex((s) => s.id === scene.id);

  $('scene-badge').textContent = `Cảnh ${idx + 1} / ${state.project.scenes.length} (${scene.id})`;
  $('scene-heading').textContent = scene.title;
  $('scene-title-input').value = scene.title || '';
  $('scene-kind-select').value = scene.kind || 'screen';
  $('scene-goal-input').value = scene.goal || '';
  $('scene-guide-input').value = scene.recordingGuide || '';
  $('scene-narration-input').value = scene.narration || '';
  $('scene-use-clip-audio').checked = Boolean(scene.useClipAudio);

  // Clip preview
  const clipWrap = $('scene-clip-preview-wrap');
  const videoEl = $('scene-clip-video');
  if (scene.clipFile) {
    videoEl.src = mediaUrl('clips', scene.clipFile);
    $('scene-clip-meta').textContent = `Tệp clip: ${scene.clipFile}${scene.clipDuration ? ` • Thời lượng: ${scene.clipDuration} giây` : ''}`;
    clipWrap.classList.remove('hidden');
  } else {
    videoEl.removeAttribute('src');
    clipWrap.classList.add('hidden');
  }

  // Audio preview
  const audioWrap = $('audio-preview-wrap');
  const audioEl = $('scene-audio-player');
  if (scene.audioFile) {
    audioEl.src = mediaUrl('audio', scene.audioFile);
    $('scene-audio-meta').textContent = `Tệp âm thanh: ${scene.audioFile}${scene.audioDuration ? ` • Thời lượng: ${scene.audioDuration} giây` : ''}`;
    audioWrap.classList.remove('hidden');
  } else {
    audioEl.removeAttribute('src');
    audioWrap.classList.add('hidden');
  }

  // Live subtitle preview on scene video
  const subOverlay = $('scene-subtitle-preview');
  const sceneCue = (state.project.subtitles || []).find((c) => c.sceneId === scene.id);
  if (sceneCue) {
    subOverlay.textContent = sceneCue.text;
    subOverlay.classList.remove('hidden');
  } else if (scene.narration) {
    subOverlay.textContent = scene.narration.slice(0, 86);
    subOverlay.classList.remove('hidden');
  } else {
    subOverlay.classList.add('hidden');
  }
}

function scheduleAutoSave() {
  if (!state.project) return;
  $('autosave-status').textContent = 'Đang lưu...';
  clearTimeout(state.autoSaveTimer);
  state.autoSaveTimer = setTimeout(() => saveProjectNow(true), 650);
}

async function saveProjectNow(silent = false) {
  if (!state.project) return;
  try {
    const { project } = await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}`, {
      method: 'PUT',
      body: JSON.stringify(state.project),
    });
    state.project = project;
    $('autosave-status').textContent = `Đã lưu lúc ${new Date().toLocaleTimeString('vi-VN')}`;
    await loadTemplatesAndProjects();
    if (!silent) showAlert('Đã lưu dự án thành công.', 'success');
  } catch (err) {
    $('autosave-status').textContent = 'Lỗi lưu dự án';
    showAlert(`Lỗi lưu dự án: ${err.message}`, 'error');
  }
}

function bindEditorInputs() {
  $('project-name-input').addEventListener('input', (e) => {
    if (!state.project) return;
    state.project.name = e.target.value;
    scheduleAutoSave();
  });

  const syncSceneField = (field, value) => {
    const scene = getSelectedScene();
    if (!scene) return;
    scene[field] = value;
    if (field === 'title') $('scene-heading').textContent = value;
    renderSceneList();
    scheduleAutoSave();
  };

  $('scene-title-input').addEventListener('input', (e) => syncSceneField('title', e.target.value));
  $('scene-kind-select').addEventListener('change', (e) => syncSceneField('kind', e.target.value));
  $('scene-goal-input').addEventListener('input', (e) => syncSceneField('goal', e.target.value));
  $('scene-guide-input').addEventListener('input', (e) =>
    syncSceneField('recordingGuide', e.target.value),
  );
  $('scene-narration-input').addEventListener('input', (e) =>
    syncSceneField('narration', e.target.value),
  );
  $('scene-use-clip-audio').addEventListener('change', (e) =>
    syncSceneField('useClipAudio', e.target.checked),
  );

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

  $('project-burn-subtitles').addEventListener('change', (e) => {
    if (!state.project) return;
    state.project.burnSubtitles = e.target.checked;
    scheduleAutoSave();
  });

  $('bgm-volume-range').addEventListener('input', (e) => {
    if (!state.project) return;
    const pct = Number(e.target.value);
    $('bgm-volume-label').textContent = `${pct}%`;
    state.project.bgmVolume = pct / 100;
    scheduleAutoSave();
  });
}

// Screen Recording
async function startScreenRecording() {
  const scene = getSelectedScene();
  if (!scene || !state.project) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    showAlert(
      'Trình duyệt hiện tại không hỗ trợ Screen Capture API. Bạn hãy dùng Chrome/Edge mới hoặc bấm "Tải clip MP4/WebM có sẵn".',
      'error',
    );
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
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
      setRecordingButtons('idle');
      const blob = new Blob(state.screenChunks, { type: 'video/webm' });
      if (blob.size === 0) return;

      $('rec-status').textContent = 'Đang lưu clip vừa quay...';
      try {
        const res = await fetch(
          `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/clip`,
          {
            method: 'POST',
            headers: { 'x-file-ext': '.webm' },
            body: blob,
          },
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Lỗi lưu clip');
        state.project = data.project;
        renderSceneList();
        renderSelectedScene();
        $('rec-status').textContent = `Đã lưu clip thành công cho ${scene.title}.`;
        showAlert(`Đã lưu clip quay màn hình cho cảnh "${scene.title}".`, 'success');
      } catch (err) {
        showAlert(`Không lưu được clip: ${err.message}`, 'error');
      }
    };

    stream.getVideoTracks()[0].addEventListener('ended', () => {
      if (recorder.state !== 'inactive') recorder.stop();
    });

    recorder.start(500);
    setRecordingButtons('recording');
    $('rec-status').textContent = `Đang ghi hình cho "${scene.title}"...`;
  } catch (err) {
    showAlert(
      `Bạn đã hủy hoặc từ chối quyền ghi hình (${err.message}). Bạn vẫn có thể sử dụng nút "Tải clip MP4/WebM có sẵn".`,
      'error',
    );
  }
}

function setRecordingButtons(mode) {
  $('btn-rec-start').disabled = mode !== 'idle';
  $('btn-rec-pause').disabled = mode !== 'recording';
  $('btn-rec-resume').disabled = mode !== 'paused';
  $('btn-rec-stop').disabled = mode === 'idle';
}

// Mic Recording
async function startMicRecording() {
  const scene = getSelectedScene();
  if (!scene || !state.project) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    showAlert('Trình duyệt không hỗ trợ thu âm micro. Hãy dùng nút "Tải file âm thanh".', 'error');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.micStream = stream;
    state.micChunks = [];
    const recorder = new MediaRecorder(stream);
    state.micRecorder = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) state.micChunks.push(ev.data);
    };
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      $('btn-mic-start').disabled = false;
      $('btn-mic-stop').disabled = true;
      const blob = new Blob(state.micChunks, { type: 'audio/webm' });
      if (blob.size === 0) return;

      const res = await fetch(
        `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/audio`,
        {
          method: 'POST',
          headers: { 'x-file-ext': '.webm' },
          body: blob,
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi lưu thu âm');
      state.project = data.project;
      renderSceneList();
      renderSelectedScene();
      showAlert(`Đã lưu file thu âm micro cho cảnh "${scene.title}".`, 'success');
    };

    recorder.start();
    $('btn-mic-start').disabled = true;
    $('btn-mic-stop').disabled = false;
    showAlert('Đang thu âm bằng micro... Bấm "Dừng & Lưu thu âm" khi đọc xong.', 'info');
  } catch (err) {
    showAlert(`Không mở được micro (${err.message}). Hãy tải file MP3/WAV/M4A thay thế.`, 'error');
  }
}

// Subtitles
function renderSubtitlesTable() {
  if (!state.project) return;
  const tbody = $('subtitle-tbody');
  const cues = state.project.subtitles || [];

  const dlWrap = $('subtitle-download-links');
  if (cues.length > 0) {
    dlWrap.innerHTML = `
      <a class="btn btn-sm btn-outline" href="${mediaUrl('subtitles', 'subtitles.srt')}" download="subtitles.srt">Tải file .SRT</a>
      <a class="btn btn-sm btn-outline" href="${mediaUrl('subtitles', 'subtitles.ass')}" download="subtitles.ass">Tải file .ASS</a>
    `;
    dlWrap.classList.remove('hidden');
  } else {
    dlWrap.classList.add('hidden');
  }

  if (cues.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="muted" style="text-align:center; padding: 20px;">Chưa có phụ đề. Bấm "Tạo phụ đề nháp từ lời thuyết minh & âm thanh" ở trên.</td></tr>';
    return;
  }

  tbody.innerHTML = cues
    .map(
      (cue, idx) => `
      <tr data-cue-idx="${idx}">
        <td>${idx + 1}</td>
        <td><input type="number" step="0.1" min="0" class="input sub-start" value="${cue.start}" /></td>
        <td><input type="number" step="0.1" min="0" class="input sub-end" value="${cue.end}" /></td>
        <td><textarea rows="2" class="input sub-text">${cue.text}</textarea></td>
        <td><button type="button" class="btn btn-sm btn-danger-outline sub-del">Xóa</button></td>
      </tr>
    `,
    )
    .join('');

  tbody.querySelectorAll('tr[data-cue-idx]').forEach((row) => {
    const idx = Number(row.dataset.cueIdx);
    row.querySelector('.sub-start').addEventListener('input', (e) => {
      state.project.subtitles[idx].start = Number(e.target.value) || 0;
    });
    row.querySelector('.sub-end').addEventListener('input', (e) => {
      state.project.subtitles[idx].end = Number(e.target.value) || 0;
    });
    row.querySelector('.sub-text').addEventListener('input', (e) => {
      state.project.subtitles[idx].text = e.target.value;
    });
    row.querySelector('.sub-del').addEventListener('click', () => {
      state.project.subtitles.splice(idx, 1);
      renderSubtitlesTable();
    });
  });
}

function renderExportPanel() {
  const playerWrap = $('export-player-wrap');
  const listEl = $('export-files-list');
  if (!state.project || state.exportsList.length === 0) {
    playerWrap.classList.add('hidden');
    return;
  }

  const latest = state.exportsList[0];
  $('export-video-player').src = mediaUrl('exports', latest);
  listEl.innerHTML = state.exportsList
    .map(
      (file) => `
      <div class="btn-row">
        <span class="pill pill-ok">${file}</span>
        <a class="btn btn-sm btn-outline" href="${mediaUrl('exports', file)}" download="${file}">Tải về MP4</a>
      </div>
    `,
    )
    .join('');
  playerWrap.classList.remove('hidden');
}

function startPollingExport() {
  clearInterval(state.exportPollTimer);
  state.exportPollTimer = setInterval(async () => {
    if (!state.project) return;
    try {
      const { job } = await apiJson(
        `/api/projects/${encodeURIComponent(state.project.id)}/export/status`,
      );
      $('export-progress-wrap').classList.remove('hidden');
      $('export-progress-bar').style.width = `${job.progress || 0}%`;
      $('export-progress-text').textContent = `${job.progress || 0}% — ${job.message || ''}`;

      if (job.status === 'completed') {
        clearInterval(state.exportPollTimer);
        $('btn-export-mp4').disabled = false;
        showAlert(`Xuất video thành công: ${job.outputFileName}`, 'success');
        if (job.probe) {
          const mb = (job.probe.sizeBytes / (1024 * 1024)).toFixed(2);
          $('export-probe-box').innerHTML = `
            <strong>Thông số kiểm tra FFprobe:</strong>
            Độ phân giải: <strong>${job.probe.width}×${job.probe.height}</strong> •
            FPS: <strong>${job.probe.fps}</strong> •
            Video: <strong>${job.probe.videoCodec} (${job.probe.pixFmt})</strong> •
            Audio: <strong>${job.probe.audioCodec}</strong> •
            Thời lượng: <strong>${job.probe.duration.toFixed(1)}s</strong> •
            Dung lượng: <strong>${mb} MB</strong>
          `;
          $('export-probe-box').classList.remove('hidden');
        }
        await openProject(state.project.id);
        switchTab('export');
      } else if (job.status === 'failed') {
        clearInterval(state.exportPollTimer);
        $('btn-export-mp4').disabled = false;
        showAlert(`Xuất video thất bại: ${job.error || job.message}`, 'error');
      }
    } catch (err) {
      clearInterval(state.exportPollTimer);
      $('btn-export-mp4').disabled = false;
      showAlert(`Lỗi kiểm tra tiến trình: ${err.message}`, 'error');
    }
  }, 1200);
}

function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  $('tab-scene').classList.toggle('hidden', tabName !== 'scene');
  $('tab-subtitles').classList.toggle('hidden', tabName !== 'subtitles');
  $('tab-export').classList.toggle('hidden', tabName !== 'export');
}

function initEvents() {
  $('btn-toggle-guide').addEventListener('click', () => {
    $('guide-panel').classList.toggle('hidden');
  });
  $('btn-close-guide').addEventListener('click', () => {
    $('guide-panel').classList.add('hidden');
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $('btn-create-project').addEventListener('click', async () => {
    hideAlert();
    const templateId = $('template-select').value;
    const customName = $('new-project-name').value.trim();
    try {
      const { project } = await apiJson('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ templateId, name: customName || undefined }),
      });
      $('new-project-name').value = '';
      await loadTemplatesAndProjects();
      await openProject(project.id);
      showAlert(`Đã tạo dự án mới: "${project.name}".`, 'success');
    } catch (err) {
      showAlert(`Không tạo được dự án: ${err.message}`, 'error');
    }
  });

  $('btn-save-now').addEventListener('click', () => saveProjectNow(false));

  $('btn-delete-project').addEventListener('click', async () => {
    if (!state.project) return;
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa dự án "${state.project.name}" cùng toàn bộ clip, âm thanh và MP4 đã xuất không?`,
      )
    ) {
      return;
    }
    try {
      await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}`, { method: 'DELETE' });
      state.project = null;
      $('project-workspace').classList.add('hidden');
      $('scenes-card').classList.add('hidden');
      $('empty-state').classList.remove('hidden');
      await loadTemplatesAndProjects();
      showAlert('Đã xóa dự án.', 'info');
    } catch (err) {
      showAlert(`Lỗi xóa dự án: ${err.message}`, 'error');
    }
  });

  $('btn-add-scene').addEventListener('click', () => {
    if (!state.project) return;
    const nextNum = state.project.scenes.length + 1;
    const newScene = {
      id: `scene-${String(Date.now()).slice(-6)}`,
      title: `Cảnh bổ sung ${nextNum}`,
      kind: 'screen',
      goal: 'Mô tả mục tiêu cảnh mới.',
      recordingGuide: 'Hướng dẫn thao tác khi quay cảnh mới.',
      narration: '',
      estimatedSeconds: 10,
      useClipAudio: false,
      clipFile: null,
      audioFile: null,
      audioDuration: null,
    };
    state.project.scenes.push(newScene);
    state.selectedSceneId = newScene.id;
    renderSceneList();
    renderSelectedScene();
    scheduleAutoSave();
  });

  $('btn-delete-scene').addEventListener('click', () => {
    const scene = getSelectedScene();
    if (!scene || !state.project) return;
    if (state.project.scenes.length <= 1) {
      showAlert('Dự án cần có ít nhất 1 cảnh.', 'error');
      return;
    }
    if (!window.confirm(`Xác nhận xóa cảnh "${scene.title}"?`)) return;
    state.project.scenes = state.project.scenes.filter((s) => s.id !== scene.id);
    state.selectedSceneId = state.project.scenes[0]?.id || null;
    renderSceneList();
    renderSelectedScene();
    scheduleAutoSave();
  });

  // Screen recording controls
  $('btn-rec-start').addEventListener('click', startScreenRecording);
  $('btn-rec-pause').addEventListener('click', () => {
    if (state.screenRecorder?.state === 'recording') {
      state.screenRecorder.pause();
      setRecordingButtons('paused');
      $('rec-status').textContent = 'Đã tạm dừng ghi hình.';
    }
  });
  $('btn-rec-resume').addEventListener('click', () => {
    if (state.screenRecorder?.state === 'paused') {
      state.screenRecorder.resume();
      setRecordingButtons('recording');
      $('rec-status').textContent = 'Đang tiếp tục ghi hình...';
    }
  });
  $('btn-rec-stop').addEventListener('click', () => {
    if (state.screenRecorder && state.screenRecorder.state !== 'inactive') {
      state.screenRecorder.stop();
    }
  });

  // Upload clip
  $('input-upload-clip').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const scene = getSelectedScene();
    if (!file || !scene || !state.project) return;
    const ext = file.name.toLowerCase().endsWith('.mp4') ? '.mp4' : '.webm';
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/clip`,
        {
          method: 'POST',
          headers: { 'x-file-ext': ext },
          body: file,
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi tải clip');
      state.project = data.project;
      renderSceneList();
      renderSelectedScene();
      showAlert(`Đã tải lên clip "${file.name}" cho cảnh "${scene.title}".`, 'success');
    } catch (err) {
      showAlert(`Không tải được clip: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });

  // Generate AI TTS
  $('btn-generate-tts').addEventListener('click', async () => {
    const scene = getSelectedScene();
    if (!scene || !state.project) return;
    const btn = $('btn-generate-tts');
    btn.disabled = true;
    btn.textContent = 'Đang tạo giọng đọc AI...';
    try {
      const { project } = await apiJson(
        `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/tts`,
        {
          method: 'POST',
          body: JSON.stringify({
            text: $('scene-narration-input').value,
            voice: $('voice-select').value,
            rate: $('rate-select').value,
          }),
        },
      );
      state.project = project;
      renderSceneList();
      renderSelectedScene();
      showAlert(`Đã tạo giọng đọc AI tiếng Việt cho cảnh "${scene.title}".`, 'success');
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Tạo / Tạo lại giọng đọc AI';
    }
  });

  // Mic & Audio Upload
  $('btn-mic-start').addEventListener('click', startMicRecording);
  $('btn-mic-stop').addEventListener('click', () => {
    if (state.micRecorder && state.micRecorder.state !== 'inactive') {
      state.micRecorder.stop();
    }
  });

  $('input-upload-audio').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const scene = getSelectedScene();
    if (!file || !scene || !state.project) return;
    const lower = file.name.toLowerCase();
    const ext = lower.endsWith('.wav') ? '.wav' : lower.endsWith('.m4a') ? '.m4a' : '.mp3';
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(state.project.id)}/scenes/${encodeURIComponent(scene.id)}/audio`,
        {
          method: 'POST',
          headers: { 'x-file-ext': ext },
          body: file,
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi tải âm thanh');
      state.project = data.project;
      renderSceneList();
      renderSelectedScene();
      showAlert(`Đã tải lên âm thanh "${file.name}" cho cảnh "${scene.title}".`, 'success');
    } catch (err) {
      showAlert(`Không tải được âm thanh: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });

  // Upload BGM
  $('input-upload-bgm').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file || !state.project) return;
    const lower = file.name.toLowerCase();
    const ext = lower.endsWith('.wav') ? '.wav' : lower.endsWith('.m4a') ? '.m4a' : '.mp3';
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(state.project.id)}/bgm`, {
        method: 'POST',
        headers: { 'x-file-ext': ext },
        body: file,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi tải nhạc nền');
      state.project = data.project;
      renderProjectHeader();
      showAlert(`Đã tải nhạc nền "${file.name}".`, 'success');
    } catch (err) {
      showAlert(`Không tải được nhạc nền: ${err.message}`, 'error');
    } finally {
      e.target.value = '';
    }
  });

  // Subtitles actions
  $('btn-generate-subtitles').addEventListener('click', async () => {
    if (!state.project) return;
    await saveProjectNow(true);
    try {
      const { project } = await apiJson(
        `/api/projects/${encodeURIComponent(state.project.id)}/subtitles/generate`,
        { method: 'POST' },
      );
      state.project = project;
      renderSubtitlesTable();
      renderSelectedScene();
      showAlert(
        `Đã tạo ${project.subtitles.length} dòng phụ đề nháp (.SRT & .ASS). Hãy rà soát trước khi xuất video.`,
        'success',
      );
    } catch (err) {
      showAlert(`Lỗi tạo phụ đề: ${err.message}`, 'error');
    }
  });

  $('btn-add-subtitle').addEventListener('click', () => {
    if (!state.project) return;
    const cues = state.project.subtitles || [];
    const lastEnd = cues.length > 0 ? cues[cues.length - 1].end : 0;
    cues.push({
      id: `sub-${Date.now()}`,
      sceneId: state.selectedSceneId || '',
      start: Number(lastEnd.toFixed(1)),
      end: Number((lastEnd + 3).toFixed(1)),
      text: 'Nội dung phụ đề mới',
    });
    state.project.subtitles = cues;
    renderSubtitlesTable();
  });

  $('btn-save-subtitles').addEventListener('click', async () => {
    if (!state.project) return;
    try {
      const { project } = await apiJson(
        `/api/projects/${encodeURIComponent(state.project.id)}/subtitles`,
        {
          method: 'PUT',
          body: JSON.stringify({ subtitles: state.project.subtitles || [] }),
        },
      );
      state.project = project;
      renderSubtitlesTable();
      showAlert('Đã lưu phụ đề và cập nhật file .SRT, .ASS.', 'success');
    } catch (err) {
      showAlert(`Lỗi lưu phụ đề: ${err.message}`, 'error');
    }
  });

  // Export MP4
  $('btn-export-mp4').addEventListener('click', async () => {
    if (!state.project) return;
    await saveProjectNow(true);
    $('btn-export-mp4').disabled = true;
    $('export-probe-box').classList.add('hidden');
    try {
      await apiJson(`/api/projects/${encodeURIComponent(state.project.id)}/export`, {
        method: 'POST',
      });
      startPollingExport();
    } catch (err) {
      $('btn-export-mp4').disabled = false;
      showAlert(`Không bắt đầu được xuất video: ${err.message}`, 'error');
    }
  });
}

(async function boot() {
  bindEditorInputs();
  initEvents();
  await Promise.all([loadHealth(), loadTemplatesAndProjects()]);
})();
