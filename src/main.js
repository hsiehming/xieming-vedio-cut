'use strict';

const { app, BrowserWindow, dialog, ipcMain, Menu, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const ff = require('./lib/ffmpeg');

const APP_NAME = '谢明自制裁影工具';
const WIN_WIDTH = 1440;
const WIN_HEIGHT = 900;

let mainWindow = null;
let activeSingle = null;
let activeBatch = null;
let activeMerge = null;
let activeSegments = null;
let activePreview = null;

function findOpenFileArgs(commandLine) {
  const files = [];
  const seen = new Set();
  for (const arg of commandLine || []) {
    if (!arg || arg.startsWith('-') || arg === '.') continue;
    let full;
    try {
      full = path.resolve(arg);
    } catch {
      continue;
    }
    if (seen.has(full.toLowerCase())) continue;
    if (!fs.existsSync(full) || !ff.isVideoFile(full)) continue;
    seen.add(full.toLowerCase());
    files.push(full);
    if (files.length >= 500) break;
  }
  return files;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WIN_WIDTH,
    height: WIN_HEIGHT,
    minWidth: 1080,
    minHeight: 700,
    show: false,
    frame: false,
    backgroundColor: '#0e1420',
    title: APP_NAME,
    icon: path.join(__dirname, '..', 'assets', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  const startupFiles = findOpenFileArgs(process.argv.slice(1));
  mainWindow.webContents.once('did-finish-load', () => {
    if (startupFiles.length) {
      setTimeout(() => {
        if (mainWindow && !mainWindow.webContents.isDestroyed()) {
          mainWindow.webContents.send('app:openFiles', startupFiles);
        }
      }, 350);
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    sendWindowState();
  });


  mainWindow.on('maximize', sendWindowState);
  mainWindow.on('unmaximize', sendWindowState);
  mainWindow.on('enter-full-screen', sendWindowState);
  mainWindow.on('leave-full-screen', sendWindowState);
  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url !== mainWindow.webContents.getURL()) event.preventDefault();
  });
}

function sendWindowState() {
  if (!mainWindow) return;
  mainWindow.webContents.send('window:state', {
    maximized: mainWindow.isMaximized(),
    fullScreen: mainWindow.isFullScreen()
  });
}

function requireWindow() {
  if (!mainWindow) throw new Error('主窗口不可用');
  return mainWindow;
}

function toMessage(err) {
  if (!err) return '未知错误';
  const raw = String(err.message || err);
  if (/ENOENT/i.test(raw) && /ffmpeg|ffprobe/i.test(raw)) {
    return 'FFmpeg 组件文件缺失，可能被杀毒软件隔离或临时目录被清理；请重新启动软件或重新解压完整安装包';
  }
  return raw.replace(/^Error:\s*/i, '').trim() || '未知错误';
}

async function ensureRuntimeBinaries() {
  const extension = process.platform === 'win32' ? '.exe' : '';
  const names = [`ffmpeg${extension}`, `ffprobe${extension}`];
  const sourceDir = ff.getSourceBinDir();
  const targetDir = path.join(app.getPath('userData'), 'bin');
  const versionMarker = path.join(targetDir, '.runtime-version');
  const readyIn = (dir) => names.every((name) => {
    const file = path.join(dir, name);
    try { return fs.statSync(file).size > 1024; } catch { return false; }
  });

  const sourceReady = readyIn(sourceDir);
  let targetReady = readyIn(targetDir);
  let marker = null;
  try { marker = (await fsp.readFile(versionMarker, 'utf8')).trim(); } catch { /* missing */ }

  if (targetReady && marker === app.getVersion()) {
    ff.setBinDir(targetDir);
    return ff.ffmpegAvailable();
  }
  if (!sourceReady && targetReady) {
    ff.setBinDir(targetDir);
    return ff.ffmpegAvailable();
  }
  if (sourceReady) {
    try {
      await fsp.mkdir(targetDir, { recursive: true });
      for (const name of names) {
        const source = path.join(sourceDir, name);
        const target = path.join(targetDir, name);
        const temporary = `${target}.copying`;
        await fsp.rm(temporary, { force: true });
        await fsp.copyFile(source, temporary);
        await fsp.rm(target, { force: true });
        await fsp.rename(temporary, target);
      }
      await fsp.writeFile(versionMarker, app.getVersion(), 'utf8');
      targetReady = readyIn(targetDir);
      if (targetReady) {
        ff.setBinDir(targetDir);
        return ff.ffmpegAvailable();
      }
    } catch (err) {
      console.warn('Could not prepare stable FFmpeg copy:', err);
    }
    ff.setBinDir(sourceDir);
    return ff.ffmpegAvailable();
  }
  return false;
}

function normalizeRemoves(removeFirst, removeLast, duration) {
  const removes = [];
  const first = Number(removeFirst) || 0;
  const last = Number(removeLast) || 0;
  if (first > 0) removes.push([0, Math.min(first, duration)]);
  if (last > 0) removes.push([Math.max(0, duration - last), duration]);
  return removes;
}

async function probeMany(paths) {
  const results = new Array(paths.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(4, Math.max(1, paths.length)) }, async () => {
    while (cursor < paths.length) {
      const i = cursor;
      cursor += 1;
      const file = paths[i];
      try {
        const info = await ff.probe(file);
        results[i] = { path: file, ok: true, info };
      } catch (err) {
        results[i] = { path: file, ok: false, error: toMessage(err) };
      }
    }
  });
  await Promise.all(workers);
  return results;
}

function registerIpc() {
  ipcMain.handle('app:info', () => ({
    name: APP_NAME,
    author: ff.APP_AUTHOR,
    version: app.getVersion(),
    ffmpegAvailable: ff.ffmpegAvailable(),
    binDir: ff.BIN_DIR,
    platform: process.platform
  }));

  ipcMain.handle('dialog:openVideo', async () => {
    const result = await dialog.showOpenDialog(requireWindow(), {
      title: '选择视频文件',
      properties: ['openFile'],
      filters: [
        { name: '视频文件', extensions: [...ff.VIDEO_EXTENSIONS].map((e) => e.slice(1)) },
        { name: '所有文件', extensions: ['*'] }
      ]
    });
    if (result.canceled || !result.filePaths.length) return null;
    return result.filePaths[0];
  });

  ipcMain.handle('dialog:openFiles', async () => {
    const result = await dialog.showOpenDialog(requireWindow(), {
      title: '添加视频文件',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: '视频文件', extensions: [...ff.VIDEO_EXTENSIONS].map((e) => e.slice(1)) },
        { name: '所有文件', extensions: ['*'] }
      ]
    });
    if (result.canceled) return [];
    return result.filePaths;
  });

  ipcMain.handle('dialog:openFolder', async () => {
    const result = await dialog.showOpenDialog(requireWindow(), {
      title: '选择包含视频的文件夹',
      properties: ['openDirectory', 'multiSelections']
    });
    if (result.canceled) return [];
    return result.filePaths;
  });

  ipcMain.handle('dialog:saveVideo', async (_event, { defaultPath, title }) => {
    const sourceExt = path.extname(defaultPath || '').slice(1) || 'mp4';
    const result = await dialog.showSaveDialog(requireWindow(), {
      title: title || '选择输出文件',
      defaultPath,
      filters: [
        { name: `${sourceExt.toUpperCase()} 视频`, extensions: [sourceExt] },
        { name: 'MP4 视频', extensions: ['mp4'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    });
    if (result.canceled || !result.filePath) return null;
    return result.filePath;
  });

  ipcMain.handle('dialog:chooseOutputDir', async () => {
    const result = await dialog.showOpenDialog(requireWindow(), {
      title: '选择输出文件夹',
      properties: ['openDirectory', 'createDirectory']
    });
    if (result.canceled || !result.filePaths.length) return null;
    return result.filePaths[0];
  });

  ipcMain.handle('files:listFolder', async (_event, folders) => {
    const lists = await Promise.all((folders || []).map((dir) => ff.listVideoFiles(dir, true)));
    return [...new Set(lists.flat())];
  });

  ipcMain.handle('files:resolveDrop', async (_event, paths) => {
    const found = [];
    const seen = new Set();
    for (const raw of Array.isArray(paths) ? paths : []) {
      if (!raw) continue;
      let full;
      try {
        full = path.resolve(raw);
      } catch {
        continue;
      }
      let stat;
      try {
        stat = await fsp.stat(full);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        const videos = await ff.listVideoFiles(full, true);
        for (const video of videos) {
          const key = video.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          found.push(video);
        }
      } else if (stat.isFile() && ff.isVideoFile(full)) {
        const key = full.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        found.push(full);
      }
      if (found.length >= 500) break;
    }
    return found;
  });

  ipcMain.handle('app:detectGpu', async () => ff.detectGpuEncoders());

  ipcMain.handle('video:probe', async (_event, file) => {
    try {
      return await ff.probe(file);
    } catch (err) {
      throw new Error(toMessage(err));
    }
  });

  ipcMain.handle('video:probeMany', async (_event, files) => probeMany(files || []));

  ipcMain.handle('video:thumbnails', async (_event, { source, duration, count }) => {
    const safeCount = Math.min(64, Math.max(8, Number.parseInt(count, 10) || 16));
    return ff.makeThumbnails(source, duration, safeCount);
  });

  ipcMain.handle('preview:start', async (event, { source, duration }) => {
    if (activePreview) return { ok: false, error: '已有兼容预览任务正在进行' };
    const controller = new AbortController();
    activePreview = controller;
    const sender = event.sender;
    let lastSent = 0;
    try {
      const result = await ff.makePreviewProxy({
        source,
        duration,
        signal: controller.signal,
        onProgress: (progress) => {
          const now = Date.now();
          if (now - lastSent > 100 && !sender.isDestroyed()) {
            lastSent = now;
            sender.send('preview:progress', { progress });
          }
        }
      });
      return { ok: true, result };
    } catch (err) {
      return { ok: false, cancelled: Boolean(err.cancelled), error: toMessage(err) };
    } finally {
      activePreview = null;
    }
  });

  ipcMain.handle('preview:cancel', () => {
    if (activePreview) activePreview.abort();
    return true;
  });

  ipcMain.handle('video:defaultOutput', async (_event, { source, outputDir }) => {
    return ff.defaultOutputFor(source, outputDir);
  });

  ipcMain.handle('video:uniqueOutput', async (_event, { source, outputDir, suffix }) => {
    if (outputDir) await fsp.mkdir(outputDir, { recursive: true });
    return ff.uniqueOutputPath(source, outputDir || path.dirname(source), suffix || '_裁切');
  });

  ipcMain.handle('cut:start', async (event, payload) => {
    if (activeSingle) throw new Error('已有裁切任务正在进行');
    const controller = new AbortController();
    activeSingle = controller;
    const sender = event.sender;
    let lastSent = 0;
    const mode = ['cpu', 'gpu', 'copy'].includes(payload.mode) ? payload.mode : 'cpu';
    try {
      const info = await ff.probe(payload.source);
      const gpuInfo = mode === 'gpu' ? await ff.detectGpuEncoders() : null;
      const result = await ff.cutVideo({
        source: payload.source,
        output: payload.output,
        removes: payload.removes,
        author: ff.APP_AUTHOR,
        mode,
        gpuInfo,
        info,
        signal: controller.signal,
        onProgress: (progress, seconds) => {
          const now = Date.now();
          if (now - lastSent > 80) {
            lastSent = now;
            if (!sender.isDestroyed()) sender.send('cut:progress', { progress, seconds });
          }
        }
      });
      return { ok: true, result };
    } catch (err) {
      return { ok: false, cancelled: Boolean(err.cancelled), error: toMessage(err) };
    } finally {
      activeSingle = null;
    }
  });

  ipcMain.handle('cut:cancel', () => {
    if (activeSingle) activeSingle.abort();
    return true;
  });

  ipcMain.handle('batch:start', async (event, payload) => {
    if (activeBatch) throw new Error('已有批量任务正在进行');
    const controller = new AbortController();
    activeBatch = controller;
    const sender = event.sender;
    const files = Array.isArray(payload.files) ? payload.files : [];
    const removeFirst = Math.max(0, Number(payload.removeFirst) || 0);
    const removeLast = Math.max(0, Number(payload.removeLast) || 0);
    const outputDir = payload.outputDir;
    const mode = ['cpu', 'gpu', 'copy'].includes(payload.mode) ? payload.mode : 'cpu';
    const gpuInfo = mode === 'gpu' ? await ff.detectGpuEncoders() : null;

    if (!files.length) return { ok: false, error: '请先添加视频文件' };
    if (removeFirst <= 0 && removeLast <= 0) return { ok: false, error: '请输入要裁切的秒数' };
    if (!outputDir) return { ok: false, error: '请选择输出文件夹' };

    await fsp.mkdir(outputDir, { recursive: true });
    const summary = { total: files.length, success: 0, failed: 0, cancelled: false, results: [] };

    try {
      for (let index = 0; index < files.length; index += 1) {
        if (controller.signal.aborted) {
          summary.cancelled = true;
          break;
        }
        const source = files[index];
        const base = { index, total: files.length, source, name: path.basename(source) };
        if (!sender.isDestroyed()) sender.send('batch:progress', { type: 'file-start', ...base, overall: index / files.length });

        try {
          const info = await ff.probe(source);
          if (!info.video) throw new Error('文件不包含视频画面');
          const removes = normalizeRemoves(removeFirst, removeLast, info.duration);
          if (!removes.length) throw new Error('视频时长不足以执行裁切');
          const keepDuration = info.duration - removes.reduce((sum, [s, e]) => sum + (e - s), 0);
          if (keepDuration < 0.1) throw new Error('裁切秒数超过视频长度，无法保留内容');

          const output = await ff.uniqueOutputPath(source, outputDir, '_裁切');
          let lastSent = 0;
          const result = await ff.cutVideo({
            source,
            output,
            removes,
            author: ff.APP_AUTHOR,
            mode,
            gpuInfo,
            info,
            signal: controller.signal,
            onProgress: (fileProgress, seconds) => {
              const now = Date.now();
              if (now - lastSent > 100) {
                lastSent = now;
                if (!sender.isDestroyed()) {
                  sender.send('batch:progress', {
                    type: 'file-progress',
                    ...base,
                    fileProgress,
                    seconds,
                    overall: (index + fileProgress) / files.length
                  });
                }
              }
            }
          });

          summary.success += 1;
          summary.results.push({ source, ok: true, output: result.output, removedDuration: result.removedDuration });
          if (!sender.isDestroyed()) {
            sender.send('batch:progress', {
              type: 'file-done',
              ...base,
              output: result.output,
              removedDuration: result.removedDuration,
              overall: (index + 1) / files.length
            });
          }
        } catch (err) {
          if (err.cancelled || controller.signal.aborted) {
            summary.cancelled = true;
            if (!sender.isDestroyed()) {
              sender.send('batch:progress', { type: 'cancelled', ...base });
            }
            break;
          }
          summary.failed += 1;
          summary.results.push({ source, ok: false, error: toMessage(err) });
          if (!sender.isDestroyed()) {
            sender.send('batch:progress', {
              type: 'file-error',
              ...base,
              error: toMessage(err),
              overall: (index + 1) / files.length
            });
          }
        }
      }
      return { ok: true, summary };
    } catch (err) {
      return { ok: false, error: toMessage(err), summary };
    } finally {
      activeBatch = null;
    }
  });

  ipcMain.handle('batch:cancel', () => {
    if (activeBatch) activeBatch.abort();
    return true;
  });

  ipcMain.handle('merge:start', async (event, payload) => {
    if (activeMerge) throw new Error('已有视频合并任务正在进行');
    const controller = new AbortController();
    activeMerge = controller;
    const sender = event.sender;
    const files = Array.isArray(payload.files) ? payload.files : [];
    const mode = ['cpu', 'gpu', 'copy'].includes(payload.mode) ? payload.mode : 'cpu';
    let lastSent = 0;
    try {
      const gpuInfo = mode === 'gpu' ? await ff.detectGpuEncoders() : null;
      const result = await ff.mergeVideos({
        files,
        output: payload.output,
        mode,
        gpuInfo,
        author: ff.APP_AUTHOR,
        signal: controller.signal,
        onProgress: (progress, seconds) => {
          const now = Date.now();
          if (now - lastSent > 90) {
            lastSent = now;
            if (!sender.isDestroyed()) sender.send('merge:progress', { progress, seconds });
          }
        }
      });
      return { ok: true, result };
    } catch (err) {
      return { ok: false, cancelled: Boolean(err.cancelled), error: toMessage(err) };
    } finally {
      activeMerge = null;
    }
  });

  ipcMain.handle('merge:cancel', () => {
    if (activeMerge) activeMerge.abort();
    return true;
  });

  ipcMain.handle('segment:start', async (event, payload) => {
    if (activeSegments) throw new Error('已有分段导出任务正在进行');
    const controller = new AbortController();
    activeSegments = controller;
    const sender = event.sender;
    const mode = ['cpu', 'gpu', 'copy'].includes(payload.mode) ? payload.mode : 'cpu';
    let lastSent = 0;
    try {
      const gpuInfo = mode === 'gpu' ? await ff.detectGpuEncoders() : null;
      const result = await ff.exportSegments({
        source: payload.source,
        outputDir: payload.outputDir,
        segments: payload.segments,
        mode,
        gpuInfo,
        author: ff.APP_AUTHOR,
        signal: controller.signal,
        onProgress: (meta) => {
          const now = Date.now();
          if (meta.type === 'segment-progress' && now - lastSent < 100) return;
          lastSent = now;
          if (!sender.isDestroyed()) sender.send('segment:progress', meta);
        }
      });
      return { ok: true, result };
    } catch (err) {
      return { ok: false, cancelled: Boolean(err.cancelled), error: toMessage(err) };
    } finally {
      activeSegments = null;
    }
  });

  ipcMain.handle('segment:cancel', () => {
    if (activeSegments) activeSegments.abort();
    return true;
  });

  ipcMain.handle('app:openPath', async (_event, target) => {
    if (!target) return false;
    const err = await shell.openPath(target);
    return !err;
  });

  ipcMain.handle('app:showItem', (_event, target) => {
    if (!target) return false;
    shell.showItemInFolder(target);
    return true;
  });

  ipcMain.handle('window:minimize', () => { if (mainWindow) mainWindow.minimize(); });
  ipcMain.handle('window:toggleMaximize', () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.handle('window:close', () => {
    if (mainWindow) mainWindow.close();
  });
  ipcMain.handle('window:toggleFullscreen', () => {
    if (!mainWindow) return;
    mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      const fileArgs = findOpenFileArgs(commandLine.slice(1));
      if (fileArgs.length && !mainWindow.webContents.isDestroyed()) {
        mainWindow.webContents.send('app:openFiles', fileArgs);
      }
    }
  });

  app.whenReady().then(async () => {
    app.setAppUserModelId('com.xieming.videocut');
    try {
      await ensureRuntimeBinaries();
    } catch (err) {
      console.warn('FFmpeg runtime preparation failed:', err);
    }
    Menu.setApplicationMenu(null);
    registerIpc();
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('before-quit', () => {
    activeSingle?.abort();
    activeBatch?.abort();
    activeMerge?.abort();
    activeSegments?.abort();
    activePreview?.abort();
  });
}

// Ensure a friendly directory exists on first launch without blocking startup.
app.whenReady().then(async () => {
  try {
    await fsp.mkdir(app.getPath('userData'), { recursive: true });
    if (!fs.existsSync(app.getPath('userData'))) throw new Error('userData unavailable');
  } catch { /* ignore */ }
}).catch(() => {});