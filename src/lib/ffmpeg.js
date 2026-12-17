'use strict';

const { spawn, execFile } = require('node:child_process');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');

const APP_AUTHOR = 'xieming';
const VIDEO_EXTENSIONS = new Set([
  '.mp4', '.m4v', '.mov', '.mkv', '.avi', '.webm', '.flv', '.wmv',
  '.mpg', '.mpeg', '.ts', '.mts', '.m2ts', '.3gp', '.ogv'
]);

function resolveBinDir() {
  const candidates = [];
  if (process.env.VIDEOCUT_FFMPEG_DIR) candidates.push(process.env.VIDEOCUT_FFMPEG_DIR);
  if (process.resourcesPath) candidates.push(path.join(process.resourcesPath, 'bin'));
  candidates.push(path.resolve(__dirname, '..', '..', 'vendor', 'bin'));
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'ffmpeg.exe')) || fs.existsSync(path.join(dir, 'ffmpeg'))) {
      return dir;
    }
  }
  return path.resolve(__dirname, '..', '..', 'vendor', 'bin');
}

const SOURCE_BIN_DIR = resolveBinDir();
let BIN_DIR = SOURCE_BIN_DIR;
let FFMPEG = path.join(BIN_DIR, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
let FFPROBE = path.join(BIN_DIR, process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe');

function setBinDir(dir) {
  if (!dir) return;
  BIN_DIR = dir;
  FFMPEG = path.join(dir, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
  FFPROBE = path.join(dir, process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe');
}

function getSourceBinDir() {
  return SOURCE_BIN_DIR;
}

function spawnOptions() {
  return {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe']
  };
}

function ffmpegAvailable() {
  return fs.existsSync(FFMPEG) && fs.existsSync(FFPROBE);
}

let gpuDetectionPromise = null;

function testHardwareEncoder(encoder) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    let child;
    try {
      child = spawn(FFMPEG, [
        '-hide_banner', '-loglevel', 'error', '-y',
        '-f', 'lavfi', '-i', 'color=c=black:s=256x144:r=25:d=0.3',
        '-frames:v', '3',
        '-vf', 'format=yuv420p',
        '-c:v', encoder,
        '-f', 'null', '-'
      ], spawnOptions());
    } catch {
      resolve(false);
      return;
    }
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch { /* ignore */ }
      finish(false);
    }, 8000);
    child.on('error', () => finish(false));
    child.on('close', (code) => finish(code === 0));
  });
}

function detectGpuEncoders() {
  if (gpuDetectionPromise) return gpuDetectionPromise;
  gpuDetectionPromise = (async () => {
    if (!ffmpegAvailable()) {
      return { available: false, label: '', vendor: '', encoders: {} };
    }
    const families = [
      { vendor: 'nvenc', label: 'NVIDIA NVENC', h264: 'h264_nvenc', hevc: 'hevc_nvenc' },
      { vendor: 'amf', label: 'AMD AMF', h264: 'h264_amf', hevc: 'hevc_amf' },
      { vendor: 'qsv', label: 'Intel Quick Sync', h264: 'h264_qsv', hevc: 'hevc_qsv' }
    ];
    for (const family of families) {
      const h264 = await testHardwareEncoder(family.h264);
      if (!h264) continue;
      const hevc = await testHardwareEncoder(family.hevc);
      return {
        available: true,
        label: family.label,
        vendor: family.vendor,
        encoders: { h264: family.h264, hevc: hevc ? family.hevc : null }
      };
    }
    return { available: false, label: '', vendor: '', encoders: {} };
  })();
  return gpuDetectionPromise;
}

function runFfmpeg(args, { expectedDuration = 0, onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(FFMPEG, ['-hide_banner', '-nostdin', '-y', '-loglevel', 'warning', '-progress', 'pipe:1', ...args], spawnOptions());
    } catch (err) {
      reject(err);
      return;
    }

    let stdoutBuffer = '';
    let stderr = '';
    let lastProgressAt = 0;
    let aborted = false;
    let settled = false;

    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      cleanupAbort();
      fn(value);
    };

    const onAbort = () => {
      aborted = true;
      try { child.kill('SIGTERM'); } catch { /* ignore */ }
      setTimeout(() => {
        try { child.kill('SIGKILL'); } catch { /* ignore */ }
      }, 1500).unref?.();
    };
    const cleanupAbort = () => {
      if (signal) signal.removeEventListener('abort', onAbort);
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
      } else {
        signal.addEventListener('abort', onAbort, { once: true });
      }
    }

    child.stdout.on('data', (chunk) => {
      stdoutBuffer += chunk.toString('utf8');
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() || '';
      for (const line of lines) {
        const m = /^out_time_us=(\d+)/.exec(line);
        if (m && expectedDuration > 0 && onProgress) {
          const now = Date.now();
          if (now - lastProgressAt > 80 || line.includes('progress=end')) {
            lastProgressAt = now;
            const seconds = Number(m[1]) / 1_000_000;
            onProgress(Math.max(0, Math.min(1, seconds / expectedDuration)), seconds);
          }
        }
      }
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
      if (stderr.length > 24_000) stderr = stderr.slice(-24_000);
    });

    child.on('error', (err) => finish(reject, err));
    child.on('close', (code) => {
      if (aborted) {
        finish(reject, Object.assign(new Error('任务已取消'), { cancelled: true }));
        return;
      }
      if (code === 0) {
        finish(resolve, { stderr });
      } else {
        const clean = stderr.trim().split(/\r?\n/).slice(-12).join('\n') || `ffmpeg 退出码 ${code}`;
        finish(reject, new Error(clean));
      }
    });
  });
}

function runFfprobe(args) {
  return new Promise((resolve, reject) => {
    execFile(FFPROBE, args, {
      windowsHide: true,
      maxBuffer: 32 * 1024 * 1024,
      encoding: 'utf8'
    }, (err, stdout, stderr) => {
      if (err) {
        const detail = (stderr || err.message || '').trim().split(/\r?\n/).slice(-6).join('\n');
        reject(new Error(detail || '无法读取视频信息'));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch (parseErr) {
        reject(new Error('视频信息解析失败：' + parseErr.message));
      }
    });
  });
}

function asInt(value, fallback = 0) {
  const n = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(n) ? n : fallback;
}

function asFloat(value, fallback = 0) {
  const n = Number.parseFloat(String(value ?? ''));
  return Number.isFinite(n) ? n : fallback;
}

function parseFps(rate) {
  if (!rate || rate === '0/0') return 0;
  const [a, b] = String(rate).split('/').map(Number);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return 0;
  const fps = a / b;
  return Number.isFinite(fps) && fps > 0 && fps < 1000 ? fps : 0;
}

function normalizeInfo(raw, filePath) {
  const format = raw.format || {};
  const streams = Array.isArray(raw.streams) ? raw.streams : [];
  const v = streams.find((s) => s.codec_type === 'video' && !(s.disposition && s.disposition.attached_pic));
  const a = streams.find((s) => s.codec_type === 'audio');

  const duration = asFloat(format.duration) || asFloat(v && v.duration) || asFloat(a && a.duration);
  const size = asInt(format.size) || 0;
  const audioBitRate = a ? asInt(a.bit_rate) : 0;
  let videoBitRate = v ? asInt(v.bit_rate) : 0;
  const totalBitRate = asInt(format.bit_rate);

  if (v && !videoBitRate && totalBitRate) {
    videoBitRate = Math.max(0, totalBitRate - audioBitRate);
  }
  if (v && !videoBitRate && duration > 0 && size > 0) {
    videoBitRate = Math.max(0, Math.round((size * 8 / duration - audioBitRate) * 0.95));
  }

  let fps = v ? (parseFps(v.avg_frame_rate) || parseFps(v.r_frame_rate)) : 0;
  if (!fps && v && v.duration && v.nb_frames) {
    fps = asInt(v.nb_frames) / asFloat(v.duration);
  }

  let rotation = 0;
  if (v && Array.isArray(v.side_data_list)) {
    const side = v.side_data_list.find((s) => s.rotation !== undefined);
    if (side) rotation = Number(side.rotation) || 0;
  }

  return {
    path: filePath,
    directory: path.dirname(filePath),
    fileUrl: pathToFileURL(filePath).toString(),
    name: path.basename(filePath),
    extension: path.extname(filePath).toLowerCase(),
    duration,
    size,
    bitRate: totalBitRate || (duration > 0 ? Math.round(size * 8 / duration) : 0),
    videoBitRate,
    audioBitRate,
    format: format.format_name || '',
    formatLong: format.format_long_name || '',
    tags: format.tags || {},
    video: v ? {
      codec: v.codec_name || '',
      codecLong: v.codec_long_name || '',
      profile: v.profile || '',
      width: asInt(v.width),
      height: asInt(v.height),
      fps,
      bitRate: videoBitRate,
      pixFmt: v.pix_fmt || 'yuv420p',
      colorSpace: v.color_space || '',
      colorTransfer: v.color_transfer || '',
      colorPrimaries: v.color_primaries || '',
      colorRange: v.color_range || '',
      sampleAspectRatio: v.sample_aspect_ratio || '1:1',
      rotation
    } : null,
    audio: a ? {
      codec: a.codec_name || '',
      codecLong: a.codec_long_name || '',
      profile: a.profile || '',
      bitRate: audioBitRate,
      sampleRate: asInt(a.sample_rate),
      channels: asInt(a.channels),
      channelLayout: a.channel_layout || ''
    } : null,
    hasVideo: Boolean(v),
    hasAudio: Boolean(a)
  };
}

async function estimateStreamBitrate(filePath, selector, duration) {
  const sampleSeconds = duration > 0 ? Math.min(duration, 60) : 0;
  const args = [
    '-v', 'error',
    '-select_streams', selector,
    '-show_entries', 'packet=size',
    '-of', 'csv=p=0'
  ];
  if (sampleSeconds > 0) args.push('-read_intervals', `0%+${sampleSeconds.toFixed(3)}`);
  args.push(filePath);
  const output = await new Promise((resolve, reject) => {
    execFile(FFPROBE, args, {
      windowsHide: true,
      maxBuffer: 64 * 1024 * 1024,
      encoding: 'utf8'
    }, (err, stdout) => {
      if (err) reject(err);
      else resolve(stdout);
    });
  });
  let bytes = 0;
  for (const line of output.split(/\r?\n/)) {
    const size = Number.parseInt(line.trim(), 10);
    if (Number.isFinite(size) && size > 0) bytes += size;
  }
  if (!bytes || !(sampleSeconds > 0)) return 0;
  return Math.round((bytes * 8) / sampleSeconds);
}

async function probe(filePath) {
  const raw = await runFfprobe([
    '-v', 'error',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    filePath
  ]);
  const info = normalizeInfo(raw, filePath);
  const streams = Array.isArray(raw.streams) ? raw.streams : [];
  const rawVideo = streams.find((s) => s.codec_type === 'video' && !(s.disposition && s.disposition.attached_pic));
  const rawAudio = streams.find((s) => s.codec_type === 'audio');
  const rawVideoRate = rawVideo ? asInt(rawVideo.bit_rate) : 0;
  const rawAudioRate = rawAudio ? asInt(rawAudio.bit_rate) : 0;

  if (info.audio && !rawAudioRate && info.duration > 0) {
    try {
      const estimated = await estimateStreamBitrate(filePath, 'a:0', info.duration);
      if (estimated > 0) info.audio.bitRate = estimated;
      info.audioBitRate = estimated;
    } catch { /* keep fallback */ }
  }

  if (info.video && !rawVideoRate) {
    if (info.bitRate > info.audioBitRate && info.audioBitRate > 0) {
      info.videoBitRate = Math.max(1, info.bitRate - info.audioBitRate);
    } else if (!info.videoBitRate || !info.audioBitRate) {
      try {
        const estimated = await estimateStreamBitrate(filePath, 'v:0', info.duration);
        if (estimated > 0) info.videoBitRate = estimated;
      } catch { /* keep fallback */ }
    }
  }

  if (info.video) info.video.bitRate = info.videoBitRate;
  return info;
}

function isVideoFile(filePath) {
  return VIDEO_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

async function listVideoFiles(folder, recursive = true) {
  const found = [];
  const seen = new Set();
  async function walk(dir) {
    let entries;
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (recursive && !entry.name.startsWith('.') && entry.name !== '裁切输出') await walk(full);
      } else if (entry.isFile() && isVideoFile(full) && !seen.has(full.toLowerCase())) {
        seen.add(full.toLowerCase());
        found.push(full);
      }
    }
  }
  await walk(folder);
  found.sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true }));
  return found;
}

function mergeRanges(ranges, duration) {
  const clean = [];
  for (const range of ranges) {
    const start = Math.max(0, Number(range[0]) || 0);
    const end = Math.min(duration, Number(range[1]) || 0);
    if (end - start > 0.001) clean.push([start, end]);
  }
  clean.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const range of clean) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1] + 0.001) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push([...range]);
    }
  }
  return merged;
}

function computeKeepRanges(duration, removes) {
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('视频时长无效');
  const merged = mergeRanges(removes, duration);
  if (!merged.length) throw new Error('请先选择要删除的区间');

  const keep = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start - cursor > 0.02) keep.push([cursor, start]);
    cursor = Math.max(cursor, end);
  }
  if (duration - cursor > 0.02) keep.push([cursor, duration]);
  if (!keep.length) throw new Error('不能删除整段视频，请保留至少 0.1 秒内容');
  const keptDuration = keep.reduce((sum, [s, e]) => sum + (e - s), 0);
  if (keptDuration < 0.1) throw new Error('保留内容过短，无法输出视频');
  return { keep, removed: merged, keptDuration, removedDuration: duration - keptDuration };
}

function encoderForVideo(info, extension) {
  const codec = info.video && info.video.codec;
  const ext = extension.toLowerCase();
  if (ext === '.webm') {
    return codec === 'av1' ? 'libaom-av1' : 'libvpx-vp9';
  }
  if (codec === 'hevc' || codec === 'h265') return 'libx265';
  if (codec === 'vp9' && ext === '.mkv') return 'libvpx-vp9';
  return 'libx264';
}

function selectVideoEncoder(info, output, mode = 'cpu', gpuInfo = null) {
  const ext = path.extname(output).toLowerCase();
  const cpuEncoder = encoderForVideo(info, ext);
  const cpu = {
    name: cpuEncoder,
    hardware: false,
    family: 'cpu',
    label: 'CPU',
    fallback: false
  };
  if (mode !== 'gpu' || !gpuInfo || !gpuInfo.available) return cpu;

  const pixFmt = String((info.video && info.video.pixFmt) || '').toLowerCase();
  const gpuSafePix = ['yuv420p', 'yuvj420p', 'nv12'].includes(pixFmt);
  if (!gpuSafePix || ext === '.webm') {
    return { ...cpu, fallback: true };
  }

  const codec = String((info.video && info.video.codec) || '').toLowerCase();
  let chosen = null;
  if (codec === 'hevc' || codec === 'h265') {
    chosen = gpuInfo.encoders.hevc;
  } else if (codec === 'h264' || codec === 'avc') {
    chosen = gpuInfo.encoders.h264;
  } else if (cpuEncoder === 'libx264') {
    chosen = gpuInfo.encoders.h264;
  }
  if (!chosen) return { ...cpu, fallback: true };
  return {
    name: chosen,
    hardware: true,
    family: gpuInfo.vendor,
    label: gpuInfo.label,
    fallback: false
  };
}

function encoderForAudio(info, extension) {
  const codec = info.audio && info.audio.codec;
  const ext = extension.toLowerCase();
  if (ext === '.webm') return 'libopus';
  if (ext === '.avi') return 'libmp3lame';
  if (ext === '.mkv') {
    if (codec === 'mp3') return 'libmp3lame';
    if (codec === 'opus') return 'libopus';
    if (codec === 'vorbis') return 'libvorbis';
    if (codec === 'ac3') return 'ac3';
    if (codec === 'flac') return 'flac';
  }
  return 'aac';
}

function safeVideoBitrate(info) {
  const audioTarget = info.audio ? safeAudioBitrate(info) : 0;
  if (info.bitRate > audioTarget * 1.1) {
    return Math.max(100_000, Math.min(120_000_000, Math.round(info.bitRate - audioTarget)));
  }
  let bps = Number(info.videoBitRate) || 0;
  if (!bps && info.video && info.video.bitRate) bps = info.video.bitRate;
  if (!bps && info.duration > 0 && info.size > 0) {
    bps = Math.max(0, Math.round((info.size * 8 / info.duration - audioTarget) * 0.95));
  }
  if (!bps) bps = 4_000_000;
  return Math.max(100_000, Math.min(120_000_000, Math.round(bps)));
}

function safeAudioBitrate(info) {
  const bps = Number(info.audioBitRate) || 0;
  return Math.max(64_000, Math.min(512_000, bps || 192_000));
}

function formatSeconds(value) {
  return (Math.round(value * 1_000_000) / 1_000_000).toFixed(6);
}

function buildExactArgs(info, plan, output, author, options = {}) {
  const {
    videoOnly = false,
    pass = 0,
    passLogFile = null,
    mode = 'cpu',
    gpuInfo = null,
    encoderSelection = null
  } = options;
  const ext = path.extname(output).toLowerCase();
  const args = [];
  for (const [start, end] of plan.keep) {
    const length = end - start;
    args.push('-ss', formatSeconds(start), '-t', formatSeconds(length), '-i', info.path);
  }

  const hasAudio = Boolean(info.audio) && !videoOnly && pass !== 1;
  const filter = [];
  for (let i = 0; i < plan.keep.length; i += 1) {
    filter.push(`[${i}:v:0]setpts=PTS-STARTPTS[v${i}]`);
    if (hasAudio) filter.push(`[${i}:a:0]asetpts=PTS-STARTPTS[a${i}]`);
  }
  if (plan.keep.length > 1) {
    const parts = [];
    for (let i = 0; i < plan.keep.length; i += 1) {
      parts.push(`[v${i}]`);
      if (hasAudio) parts.push(`[a${i}]`);
    }
    filter.push(`${parts.join('')}concat=n=${plan.keep.length}:v=1:a=${hasAudio ? 1 : 0}[vout]${hasAudio ? '[aout]' : ''}`);
  }

  args.push('-filter_complex', filter.join(';'));
  args.push('-map', plan.keep.length > 1 ? '[vout]' : '[v0]');
  if (hasAudio) args.push('-map', plan.keep.length > 1 ? '[aout]' : '[a0]');

  const selection = encoderSelection || selectVideoEncoder(info, ext, mode, gpuInfo);
  const vEncoder = selection.name;
  const videoBitrate = safeVideoBitrate(info);
  args.push('-c:v', vEncoder);
  if (selection.hardware) {
    if (selection.family === 'nvenc') {
      args.push(
        '-preset', 'p6',
        '-tune', 'hq',
        '-rc', 'vbr',
        '-b:v', String(videoBitrate),
        '-maxrate', String(Math.round(videoBitrate * 1.35)),
        '-bufsize', String(videoBitrate * 2),
        '-spatial_aq', '1',
        '-temporal_aq', '1'
      );
    } else if (selection.family === 'qsv') {
      args.push(
        '-preset', 'medium',
        '-b:v', String(videoBitrate),
        '-maxrate', String(Math.round(videoBitrate * 1.35)),
        '-bufsize', String(videoBitrate * 2)
      );
    } else if (selection.family === 'amf') {
      args.push(
        '-quality', 'quality',
        '-rc', 'vbr_peak',
        '-b:v', String(videoBitrate),
        '-maxrate', String(Math.round(videoBitrate * 1.35)),
        '-bufsize', String(videoBitrate * 2)
      );
    }
  } else {
    args.push('-preset', 'fast', '-b:v', String(videoBitrate));
    if (vEncoder === 'libx264' || vEncoder === 'libx265') {
      args.push('-maxrate', String(Math.round(videoBitrate * 1.35)), '-bufsize', String(videoBitrate * 2));
    }
    if (pass && passLogFile) {
      args.push('-pass', String(pass), '-passlogfile', passLogFile);
    }
  }

  const pixFmt = info.video && info.video.pixFmt;
  if (selection.hardware) {
    args.push('-pix_fmt', 'yuv420p');
  } else if (pixFmt && /^(yuvj?4(20|22|44)p(10|12)?le?|nv12|gray)$/.test(pixFmt)) {
    args.push('-pix_fmt', pixFmt === 'yuvj420p' ? 'yuv420p' : pixFmt);
  } else {
    args.push('-pix_fmt', 'yuv420p');
  }

  if (info.video && info.video.fps > 0 && info.video.fps <= 240) {
    args.push('-r', String(Number(info.video.fps.toFixed(6))), '-fps_mode', 'cfr');
  }
  if (info.video && info.video.colorSpace) args.push('-colorspace', info.video.colorSpace);
  if (info.video && info.video.colorTransfer) args.push('-color_trc', info.video.colorTransfer);
  if (info.video && info.video.colorPrimaries) args.push('-color_primaries', info.video.colorPrimaries);
  if (info.video && info.video.colorRange) args.push('-color_range', info.video.colorRange);

  if (hasAudio) {
    const aEncoder = encoderForAudio(info, ext);
    args.push('-c:a', aEncoder);
    if (aEncoder !== 'flac') args.push('-b:a', String(safeAudioBitrate(info)));
    if (info.audio.sampleRate > 0) args.push('-ar', String(info.audio.sampleRate));
    if (info.audio.channels > 0) args.push('-ac', String(info.audio.channels));
  }

  if (pass === 1) {
    args.push('-an', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null');
    return args;
  }

  args.push('-map_metadata', '0', '-map_chapters', '-1');
  args.push('-metadata', `artist=${author}`);
  args.push('-metadata', `author=${author}`);
  args.push('-metadata', `creator=${author}`);

  if (ext === '.mp4' || ext === '.m4v' || ext === '.mov') {
    args.push('-movflags', '+faststart');
  }
  args.push('-max_muxing_queue_size', '4096');
  args.push(output);
  return args;
}

async function uniqueOutputPath(source, outputDir, suffix = '_裁切') {
  const parsed = path.parse(source);
  let candidate = path.join(outputDir, `${parsed.name}${suffix}${parsed.ext || '.mp4'}`);
  let i = 1;
  while (true) {
    try {
      await fsp.access(candidate);
      candidate = path.join(outputDir, `${parsed.name}${suffix}_${i}${parsed.ext || '.mp4'}`);
      i += 1;
    } catch {
      return candidate;
    }
  }
}

function partialPathFor(output) {
  const parsed = path.parse(output);
  return path.join(parsed.dir, `.${parsed.name}.partial-${process.pid}-${crypto.randomBytes(3).toString('hex')}${parsed.ext}`);
}

function clamp01(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
}

function usesTwoPass(info, output, mode = 'cpu', gpuInfo = null) {
  if (mode !== 'cpu') return false;
  return selectVideoEncoder(info, output, mode, gpuInfo).name === 'libx264';
}

function canCopyAudio(codec, extension) {
  const c = String(codec || '').toLowerCase();
  const ext = String(extension || '').toLowerCase();
  if (!c) return false;
  if (ext === '.mp4' || ext === '.m4v' || ext === '.mov') {
    return ['aac', 'mp3', 'ac3', 'eac3', 'alac'].includes(c);
  }
  if (ext === '.mkv') {
    return ['aac', 'mp3', 'ac3', 'eac3', 'opus', 'vorbis', 'flac', 'alac', 'pcm_s16le', 'pcm_s24le'].includes(c);
  }
  if (ext === '.webm') {
    return ['opus', 'vorbis'].includes(c);
  }
  if (ext === '.avi') {
    return ['mp3', 'ac3', 'pcm_s16le', 'pcm_s24le'].includes(c);
  }
  if (ext === '.ts' || ext === '.mts' || ext === '.m2ts') {
    return ['aac', 'mp3', 'ac3', 'eac3'].includes(c);
  }
  return false;
}

function audioExtractArgs(info, start, end, output) {
  return [
    '-i', info.path,
    '-ss', formatSeconds(start),
    '-t', formatSeconds(end - start),
    '-map', '0:a:0',
    '-c:a', 'copy',
    '-vn', '-sn', '-dn',
    '-avoid_negative_ts', 'make_zero',
    '-f', 'matroska',
    output
  ];
}

function audioConcatArgs(listFile, output) {
  return [
    '-f', 'concat',
    '-safe', '0',
    '-i', listFile,
    '-map', '0:a:0',
    '-c:a', 'copy',
    '-f', 'matroska',
    output
  ];
}

function audioMuxArgs(video, audio, output, author, extension, duration) {
  const ext = String(extension || '').toLowerCase();
  const args = [
    '-i', video,
    '-i', audio,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-c', 'copy',
    '-t', formatSeconds(duration),
    '-map_metadata', '0',
    '-map_chapters', '-1',
    '-metadata', `artist=${author}`,
    '-metadata', `author=${author}`,
    '-metadata', `creator=${author}`
  ];
  if (ext === '.mp4' || ext === '.m4v' || ext === '.mov') {
    args.push('-movflags', '+faststart');
  }
  args.push('-max_muxing_queue_size', '4096', output);
  return args;
}

function probeKeyframeTimes(filePath) {
  return new Promise((resolve, reject) => {
    execFile(FFPROBE, [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-skip_frame', 'nokey',
      '-show_entries', 'frame=pts_time',
      '-of', 'csv=p=0',
      filePath
    ], {
      windowsHide: true,
      maxBuffer: 32 * 1024 * 1024,
      encoding: 'utf8'
    }, (err, stdout) => {
      if (err) {
        reject(err);
        return;
      }
      const times = stdout.split(/\r?\n/)
        .map((line) => Number.parseFloat(line.trim()))
        .filter((value) => Number.isFinite(value) && value >= 0)
        .sort((a, b) => a - b);
      resolve([...new Set(times)]);
    });
  });
}

function nearestKeyframe(time, keys) {
  let best = keys[0];
  let bestDistance = Math.abs(time - best);
  for (const value of keys) {
    const distance = Math.abs(time - value);
    if (distance < bestDistance - 0.0005) {
      best = value;
      bestDistance = distance;
    }
  }
  return best;
}

function nextKeyframeAtOrAfter(time, keys) {
  for (const value of keys) {
    if (value >= time - 0.002) return value;
  }
  return keys[keys.length - 1];
}

function previousKeyframeAtOrBefore(time, keys) {
  let result = keys[0];
  for (const value of keys) {
    if (value <= time + 0.002) result = value;
    else break;
  }
  return result;
}

function snapRemovalsToKeyframes(removes, keyframes, duration) {
  if (!keyframes.length) {
    return { plan: computeKeepRanges(duration, removes), adjusted: false, keyframes };
  }
  const keys = [...keyframes];
  if (keys[0] > 0.002) keys.unshift(0);
  if (keys[keys.length - 1] < duration - 0.002) keys.push(duration);
  keys.sort((a, b) => a - b);

  const snappedRemoves = [];
  let adjusted = false;
  for (const [start, end] of removes) {
    let snappedStart;
    let snappedEnd;
    if (start <= 0.002) {
      // Head cuts must remove at least the requested duration.
      snappedStart = 0;
      snappedEnd = nextKeyframeAtOrAfter(end, keys);
    } else if (end >= duration - 0.02) {
      // Tail cuts must remove at least the requested duration.
      snappedStart = previousKeyframeAtOrBefore(start, keys);
      snappedEnd = duration;
    } else {
      snappedStart = nearestKeyframe(start, keys);
      snappedEnd = nearestKeyframe(end, keys);
    }
    if (snappedStart <= 0.002) snappedStart = 0;
    if (snappedEnd >= duration - 0.002) snappedEnd = duration;
    if (snappedEnd <= snappedStart + 0.001) {
      adjusted = true;
      continue;
    }
    if (Math.abs(snappedStart - start) > 0.02 || Math.abs(snappedEnd - end) > 0.02) adjusted = true;
    snappedRemoves.push([snappedStart, snappedEnd]);
  }
  if (!snappedRemoves.length) {
    throw new Error('选择区间过短，无法对齐关键帧；请改用精确编码或 GPU 加速模式');
  }
  const plan = computeKeepRanges(duration, snappedRemoves);
  return { plan, adjusted, keyframes: keys };
}

async function copyCutVideo({ info, plan, output, author, onProgress, signal, requestedPlan = null }) {
  const extension = path.extname(output).toLowerCase() || '.mp4';
  const tempOutput = partialPathFor(output);
  const tempWork = await fsp.mkdtemp(path.join(os.tmpdir(), 'videocut-copy-'));
  const metadataArgs = [
    '-map', '0:v:0',
    ...(info.audio ? ['-map', '0:a:0'] : []),
    '-c', 'copy',
    '-map_metadata', '0',
    '-map_chapters', '-1',
    '-metadata', `artist=${author}`,
    '-metadata', `author=${author}`,
    '-metadata', `creator=${author}`,
    ...(info.tags && info.tags.title ? ['-metadata', `title=${info.tags.title}`] : []),
    '-max_muxing_queue_size', '4096'
  ];

  const finalize = async () => {
    const outInfo = await probe(tempOutput);
    if (outInfo.duration <= 0) throw new Error('输出文件无效，未检测到画面');
    await fsp.rm(output, { force: true });
    await fsp.rename(tempOutput, output);
    const finalInfo = await probe(output);
    return {
      output,
      outputUrl: pathToFileURL(output).toString(),
      info: finalInfo,
      originalInfo: info,
      removed: plan.removed,
      removedDuration: plan.removedDuration,
      keptDuration: plan.keptDuration,
      author,
      audioCopied: Boolean(info.audio),
      videoCopied: true,
      reencoded: false,
      mode: 'copy',
      encoder: 'copy',
      hardware: false
    };
  };

  try {
    if (plan.keep.length === 1) {
      const [start, end] = plan.keep[0];
      await runFfmpeg([
        '-ss', formatSeconds(start),
        '-t', formatSeconds(end - start),
        '-i', info.path,
        ...metadataArgs,
        tempOutput
      ], {
        expectedDuration: end - start,
        signal,
        onProgress: (progress) => {
          if (onProgress) onProgress(clamp01(progress), null);
        }
      });
      return await finalize();
    }

    const parts = [];
    const total = plan.keep.reduce((sum, [start, end]) => sum + (end - start), 0);
    let processed = 0;
    for (let i = 0; i < plan.keep.length; i += 1) {
      const [start, end] = plan.keep[i];
      const length = end - start;
      const part = path.join(tempWork, `part-${i}.mkv`);
      await runFfmpeg([
        '-ss', formatSeconds(start),
        '-t', formatSeconds(length),
        '-i', info.path,
        '-map', '0:v:0',
        ...(info.audio ? ['-map', '0:a:0'] : []),
        '-c', 'copy',
        '-sn', '-dn',
        '-avoid_negative_ts', 'make_zero',
        '-f', 'matroska',
        part
      ], {
        expectedDuration: length,
        signal,
        onProgress: (progress) => {
          if (onProgress) {
            const within = processed + clamp01(progress) * length;
            onProgress(0.82 * (within / total), within);
          }
        }
      });
      parts.push(part);
      processed += length;
    }

    const listFile = path.join(tempWork, 'parts.txt');
    const lines = parts.map((part) => {
      const normalized = part.replace(/\\/g, '/').replace(/'/g, "'\\''");
      return `file '${normalized}'`;
    });
    await fsp.writeFile(listFile, `${lines.join('\n')}\n`, 'utf8');
    await runFfmpeg([
      '-f', 'concat',
      '-safe', '0',
      '-i', listFile,
      ...metadataArgs,
      '-t', formatSeconds(plan.keptDuration),
      tempOutput
    ], {
      expectedDuration: plan.keptDuration,
      signal,
      onProgress: (progress) => {
        if (onProgress) onProgress(0.82 + clamp01(progress) * 0.18, null);
      }
    });
    return await finalize();
  } catch (err) {
    await fsp.rm(tempOutput, { force: true }).catch(() => {});
    throw err;
  } finally {
    await fsp.rm(tempWork, { recursive: true, force: true }).catch(() => {});
  }
}

async function cutVideo({ source, output, removes, author = APP_AUTHOR, mode = 'cpu', gpuInfo = null, onProgress, signal, info: providedInfo }) {
  if (!ffmpegAvailable()) throw new Error('未找到 ffmpeg，请检查 vendor/bin 目录');
  const info = providedInfo || await probe(source);
  if (!info.video) throw new Error('所选文件不包含视频画面');
  if (path.resolve(source).toLowerCase() === path.resolve(output).toLowerCase()) {
    throw new Error('输出文件不能与源文件相同');
  }
  const plan = computeKeepRanges(info.duration, removes);
  await fsp.mkdir(path.dirname(output), { recursive: true });

  if (mode === 'copy') {
    // Pure stream copy: never initialize an encoder and never decode video.
    return copyCutVideo({
      info,
      plan,
      output,
      author,
      onProgress,
      signal
    });
  }

  const extension = path.extname(output).toLowerCase() || '.mp4';
  const tempWork = await fsp.mkdtemp(path.join(os.tmpdir(), 'videocut-'));
  const tempOutput = partialPathFor(output);
  const tempVideo = path.join(tempWork, `video${extension}`);
  const mergedAudio = path.join(tempWork, 'audio.mka');
  const passLogFile = path.join(tempWork, 'x264pass');
  const encoderSelection = selectVideoEncoder(info, output, mode, gpuInfo);
  const twoPass = !encoderSelection.hardware && encoderSelection.name === 'libx264';
  const copyAudio = Boolean(info.audio && canCopyAudio(info.audio.codec, extension));

  const reportVideo = (base, span) => (progress, seconds) => {
    if (onProgress) onProgress(base + clamp01(progress) * span, seconds);
  };

  const encodeVideo = async (target) => {
    if (copyAudio) {
      if (twoPass) {
        await runFfmpeg(
          buildExactArgs(info, plan, target, author, { videoOnly: true, pass: 1, passLogFile, encoderSelection }),
          { expectedDuration: plan.keptDuration, signal, onProgress: reportVideo(0, 0.36) }
        );
        await runFfmpeg(
          buildExactArgs(info, plan, target, author, { videoOnly: true, pass: 2, passLogFile, encoderSelection }),
          { expectedDuration: plan.keptDuration, signal, onProgress: reportVideo(0.36, 0.46) }
        );
      } else {
        await runFfmpeg(
          buildExactArgs(info, plan, target, author, { videoOnly: true, encoderSelection }),
          { expectedDuration: plan.keptDuration, signal, onProgress: reportVideo(0, 0.82) }
        );
      }
      return;
    }
    if (twoPass) {
      await runFfmpeg(
        buildExactArgs(info, plan, target, author, { pass: 1, passLogFile, encoderSelection }),
        { expectedDuration: plan.keptDuration, signal, onProgress: reportVideo(0, 0.48) }
      );
      await runFfmpeg(
        buildExactArgs(info, plan, target, author, { pass: 2, passLogFile, encoderSelection }),
        { expectedDuration: plan.keptDuration, signal, onProgress: reportVideo(0.48, 0.52) }
      );
    } else {
      await runFfmpeg(
        buildExactArgs(info, plan, target, author, { encoderSelection }),
        { expectedDuration: plan.keptDuration, signal, onProgress: reportVideo(0, 1) }
      );
    }
  };

  const buildCopiedAudio = async () => {
    const parts = [];
    const total = plan.keep.reduce((sum, [s, e]) => sum + (e - s), 0);
    let processed = 0;
    for (let i = 0; i < plan.keep.length; i += 1) {
      const [start, end] = plan.keep[i];
      const part = path.join(tempWork, `audio-${i}.mka`);
      const length = end - start;
      await runFfmpeg(
        audioExtractArgs(info, start, end, part),
        {
          expectedDuration: length,
          signal,
          onProgress: (progress) => {
            if (onProgress) {
              const within = processed + clamp01(progress) * length;
              onProgress(0.82 + 0.1 * (within / total), within);
            }
          }
        }
      );
      parts.push(part);
      processed += length;
    }
    if (parts.length === 1) return parts[0];

    const listFile = path.join(tempWork, 'audio-files.txt');
    const lines = parts.map((part) => {
      const normalized = part.replace(/\\/g, '/').replace(/'/g, "'\\''");
      return `file '${normalized}'`;
    });
    await fsp.writeFile(listFile, `${lines.join('\n')}\n`, 'utf8');
    await runFfmpeg(audioConcatArgs(listFile, mergedAudio), { signal });
    return mergedAudio;
  };

  try {
    if (copyAudio) {
      await encodeVideo(tempVideo);
      const audioPath = await buildCopiedAudio();
      await runFfmpeg(
        audioMuxArgs(tempVideo, audioPath, tempOutput, author, extension, plan.keptDuration),
        {
          expectedDuration: plan.keptDuration,
          signal,
          onProgress: (progress) => {
            if (onProgress) onProgress(0.92 + clamp01(progress) * 0.08, null);
          }
        }
      );
    } else {
      await encodeVideo(tempOutput);
    }

    const outInfo = await probe(tempOutput);
    if (outInfo.duration <= 0) throw new Error('输出文件无效，未检测到画面');
    await fsp.rm(output, { force: true });
    await fsp.rename(tempOutput, output);
    const finalInfo = await probe(output);
    return {
      output,
      outputUrl: pathToFileURL(output).toString(),
      info: finalInfo,
      originalInfo: info,
      removed: plan.removed,
      removedDuration: plan.removedDuration,
      keptDuration: plan.keptDuration,
      author,
      audioCopied: copyAudio,
      videoCopied: false,
      mode: encoderSelection.hardware ? 'gpu' : 'cpu',
      encoder: encoderSelection.name,
      hardware: encoderSelection.hardware,
      encoderFallback: Boolean(encoderSelection.fallback)
    };
  } catch (err) {
    await fsp.rm(tempOutput, { force: true }).catch(() => {});
    throw err;
  } finally {
    await fsp.rm(tempWork, { recursive: true, force: true }).catch(() => {});
  }
}

const COPY_MERGE_TOLERANCE = 0.05;

function relativeDelta(actual, reference) {
  const a = Number(actual) || 0;
  const b = Number(reference) || 0;
  if (a === b) return 0;
  const base = Math.max(Math.abs(a), Math.abs(b), 1);
  return Math.abs(a - b) / base;
}

function percentDelta(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function mergeCopyCompatibility(inputs) {
  const ref = inputs[0];
  const refVideo = ref && ref.video;
  const refAudio = ref && ref.audio;
  const needs = new Array(inputs.length).fill(false);
  if (!refVideo) return { ok: false, reason: '第一个视频不包含视频画面', needs };

  for (let index = 1; index < inputs.length; index += 1) {
    const info = inputs[index];
    const label = `第 ${index + 1} 个视频（${info.name}）`;
    if (!info.video) return { ok: false, reason: `${label}不包含视频画面`, needs };
    if (info.video.codec !== refVideo.codec) {
      return { ok: false, reason: `${label}的视频编码为 ${info.video.codec}，与首段的 ${refVideo.codec} 不同`, needs };
    }
    if (Math.abs((info.video.rotation || 0) - (refVideo.rotation || 0)) > 0.1) {
      return { ok: false, reason: `${label}的旋转信息与首段不同`, needs };
    }

    const widthDelta = relativeDelta(info.video.width, refVideo.width);
    const heightDelta = relativeDelta(info.video.height, refVideo.height);
    const fpsDelta = relativeDelta(info.video.fps || 0, refVideo.fps || 0);
    if (widthDelta > COPY_MERGE_TOLERANCE + 1e-9) {
      return { ok: false, reason: `${label}宽度与首段相差 ${percentDelta(widthDelta)}，超过 ±5% 容差`, needs };
    }
    if (heightDelta > COPY_MERGE_TOLERANCE + 1e-9) {
      return { ok: false, reason: `${label}高度与首段相差 ${percentDelta(heightDelta)}，超过 ±5% 容差`, needs };
    }
    if (fpsDelta > COPY_MERGE_TOLERANCE + 1e-9) {
      return { ok: false, reason: `${label}帧率与首段相差 ${percentDelta(fpsDelta)}，超过 ±5% 容差`, needs };
    }

    let need = widthDelta > 1e-6 || heightDelta > 1e-6 || fpsDelta > 1e-6;
    if ((info.video.pixFmt || '') !== (refVideo.pixFmt || '')) need = true;

    if (refAudio) {
      if (info.audio) {
        if (info.audio.codec !== refAudio.codec) {
          return { ok: false, reason: `${label}音频编码为 ${info.audio.codec}，与首段的 ${refAudio.codec} 不同`, needs };
        }
        if (info.audio.channels !== refAudio.channels) {
          return { ok: false, reason: `${label}音频声道数与首段不同`, needs };
        }
        const rateDelta = relativeDelta(info.audio.sampleRate, refAudio.sampleRate);
        if (rateDelta > COPY_MERGE_TOLERANCE + 1e-9) {
          return { ok: false, reason: `${label}音频采样率与首段相差 ${percentDelta(rateDelta)}，超过 ±5% 容差`, needs };
        }
        if (rateDelta > 1e-6) need = true;
      } else {
        // Missing audio can be filled with silence and then joined losslessly.
        need = true;
      }
    } else if (info.audio) {
      return { ok: false, reason: `${label}包含音轨，但首段没有音轨，无法在仅合并模式下保留`, needs };
    }

    if (need) needs[index] = true;
  }
  const adaptationCount = needs.filter(Boolean).length;
  return {
    ok: true,
    needs,
    adaptationCount,
    needsAdaptation: adaptationCount > 0,
    tolerance: COPY_MERGE_TOLERANCE
  };
}

function formatFpsText(value) {
  const fps = Number(value) || 0;
  return `${Number.isInteger(fps) ? fps : fps.toFixed(2)} fps`;
}

function concatListLine(filePath) {
  const normalized = String(filePath).replace(/\\/g, '/').replace(/'/g, "'\\''");
  return `file '${normalized}'`;
}

async function copyMergeVideos({ inputs, files, output, author, onProgress, signal }) {
  const tempWork = await fsp.mkdtemp(path.join(os.tmpdir(), 'videocut-merge-copy-'));
  const tempOutput = partialPathFor(output);
  const listFile = path.join(tempWork, 'concat.txt');
  const totalDuration = inputs.reduce((sum, info) => sum + info.duration, 0);
  const hasAudio = Boolean(inputs[0].audio);

  try {
    const concatPaths = files.map((file) => path.resolve(file));
    await fsp.writeFile(listFile, `${concatPaths.map(concatListLine).join('\n')}\n`, 'utf8');
    const args = [
      '-f', 'concat',
      '-safe', '0',
      '-i', listFile,
      '-map', '0:v:0',
      ...(hasAudio ? ['-map', '0:a:0'] : []),
      '-c', 'copy',
      '-sn', '-dn',
      '-map_metadata', '0',
      '-map_chapters', '-1',
      '-metadata', `artist=${author}`,
      '-metadata', `author=${author}`,
      '-metadata', `creator=${author}`,
      '-avoid_negative_ts', 'make_zero',
      '-max_muxing_queue_size', '4096',
      tempOutput
    ];
    await runFfmpeg(args, {
      expectedDuration: totalDuration,
      signal,
      onProgress: (progress) => {
        if (onProgress) onProgress(clamp01(progress), null);
      }
    });

    const outInfo = await probe(tempOutput);
    if (outInfo.duration <= 0) throw new Error('输出文件无效，未检测到画面');
    await fsp.rm(output, { force: true });
    await fsp.rename(tempOutput, output);
    const finalInfo = await probe(output);
    return {
      output,
      outputUrl: pathToFileURL(output).toString(),
      info: finalInfo,
      originalInfo: inputs[0],
      inputs: inputs.map((info) => ({ name: info.name, duration: info.duration, size: info.size })),
      inputCount: inputs.length,
      inputDuration: totalDuration,
      mode: 'copy',
      encoder: 'copy',
      hardware: false,
      videoCopied: true,
      audioCopied: hasAudio,
      reencoded: false,
      normalizedClips: 0,
      tolerance: COPY_MERGE_TOLERANCE,
      author,
      merge: true
    };
  } catch (err) {
    await fsp.rm(tempOutput, { force: true }).catch(() => {});
    throw new Error(`无损流复制失败：${err.message || err}。请确认视频参数一致，或改用精确编码 / GPU 加速`);
  } finally {
    await fsp.rm(tempWork, { recursive: true, force: true }).catch(() => {});
  }
}

function mergeTargetFor(inputs) {
  const first = inputs[0];
  const sourceVideo = first.video;
  const width = Math.max(2, Math.round(sourceVideo.width / 2) * 2);
  const height = Math.max(2, Math.round(sourceVideo.height / 2) * 2);
  const fps = sourceVideo.fps > 0 ? sourceVideo.fps : 30;
  let pixFmt = sourceVideo.pixFmt || 'yuv420p';
  if (pixFmt === 'yuvj420p') pixFmt = 'yuv420p';
  if (!/^(yuvj?4(20|22|44)p(10|12)?le?|nv12|gray)$/.test(pixFmt)) pixFmt = 'yuv420p';

  const audioRef = inputs.find((info) => info.audio) || null;
  let audio = null;
  if (audioRef) {
    const channels = audioRef.audio.channels || 2;
    let layout = audioRef.audio.channelLayout || '';
    if (!layout) layout = channels === 1 ? 'mono' : channels === 2 ? 'stereo' : 'stereo';
    if (channels > 2 && !audioRef.audio.channelLayout) layout = 'stereo';
    const actualChannels = layout === 'mono' ? 1 : (layout === 'stereo' ? 2 : channels);
    audio = {
      reference: audioRef,
      sampleRate: audioRef.audio.sampleRate || 48000,
      channels: actualChannels,
      layout,
      bitRate: safeAudioBitrate(audioRef)
    };
  }
  return { first, width, height, fps, pixFmt, audio };
}

function buildMergeFilter(inputs, target, includeAudio) {
  const graph = [];
  for (let index = 0; index < inputs.length; index += 1) {
    const info = inputs[index];
    const fps = Number(target.fps.toFixed(6));
    graph.push(
      `[${index}:v:0]scale=${target.width}:${target.height}:force_original_aspect_ratio=decrease,` +
      `pad=${target.width}:${target.height}:(ow-iw)/2:(oh-ih)/2:color=black,` +
      `setsar=1,fps=${fps},format=${target.pixFmt},setpts=PTS-STARTPTS[v${index}]`
    );
    if (includeAudio && target.audio) {
      const formatAudio = `aformat=sample_fmts=fltp:sample_rates=${target.audio.sampleRate}:channel_layouts=${target.audio.layout}`;
      if (info.audio) {
        graph.push(
          `[${index}:a:0]aresample=${target.audio.sampleRate}:async=1:first_pts=0,${formatAudio},asetpts=PTS-STARTPTS[a${index}]`
        );
      } else {
        graph.push(
          `anullsrc=channel_layout=${target.audio.layout}:sample_rate=${target.audio.sampleRate},` +
          `atrim=duration=${formatSeconds(info.duration)},${formatAudio},asetpts=PTS-STARTPTS[a${index}]`
        );
      }
    }
  }
  const joined = [];
  for (let index = 0; index < inputs.length; index += 1) {
    joined.push(`[v${index}]`);
    if (includeAudio && target.audio) joined.push(`[a${index}]`);
  }
  graph.push(
    `${joined.join('')}concat=n=${inputs.length}:v=1:a=${includeAudio && target.audio ? 1 : 0}[vout]` +
    `${includeAudio && target.audio ? '[aout]' : ''}`
  );
  return graph.join(';');
}

function appendMergeVideoArgs(args, selection, videoBitrate, target) {
  const first = target.first;
  args.push('-c:v', selection.name);
  if (selection.hardware) {
    if (selection.family === 'nvenc') {
      args.push(
        '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr',
        '-b:v', String(videoBitrate),
        '-maxrate', String(Math.round(videoBitrate * 1.35)),
        '-bufsize', String(videoBitrate * 2),
        '-spatial_aq', '1', '-temporal_aq', '1'
      );
    } else if (selection.family === 'qsv') {
      args.push(
        '-preset', 'medium',
        '-b:v', String(videoBitrate),
        '-maxrate', String(Math.round(videoBitrate * 1.35)),
        '-bufsize', String(videoBitrate * 2)
      );
    } else if (selection.family === 'amf') {
      args.push(
        '-quality', 'quality', '-rc', 'vbr_peak',
        '-b:v', String(videoBitrate),
        '-maxrate', String(Math.round(videoBitrate * 1.35)),
        '-bufsize', String(videoBitrate * 2)
      );
    }
  } else {
    args.push('-preset', 'fast', '-b:v', String(videoBitrate));
    if (selection.name === 'libx264' || selection.name === 'libx265') {
      args.push('-maxrate', String(Math.round(videoBitrate * 1.35)), '-bufsize', String(videoBitrate * 2));
    }
  }
  args.push('-pix_fmt', target.pixFmt);
  if (target.fps > 0) args.push('-r', String(Number(target.fps.toFixed(6))), '-fps_mode', 'cfr');
  const video = first.video;
  if (video.colorSpace) args.push('-colorspace', video.colorSpace);
  if (video.colorTransfer) args.push('-color_trc', video.colorTransfer);
  if (video.colorPrimaries) args.push('-color_primaries', video.colorPrimaries);
  if (video.colorRange) args.push('-color_range', video.colorRange);
}

async function encodeMergeVideos({ inputs, files, output, mode, gpuInfo, author, onProgress, signal }) {
  const tempWork = await fsp.mkdtemp(path.join(os.tmpdir(), 'videocut-merge-'));
  const tempOutput = partialPathFor(output);
  const passLogFile = path.join(tempWork, 'x264pass');
  const extension = path.extname(output).toLowerCase();
  const target = mergeTargetFor(inputs);
  const selection = selectVideoEncoder(target.first, output, mode, gpuInfo);
  const twoPass = !selection.hardware && selection.name === 'libx264';
  const totalDuration = inputs.reduce((sum, info) => sum + info.duration, 0);
  const videoBitrate = Math.max(...inputs.map((info) => safeVideoBitrate(info)));
  const hasAudio = Boolean(target.audio);
  const inputArgs = [];
  for (const file of files) inputArgs.push('-i', file);

  const appendAudio = (args) => {
    if (!hasAudio) return;
    const encoder = encoderForAudio(target.audio.reference, extension);
    args.push('-c:a', encoder);
    if (encoder !== 'flac') args.push('-b:a', String(target.audio.bitRate));
    args.push('-ar', String(target.audio.sampleRate), '-ac', String(target.audio.channels));
  };

  const runPhase = async (includeAudio, pass = 0, targetPath, base, span) => {
    const filter = buildMergeFilter(inputs, target, includeAudio);
    const args = [...inputArgs, '-filter_complex', filter];
    args.push('-map', '[vout]');
    if (includeAudio && hasAudio) args.push('-map', '[aout]');
    appendMergeVideoArgs(args, selection, videoBitrate, target);
    if (pass && passLogFile) args.push('-pass', String(pass), '-passlogfile', passLogFile);
    if (includeAudio) appendAudio(args);
    if (pass === 1) {
      args.push('-an', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null');
    } else {
      args.push('-map_metadata', '0', '-map_chapters', '-1');
      args.push('-metadata', `artist=${author}`);
      args.push('-metadata', `author=${author}`);
      args.push('-metadata', `creator=${author}`);
      if (extension === '.mp4' || extension === '.m4v' || extension === '.mov') {
        args.push('-movflags', '+faststart');
      }
      args.push('-max_muxing_queue_size', '4096', targetPath);
    }
    await runFfmpeg(args, {
      expectedDuration: totalDuration,
      signal,
      onProgress: (progress, seconds) => {
        if (onProgress) onProgress(base + clamp01(progress) * span, seconds);
      }
    });
  };

  try {
    if (twoPass) {
      await runPhase(false, 1, null, 0, 0.44);
      await runPhase(true, 2, tempOutput, 0.44, 0.56);
    } else {
      await runPhase(true, 0, tempOutput, 0, 1);
    }

    const outInfo = await probe(tempOutput);
    if (outInfo.duration <= 0) throw new Error('输出文件无效，未检测到画面');
    await fsp.rm(output, { force: true });
    await fsp.rename(tempOutput, output);
    const finalInfo = await probe(output);
    return {
      output,
      outputUrl: pathToFileURL(output).toString(),
      info: finalInfo,
      originalInfo: inputs[0],
      inputs: inputs.map((info) => ({ name: info.name, duration: info.duration, size: info.size })),
      inputCount: inputs.length,
      inputDuration: totalDuration,
      mode: selection.hardware ? 'gpu' : 'cpu',
      encoder: selection.name,
      hardware: selection.hardware,
      encoderFallback: Boolean(selection.fallback),
      videoCopied: false,
      audioCopied: false,
      target: {
        width: target.width,
        height: target.height,
        fps: target.fps,
        pixFmt: target.pixFmt,
        audio: target.audio ? {
          sampleRate: target.audio.sampleRate,
          channels: target.audio.channels,
          layout: target.audio.layout,
          bitRate: target.audio.bitRate
        } : null
      },
      author,
      merge: true
    };
  } catch (err) {
    await fsp.rm(tempOutput, { force: true }).catch(() => {});
    throw err;
  } finally {
    await fsp.rm(tempWork, { recursive: true, force: true }).catch(() => {});
  }
}

async function mergeVideos({ files, output, mode = 'cpu', gpuInfo = null, author = APP_AUTHOR, onProgress, signal }) {
  if (!ffmpegAvailable()) throw new Error('未找到 ffmpeg，请检查 vendor/bin 目录');
  const paths = (Array.isArray(files) ? files : []).filter(Boolean);
  if (paths.length < 2) throw new Error('至少需要两个视频才能合并');
  if (!output) throw new Error('请选择合并后的输出文件');
  const outputKey = path.resolve(output).toLowerCase();
  if (paths.some((file) => path.resolve(file).toLowerCase() === outputKey)) {
    throw new Error('输出文件不能与任一带入的视频相同');
  }
  const inputs = [];
  for (const file of paths) {
    const info = await probe(file);
    if (!info.video) throw new Error(`${path.basename(file)} 不包含视频画面`);
    inputs.push(info);
  }
  await fsp.mkdir(path.dirname(output), { recursive: true });

  if (mode === 'copy') {
    const compatibility = mergeCopyCompatibility(inputs);
    if (!compatibility.ok) {
      throw new Error(`${compatibility.reason}。仅合并模式允许画面、帧率与音频采样率存在 ±5% 差异；超出范围请改用精确编码或 GPU 加速。`);
    }
    return copyMergeVideos({ inputs, files: paths, output, author, onProgress, signal });
  }
  return encodeMergeVideos({ inputs, files: paths, output, mode, gpuInfo, author, onProgress, signal });
}

async function copyWholeVideo({ source, output, author = APP_AUTHOR, info: providedInfo, onProgress, signal }) {
  const info = providedInfo || await probe(source);
  if (!info.video) throw new Error('所选文件不包含视频画面');
  await fsp.mkdir(path.dirname(output), { recursive: true });
  const extension = path.extname(output).toLowerCase();
  const tempOutput = partialPathFor(output);
  const args = [
    '-i', source,
    '-map', '0:v:0',
    ...(info.audio ? ['-map', '0:a:0'] : []),
    '-c', 'copy',
    '-sn', '-dn',
    '-map_metadata', '0',
    '-map_chapters', '-1',
    '-metadata', `artist=${author}`,
    '-metadata', `author=${author}`,
    '-metadata', `creator=${author}`,
    '-avoid_negative_ts', 'make_zero'
  ];
  args.push('-max_muxing_queue_size', '4096', tempOutput);
  try {
    await runFfmpeg(args, {
      expectedDuration: info.duration,
      signal,
      onProgress: (progress, seconds) => {
        if (onProgress) onProgress(clamp01(progress), seconds);
      }
    });
    const outInfo = await probe(tempOutput);
    await fsp.rm(output, { force: true });
    await fsp.rename(tempOutput, output);
    const finalInfo = await probe(output);
    return {
      output,
      outputUrl: pathToFileURL(output).toString(),
      info: finalInfo,
      originalInfo: info,
      removed: [],
      removedDuration: 0,
      keptDuration: info.duration,
      author,
      audioCopied: Boolean(info.audio),
      videoCopied: true,
      reencoded: false,
      mode: 'copy',
      encoder: 'copy',
      hardware: false
    };
  } catch (err) {
    await fsp.rm(tempOutput, { force: true }).catch(() => {});
    throw err;
  }
}

function normalizeExportSegments(segments, duration) {
  const cleaned = (Array.isArray(segments) ? segments : [])
    .map((segment) => {
      const start = clampNumber(Array.isArray(segment) ? segment[0] : segment.start, 0, duration);
      const end = clampNumber(Array.isArray(segment) ? segment[1] : segment.end, 0, duration);
      return { start: Math.min(start, end), end: Math.max(start, end) };
    })
    .filter((segment) => segment.end - segment.start >= 0.1)
    .sort((a, b) => a.start - b.start);
  return cleaned;
}

function clampNumber(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

async function exportSegments({
  source,
  outputDir,
  segments,
  mode = 'cpu',
  gpuInfo = null,
  author = APP_AUTHOR,
  onProgress,
  signal
}) {
  if (!ffmpegAvailable()) throw new Error('未找到 ffmpeg，请检查 vendor/bin 目录');
  if (!outputDir) throw new Error('请选择输出文件夹');
  const info = await probe(source);
  if (!info.video) throw new Error('所选文件不包含视频画面');
  const list = normalizeExportSegments(segments, info.duration);
  if (!list.length) throw new Error('请先添加至少一个导出片段');
  await fsp.mkdir(outputDir, { recursive: true });

  const summary = {
    source,
    sourceName: info.name,
    outputDir,
    total: list.length,
    success: 0,
    failed: 0,
    cancelled: false,
    selectedDuration: list.reduce((sum, segment) => sum + segment.end - segment.start, 0),
    outputDuration: 0,
    totalSize: 0,
    results: []
  };

  const report = (meta) => {
    if (onProgress) onProgress(meta);
  };

  try {
    for (let index = 0; index < list.length; index += 1) {
      if (signal && signal.aborted) {
        summary.cancelled = true;
        break;
      }
      const segment = list[index];
      const baseMeta = {
        index,
        total: list.length,
        source,
        sourceStart: segment.start,
        sourceEnd: segment.end
      };
      report({ ...baseMeta, type: 'segment-start', overall: index / list.length, segmentProgress: 0 });

      try {
        const output = await uniqueOutputPath(source, outputDir, `_片段${index + 1}`);
        const fullVideo = segment.start <= 0.02 && segment.end >= info.duration - 0.02;
        let result;
        if (fullVideo) {
          result = await copyWholeVideo({
            source,
            output,
            author,
            info,
            signal,
            onProgress: (progress, seconds) => {
              report({
                ...baseMeta,
                type: 'segment-progress',
                overall: (index + clamp01(progress)) / list.length,
                segmentProgress: clamp01(progress),
                seconds
              });
            }
          });
        } else {
          const removes = [];
          if (segment.start > 0.01) removes.push([0, segment.start]);
          if (segment.end < info.duration - 0.01) removes.push([segment.end, info.duration]);
          result = await cutVideo({
            source,
            output,
            removes,
            author,
            mode,
            gpuInfo,
            info,
            signal,
            onProgress: (progress, seconds) => {
              report({
                ...baseMeta,
                type: 'segment-progress',
                overall: (index + clamp01(progress)) / list.length,
                segmentProgress: clamp01(progress),
                seconds
              });
            }
          });
        }

        const item = {
          index,
          start: segment.start,
          end: segment.end,
          output: result.output,
          name: path.basename(result.output),
          duration: result.info.duration,
          size: result.info.size,
          mode: result.mode,
          encoder: result.encoder,
          videoCopied: result.videoCopied,
          audioCopied: result.audioCopied
        };
        summary.success += 1;
        summary.outputDuration += item.duration;
        summary.totalSize += item.size;
        summary.results.push(item);
        report({
          ...baseMeta,
          type: 'segment-done',
          overall: (index + 1) / list.length,
          segmentProgress: 1,
          output: result.output,
          duration: item.duration,
          size: item.size
        });
      } catch (err) {
        if (err.cancelled || (signal && signal.aborted)) {
          summary.cancelled = true;
          report({ ...baseMeta, type: 'segment-cancelled', overall: index / list.length });
          break;
        }
        summary.failed += 1;
        summary.results.push({
          index,
          start: segment.start,
          end: segment.end,
          error: err.message || String(err)
        });
        report({
          ...baseMeta,
          type: 'segment-error',
          overall: (index + 1) / list.length,
          error: err.message || String(err)
        });
      }
    }
    return summary;
  } catch (err) {
    return { ...summary, error: err.message || String(err) };
  }
}

async function makePreviewProxy({ source, duration, onProgress, signal }) {
  if (!ffmpegAvailable()) throw new Error('未找到 ffmpeg，请检查 vendor/bin 目录');
  const stat = await fsp.stat(source);
  const key = crypto.createHash('sha1')
    .update(`${source}|${stat.mtimeMs}|${duration}|preview-v1`)
    .digest('hex')
    .slice(0, 20);
  const dir = path.join(os.tmpdir(), 'videocut-previews', key);
  const output = path.join(dir, 'preview.mp4');
  try {
    await fsp.access(output);
    return { path: output, url: pathToFileURL(output).toString(), cached: true };
  } catch { /* generate below */ }

  await fsp.mkdir(dir, { recursive: true });
  const temp = path.join(dir, `preview-${process.pid}-${crypto.randomBytes(3).toString('hex')}.mp4`);
  const args = [
    '-i', source,
    '-map', '0:v:0',
    '-map', '0:a:0?',
    '-sn', '-dn',
    '-vf', 'scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2',
    '-c:v', 'libx264',
    '-preset', 'ultrafast',
    '-crf', '27',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '96k',
    '-movflags', '+faststart',
    '-map_metadata', '-1',
    temp
  ];
  try {
    await runFfmpeg(args, { expectedDuration: duration, onProgress, signal });
    await probe(temp);
    await fsp.rm(output, { force: true });
    await fsp.rename(temp, output);
    return { path: output, url: pathToFileURL(output).toString(), cached: false };
  } catch (err) {
    await fsp.rm(temp, { force: true }).catch(() => {});
    throw err;
  }
}

async function makeThumbnails(source, duration, count = 16) {
  if (!ffmpegAvailable() || !(duration > 0)) return null;
  const key = crypto.createHash('sha1').update(`${source}|${duration}|${count}`).digest('hex').slice(0, 16);
  const dir = path.join(os.tmpdir(), 'videocut-thumbnails', key);
  const sprite = path.join(dir, 'sprite.jpg');
  try {
    await fsp.access(sprite);
    const data = await fsp.readFile(sprite);
    return { dataUrl: `data:image/jpeg;base64,${data.toString('base64')}`, count };
  } catch { /* generate below */ }

  await fsp.mkdir(dir, { recursive: true });
  const fps = count / duration;
  const vf = `fps=${fps.toFixed(8)},scale=192:108:force_original_aspect_ratio=increase,crop=192:108,tile=${count}x1:padding=0:margin=0`;
  try {
    await runFfmpeg([
      '-i', source,
      '-vf', vf,
      '-frames:v', '1',
      '-an',
      '-q:v', '4',
      '-f', 'image2',
      sprite
    ], {});
    const data = await fsp.readFile(sprite);
    return { dataUrl: `data:image/jpeg;base64,${data.toString('base64')}`, count };
  } catch {
    return null;
  }
}

function defaultOutputFor(source, outputDir) {
  const parsed = path.parse(source);
  if (outputDir) return path.join(outputDir, `${parsed.name}_裁切${parsed.ext || '.mp4'}`);
  return path.join(parsed.dir, `${parsed.name}_裁切${parsed.ext || '.mp4'}`);
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
  const total = Math.round(seconds * 100) / 100;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
  return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
}

module.exports = {
  APP_AUTHOR,
  get FFMPEG() { return FFMPEG; },
  get FFPROBE() { return FFPROBE; },
  get BIN_DIR() { return BIN_DIR; },
  setBinDir,
  getSourceBinDir,
  VIDEO_EXTENSIONS,
  ffmpegAvailable,
  detectGpuEncoders,
  probe,
  cutVideo,
  copyWholeVideo,
  exportSegments,
  mergeVideos,
  mergeCopyCompatibility,
  COPY_MERGE_TOLERANCE,
  computeKeepRanges,
  mergeRanges,
  makeThumbnails,
  makePreviewProxy,
  defaultOutputFor,
  uniqueOutputPath,
  listVideoFiles,
  formatDuration,
  safeVideoBitrate,
  safeAudioBitrate,
  buildExactArgs,
  selectVideoEncoder,
  probeKeyframeTimes,
  snapRemovalsToKeyframes,
  usesTwoPass,
  canCopyAudio,
  isVideoFile
};