import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PRODUCT_TEMPLATES } from './defaultScripts.mjs';
import {
  buildDraftSubtitles,
  getFfmpegPath,
  getFfprobePath,
  probeMedia,
  renderProjectToMp4,
  writeSubtitleFiles,
} from './renderVideo.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UI_DIR = path.join(__dirname, 'ui');
const WORKSPACE_ROOT = path.join(__dirname, 'workspace');
const PROJECTS_ROOT = path.join(WORKSPACE_ROOT, 'projects');
const TTS_SCRIPT = path.join(__dirname, 'tts.py');

const HOST = '127.0.0.1';
const PORT = 4321;

const ID_PATTERN = /^[a-z0-9][a-z0-9-_]{1,64}$/;
const FILE_NAME_PATTERN = /^[a-zA-Z0-9._-]{1,120}$/;
const ALLOWED_MEDIA_FOLDERS = new Set(['clips', 'audio', 'subtitles', 'exports']);

const exportJobs = new Map();

function isSafeId(value) {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function isSafeFileName(value) {
  return typeof value === 'string' && FILE_NAME_PATTERN.test(value) && !value.includes('..');
}

function resolveInside(rootDir, ...segments) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, ...segments);
  if (resolvedTarget !== resolvedRoot && !resolvedTarget.startsWith(resolvedRoot + path.sep)) {
    throw new Error('Đường dẫn không hợp lệ (ngoài thư mục cho phép).');
  }
  return resolvedTarget;
}

function slugifyId(text) {
  const ascii = (text || 'du-an')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Date.now().toString(36).slice(-4);
  return `${ascii || 'du-an'}-${suffix}`;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Dữ liệu gửi lên vượt quá giới hạn cho phép.');
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

async function readRawBody(req, maxBytes = 250 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Tệp tải lên vượt quá giới hạn 250 MB.');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.srt': 'text/plain; charset=utf-8',
    '.ass': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
  };
  return map[ext] || 'application/octet-stream';
}

function streamFileWithRange(req, res, filePath) {
  const stat = statSync(filePath);
  const contentType = getContentType(filePath);
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = Number.parseInt(parts[0], 10);
    const end = parts[1] ? Number.parseInt(parts[1], 10) : stat.size - 1;
    if (Number.isNaN(start) || start >= stat.size || end >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
    });
    createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Length': stat.size,
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  });
  createReadStream(filePath).pipe(res);
}

function runPythonCheck(args) {
  return new Promise((resolve) => {
    const child = spawn('python', args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => {
      stdout += c.toString();
    });
    child.stderr.on('data', (c) => {
      stderr += c.toString();
    });
    child.on('error', () => resolve({ ok: false, output: '' }));
    child.on('close', (code) =>
      resolve({ ok: code === 0, output: (stdout || stderr).trim() }),
    );
  });
}

async function checkDemoServerReachable() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const resp = await fetch('http://localhost:5173/demo/thuvien-qr', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    return resp.ok;
  } catch {
    return false;
  }
}

async function ensureProjectDirs(projectDir) {
  await fs.mkdir(path.join(projectDir, 'clips'), { recursive: true });
  await fs.mkdir(path.join(projectDir, 'audio'), { recursive: true });
  await fs.mkdir(path.join(projectDir, 'subtitles'), { recursive: true });
  await fs.mkdir(path.join(projectDir, 'exports'), { recursive: true });
}

async function loadProjectJson(projectId) {
  if (!isSafeId(projectId)) {
    throw new Error('Mã dự án không hợp lệ.');
  }
  const projectDir = resolveInside(PROJECTS_ROOT, projectId);
  const jsonPath = resolveInside(projectDir, 'project.json');
  const raw = await fs.readFile(jsonPath, 'utf8');
  const project = JSON.parse(raw);

  const exportDir = path.join(projectDir, 'exports');
  let exportsList = [];
  try {
    const files = await fs.readdir(exportDir);
    exportsList = files.filter((f) => f.endsWith('.mp4')).sort().reverse();
  } catch {
    exportsList = [];
  }

  return { project, projectDir, exportsList };
}

async function saveProjectJson(projectId, project) {
  if (!isSafeId(projectId)) {
    throw new Error('Mã dự án không hợp lệ.');
  }
  const projectDir = resolveInside(PROJECTS_ROOT, projectId);
  await ensureProjectDirs(projectDir);
  const updated = {
    ...project,
    id: projectId,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(
    resolveInside(projectDir, 'project.json'),
    JSON.stringify(updated, null, 2),
    'utf8',
  );
  return updated;
}

async function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method || 'GET';

  if (method === 'GET' && pathname === '/api/health') {
    const [pyVer, edgeVer, demoReachable] = await Promise.all([
      runPythonCheck(['--version']),
      runPythonCheck(['-m', 'edge_tts', '--version']),
      checkDemoServerReachable(),
    ]);

    return sendJson(res, 200, {
      ok: true,
      host: HOST,
      port: PORT,
      nodeVersion: process.version,
      ffmpegAvailable: Boolean(getFfmpegPath()),
      ffprobeAvailable: Boolean(getFfprobePath()),
      pythonAvailable: pyVer.ok,
      pythonVersion: pyVer.output,
      edgeTtsAvailable: edgeVer.ok,
      edgeTtsVersion: edgeVer.output,
      demoRoomReachable: demoReachable,
      demoRoomUrl: 'http://localhost:5173/demo/thuvien-qr',
    });
  }

  if (method === 'GET' && pathname === '/api/templates') {
    return sendJson(res, 200, { templates: PRODUCT_TEMPLATES });
  }

  if (method === 'GET' && pathname === '/api/projects') {
    await fs.mkdir(PROJECTS_ROOT, { recursive: true });
    const entries = await fs.readdir(PROJECTS_ROOT, { withFileTypes: true });
    const projects = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || !isSafeId(entry.name)) continue;
      try {
        const { project, exportsList } = await loadProjectJson(entry.name);
        projects.push({
          id: project.id,
          name: project.name,
          productName: project.productName,
          sceneCount: project.scenes?.length ?? 0,
          exportCount: exportsList.length,
          updatedAt: project.updatedAt,
        });
      } catch {
        // Bỏ qua thư mục hỏng
      }
    }
    projects.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    return sendJson(res, 200, { projects });
  }

  if (method === 'POST' && pathname === '/api/projects') {
    const body = await readJsonBody(req);
    const template =
      PRODUCT_TEMPLATES.find((t) => t.id === body.templateId) ?? PRODUCT_TEMPLATES[0];
    const name = (body.name || template.name).trim();
    const id = slugifyId(body.id || name);
    const now = new Date().toISOString();

    const newProject = {
      id,
      name,
      templateId: template.id,
      productName: template.productName,
      productUrl: template.productUrl,
      demoUrl: template.demoUrl,
      voice: 'vi-VN-HoaiMyNeural',
      speechRate: '+0%',
      bgmFile: null,
      bgmVolume: 0.14,
      burnSubtitles: true,
      createdAt: now,
      updatedAt: now,
      scenes: template.scenes.map((s) => ({
        ...s,
        clipFile: null,
        audioFile: null,
        audioDuration: null,
      })),
      subtitles: [],
    };

    const saved = await saveProjectJson(id, newProject);
    return sendJson(res, 201, { project: saved, exportsList: [] });
  }

  // Project-scoped routes
  const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)(?:\/(.*))?$/);
  if (!projectMatch) {
    return sendJson(res, 404, { error: 'Không tìm thấy API yêu cầu.' });
  }

  const projectId = decodeURIComponent(projectMatch[1]);
  const subPath = projectMatch[2] || '';

  if (!isSafeId(projectId)) {
    return sendJson(res, 400, { error: 'Mã dự án không hợp lệ.' });
  }

  if (method === 'GET' && subPath === '') {
    const { project, exportsList } = await loadProjectJson(projectId);
    return sendJson(res, 200, { project, exportsList });
  }

  if (method === 'PUT' && subPath === '') {
    const body = await readJsonBody(req);
    const { project: existing } = await loadProjectJson(projectId);
    const merged = {
      ...existing,
      ...body,
      id: projectId,
    };
    const saved = await saveProjectJson(projectId, merged);
    return sendJson(res, 200, { project: saved });
  }

  if (method === 'DELETE' && subPath === '') {
    const projectDir = resolveInside(PROJECTS_ROOT, projectId);
    await fs.rm(projectDir, { recursive: true, force: true });
    exportJobs.delete(projectId);
    return sendJson(res, 200, { ok: true });
  }

  // Scene media & TTS endpoints
  const sceneMatch = subPath.match(/^scenes\/([^/]+)\/(clip|audio|tts)$/);
  if (sceneMatch && method === 'POST') {
    const sceneId = decodeURIComponent(sceneMatch[1]);
    const action = sceneMatch[2];
    if (!isSafeId(sceneId)) {
      return sendJson(res, 400, { error: 'Mã cảnh không hợp lệ.' });
    }

    const { project, projectDir } = await loadProjectJson(projectId);
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) {
      return sendJson(res, 404, { error: 'Không tìm thấy cảnh yêu cầu.' });
    }

    if (action === 'clip') {
      const extHeader = String(req.headers['x-file-ext'] || '.webm').toLowerCase();
      const safeExt = extHeader === '.mp4' ? '.mp4' : '.webm';
      const rawBuffer = await readRawBody(req);
      if (rawBuffer.length === 0) {
        return sendJson(res, 400, { error: 'Tệp video rỗng.' });
      }
      const fileName = `${sceneId}${safeExt}`;
      const targetPath = resolveInside(projectDir, 'clips', fileName);
      await fs.writeFile(targetPath, rawBuffer);

      let clipDuration = null;
      try {
        const info = await probeMedia(targetPath);
        clipDuration = Number(info.duration.toFixed(2));
      } catch {
        clipDuration = null;
      }

      scene.clipFile = fileName;
      scene.clipDuration = clipDuration;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, scene });
    }

    if (action === 'audio') {
      const extHeader = String(req.headers['x-file-ext'] || '.mp3').toLowerCase();
      const allowedExt = new Set(['.mp3', '.wav', '.m4a', '.webm']);
      const safeExt = allowedExt.has(extHeader) ? extHeader : '.mp3';
      const rawBuffer = await readRawBody(req, 50 * 1024 * 1024);
      if (rawBuffer.length === 0) {
        return sendJson(res, 400, { error: 'Tệp âm thanh rỗng.' });
      }
      const fileName = `${sceneId}${safeExt}`;
      const targetPath = resolveInside(projectDir, 'audio', fileName);
      await fs.writeFile(targetPath, rawBuffer);

      let audioDuration = null;
      try {
        const info = await probeMedia(targetPath);
        audioDuration = Number(info.duration.toFixed(2));
      } catch {
        audioDuration = null;
      }

      scene.audioFile = fileName;
      scene.audioDuration = audioDuration;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, scene });
    }

    if (action === 'tts') {
      const body = await readJsonBody(req);
      const text = (body.text ?? scene.narration ?? '').trim();
      const voice =
        body.voice === 'vi-VN-NamMinhNeural' ? 'vi-VN-NamMinhNeural' : 'vi-VN-HoaiMyNeural';
      const rate = typeof body.rate === 'string' && /^[+-]\d{1,2}%$/.test(body.rate)
        ? body.rate
        : project.speechRate || '+0%';

      if (!text) {
        return sendJson(res, 400, { error: 'Lời thuyết minh không được để trống.' });
      }

      const fileName = `${sceneId}.mp3`;
      const targetPath = resolveInside(projectDir, 'audio', fileName);

      const ttsResult = await runPythonCheck([
        TTS_SCRIPT,
        '--text',
        text,
        '--voice',
        voice,
        '--rate',
        rate,
        '--output',
        targetPath,
      ]);

      if (!ttsResult.ok) {
        return sendJson(res, 502, {
          error:
            ttsResult.output ||
            'Không thể tạo giọng đọc AI lúc này. Bạn vẫn có thể thu âm trực tiếp hoặc tải file MP3/WAV lên thay thế.',
        });
      }

      let audioDuration = null;
      try {
        const info = await probeMedia(targetPath);
        audioDuration = Number(info.duration.toFixed(2));
      } catch {
        audioDuration = null;
      }

      scene.narration = text;
      scene.audioFile = fileName;
      scene.audioDuration = audioDuration;
      const saved = await saveProjectJson(projectId, project);
      return sendJson(res, 200, { project: saved, scene });
    }
  }

  // Upload BGM
  if (method === 'POST' && subPath === 'bgm') {
    const { project, projectDir } = await loadProjectJson(projectId);
    const extHeader = String(req.headers['x-file-ext'] || '.mp3').toLowerCase();
    const allowedExt = new Set(['.mp3', '.wav', '.m4a']);
    const safeExt = allowedExt.has(extHeader) ? extHeader : '.mp3';
    const rawBuffer = await readRawBody(req, 50 * 1024 * 1024);
    if (rawBuffer.length === 0) {
      return sendJson(res, 400, { error: 'Tệp nhạc nền rỗng.' });
    }
    const fileName = `bgm${safeExt}`;
    const targetPath = resolveInside(projectDir, 'audio', fileName);
    await fs.writeFile(targetPath, rawBuffer);
    project.bgmFile = fileName;
    const saved = await saveProjectJson(projectId, project);
    return sendJson(res, 200, { project: saved });
  }

  // Subtitles generate & save
  if (method === 'POST' && subPath === 'subtitles/generate') {
    const { project, projectDir } = await loadProjectJson(projectId);
    const cues = await buildDraftSubtitles(project, projectDir);
    await writeSubtitleFiles(projectDir, cues);
    project.subtitles = cues;
    const saved = await saveProjectJson(projectId, project);
    return sendJson(res, 200, { project: saved, subtitles: cues });
  }

  if (method === 'PUT' && subPath === 'subtitles') {
    const body = await readJsonBody(req);
    const cues = Array.isArray(body.subtitles) ? body.subtitles : [];
    const { project, projectDir } = await loadProjectJson(projectId);
    await writeSubtitleFiles(projectDir, cues);
    project.subtitles = cues;
    const saved = await saveProjectJson(projectId, project);
    return sendJson(res, 200, { project: saved, subtitles: cues });
  }

  // Export MP4
  if (method === 'POST' && subPath === 'export') {
    const existingJob = exportJobs.get(projectId);
    if (existingJob?.status === 'running') {
      return sendJson(res, 409, { error: 'Đang có tiến trình xuất video chạy cho dự án này.' });
    }

    const { project, projectDir } = await loadProjectJson(projectId);
    const job = {
      status: 'running',
      progress: 2,
      message: 'Đang khởi động tiến trình xuất video MP4...',
      outputFileName: null,
      probe: null,
      error: null,
    };
    exportJobs.set(projectId, job);

    renderProjectToMp4({
      project,
      projectDir,
      onProgress: (progress, message) => {
        job.progress = progress;
        job.message = message;
      },
    })
      .then((result) => {
        job.status = 'completed';
        job.progress = 100;
        job.message = `Hoàn tất xuất video: ${result.outputFileName}`;
        job.outputFileName = result.outputFileName;
        job.probe = result.probe;
      })
      .catch((err) => {
        job.status = 'failed';
        job.error = err?.message || 'Xuất video thất bại.';
        job.message = `Lỗi xuất video: ${job.error}`;
      });

    return sendJson(res, 202, { job });
  }

  if (method === 'GET' && subPath === 'export/status') {
    const job = exportJobs.get(projectId) || {
      status: 'idle',
      progress: 0,
      message: 'Sẵn sàng xuất video.',
      outputFileName: null,
      probe: null,
      error: null,
    };
    return sendJson(res, 200, { job });
  }

  // Stream project media files safely
  const mediaMatch = subPath.match(/^media\/([^/]+)\/([^/]+)$/);
  if (method === 'GET' && mediaMatch) {
    const folder = mediaMatch[1];
    const fileName = decodeURIComponent(mediaMatch[2]);
    if (!ALLOWED_MEDIA_FOLDERS.has(folder) || !isSafeFileName(fileName)) {
      return sendJson(res, 400, { error: 'Đường dẫn tệp media không hợp lệ.' });
    }
    const targetPath = resolveInside(PROJECTS_ROOT, projectId, folder, fileName);
    try {
      await fs.access(targetPath);
      streamFileWithRange(req, res, targetPath);
      return;
    } catch {
      return sendJson(res, 404, { error: 'Không tìm thấy tệp media.' });
    }
  }

  return sendJson(res, 404, { error: 'Không tìm thấy đường dẫn API.' });
}

async function handleStaticUi(req, res, url) {
  const rawPath = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  let targetPath;
  try {
    targetPath = resolveInside(UI_DIR, rawPath);
  } catch {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    await fs.access(targetPath);
    streamFileWithRange(req, res, targetPath);
  } catch {
    res.writeHead(404);
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      await handleStaticUi(req, res, url);
    }
  } catch (err) {
    sendJson(res, 500, {
      error: err?.message || 'Đã xảy ra lỗi nội bộ trong Video Studio.',
    });
  }
});

await fs.mkdir(PROJECTS_ROOT, { recursive: true });
server.listen(PORT, HOST, () => {
  console.log(`\n=============================================================`);
  console.log(`  VIDEO STUDIO CỤC BỘ – HỆ SINH THÁI PHẦN MỀM GIÁO DỤC PHAN HỢP`);
  console.log(`  Địa chỉ truy cập: http://localhost:${PORT}`);
  console.log(`  Ràng buộc an toàn: Chỉ lắng nghe nội bộ ${HOST}`);
  console.log(`  Nhấn Ctrl+C để dừng công cụ.`);
  console.log(`=============================================================\n`);
});
