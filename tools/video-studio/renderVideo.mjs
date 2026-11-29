import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  LIMITS,
  resolveFfmpegBinaries,
  resolveFontConfig,
} from './config.mjs';
import { OFFICIAL_OUTRO_INFO } from './defaultScripts.mjs';

export async function getFfmpegPath() {
  const { ffmpegPath } = await resolveFfmpegBinaries();
  return ffmpegPath;
}

export async function getFfprobePath() {
  const { ffprobePath } = await resolveFfmpegBinaries();
  return ffprobePath;
}

function runProcess(binary, args, timeoutMs = LIMITS.renderTimeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(binary, args, { windowsHide: true });
    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer =
      timeoutMs > 0
        ? setTimeout(() => {
            if (!settled) {
              settled = true;
              child.kill('SIGKILL');
              reject(new Error(`Tiến trình xử lý vượt quá thời gian cho phép (${Math.round(timeoutMs / 1000)}s).`));
            }
          }, timeoutMs)
        : null;

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (err) => {
      if (timer) clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(stderr.trim() || `Process exited with code ${code}`));
      }
    });
  });
}

export async function probeMedia(filePath) {
  const ffprobePath = await getFfprobePath();
  if (!ffprobePath) {
    throw new Error('Không tìm thấy FFprobe trong môi trường.');
  }

  const { stdout } = await runProcess(
    ffprobePath,
    [
      '-v',
      'error',
      '-print_format',
      'json',
      '-show_format',
      '-show_streams',
      filePath,
    ],
    20000,
  );

  const parsed = JSON.parse(stdout);
  const videoStream = parsed.streams?.find((s) => s.codec_type === 'video');
  const audioStream = parsed.streams?.find((s) => s.codec_type === 'audio');
  const duration = Number.parseFloat(parsed.format?.duration ?? '0') || 0;
  const sizeBytes = Number.parseInt(parsed.format?.size ?? '0', 10) || 0;

  return {
    duration,
    sizeBytes,
    hasVideo: Boolean(videoStream),
    hasAudio: Boolean(audioStream),
    width: videoStream?.width ?? null,
    height: videoStream?.height ?? null,
    fps: videoStream?.r_frame_rate ?? null,
    videoCodec: videoStream?.codec_name ?? null,
    pixFmt: videoStream?.pix_fmt ?? null,
    audioCodec: audioStream?.codec_name ?? null,
  };
}

function formatSrtTime(seconds) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(Math.min(999, ms)).padStart(3, '0')}`;
}

function formatAssTime(seconds) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const cs = Math.min(99, Math.round((safe - Math.floor(safe)) * 100));
  return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function splitNarrationIntoLines(text, maxCharsPerCue = 86) {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = cleaned
    .split(/(?<=[.!?…;:])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxCharsPerCue) {
      chunks.push(sentence);
      continue;
    }

    const words = sentence.split(' ');
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxCharsPerCue && current) {
        chunks.push(current.trim());
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current.trim()) {
      chunks.push(current.trim());
    }
  }

  return chunks;
}

function wrapTwoLines(text, maxLineChars = 46) {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLineChars) return cleaned;

  const words = cleaned.split(' ');
  let line1 = '';
  let line2 = '';

  for (const word of words) {
    if (!line2 && (line1 + ' ' + word).trim().length <= maxLineChars) {
      line1 = (line1 + ' ' + word).trim();
    } else {
      line2 = (line2 + ' ' + word).trim();
    }
  }

  return line2 ? `${line1}\n${line2}` : line1;
}

function isImageFile(fileName) {
  return typeof fileName === 'string' && /\.(png|jpe?g|webp)$/i.test(fileName);
}

const PRESENTATION_THEMES = {
  'blue-edu': { bg: '0xEFF6FF', accent: '0x2563EB', border: '0xBFDBFE', title: '0x0F172A', body: '0x334155' },
  'emerald-fresh': { bg: '0xECFDF5', accent: '0x059669', border: '0xA7F3D0', title: '0x064E3B', body: '0x334155' },
  'warm-amber': { bg: '0xFFFBEB', accent: '0xD97706', border: '0xFDE68A', title: '0x451A03', body: '0x44403C' },
  'slate-modern': { bg: '0xF1F5F9', accent: '0x0F172A', border: '0xCBD5E1', title: '0x0F172A', body: '0x334155' },
};

export async function getSceneEffectiveDuration(scene, projectDir) {
  let audioDuration = 0;
  let clipDuration = 0;

  if (scene.audioFile) {
    const audioPath = path.join(projectDir, 'audio', scene.audioFile);
    try {
      const info = await probeMedia(audioPath);
      audioDuration = info.duration;
    } catch {
      audioDuration = 0;
    }
  }

  if (scene.clipFile && !isImageFile(scene.clipFile)) {
    const clipPath = path.join(projectDir, 'clips', scene.clipFile);
    try {
      const info = await probeMedia(clipPath);
      clipDuration = info.duration;
    } catch {
      clipDuration = 0;
    }
  }

  if (audioDuration > 0) {
    return Number((audioDuration + 0.5).toFixed(2));
  }
  if (clipDuration > 0) {
    return Number(clipDuration.toFixed(2));
  }
  return Math.max(4, Number(scene.estimatedSeconds) || 6);
}

export async function buildDraftSubtitles(project, projectDir) {
  const cues = [];
  let cursor = 0;
  let cueIndex = 1;

  for (const scene of project.scenes) {
    const duration = await getSceneEffectiveDuration(scene, projectDir);
    const chunks = splitNarrationIntoLines(scene.narration);

    if (chunks.length > 0) {
      const totalChars = chunks.reduce((sum, item) => sum + item.length, 0) || 1;
      const activeSpan = Math.max(1, duration - 0.4);
      let innerCursor = cursor + 0.15;

      for (const chunk of chunks) {
        const weight = chunk.length / totalChars;
        const cueDur = Math.max(1.2, activeSpan * weight);
        const start = Number(innerCursor.toFixed(2));
        const end = Number(Math.min(cursor + duration - 0.1, start + cueDur).toFixed(2));

        cues.push({
          id: `sub-${String(cueIndex).padStart(3, '0')}`,
          sceneId: scene.id,
          start,
          end: Math.max(start + 0.8, end),
          text: wrapTwoLines(chunk),
        });
        innerCursor = end;
        cueIndex += 1;
      }
    }

    cursor += duration;
  }

  return cues;
}

export function serializeSrt(cues) {
  return cues
    .map((cue, idx) => {
      return `${idx + 1}\n${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}\n${cue.text.trim()}\n`;
    })
    .join('\n');
}

export function serializeAss(cues) {
  const { assFontName } = resolveFontConfig();
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${assFontName},44,&H00FFFFFF,&H000000FF,&H00101828,&H960F172A,1,0,0,0,100,100,0,0,4,2.5,0,2,90,90,48,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = cues.map((cue) => {
    const escapedText = cue.text
      .trim()
      .replace(/\\/g, '\\\\')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\r?\n/g, '\\N');
    return `Dialogue: 0,${formatAssTime(cue.start)},${formatAssTime(cue.end)},Default,,0,0,0,,${escapedText}`;
  });

  return header + lines.join('\n') + '\n';
}

export async function writeSubtitleFiles(projectDir, cues) {
  const subDir = path.join(projectDir, 'subtitles');
  await fs.mkdir(subDir, { recursive: true });
  const srtPath = path.join(subDir, 'subtitles.srt');
  const assPath = path.join(subDir, 'subtitles.ass');
  await fs.writeFile(srtPath, serializeSrt(cues), 'utf8');
  await fs.writeFile(assPath, serializeAss(cues), 'utf8');
  return { srtPath, assPath };
}

function escapeFilterPath(filePath) {
  return filePath.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

function wrapCardText(text, maxChars = 48) {
  const words = (text || '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      lines.push(current.trim());
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines.slice(0, 4).join('\n');
}

async function renderCardVideo({
  ffmpegPath,
  tempDir,
  scene,
  project,
  duration,
  outVideoOnlyPath,
}) {
  const fonts = resolveFontConfig();
  const boldFont = escapeFilterPath(fonts.bold);
  const regFont = escapeFilterPath(fonts.regular);

  const badgeFile = path.join(tempDir, `${scene.id}-badge.txt`);
  const titleFile = path.join(tempDir, `${scene.id}-title.txt`);
  const bodyFile = path.join(tempDir, `${scene.id}-body.txt`);

  const isOutro = scene.kind === 'outro-card';
  const badgeText = OFFICIAL_OUTRO_INFO.brand.toUpperCase();
  const titleText = isOutro
    ? OFFICIAL_OUTRO_INFO.brand
    : scene.kind === 'title-card' && scene.id === 'scene-01'
      ? project.productName || project.name
      : scene.title;

  const bodyText = isOutro
    ? [
        OFFICIAL_OUTRO_INFO.tagline,
        `Địa chỉ ứng dụng: ${project.productUrl || 'https://thuvienqr.vercel.app/'}`,
        `Email: ${OFFICIAL_OUTRO_INFO.email}   |   Điện thoại/Zalo: ${OFFICIAL_OUTRO_INFO.phoneZalo}`,
      ].join('\n\n')
    : wrapCardText(scene.goal || scene.narration, 56);

  await fs.writeFile(badgeFile, badgeText, 'utf8');
  await fs.writeFile(titleFile, wrapCardText(titleText, 38), 'utf8');
  await fs.writeFile(bodyFile, bodyText, 'utf8');

  const theme = PRESENTATION_THEMES[project.presentationTheme] || PRESENTATION_THEMES['blue-edu'];
  const fadeOutStart = Math.max(0.2, duration - 0.4);
  const vf = [
    `drawbox=x=0:y=0:w=1920:h=16:color=${theme.accent}:t=fill`,
    `drawbox=x=120:y=160:w=1680:h=740:color=0xFFFFFF@0.96:t=fill`,
    `drawbox=x=120:y=160:w=1680:h=740:color=${theme.border}:t=3`,
    `drawtext=fontfile='${boldFont}':textfile='${escapeFilterPath(badgeFile)}':fontcolor=${theme.accent}:fontsize=30:x=(w-text_w)/2:y=240`,
    `drawtext=fontfile='${boldFont}':textfile='${escapeFilterPath(titleFile)}':fontcolor=${theme.title}:fontsize=56:line_spacing=14:x=(w-text_w)/2:y=340`,
    `drawtext=fontfile='${regFont}':textfile='${escapeFilterPath(bodyFile)}':fontcolor=${theme.body}:fontsize=34:line_spacing=16:x=(w-text_w)/2:y=530`,
    `fade=t=in:st=0:d=0.35`,
    `fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.35`,
  ].join(',');

  await runProcess(ffmpegPath, [
    '-y',
    '-f',
    'lavfi',
    '-i',
    `color=c=${theme.bg}:s=1920x1080:r=30:d=${duration.toFixed(2)}`,
    '-vf',
    vf,
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-pix_fmt',
    'yuv420p',
    '-r',
    '30',
    outVideoOnlyPath,
  ]);
}

async function renderSceneSegment({ ffmpegPath, tempDir, projectDir, project, scene }) {
  const duration = await getSceneEffectiveDuration(scene, projectDir);
  const segmentPath = path.join(tempDir, `${scene.id}-segment.mp4`);
  const videoOnlyPath = path.join(tempDir, `${scene.id}-video.mp4`);

  let hasClipAudio = false;

  if (scene.clipFile && isImageFile(scene.clipFile)) {
    const imgPath = path.join(projectDir, 'clips', scene.clipFile);
    const fadeOutStart = Math.max(0.2, duration - 0.35);
    const useZoom = project.transitionEffect === 'zoom-in';
    const totalFrames = Math.max(30, Math.round(duration * 30));

    const vfParts = useZoom
      ? [
          'scale=1920:1080:force_original_aspect_ratio=decrease',
          'pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xF8FAFC',
          `zoompan=z='min(zoom+0.0005,1.08)':d=${totalFrames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1920x1080:fps=30`,
          'fade=t=in:st=0:d=0.35',
          `fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.35`,
        ]
      : [
          'scale=1920:1080:force_original_aspect_ratio=decrease',
          'pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xF8FAFC',
          'fps=30',
          'fade=t=in:st=0:d=0.35',
          `fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.35`,
        ];

    await runProcess(ffmpegPath, [
      '-y',
      '-loop',
      '1',
      '-i',
      imgPath,
      '-t',
      duration.toFixed(2),
      '-vf',
      vfParts.join(','),
      '-an',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-pix_fmt',
      'yuv420p',
      '-r',
      '30',
      videoOnlyPath,
    ]);
  } else if (scene.clipFile) {
    const clipPath = path.join(projectDir, 'clips', scene.clipFile);
    const clipInfo = await probeMedia(clipPath);
    hasClipAudio = clipInfo.hasAudio;

    const extraPad = Math.max(0, duration - clipInfo.duration);
    const fadeOutStart = Math.max(0.2, duration - 0.35);

    const vfParts = [
      'scale=1920:1080:force_original_aspect_ratio=decrease',
      'pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xF8FAFC',
      'fps=30',
    ];
    if (extraPad > 0.05) {
      vfParts.push(`tpad=stop_mode=clone:stop_duration=${(extraPad + 0.2).toFixed(2)}`);
    }
    vfParts.push('fade=t=in:st=0:d=0.3');
    vfParts.push(`fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.3`);

    await runProcess(ffmpegPath, [
      '-y',
      '-i',
      clipPath,
      '-t',
      duration.toFixed(2),
      '-vf',
      vfParts.join(','),
      '-an',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-pix_fmt',
      'yuv420p',
      '-r',
      '30',
      videoOnlyPath,
    ]);
  } else {
    await renderCardVideo({
      ffmpegPath,
      tempDir,
      scene,
      project,
      duration,
      outVideoOnlyPath: videoOnlyPath,
    });
  }

  if (scene.audioFile) {
    const audioPath = path.join(projectDir, 'audio', scene.audioFile);
    await runProcess(ffmpegPath, [
      '-y',
      '-i',
      videoOnlyPath,
      '-i',
      audioPath,
      '-t',
      duration.toFixed(2),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-af',
      'apad',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-b:a',
      '160k',
      segmentPath,
    ]);
  } else if (scene.clipFile && scene.useClipAudio && hasClipAudio) {
    const clipPath = path.join(projectDir, 'clips', scene.clipFile);
    await runProcess(ffmpegPath, [
      '-y',
      '-i',
      videoOnlyPath,
      '-i',
      clipPath,
      '-t',
      duration.toFixed(2),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-af',
      'apad',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-b:a',
      '160k',
      segmentPath,
    ]);
  } else {
    await runProcess(ffmpegPath, [
      '-y',
      '-i',
      videoOnlyPath,
      '-f',
      'lavfi',
      '-i',
      'anullsrc=channel_layout=stereo:sample_rate=44100',
      '-t',
      duration.toFixed(2),
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      segmentPath,
    ]);
  }

  return { segmentPath, duration };
}

export async function renderProjectToMp4({ project, projectDir, onProgress }) {
  const ffmpegPath = await getFfmpegPath();
  if (!ffmpegPath) {
    throw new Error('Không tìm thấy FFmpeg trong môi trường.');
  }

  // Kiểm tra giới hạn số cảnh & tổng thời lượng dự kiến
  if (project.scenes.length > LIMITS.maxScenesPerProject) {
    throw new Error(
      `Số cảnh (${project.scenes.length}) vượt quá giới hạn cho phép (${LIMITS.maxScenesPerProject} cảnh).`,
    );
  }

  let estimatedTotalDuration = 0;
  for (const scene of project.scenes) {
    estimatedTotalDuration += await getSceneEffectiveDuration(scene, projectDir);
  }
  if (estimatedTotalDuration > LIMITS.maxVideoDurationSec) {
    throw new Error(
      `Tổng thời lượng video (${Math.round(estimatedTotalDuration)}s) vượt quá giới hạn cho phép (${LIMITS.maxVideoDurationSec}s).`,
    );
  }

  const tempDir = path.join(projectDir, '.tmp-render');
  const exportDir = path.join(projectDir, 'exports');
  await fs.rm(tempDir, { recursive: true, force: true });
  await fs.mkdir(tempDir, { recursive: true });
  await fs.mkdir(exportDir, { recursive: true });

  try {
    onProgress?.(5, 'Đang chuẩn bị phụ đề tiếng Việt...');
    const cues =
      Array.isArray(project.subtitles) && project.subtitles.length > 0
        ? project.subtitles
        : await buildDraftSubtitles(project, projectDir);
    const { assPath } = await writeSubtitleFiles(projectDir, cues);

    const segmentPaths = [];
    const totalScenes = project.scenes.length;

    for (let i = 0; i < totalScenes; i += 1) {
      const scene = project.scenes[i];
      const pct = 10 + Math.round(((i + 1) / Math.max(1, totalScenes)) * 55);
      onProgress?.(pct, `Đang xử lý cảnh ${i + 1}/${totalScenes}: ${scene.title}...`);

      const { segmentPath } = await renderSceneSegment({
        ffmpegPath,
        tempDir,
        projectDir,
        project,
        scene,
      });
      segmentPaths.push(segmentPath);
    }

    onProgress?.(72, 'Đang ghép nối toàn bộ các cảnh...');
    const concatListPath = path.join(tempDir, 'concat.txt');
    const concatBody = segmentPaths
      .map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
      .join('\n');
    await fs.writeFile(concatListPath, concatBody, 'utf8');

    const mergedPath = path.join(tempDir, 'merged.mp4');
    await runProcess(ffmpegPath, [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatListPath,
      '-c',
      'copy',
      mergedPath,
    ]);

    onProgress?.(85, 'Đang chèn phụ đề tiếng Việt, cân bằng âm thanh và xuất MP4 1080p...');
    const safeSlug = (project.id || 'video-phan-hop').replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputFileName = `${safeSlug}-1080p-${timestamp}.mp4`;
    const outputPath = path.join(exportDir, outputFileName);

    const hasSubtitles = cues.length > 0 && project.burnSubtitles !== false;
    const vfArgs = hasSubtitles ? ['-vf', `ass='${escapeFilterPath(assPath)}'`] : [];

    const bgmPath = project.bgmFile ? path.join(projectDir, 'audio', project.bgmFile) : null;
    let bgmExists = false;
    if (bgmPath) {
      try {
        await fs.access(bgmPath);
        bgmExists = true;
      } catch {
        bgmExists = false;
      }
    }

    if (bgmExists && bgmPath) {
      const bgmVol = Math.min(0.45, Math.max(0.03, Number(project.bgmVolume ?? 0.14)));
      await runProcess(ffmpegPath, [
        '-y',
        '-i',
        mergedPath,
        '-stream_loop',
        '-1',
        '-i',
        bgmPath,
        ...vfArgs,
        '-filter_complex',
        `[1:a]volume=${bgmVol.toFixed(2)}[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2[aout]`,
        '-map',
        '0:v:0',
        '-map',
        '[aout]',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '30',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        outputPath,
      ]);
    } else {
      await runProcess(ffmpegPath, [
        '-y',
        '-i',
        mergedPath,
        ...vfArgs,
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '30',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        outputPath,
      ]);
    }

    onProgress?.(96, 'Đang kiểm tra thông số kỹ thuật video đầu ra bằng FFprobe...');
    const probe = await probeMedia(outputPath);

    onProgress?.(100, `Xuất video thành công: ${outputFileName}`);
    return { outputFileName, outputPath, probe };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}
