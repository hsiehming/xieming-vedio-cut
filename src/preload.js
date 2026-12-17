'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

function on(channel, callback) {
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('videocut', {
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  detectGpu: () => ipcRenderer.invoke('app:detectGpu'),

  openVideo: () => ipcRenderer.invoke('dialog:openVideo'),
  openFiles: () => ipcRenderer.invoke('dialog:openFiles'),
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  saveVideo: (payload) => ipcRenderer.invoke('dialog:saveVideo', payload),
  chooseOutputDir: () => ipcRenderer.invoke('dialog:chooseOutputDir'),
  listFolder: (folders) => ipcRenderer.invoke('files:listFolder', folders),
  resolveDropped: (paths) => ipcRenderer.invoke('files:resolveDrop', paths),
  getPathForFile: (file) => {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return '';
    }
  },

  probe: (file) => ipcRenderer.invoke('video:probe', file),
  probeMany: (files) => ipcRenderer.invoke('video:probeMany', files),
  thumbnails: (source, duration, count) => ipcRenderer.invoke('video:thumbnails', { source, duration, count }),
  makePreview: (source, duration) => ipcRenderer.invoke('preview:start', { source, duration }),
  cancelPreview: () => ipcRenderer.invoke('preview:cancel'),
  onPreviewProgress: (callback) => on('preview:progress', callback),
  defaultOutput: (source, outputDir) => ipcRenderer.invoke('video:defaultOutput', { source, outputDir }),
  uniqueOutput: (source, outputDir, suffix) => ipcRenderer.invoke('video:uniqueOutput', { source, outputDir, suffix }),

  startCut: (payload) => ipcRenderer.invoke('cut:start', payload),
  cancelCut: () => ipcRenderer.invoke('cut:cancel'),
  onCutProgress: (callback) => on('cut:progress', callback),
  onOpenFiles: (callback) => on('app:openFiles', callback),

  startBatch: (payload) => ipcRenderer.invoke('batch:start', payload),
  cancelBatch: () => ipcRenderer.invoke('batch:cancel'),
  onBatchProgress: (callback) => on('batch:progress', callback),

  startMerge: (payload) => ipcRenderer.invoke('merge:start', payload),
  cancelMerge: () => ipcRenderer.invoke('merge:cancel'),
  onMergeProgress: (callback) => on('merge:progress', callback),

  startSegments: (payload) => ipcRenderer.invoke('segment:start', payload),
  cancelSegments: () => ipcRenderer.invoke('segment:cancel'),
  onSegmentProgress: (callback) => on('segment:progress', callback),

  openPath: (target) => ipcRenderer.invoke('app:openPath', target),
  showItem: (target) => ipcRenderer.invoke('app:showItem', target),

  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximizeWindow: () => ipcRenderer.invoke('window:toggleMaximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  toggleFullscreen: () => ipcRenderer.invoke('window:toggleFullscreen'),
  onWindowState: (callback) => on('window:state', callback)
});