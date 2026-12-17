'use strict';

(() => {
  const api = window.videocut;

  const $ = (id) => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const els = {
    navButtons: Array.from(document.querySelectorAll('.topnav-btn')),
    pages: {
      single: $('pageSingle'),
      batch: $('pageBatch'),
      merge: $('pageMerge')
    },
    engineBadge: $('engineBadge'),
    engineText: $('engineText'),
    winMin: $('winMin'),
    winMax: $('winMax'),
    winMaxIcon: $('winMaxIcon'),
    winClose: $('winClose'),
    titlebar: $('titlebar'),

    videoCard: $('videoCard'),
    videoShell: $('videoShell'),
    video: $('previewVideo'),
    videoEmpty: $('videoEmpty'),
    videoEmptyTitle: $('videoEmptyTitle'),
    videoEmptyDesc: $('videoEmptyDesc'),
    videoLoading: $('videoLoading'),
    videoLoadingText: $('videoLoadingText'),
    videoPreviewError: $('videoPreviewError'),
    videoHud: $('videoHud'),
    videoFileChip: $('videoFileChip'),
    videoQualityBadge: $('videoQualityBadge'),
    stageFullscreenBtn: $('stageFullscreenBtn'),
    makePreviewBtn: $('makePreviewBtn'),
    makePreviewLabel: $('makePreviewLabel'),
    cancelPreviewBtn: $('cancelPreviewBtn'),
    previewProgressText: $('previewProgressText'),
    previewProgressTrack: $('previewProgressTrack'),
    previewProgressBar: $('previewProgressBar'),

    playBtn: $('playBtn'),
    playIcon: $('playIcon'),
    skipBackBtn: $('skipBackBtn'),
    skipForwardBtn: $('skipForwardBtn'),
    currentTime: $('currentTime'),
    totalTime: $('totalTime'),
    skipRemoveToggle: $('skipRemoveToggle'),
    skipToggleLabel: $('skipToggleLabel'),
    volumeBtn: $('volumeBtn'),
    volumeIcon: $('volumeIcon'),

    timelineCard: $('timelineCard'),
    timelineCanvas: $('timelineCanvas'),
    timelineScrollRow: $('timelineScrollRow'),
    timelineScrollbar: $('timelineScrollbar'),
    timelineScrollThumb: $('timelineScrollThumb'),
    timelineZoomOut: $('timelineZoomOut'),
    timelineZoomIn: $('timelineZoomIn'),
    timelineZoomLabel: $('timelineZoomLabel'),
    timelineRangeLabel: $('timelineRangeLabel'),
    selectionLegendLabel: $('selectionLegendLabel'),
    timelineHintText: $('timelineHintText'),
    setStartBtn: $('setStartBtn'),
    setEndBtn: $('setEndBtn'),

    emptyOpenBtn: $('emptyOpenBtn'),
    openVideoBtn: $('openVideoBtn'),
    sourceEmpty: $('sourceEmpty'),
    sourceDetails: $('sourceDetails'),
    sourceName: $('sourceName'),
    sourcePath: $('sourcePath'),
    metaDuration: $('metaDuration'),
    metaSize: $('metaSize'),
    metaResolution: $('metaResolution'),
    metaFps: $('metaFps'),
    metaVideoCodec: $('metaVideoCodec'),
    metaAudioCodec: $('metaAudioCodec'),
    metaBitrate: $('metaBitrate'),

    segmentChips: $('segmentChips'),
    segmentCount: $('segmentCount'),
    addSegmentBtn: $('addSegmentBtn'),
    clearSegmentsBtn: $('clearSegmentsBtn'),
    modeTabs: $('modeTabs'),
    batchModeTabs: $('batchModeTabs'),
    modeTip: $('modeTip'),
    batchModeTip: $('batchModeTip'),
    preserveNote: $('preserveNote'),
    settingsEyebrow: $('settingsEyebrow'),
    settingsTitle: $('settingsTitle'),
    settingsBadge: $('settingsBadge'),
    segmentSectionLabel: $('segmentSectionLabel'),
    summaryChip: $('summaryChip'),
    summarySecondaryLabel: $('summarySecondaryLabel'),
    outputPathLabel: $('outputPathLabel'),
    outputSubhint: $('outputSubhint'),
    rangeStartInput: $('rangeStartInput'),
    rangeEndInput: $('rangeEndInput'),
    rangeStartFormatted: $('rangeStartFormatted'),
    rangeEndFormatted: $('rangeEndFormatted'),
    markStartBtn: $('markStartBtn'),
    markEndBtn: $('markEndBtn'),
    rangeDeleteText: $('rangeDeleteText'),
    rangeRemainText: $('rangeRemainText'),
    outputPath: $('outputPath'),
    changeOutputBtn: $('changeOutputBtn'),
    keepTotal: $('keepTotal'),
    keepVideo: $('keepVideo'),
    keepAudio: $('keepAudio'),
    keepSample: $('keepSample'),
    cutBtn: $('cutBtn'),
    cutBtnText: $('cutBtnText'),
    cutProgress: $('cutProgress'),
    cutProgressText: $('cutProgressText'),
    cutProgressPct: $('cutProgressPct'),
    cutProgressBar: $('cutProgressBar'),
    cancelCutBtn: $('cancelCutBtn'),

    addBatchFilesBtn: $('addBatchFilesBtn'),
    addBatchFolderBtn: $('addBatchFolderBtn'),
    clearBatchBtn: $('clearBatchBtn'),
    batchEmptyFilesBtn: $('batchEmptyFilesBtn'),
    batchEmptyFolderBtn: $('batchEmptyFolderBtn'),
    batchCount: $('batchCount'),
    batchTotalDuration: $('batchTotalDuration'),
    batchReadyText: $('batchReadyText'),
    batchList: $('batchList'),
    batchEmpty: $('batchEmpty'),
    batchStatusText: $('batchStatusText'),
    batchProgressPct: $('batchProgressPct'),
    batchProgressBar: $('batchProgressBar'),
    cancelBatchBtn: $('cancelBatchBtn'),
    openBatchOutputBtn: $('openBatchOutputBtn'),
    ruleFirstCard: $('ruleFirstCard'),
    ruleLastCard: $('ruleLastCard'),
    cutFirstToggle: $('cutFirstToggle'),
    cutLastToggle: $('cutLastToggle'),
    cutFirstSeconds: $('cutFirstSeconds'),
    cutLastSeconds: $('cutLastSeconds'),
    batchOutputDir: $('batchOutputDir'),
    chooseBatchOutputBtn: $('chooseBatchOutputBtn'),
    batchRuleSummary: $('batchRuleSummary'),
    startBatchBtn: $('startBatchBtn'),
    batchStartText: $('batchStartText'),

    addMergeFilesBtn: $('addMergeFilesBtn'),
    addMergeFolderBtn: $('addMergeFolderBtn'),
    clearMergeBtn: $('clearMergeBtn'),
    mergeEmptyFilesBtn: $('mergeEmptyFilesBtn'),
    mergeEmptyFolderBtn: $('mergeEmptyFolderBtn'),
    mergeCount: $('mergeCount'),
    mergeTotalDuration: $('mergeTotalDuration'),
    mergeReadyText: $('mergeReadyText'),
    mergeList: $('mergeList'),
    mergeEmpty: $('mergeEmpty'),
    mergeOutputPath: $('mergeOutputPath'),
    changeMergeOutputBtn: $('changeMergeOutputBtn'),
    mergeModeTabs: $('mergeModeTabs'),
    mergeModeTip: $('mergeModeTip'),
    mergeRefVideo: $('mergeRefVideo'),
    mergeRefFps: $('mergeRefFps'),
    mergeRefAudio: $('mergeRefAudio'),
    mergeRefBasis: $('mergeRefBasis'),
    mergeHint: $('mergeHint'),
    mergeBtn: $('mergeBtn'),
    mergeBtnText: $('mergeBtnText'),
    mergeStatusText: $('mergeStatusText'),
    mergeProgressPct: $('mergeProgressPct'),
    mergeProgressBar: $('mergeProgressBar'),
    cancelMergeBtn: $('cancelMergeBtn'),
    openMergeOutputBtn: $('openMergeOutputBtn'),

    toastStack: $('toastStack'),
    modalRoot: $('modalRoot'),
    dropOverlay: $('dropOverlay'),
    dropHint: $('dropHint')
  };

  const CODEC_LABELS = {
    h264: 'H.264',
    avc: 'H.264',
    hevc: 'H.265',
    h265: 'H.265',
    mpeg4: 'MPEG-4',
    vp8: 'VP8',
    vp9: 'VP9',
    av1: 'AV1',
    prores: 'ProRes',
    aac: 'AAC',
    mp3: 'MP3',
    opus: 'Opus',
    vorbis: 'Vorbis',
    ac3: 'AC-3',
    eac3: 'E-AC-3',
    flac: 'FLAC',
    pcm_s16le: 'PCM'
  };

  const state = {
    page: 'single',
    appInfo: null,
    engineReady: false,
    source: null,
    sourceToken: 0,
    duration: 0,
    current: 0,
    segments: [],
    activeSegment: -1,
    output: '',
    outputDir: '',
    mode: 'cpu',
    jobKind: null,
    editorStore: { single: null, segment: null },
    gpu: { available: false, label: '', vendor: '', encoders: {} },
    gpuChecking: true,
    pendingGpuMode: false,
    busy: false,
    previewFailed: false,
    previewGenerating: false,
    usingProxy: false,
    pendingProxySeek: null,
    previewProgress: 0,
    skipRemove: false,
    muted: false,
    rafId: 0
  };

  const batch = {
    files: [],
    map: new Map(),
    outputDir: '',
    running: false,
    probing: 0,
    done: 0,
    failed: 0,
    lastOverall: 0
  };

  const merge = {
    files: [],
    output: '',
    doneOutput: '',
    running: false,
    probing: 0,
    progress: 0
  };

  let timeline = null;

  /* ------------------------------------------------------------------ */
  /* Utilities                                                           */
  /* ------------------------------------------------------------------ */

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function icon(name, className = '') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    if (className) svg.setAttribute('class', className);
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#i-${name}`);
    svg.appendChild(use);
    return svg;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function formatClock(seconds, withHundredths = true) {
    if (!Number.isFinite(seconds) || seconds < 0) return withHundredths ? '00:00.00' : '00:00';
    const safe = Math.max(0, seconds);
    const whole = Math.floor(safe);
    const h = Math.floor(whole / 3600);
    const m = Math.floor((whole % 3600) / 60);
    const s = whole % 60;
    const fraction = withHundredths ? `.${String(Math.floor((safe - whole) * 100)).padStart(2, '0')}` : '';
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${fraction}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${fraction}`;
  }

  function formatRuler(seconds) {
    if (seconds < 1) return `${seconds.toFixed(1)}s`;
    const whole = Math.round(seconds);
    const h = Math.floor(whole / 3600);
    const m = Math.floor((whole % 3600) / 60);
    const s = whole % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function formatSecondsInput(seconds) {
    return Number.isFinite(seconds) ? Math.max(0, seconds).toFixed(2) : '0.00';
  }

  function parseTimeInput(raw) {
    if (typeof raw !== 'string') return NaN;
    let text = raw.trim().replace(/[秒sS]$/g, '').replace(/,/g, '.');
    if (!text) return NaN;
    if (text.includes(':')) {
      const parts = text.split(':');
      if (parts.length < 2 || parts.length > 3) return NaN;
      let multiplier = 1;
      let total = 0;
      for (let i = parts.length - 1; i >= 0; i -= 1) {
        const n = Number(parts[i]);
        if (!Number.isFinite(n) || n < 0) return NaN;
        total += n * multiplier;
        multiplier *= 60;
      }
      return total;
    }
    const value = Number(text);
    return Number.isFinite(value) && value >= 0 ? value : NaN;
  }

  function formatBitrate(bps) {
    const value = Number(bps);
    if (!Number.isFinite(value) || value <= 0) return '—';
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)} Mbps`;
    return `${Math.round(value / 1_000)} kbps`;
  }

  function formatSize(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value) || value <= 0) return '—';
    if (value >= 1024 ** 3) return `${(value / 1024 ** 3).toFixed(2)} GB`;
    if (value >= 1024 ** 2) return `${(value / 1024 ** 2).toFixed(1)} MB`;
    return `${Math.round(value / 1024)} KB`;
  }

  function formatFps(fps) {
    if (!Number.isFinite(fps) || fps <= 0) return '—';
    return `${Number.isInteger(fps) ? fps : fps.toFixed(2)} fps`;
  }

  function codecLabel(codec) {
    return CODEC_LABELS[(codec || '').toLowerCase()] || String(codec || '—').toUpperCase();
  }

  function audioText(audio) {
    if (!audio) return '无音频';
    return `${codecLabel(audio.codec)} · ${audio.sampleRate ? `${(audio.sampleRate / 1000).toFixed(1)} kHz` : '—'}`;
  }

  function shortPath(filePath, max = 68) {
    if (!filePath) return '';
    if (filePath.length <= max) return filePath;
    return `${filePath.slice(0, Math.max(12, max - 28))}…${filePath.slice(-24)}`;
  }

  function pathKey(filePath) {
    return String(filePath || '').replace(/\//g, '\\').toLowerCase();
  }

  function joinPath(dir, name) {
    const sep = dir.includes('\\') ? '\\' : '/';
    return `${dir.replace(/[\\/]+$/, '')}${sep}${name}`;
  }

  function outputAuthor(info) {
    const tags = (info && info.tags) || {};
    for (const key of Object.keys(tags)) {
      const normalized = key.toLowerCase();
      if (normalized === 'artist' || normalized === 'author' || normalized === 'creator') {
        if (tags[key]) return tags[key];
      }
    }
    return '未设置';
  }

  function mergeSegmentList(segments) {
    const clean = (Array.isArray(segments) ? segments : [])
      .map((segment) => ({
        start: clamp(Number(segment.start) || 0, 0, state.duration || 0),
        end: clamp(Number(segment.end) || 0, 0, state.duration || 0)
      }))
      .filter((segment) => segment.end - segment.start > 0.001)
      .sort((a, b) => a.start - b.start);
    const merged = [];
    for (const segment of clean) {
      const last = merged[merged.length - 1];
      if (last && segment.start <= last.end + 0.02) {
        last.end = Math.max(last.end, segment.end);
      } else {
        merged.push({ ...segment });
      }
    }
    return merged;
  }

  function mergedSegments() {
    return mergeSegmentList(state.segments);
  }

  function removedStats() {
    const merged = mergedSegments();
    const removed = merged.reduce((sum, segment) => sum + segment.end - segment.start, 0);
    return { merged, removed, remaining: Math.max(0, (state.duration || 0) - removed) };
  }

  function normalizeSegments(preferredStart = null) {
    const active = state.segments[state.activeSegment];
    const preferred = preferredStart === null
      ? (active ? active.start : null)
      : preferredStart;
    state.segments = mergeSegmentList(state.segments);
    if (!state.segments.length) {
      state.activeSegment = -1;
      return;
    }
    if (preferred !== null) {
      const index = state.segments.findIndex(
        (segment) => preferred >= segment.start - 0.02 && preferred <= segment.end + 0.02
      );
      state.activeSegment = index >= 0 ? index : Math.min(state.activeSegment, state.segments.length - 1);
    }
    if (!Number.isInteger(state.activeSegment) || state.activeSegment < 0
      || state.activeSegment >= state.segments.length) {
      state.activeSegment = state.segments.length - 1;
    }
  }

  function activeSegment() {
    const segment = state.segments[state.activeSegment];
    return segment || null;
  }

  function isSegmentMode() {
    return state.page === 'segment';
  }

  function saveEditorSelection(mode = state.page) {
    if (mode !== 'single' && mode !== 'segment') return;
    state.editorStore[mode] = {
      segments: state.segments.map((segment) => ({ start: segment.start, end: segment.end })),
      activeSegment: state.activeSegment
    };
  }

  function restoreEditorSelection(mode) {
    const stored = state.editorStore[mode];
    if (stored) {
      state.segments = stored.segments.map((segment) => ({ ...segment }));
      state.activeSegment = Number.isInteger(stored.activeSegment)
        ? Math.min(stored.activeSegment, state.segments.length - 1)
        : (state.segments.length ? 0 : -1);
    } else if (state.source) {
      const [start, end] = defaultSelection(state.duration);
      state.segments = [{ start, end }];
      state.activeSegment = 0;
    } else {
      state.segments = [];
      state.activeSegment = -1;
    }
    normalizeSegments(activeSegment() ? activeSegment().start : null);
    timeline.setRegions(state.segments, state.activeSegment);
  }

  function applyEditorModeUI() {
    const exportMode = isSegmentMode();
    els.pages.single.classList.toggle('editor-export', exportMode);
    els.videoEmptyTitle.textContent = exportMode
      ? '打开一个视频，框选要导出的片段'
      : '打开一个视频，开始精准裁切';
    els.videoEmptyDesc.textContent = exportMode
      ? '在时间轴上添加多个片段，每个片段会独立保存为视频文件'
      : '拖动时间轴添加多个删除片段，一键导出，并保留原始码率与音频参数';
    els.settingsEyebrow.textContent = exportMode ? 'EXPORT SEGMENTS' : 'DELETE RANGE';
    els.settingsTitle.textContent = exportMode ? '分段导出' : '裁切设置';
    els.settingsBadge.textContent = exportMode ? '多段保存' : '多段删除';
    els.settingsBadge.classList.toggle('danger', !exportMode);
    els.settingsBadge.classList.toggle('export', exportMode);
    els.segmentSectionLabel.textContent = exportMode ? '导出片段' : '删除片段';
    els.summaryChip.textContent = exportMode ? '将导出' : '将删除';
    els.summarySecondaryLabel.textContent = exportMode ? '输出文件' : '输出时长';
    els.outputPathLabel.textContent = exportMode ? '输出文件夹' : '输出文件';
    els.outputSubhint.classList.toggle('is-hidden', !exportMode);
    els.selectionLegendLabel.textContent = exportMode ? '导出区间' : '删除区间';
    els.skipToggleLabel.textContent = exportMode ? '仅播放导出段' : '跳过删除段';
    els.timelineHintText.textContent = exportMode ? '拖动绿色把手调整导出片段' : '拖动红色把手调整删除片段';
    timeline.setRegionMode(exportMode ? 'export' : 'delete');
    updateModeUI();
    renderRangeUI();
  }

  function setActiveSegment(index, { seek = false, syncTimeline = true } = {}) {
    if (!Number.isInteger(index) || index < 0 || index >= state.segments.length) return;
    state.activeSegment = index;
    renderRangeUI();
    if (syncTimeline) timeline.setActive(index);
    if (seek) {
      const segment = state.segments[index];
      seekTo(segment.start);
    }
  }

  function getFreeGaps() {
    const merged = mergedSegments();
    const gaps = [];
    let cursor = 0;
    for (const segment of merged) {
      if (segment.start - cursor > 0.15) gaps.push({ start: cursor, end: segment.start });
      cursor = Math.max(cursor, segment.end);
    }
    if ((state.duration || 0) - cursor > 0.15) {
      gaps.push({ start: cursor, end: state.duration });
    }
    return gaps;
  }

  function addSegmentAtCurrent() {
    if (!state.source || state.busy) return;
    const gaps = getFreeGaps();
    if (!gaps.length) {
      showToast('视频内容已全部选为删除片段，请先移除一个片段', 'info');
      return;
    }
    const preferred = clamp(state.current, 0, state.duration);
    const usable = gaps.filter((gap) => gap.end - gap.start >= 0.2);
    if (!usable.length) {
      showToast('剩余可添加区间过短', 'info');
      return;
    }
    let gap = usable.find((item) => preferred >= item.start - 0.05 && preferred <= item.end - 0.2);
    if (!gap) gap = usable.find((item) => item.start >= preferred) || usable[usable.length - 1];
    const start = clamp(preferred, gap.start, Math.max(gap.start, gap.end - 0.2));
    let end = Math.min(gap.end, start + 3);
    if (end - start < 0.2) end = gap.end;
    if (end - start < 0.1) {
      showToast('剩余可添加区间过短', 'info');
      return;
    }
    state.segments.push({ start, end });
    normalizeSegments(start);
    state.activeSegment = state.segments.findIndex(
      (segment) => start >= segment.start - 0.02 && start <= segment.end + 0.02
    );
    timeline.setRegions(state.segments, state.activeSegment);
    renderRangeUI();
    updateCutAvailability();
    seekTo(start);
    showToast(`已添加片段 ${state.activeSegment + 1}`, 'info', 1800);
  }

  function removeSegment(index) {
    if (state.busy) return;
    if (!Number.isInteger(index) || index < 0 || index >= state.segments.length) return;
    state.segments.splice(index, 1);
    if (!state.segments.length) {
      state.activeSegment = -1;
    } else if (state.activeSegment > index) {
      state.activeSegment -= 1;
    } else if (state.activeSegment === index) {
      state.activeSegment = Math.min(index, state.segments.length - 1);
    }
    timeline.setRegions(state.segments, state.activeSegment);
    renderRangeUI();
    updateCutAvailability();
  }

  function clearSegments() {
    if (state.busy || !state.segments.length) return;
    state.segments = [];
    state.activeSegment = -1;
    timeline.setRegions([], -1);
    renderRangeUI();
    updateCutAvailability();
  }

  function renderSegmentChips() {
    if (!els.segmentChips) return;
    els.segmentChips.replaceChildren();
    state.segments.forEach((segment, index) => {
      const chip = el('div', `segment-chip${index === state.activeSegment ? ' is-active' : ''}`);
      chip.tabIndex = 0;
      chip.title = `片段 ${index + 1}：${formatClock(segment.start)} → ${formatClock(segment.end)}`;
      chip.append(
        el('span', 'segment-chip-index', `片段 ${index + 1}`),
        el('span', 'segment-chip-time', `${formatClock(segment.start, false)}–${formatClock(segment.end, false)}`)
      );
      const remove = el('button', 'segment-chip-remove');
      remove.type = 'button';
      remove.title = '删除此片段';
      remove.appendChild(icon('window-close'));
      remove.addEventListener('click', (event) => {
        event.stopPropagation();
        removeSegment(index);
      });
      chip.appendChild(remove);
      chip.addEventListener('click', () => setActiveSegment(index, { seek: true }));
      chip.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setActiveSegment(index, { seek: true });
        }
      });
      els.segmentChips.appendChild(chip);
    });
  }

  const MODE_NOTES = {
    cpu: '逐帧精确裁切 · CPU 双遍匹配原片码率',
    copy: '流复制不编码 · 画质零损失 · 切点按关键帧定位，实际范围可能不同'
  };

  function modeTipText() {
    if (state.mode === 'copy') {
      if (isSegmentMode()) return '流复制所选片段 · 不调用编码器 · 切点按关键帧定位';
      return '流复制不编码 · 画质零损失 · 切点按关键帧定位';
    }
    if (state.mode === 'gpu') {
      if (state.gpuChecking) return '正在检测本机硬件编码器…';
      if (!state.gpu.available) return '未检测到可用 GPU，将使用 CPU 编码';
      return `${state.gpu.label} · 边界精确 · 速度优先`;
    }
    if (state.mode === 'cpu' && isSegmentMode()) {
      return '逐帧精确导出 · CPU 双遍匹配原片码率';
    }
    return MODE_NOTES[state.mode] || MODE_NOTES.cpu;
  }

  function updateModeUI() {
    const locked = state.busy || batch.running || merge.running;
    const gpuReady = Boolean(state.gpu && state.gpu.available && !state.gpuChecking);
    document.querySelectorAll('.mode-tab').forEach((button) => {
      const mode = button.dataset.mode;
      button.classList.toggle('is-active', mode === state.mode);
      button.disabled = locked || (mode === 'gpu' && !gpuReady);
      if (mode === 'gpu') {
        button.title = gpuReady
          ? `硬件加速：${state.gpu.label}`
          : (state.gpuChecking ? '正在检测硬件编码器' : '本机未检测到可用硬件编码器');
      }
    });
    document.querySelectorAll('.gpu-mode-hint').forEach((hint) => {
      hint.textContent = state.gpuChecking ? '检测中…' : (gpuReady ? '已就绪' : '不可用');
    });
    const tip = modeTipText();
    for (const node of [els.modeTip, els.batchModeTip]) {
      if (!node) continue;
      node.textContent = tip;
      node.classList.toggle('is-warning', state.mode === 'copy');
    }
    if (els.preserveNote) {
      els.preserveNote.textContent = state.mode === 'copy'
        ? '原始音视频流直接复制，不重新编码；仅更新作者与容器元数据。'
        : '按原片码率目标编码，分辨率、帧率及音频采样率保持一致。';
    }
    for (const container of [els.modeTabs, els.batchModeTabs]) {
      if (container) container.dataset.mode = state.mode;
    }
  }

  function setExportMode(mode) {
    if (!['cpu', 'gpu', 'copy'].includes(mode)) return;
    if (mode === 'gpu' && !state.gpu.available) {
      showToast('本机未检测到可用的 GPU 硬件编码器', 'info');
      return;
    }
    if (state.mode === mode) return;
    state.mode = mode;
    state.pendingGpuMode = false;
    store('videocut.exportMode', mode);
    updateModeUI();
    updateCutAvailability();
    updateBatchStartState();
    updateMergeUI();
    if (mode === 'copy') {
      let message;
      if (state.page === 'merge') {
        message = '仅合并模式：不调用编码器；参数差异在 ±5% 内会尝试直接流复制，无法无损合并时会提示切换模式';
      } else if (isSegmentMode()) {
        message = '仅裁切模式：直接复制所选片段，不调用编码器；切点按关键帧定位，片段时长可能变化';
      } else {
        message = '仅裁切模式：直接流复制，不调用编码器；切点按关键帧定位，实际范围可能不同';
      }
      showToast(message, 'info', 5200);
    } else if (mode === 'gpu') {
      showToast(`已启用 GPU 硬件编码：${state.gpu.label}`, 'success', 3200);
    }
  }

  function getStoredNumber(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const n = Number(raw);
      return Number.isFinite(n) ? n : fallback;
    } catch {
      return fallback;
    }
  }

  function getStoredString(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch {
      return fallback;
    }
  }

  function getStoredBool(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return raw === 'true';
    } catch {
      return fallback;
    }
  }

  function store(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch { /* ignore */ }
  }

  let dragDepth = 0;

  function isFileDrag(event) {
    return Boolean(event.dataTransfer
      && Array.from(event.dataTransfer.types || []).includes('Files'));
  }

  function dropHintText() {
    if (state.page === 'batch') return '松开后将视频添加到批量处理列表；可以拖入文件或文件夹';
    if (state.page === 'merge') return '松开后将视频添加到合并列表，并按当前列表顺序拼接';
    if (state.page === 'segment') return '松开后将打开该视频；可框选多段并分别导出';
    return '松开后将打开该视频；一次拖入多个文件会自动加入批量处理';
  }

  function showDropOverlay() {
    if (els.modalRoot.childElementCount) return;
    if (state.busy || batch.running || merge.running) return;
    els.dropHint.textContent = dropHintText();
    els.dropOverlay.classList.remove('is-hidden');
  }

  function hideDropOverlay() {
    dragDepth = 0;
    els.dropOverlay.classList.add('is-hidden');
  }

  async function handleDroppedFiles(fileList) {
    if (state.busy || batch.running || merge.running) {
      showToast('任务进行中，暂时无法导入新视频', 'info');
      return;
    }
    if (els.modalRoot.childElementCount) return;
    const paths = Array.from(fileList || [])
      .map((file) => api.getPathForFile(file))
      .filter(Boolean);
    if (!paths.length) {
      showToast('没有识别到可导入的本地文件', 'error');
      return;
    }
    let videos = [];
    try {
      videos = await api.resolveDropped(paths);
    } catch (err) {
      showToast(errorText(err), 'error');
      return;
    }
    if (!videos.length) {
      showToast('未找到支持的视频文件', 'info');
      return;
    }
    if (state.page === 'single' || state.page === 'segment') {
      if (videos.length === 1) {
        await loadVideo(videos[0]);
      } else {
        switchPage('batch');
        await addBatchPaths(videos);
      }
      return;
    }
    if (state.page === 'batch') {
      await addBatchPaths(videos);
      return;
    }
    if (state.page === 'merge') {
      await addMergePaths(videos);
    }
  }

  function showToast(message, type = 'success', duration = 3200) {
    const toast = el('div', `toast ${type}`);
    const mark = el('span', 'toast-icon');
    mark.appendChild(icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check'));
    const body = el('div', 'toast-body', message);
    toast.append(mark, body);
    els.toastStack.appendChild(toast);
    const remove = () => {
      if (!toast.isConnected) return;
      toast.classList.add('is-out');
      setTimeout(() => toast.remove(), 220);
    };
    setTimeout(remove, duration);
  }

  function closeModal() {
    els.modalRoot.replaceChildren();
  }

  function openModal({ kind = 'success', title, description = '', body = null, actions = [], dismissible = true }) {
    closeModal();
    const backdrop = el('div', 'modal-backdrop');
    const modal = el('div', 'modal');
    const head = el('div', 'modal-head');
    const mark = el('div', `modal-mark${kind === 'error' ? ' error' : ''}`);
    mark.appendChild(icon(kind === 'error' ? 'alert' : kind === 'info' ? 'info' : 'check'));
    const copy = el('div', 'modal-head-copy');
    copy.append(el('h2', '', title), el('p', '', description));
    const close = el('button', 'modal-close');
    close.type = 'button';
    close.title = '关闭';
    close.appendChild(icon('window-close'));
    head.append(mark, copy, close);

    const bodyWrap = el('div', 'modal-body');
    if (body) bodyWrap.appendChild(body);

    const actionRow = el('div', 'modal-actions');
    const actionButtons = [];
    for (const action of actions) {
      const btn = el('button', action.primary ? 'primary-btn' : 'ghost-btn', action.label);
      btn.type = 'button';
      if (action.icon) btn.prepend(icon(action.icon));
      btn.addEventListener('click', () => {
        closeModal();
        if (action.onClick) action.onClick();
      });
      actionRow.appendChild(btn);
      actionButtons.push(btn);
    }

    modal.append(head, bodyWrap, actionRow);
    backdrop.appendChild(modal);
    els.modalRoot.appendChild(backdrop);

    let closed = false;
    const shut = () => {
      if (closed) return;
      closed = true;
      closeModal();
    };
    close.addEventListener('click', shut);
    if (dismissible) {
      backdrop.addEventListener('pointerdown', (event) => {
        if (event.target === backdrop) shut();
      });
    }
    setTimeout(() => {
      const primary = actionButtons.find((b) => b.classList.contains('primary-btn')) || actionButtons[0];
      if (primary) primary.focus();
    }, 30);
    return shut;
  }

  function errorText(err) {
    if (!err) return '未知错误';
    const raw = typeof err === 'string' ? err : String(err.message || err);
    return raw
      .replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/i, '')
      .replace(/^Error:\s*/i, '')
      .trim();
  }

  let timelineViewUpdateRaf = 0;
  let timelineScrollDrag = null;

  function updateTimelineViewUI(info) {
    const longMode = Boolean(info && info.longMode);
    els.timelineScrollRow.classList.toggle('is-hidden', !longMode);
    els.timelineCard.classList.toggle('has-scroll', longMode);
    if (!longMode) return;
    els.timelineZoomOut.disabled = !info.canZoomOut;
    els.timelineZoomIn.disabled = !info.canZoomIn;
    els.timelineScrollbar.classList.toggle('is-hidden', !info.scrollable);
    els.timelineZoomLabel.textContent = info.scrollable
      ? `可见 ${formatClock(info.viewSpan, false)}`
      : '全长';
    if (timelineViewUpdateRaf) cancelAnimationFrame(timelineViewUpdateRaf);
    timelineViewUpdateRaf = requestAnimationFrame(() => {
      timelineViewUpdateRaf = 0;
      if (!info.scrollable) return;
      const trackWidth = els.timelineScrollbar.clientWidth;
      if (trackWidth <= 0) return;
      const thumbWidth = Math.max(24, trackWidth * Math.min(1, info.viewSpan / info.duration));
      const maxLeft = Math.max(0, trackWidth - thumbWidth);
      const maxStart = Math.max(0, info.duration - info.viewSpan);
      const left = maxStart > 0 ? (info.viewStart / maxStart) * maxLeft : 0;
      els.timelineScrollThumb.style.width = `${thumbWidth}px`;
      els.timelineScrollThumb.style.transform = `translateX(${left}px)`;
    });
  }

  function scrollTimelineFromPointer(clientX) {
    const info = timeline.getViewInfo();
    if (!info.scrollable) return;
    const rect = els.timelineScrollbar.getBoundingClientRect();
    if (!rect.width) return;
    const thumbWidth = Math.max(24, rect.width * Math.min(1, info.viewSpan / info.duration));
    const maxLeft = Math.max(0, rect.width - thumbWidth);
    const left = clamp(clientX - rect.left - thumbWidth / 2, 0, maxLeft);
    timeline.setScrollRatio(maxLeft > 0 ? left / maxLeft : 0);
  }

  function showErrorModal(title, err, description = '任务未能完成，请检查文件后重试。') {
    const body = el('div', 'error-detail', errorText(err));
    openModal({
      kind: 'error',
      title,
      description,
      body,
      actions: [{ label: '知道了', primary: true }]
    });
  }

  /* ------------------------------------------------------------------ */
  /* Timeline canvas                                                     */
  /* ------------------------------------------------------------------ */

  class Timeline {
    constructor(canvas, hooks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.hooks = hooks;
      this.duration = 0;
      this.current = 0;
      this.regions = [];
      this.active = -1;
      this.enabled = false;
      this.sprite = null;
      this.spriteCount = 16;
      this.hoverTime = null;
      this.drag = null;
      this.pad = 15;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.viewStart = 0;
      this.viewSpan = 0;
      this.zoomLevels = [];
      this.zoomIndex = -1;
      this.regionMode = 'delete';

      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onPointerLeave = this._onPointerLeave.bind(this);
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('pointercancel', this._onPointerUp);
      this.canvas.addEventListener('pointerleave', this._onPointerLeave);
      this.canvas.addEventListener('contextmenu', (event) => event.preventDefault());

      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
      this.resize();
    }

    setDuration(duration) {
      this.duration = Number.isFinite(duration) && duration > 0 ? duration : 0;
      this.configureViewport();
      this.draw();
      this.notifyView();
    }

    configureViewport() {
      this.viewStart = 0;
      if (!this.duration) {
        this.viewSpan = 0;
        this.zoomLevels = [];
        this.zoomIndex = -1;
        return;
      }
      this.zoomLevels = this.duration > 30 * 60
        ? [...[30, 60, 120, 300, 600, 900, 1800].filter((value) => value < this.duration - 0.01), this.duration]
        : [];
      if (this.zoomLevels.length) {
        let index = this.zoomLevels.findIndex((value) => value >= 1800);
        if (index < 0) index = this.zoomLevels.length - 1;
        this.zoomIndex = index;
        this.viewSpan = this.zoomLevels[index];
      } else {
        this.zoomIndex = -1;
        this.viewSpan = this.duration;
      }
    }

    getViewInfo() {
      const span = this.viewSpan || this.duration;
      const longMode = Boolean(this.duration > 30 * 60);
      return {
        duration: this.duration,
        viewStart: this.viewStart,
        viewSpan: span,
        longMode,
        scrollable: Boolean(longMode && span < this.duration - 0.01),
        canZoomIn: Boolean(longMode && this.zoomIndex > 0),
        canZoomOut: Boolean(longMode && this.zoomIndex >= 0 && this.zoomIndex < this.zoomLevels.length - 1),
        zoomIndex: this.zoomIndex,
        zoomLevels: this.zoomLevels.slice()
      };
    }

    notifyView() {
      if (this.hooks.onViewChange) this.hooks.onViewChange(this.getViewInfo());
    }

    setScrollRatio(ratio) {
      if (!this.duration || this.viewSpan >= this.duration - 0.01) return;
      const maxStart = Math.max(0, this.duration - this.viewSpan);
      this.viewStart = clamp(Number(ratio) || 0, 0, 1) * maxStart;
      this.draw();
      this.notifyView();
    }

    applyZoom(newIndex) {
      if (newIndex < 0 || newIndex >= this.zoomLevels.length) return;
      const currentEnd = this.viewStart + this.viewSpan;
      const center = this.current >= this.viewStart && this.current <= currentEnd
        ? this.current
        : this.viewStart + this.viewSpan / 2;
      this.zoomIndex = newIndex;
      this.viewSpan = this.zoomLevels[newIndex];
      this.viewStart = clamp(center - this.viewSpan / 2, 0, Math.max(0, this.duration - this.viewSpan));
      this.draw();
      this.notifyView();
    }

    zoomIn() {
      if (this.zoomIndex <= 0) return;
      this.applyZoom(this.zoomIndex - 1);
    }

    zoomOut() {
      if (this.zoomIndex < 0 || this.zoomIndex >= this.zoomLevels.length - 1) return;
      this.applyZoom(this.zoomIndex + 1);
    }

    setCurrent(seconds) {
      const next = clamp(Number(seconds) || 0, 0, this.duration || 0);
      this.current = next;
      if (this.duration > this.viewSpan + 0.01) {
        const end = this.viewStart + this.viewSpan;
        if (next < this.viewStart || next > end) {
          this.viewStart = clamp(next - this.viewSpan / 2, 0, this.duration - this.viewSpan);
          this.notifyView();
        }
      }
      this.draw();
    }

    setRegions(regions, activeIndex = 0) {
      this.regions = (Array.isArray(regions) ? regions : [])
        .map((region) => ({
          start: clamp(Number(region.start) || 0, 0, this.duration || 0),
          end: clamp(Number(region.end) || 0, 0, this.duration || 0)
        }))
        .filter((region) => region.end > region.start + 0.001);
      if (!this.regions.length) {
        this.active = -1;
      } else if (Number.isInteger(activeIndex) && activeIndex >= 0 && activeIndex < this.regions.length) {
        this.active = activeIndex;
      } else {
        this.active = 0;
      }
      this.draw();
    }

    setActive(activeIndex) {
      if (Number.isInteger(activeIndex) && activeIndex >= 0 && activeIndex < this.regions.length) {
        this.active = activeIndex;
      } else if (!this.regions.length) {
        this.active = -1;
      }
      this.draw();
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      this.draw();
    }

    setRegionMode(mode) {
      this.regionMode = mode === 'export' ? 'export' : 'delete';
      this.draw();
    }

    setSprite(dataUrl, count = 16) {
      if (!dataUrl) {
        this.sprite = null;
        this.draw();
        return;
      }
      const image = new Image();
      image.onload = () => {
        this.sprite = image;
        this.spriteCount = Math.max(1, count);
        this.draw();
      };
      image.src = dataUrl;
    }

    reset() {
      this.duration = 0;
      this.current = 0;
      this.regions = [];
      this.active = -1;
      this.enabled = false;
      this.sprite = null;
      this.hoverTime = null;
      this.drag = null;
      this.viewStart = 0;
      this.viewSpan = 0;
      this.zoomLevels = [];
      this.zoomIndex = -1;
      this.draw();
      this.notifyView();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      this.dpr = window.devicePixelRatio || 1;
      if (this.width === width && this.height === height && this.canvas.width === Math.round(width * this.dpr)) {
        return;
      }
      this.width = width;
      this.height = height;
      this.canvas.width = Math.round(width * this.dpr);
      this.canvas.height = Math.round(height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.draw();
      this.notifyView();
    }

    xFor(time) {
      if (!this.duration) return this.pad;
      const usable = Math.max(1, this.width - this.pad * 2);
      const span = this.viewSpan || this.duration;
      const start = this.viewStart || 0;
      return this.pad + ((clamp(time, 0, this.duration) - start) / span) * usable;
    }

    timeFor(x) {
      if (!this.duration) return 0;
      const usable = Math.max(1, this.width - this.pad * 2);
      const span = this.viewSpan || this.duration;
      const start = this.viewStart || 0;
      return clamp(start + clamp((x - this.pad) / usable, 0, 1) * span, 0, this.duration);
    }

    layout() {
      const rulerBaseline = 12;
      const filmY = 22;
      const trackY = this.height - 14;
      const filmH = Math.max(38, trackY - filmY - 12);
      return { rulerBaseline, filmY, filmH, trackY };
    }

    roundRectPath(ctx, x, y, w, h, r) {
      const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    niceStep(duration) {
      const target = duration / 7;
      const candidates = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 180, 300, 600, 900, 1200, 1800, 3600, 7200];
      for (const value of candidates) {
        if (value >= target) return value;
      }
      return 7200;
    }

    draw() {
      const ctx = this.ctx;
      if (!ctx || !this.width || !this.height) return;
      const w = this.width;
      const h = this.height;
      const { rulerBaseline, filmY, filmH, trackY } = this.layout();
      const span = this.viewSpan || this.duration || 1;
      const viewStart = this.duration
        ? clamp(this.viewStart, 0, Math.max(0, this.duration - span))
        : 0;
      const viewEnd = this.duration ? Math.min(this.duration, viewStart + span) : 0;
      const colors = this.regionMode === 'export'
        ? {
          activeTint: 'rgba(38, 190, 150, 0.35)',
          inactiveTint: 'rgba(38, 190, 150, 0.21)',
          activeBorder: '#57e0ba',
          inactiveBorder: 'rgba(88, 220, 181, 0.62)',
          activeHatch: 'rgba(255,255,255,0.10)',
          inactiveHatch: 'rgba(255,255,255,0.055)',
          track: 'rgba(40, 190, 152, 0.86)'
        }
        : {
          activeTint: 'rgba(240, 90, 60, 0.36)',
          inactiveTint: 'rgba(240, 90, 60, 0.23)',
          activeBorder: '#ff8b73',
          inactiveBorder: 'rgba(255, 126, 101, 0.62)',
          activeHatch: 'rgba(255,255,255,0.10)',
          inactiveHatch: 'rgba(255,255,255,0.055)',
          track: 'rgba(240, 90, 60, 0.85)'
        };
      ctx.clearRect(0, 0, w, h);
      ctx.textBaseline = 'alphabetic';

      // Ruler
      if (this.duration > 0) {
        const step = this.niceStep(span);
        const firstTick = Math.ceil(viewStart / step - 1e-9) * step;
        ctx.font = '12px "Microsoft YaHei UI", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        for (let t = firstTick; t <= viewEnd + 1e-6; t += step) {
          if (t < 0 || t > this.duration) continue;
          const x = this.xFor(t);
          if (x < this.pad - 1 || x > w - this.pad + 1) continue;
          ctx.fillStyle = '#4f5c70';
          ctx.fillText(formatRuler(t), clamp(x, 16, w - 16), rulerBaseline);
          ctx.strokeStyle = 'rgba(255,255,255,0.07)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(Math.round(x) + 0.5, 16);
          ctx.lineTo(Math.round(x) + 0.5, 21);
          ctx.stroke();
        }
      } else {
        ctx.font = '12.5px "Microsoft YaHei UI", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#3e4a5d';
        ctx.fillText('打开视频后显示缩略图与时间刻度', w / 2, rulerBaseline + 1);
      }

      // Filmstrip
      ctx.save();
      this.roundRectPath(ctx, this.pad, filmY, w - this.pad * 2, filmH, 8);
      ctx.clip();
      ctx.fillStyle = '#151e2b';
      ctx.fillRect(this.pad, filmY, w - this.pad * 2, filmH);

      if (this.sprite && this.duration > 0) {
        const gap = 2;
        const slots = 16;
        const count = this.spriteCount;
        const usable = w - this.pad * 2;
        const slotW = Math.max(2, (usable - gap * (slots - 1)) / slots);
        const srcW = this.sprite.naturalWidth / count;
        const srcH = this.sprite.naturalHeight;
        const targetAspect = slotW / filmH;
        const srcAspect = srcW / srcH;
        for (let i = 0; i < slots; i += 1) {
          const sampleTime = viewStart + ((i + 0.5) / slots) * span;
          const frameIndex = clamp(
            Math.round((sampleTime / this.duration) * count - 0.5),
            0,
            count - 1
          );
          const dx = this.pad + i * (slotW + gap);
          let sx = frameIndex * srcW;
          let sy = 0;
          let sw = srcW;
          let sh = srcH;
          if (srcAspect > targetAspect) {
            sw = srcH * targetAspect;
            sx += (srcW - sw) / 2;
          } else {
            sh = srcW / targetAspect;
            sy += (srcH - sh) / 2;
          }
          ctx.drawImage(this.sprite, sx, sy, sw, sh, dx, filmY, slotW + 0.4, filmH);
        }
      } else {
        const blocks = 16;
        const slot = (w - this.pad * 2) / blocks;
        for (let i = 0; i < blocks; i += 1) {
          const shade = 22 + (i % 4) * 5;
          ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 17})`;
          ctx.fillRect(this.pad + i * slot, filmY, Math.ceil(slot) + 1, filmH);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 5; i += 1) {
          ctx.beginPath();
          ctx.moveTo(this.pad, filmY + (filmH / 5) * i);
          ctx.lineTo(w - this.pad, filmY + (filmH / 5) * i);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(5, 9, 15, 0.24)';
      ctx.fillRect(this.pad, filmY, w - this.pad * 2, filmH);

      // Deleted regions
      for (let index = 0; index < this.regions.length; index += 1) {
        const region = this.regions[index];
        if (region.end <= region.start + 0.001) continue;
        if (region.end <= viewStart || region.start >= viewEnd) continue;
        const isActive = index === this.active;
        const xs = Math.max(this.pad, this.xFor(region.start));
        const xe = Math.min(w - this.pad, this.xFor(region.end));
        const rangeW = Math.max(1, xe - xs);
        ctx.fillStyle = isActive ? colors.activeTint : colors.inactiveTint;
        ctx.fillRect(xs, filmY, rangeW, filmH);

        ctx.save();
        ctx.beginPath();
        ctx.rect(xs, filmY, rangeW, filmH);
        ctx.clip();
        ctx.strokeStyle = isActive ? colors.activeHatch : colors.inactiveHatch;
        ctx.lineWidth = 1;
        for (let x = xs - filmH; x < xs + rangeW + filmH; x += 9) {
          ctx.beginPath();
          ctx.moveTo(x, filmY + filmH);
          ctx.lineTo(x + filmH, filmY);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = isActive ? colors.activeBorder : colors.inactiveBorder;
        ctx.fillRect(xs, filmY, rangeW, isActive ? 2 : 1.5);
        ctx.fillRect(xs, filmY + filmH - (isActive ? 2 : 1.5), rangeW, isActive ? 2 : 1.5);
      }

      ctx.restore();

      // Filmstrip border
      ctx.save();
      this.roundRectPath(ctx, this.pad + 0.5, filmY + 0.5, w - this.pad * 2 - 1, filmH - 1, 8);
      ctx.strokeStyle = 'rgba(255,255,255,0.075)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Track
      this.roundRectPath(ctx, this.pad, trackY, w - this.pad * 2, 5, 3);
      ctx.fillStyle = '#232d3c';
      ctx.fill();
      for (const region of this.regions) {
        if (region.end <= region.start + 0.001) continue;
        if (region.end <= viewStart || region.start >= viewEnd) continue;
        const xs = Math.max(this.pad, this.xFor(region.start));
        const xe = Math.min(w - this.pad, this.xFor(region.end));
        if (xe - xs <= 0) continue;
        this.roundRectPath(ctx, xs, trackY, Math.max(2, xe - xs), 5, 3);
        ctx.fillStyle = colors.track;
        ctx.fill();
      }

      // Handles
      for (let index = 0; index < this.regions.length; index += 1) {
        const region = this.regions[index];
        if (region.end <= region.start + 0.001) continue;
        const xs = this.xFor(region.start);
        const xe = this.xFor(region.end);
        if (xs >= this.pad - 1 && xs <= w - this.pad + 1) {
          this.drawHandle(ctx, xs, filmY, filmH, index === this.active);
        }
        if (xe >= this.pad - 1 && xe <= w - this.pad + 1) {
          this.drawHandle(ctx, xe, filmY, filmH, index === this.active);
        }
      }

      const activeRegion = this.regions[this.active];
      if (activeRegion
        && activeRegion.end > activeRegion.start + 0.001
        && activeRegion.end > viewStart
        && activeRegion.start < viewEnd) {
        this.drawRangeLabels(
          ctx,
          this.xFor(activeRegion.start),
          this.xFor(activeRegion.end),
          filmY,
          w,
          activeRegion
        );
      }

      // Playhead
      if (this.duration > 0 && this.current >= viewStart - 0.001 && this.current <= viewEnd + 0.001) {
        const x = this.xFor(this.current);
        ctx.save();
        ctx.strokeStyle = 'rgba(7, 11, 18, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, 9);
        ctx.lineTo(x, trackY + 8);
        ctx.stroke();
        ctx.strokeStyle = '#f2f5fa';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 9);
        ctx.lineTo(x, trackY + 8);
        ctx.stroke();

        ctx.fillStyle = '#f2f5fa';
        ctx.beginPath();
        ctx.moveTo(x - 5, 3);
        ctx.lineTo(x + 5, 3);
        ctx.lineTo(x, 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#f2f5fa';
        ctx.beginPath();
        ctx.arc(x, trackY + 2.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Hover guide
      if (this.hoverTime !== null && !this.drag && this.duration > 0
        && this.hoverTime >= viewStart && this.hoverTime <= viewEnd) {
        const x = this.xFor(this.hoverTime);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, filmY);
        ctx.lineTo(x, filmY + filmH);
        ctx.stroke();
        ctx.setLineDash([]);
        const label = formatClock(this.hoverTime);
        ctx.font = '11.5px "Cascadia Mono", Consolas, monospace';
        const labelW = ctx.measureText(label).width + 14;
        const lx = clamp(x - labelW / 2, this.pad, w - this.pad - labelW);
        const ly = filmY + filmH + 1;
        this.roundRectPath(ctx, lx, ly, labelW, 20, 4);
        ctx.fillStyle = 'rgba(6, 10, 16, 0.82)';
        ctx.fill();
        ctx.fillStyle = '#c8d2e1';
        ctx.textAlign = 'center';
        ctx.fillText(label, lx + labelW / 2, ly + 14);
        ctx.restore();
      }
    }

    drawHandle(ctx, x, y, h, isActive) {
      const exporting = this.regionMode === 'export';
      ctx.save();
      ctx.globalAlpha = isActive ? 1 : 0.72;
      ctx.fillStyle = exporting ? '#2fc39f' : '#ff7a60';
      ctx.fillRect(x - 1, y, 2, h);
      this.roundRectPath(ctx, x - 4, y + h / 2 - 18, 8, 36, 4);
      ctx.fillStyle = exporting
        ? (isActive ? '#effffa' : '#ddf8f0')
        : (isActive ? '#fff4f1' : '#f5e7e3');
      ctx.fill();
      ctx.fillStyle = exporting ? '#1ba786' : '#ef593d';
      ctx.fillRect(x - 1, y + h / 2 - 11, 2, 22);
      ctx.restore();
    }

    drawRangeLabels(ctx, xs, xe, filmY, width, region) {
      ctx.save();
      ctx.font = '11.5px "Microsoft YaHei UI", "Segoe UI", sans-serif';
      const startText = `起点 ${formatClock(region.start)}`;
      const endText = `终点 ${formatClock(region.end)}`;
      const h = 21;
      const y = filmY + 5;

      const startW = ctx.measureText(startText).width + 16;
      const endW = ctx.measureText(endText).width + 16;
      const sx = clamp(xs + 7, this.pad + 4, width - this.pad - startW);
      this.roundRectPath(ctx, sx, y, startW, h, 4);
      ctx.fillStyle = 'rgba(8, 12, 19, 0.74)';
      ctx.fill();
      ctx.fillStyle = this.regionMode === 'export' ? '#b8f6e6' : '#ffb5a5';
      ctx.textAlign = 'center';
      ctx.fillText(startText, sx + startW / 2, y + 14);

      if (xe - xs > startW + endW + 18) {
        const ex = clamp(xe - endW - 7, this.pad + 4, width - this.pad - endW);
        this.roundRectPath(ctx, ex, y, endW, h, 4);
        ctx.fillStyle = 'rgba(8, 12, 19, 0.74)';
        ctx.fill();
        ctx.fillStyle = this.regionMode === 'export' ? '#b8f6e6' : '#ffb5a5';
        ctx.textAlign = 'center';
        ctx.fillText(endText, ex + endW / 2, y + 14);
      }
      ctx.restore();
    }

    _hitTest(x) {
      if (!this.enabled || this.duration <= 0) return { mode: 'none', index: -1 };
      if (x < this.pad - 3 || x > this.width - this.pad + 3) {
        return { mode: 'none', index: -1 };
      }
      let best = null;
      for (let index = 0; index < this.regions.length; index += 1) {
        const region = this.regions[index];
        if (region.end <= region.start + 0.001) continue;
        for (const edge of ['start', 'end']) {
          const edgeX = this.xFor(region[edge]);
          if (edgeX < this.pad - 1 || edgeX > this.width - this.pad + 1) continue;
          const distance = Math.abs(x - edgeX);
          if (distance <= 9) {
            const score = distance - (index === this.active ? 0.8 : 0);
            if (!best || score < best.score) best = { mode: edge, index, score };
          }
        }
      }
      if (best) return best;
      const time = this.timeFor(x);
      const index = this.regions.findIndex((region) => time >= region.start && time <= region.end);
      return { mode: 'seek', index };
    }

    _localPoint(event) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
      };
    }

    _onPointerDown(event) {
      if (event.button !== 0 || !this.enabled || this.duration <= 0) return;
      event.preventDefault();
      const { x } = this._localPoint(event);
      const hit = this._hitTest(x);
      this.canvas.setPointerCapture?.(event.pointerId);

      if (hit.mode === 'start' || hit.mode === 'end') {
        this.active = hit.index;
        this.drag = { mode: hit.mode, index: hit.index, pointerId: event.pointerId };
        this.hooks.onActiveChange?.(hit.index);
        this.hooks.onDragStart?.();
        const time = this.regions[hit.index][hit.mode];
        this.current = time;
        this.hooks.onSeek(time);
      } else if (event.shiftKey) {
        const anchor = this.timeFor(x);
        const index = this.regions.length;
        this.regions.push({ start: anchor, end: anchor });
        this.active = index;
        this.current = anchor;
        this.drag = { mode: 'create', index, pointerId: event.pointerId, anchor };
        this.hooks.onRangeCreate?.(index, anchor);
        this.hooks.onActiveChange?.(index);
        this.hooks.onSeek(anchor);
        this.hooks.onDragStart?.();
      } else {
        this.drag = { mode: 'seek', pointerId: event.pointerId };
        if (hit.index >= 0 && hit.index !== this.active) {
          this.active = hit.index;
          this.hooks.onActiveChange?.(hit.index);
        }
        const time = this.timeFor(x);
        this.current = time;
        this.hooks.onDragStart?.();
        this.hooks.onSeek(time);
      }
      this.draw();
    }

    _onPointerMove(event) {
      const { x } = this._localPoint(event);
      if (!this.drag) {
        const hit = this._hitTest(x);
        this.canvas.style.cursor = hit.mode === 'start' || hit.mode === 'end' ? 'ew-resize' : 'crosshair';
        this.hoverTime = this.enabled && this.duration > 0 ? this.timeFor(x) : null;
        this.draw();
        return;
      }
      if (event.pointerId !== this.drag.pointerId) return;
      const time = this.timeFor(x);
      if (this.drag.mode === 'seek') {
        this.current = time;
        this.hooks.onSeek(time);
      } else if (this.drag.mode === 'start') {
        const region = this.regions[this.drag.index];
        const newStart = clamp(time, 0, Math.max(0, region.end - 0.05));
        region.start = newStart;
        this.current = newStart;
        this.hooks.onRangeChange(this.drag.index, region.start, region.end);
        this.hooks.onSeek(newStart);
      } else if (this.drag.mode === 'end') {
        const region = this.regions[this.drag.index];
        const newEnd = clamp(time, Math.min(this.duration, region.start + 0.05), this.duration);
        region.end = newEnd;
        this.current = newEnd;
        this.hooks.onRangeChange(this.drag.index, region.start, region.end);
        this.hooks.onSeek(newEnd);
      } else if (this.drag.mode === 'create') {
        const region = this.regions[this.drag.index];
        region.start = Math.min(this.drag.anchor, time);
        region.end = Math.max(this.drag.anchor, time);
        this.current = time;
        this.hooks.onRangeChange(this.drag.index, region.start, region.end);
        this.hooks.onSeek(time);
      }
      this.draw();
    }

    _onPointerUp(event) {
      if (!this.drag || (event.pointerId !== undefined && event.pointerId !== this.drag.pointerId)) return;
      const { mode, index } = this.drag;
      this.drag = null;
      if ((mode === 'create' || mode === 'start' || mode === 'end') && this.regions[index]) {
        const region = this.regions[index];
        if (region.end - region.start < 0.1) {
          if (region.start + 0.1 <= this.duration) region.end = region.start + 0.1;
          else region.start = Math.max(0, region.end - 0.1);
          this.hooks.onRangeChange(index, region.start, region.end);
        }
      }
      this.hooks.onRangesCommit?.();
      this.draw();
    }

    _onPointerLeave() {
      if (!this.drag) {
        this.hoverTime = null;
        this.draw();
      }
    }
  }


  /* ------------------------------------------------------------------ */
  /* Single video mode                                                   */
  /* ------------------------------------------------------------------ */

  function defaultSelection(duration) {
    if (!(duration > 0.2)) return [0, 0];
    let end = Math.min(5, duration);
    if (duration - end < 0.1) end = Math.max(0.1, duration - 0.1);
    return [0, Math.min(end, duration)];
  }

  function setLoading(show, text = '正在读取视频…') {
    els.videoLoadingText.textContent = text;
    els.videoLoading.classList.toggle('is-hidden', !show);
  }

  function setPreviewError(show) {
    els.videoPreviewError.classList.toggle('is-hidden', !show);
  }

  function resetVideoStage() {
    els.video.pause();
    els.video.removeAttribute('src');
    els.video.load();
    els.videoShell.classList.remove('has-video');
    els.videoEmpty.classList.remove('is-hidden');
    els.videoHud.classList.add('is-hidden');
    els.stageFullscreenBtn.classList.add('is-hidden');
    setPreviewError(false);
    setLoading(false);
    setPlayIcon(false);
    els.playBtn.disabled = true;
    els.makePreviewBtn.disabled = false;
    els.makePreviewLabel.textContent = '生成兼容预览';
    els.cancelPreviewBtn.classList.add('is-hidden');
    els.previewProgressText.textContent = '';
    els.previewProgressTrack.classList.add('is-hidden');
    els.previewProgressBar.style.width = '0%';
  }

  function setPlayIcon(playing) {
    els.playIcon.setAttribute('href', playing ? '#i-pause' : '#i-play');
    els.playBtn.classList.toggle('is-playing', playing);
  }

  function setBusy(busy) {
    state.busy = busy;
    renderSingleUI();
  }

  function showSourceDetails(info) {
    els.sourceEmpty.classList.add('is-hidden');
    els.sourceDetails.classList.remove('is-hidden');
    els.sourceName.textContent = info.name;
    els.sourcePath.textContent = info.path;
    els.sourcePath.title = info.path;
    els.metaDuration.textContent = formatClock(info.duration);
    els.metaSize.textContent = formatSize(info.size);
    els.metaResolution.textContent = info.video ? `${info.video.width} × ${info.video.height}` : '—';
    els.metaFps.textContent = info.video ? formatFps(info.video.fps) : '—';
    els.metaVideoCodec.textContent = info.video
      ? `${codecLabel(info.video.codec)}${info.video.profile ? ` · ${info.video.profile}` : ''}`
      : '无视频流';
    els.metaAudioCodec.textContent = info.audio
      ? `${codecLabel(info.audio.codec)} · ${(info.audio.sampleRate / 1000).toFixed(1)} kHz · ${info.audio.channels}ch`
      : '无音频流';
    els.metaBitrate.textContent = `${formatBitrate(info.bitRate)} 总计`;
    els.videoFileChip.textContent = info.name;
    els.videoFileChip.title = info.name;
    els.videoQualityBadge.textContent = info.video
      ? `${info.video.width} × ${info.video.height} · ${formatFps(info.video.fps)}${state.usingProxy ? ' · 兼容预览' : ''}`
      : '';
    els.videoQualityBadge.classList.toggle('is-hidden', !info.video);

    els.keepTotal.textContent = formatBitrate(info.bitRate);
    els.keepVideo.textContent = formatBitrate(info.videoBitRate);
    els.keepAudio.textContent = info.audio ? formatBitrate(info.audio.bitRate) : '无音频';
    els.keepSample.textContent = info.audio
      ? `${info.audio.sampleRate ? `${(info.audio.sampleRate / 1000).toFixed(1)} kHz` : '—'} · ${info.audio.channels}ch`
      : '—';
  }

  function clearSourceDetails() {
    els.sourceEmpty.classList.remove('is-hidden');
    els.sourceDetails.classList.add('is-hidden');
    els.keepTotal.textContent = '—';
    els.keepVideo.textContent = '—';
    els.keepAudio.textContent = '—';
    els.keepSample.textContent = '—';
  }

  function renderRangeUI(updateFields = true) {
    const active = activeSegment();
    if (updateFields) {
      const startFocused = document.activeElement === els.rangeStartInput;
      const endFocused = document.activeElement === els.rangeEndInput;
      const startValue = active ? formatSecondsInput(active.start) : '0.00';
      const endValue = active ? formatSecondsInput(active.end) : '0.00';
      if (!startFocused) els.rangeStartInput.value = startValue;
      if (!endFocused) els.rangeEndInput.value = endValue;
    }
    els.rangeStartFormatted.textContent = formatClock(active ? active.start : 0);
    els.rangeEndFormatted.textContent = formatClock(active ? active.end : 0);

    const stats = removedStats();
    if (stats.removed > 0) {
      const count = stats.merged.length;
      els.rangeDeleteText.textContent = `${count} 段 · 共 ${stats.removed.toFixed(2)} 秒`;
      els.rangeRemainText.textContent = isSegmentMode()
        ? `${count} 个文件`
        : formatClock(stats.remaining);
      els.timelineRangeLabel.textContent = isSegmentMode()
        ? `${count} 个导出区间 · 共 ${stats.removed.toFixed(2)} 秒`
        : `${count} 个区间 · 共 ${stats.removed.toFixed(2)} 秒`;
    } else {
      els.rangeDeleteText.textContent = '—';
      els.rangeRemainText.textContent = isSegmentMode()
        ? '0 个文件'
        : (state.source ? formatClock(state.duration) : '—');
      els.timelineRangeLabel.textContent = '未选择';
    }
    els.segmentCount.textContent = `${state.segments.length} 段`;
    renderSegmentChips();

    const disabled = !state.source || state.busy || !active;
    els.rangeStartInput.disabled = disabled;
    els.rangeEndInput.disabled = disabled;
    els.markStartBtn.disabled = disabled;
    els.markEndBtn.disabled = disabled;
    els.setStartBtn.disabled = disabled;
    els.setEndBtn.disabled = disabled;
    els.addSegmentBtn.disabled = !state.source || state.busy;
    els.clearSegmentsBtn.disabled = !state.source || state.busy || !state.segments.length;
  }

  function validSelection() {
    if (!state.source) return false;
    const merged = mergedSegments();
    if (!merged.length) return false;
    const removed = merged.reduce((sum, segment) => sum + segment.end - segment.start, 0);
    const rangesValid = merged.every((segment) => (
      Number.isFinite(segment.start) &&
      Number.isFinite(segment.end) &&
      segment.start >= 0 &&
      segment.end <= state.duration + 0.001 &&
      segment.end - segment.start >= 0.1
    ));
    if (!rangesValid) return false;
    if (isSegmentMode()) return removed >= 0.1;
    return removed >= 0.1 && state.duration - removed >= 0.1;
  }

  function updateCutAvailability() {
    const modeReady = state.mode !== 'gpu' || state.gpu.available;
    const destination = isSegmentMode() ? state.outputDir : state.output;
    const canCut = Boolean(
      state.source &&
      state.engineReady &&
      !state.busy &&
      validSelection() &&
      destination &&
      modeReady
    );
    els.cutBtn.disabled = !canCut;
    if (state.busy) {
      els.cutBtnText.textContent = isSegmentMode() ? '正在导出…' : '正在裁切…';
    } else if (isSegmentMode()) {
      const count = mergedSegments().length;
      els.cutBtnText.textContent = count ? `导出 ${count} 个片段` : '开始导出';
    } else {
      els.cutBtnText.textContent = '开始裁切';
    }
  }

  function renderSingleUI(updateFields = true) {
    const hasSource = Boolean(state.source);
    els.openVideoBtn.disabled = state.busy;
    els.emptyOpenBtn.disabled = state.busy;
    els.changeOutputBtn.disabled = !hasSource || state.busy;
    els.outputPath.disabled = !hasSource;
    if (isSegmentMode()) {
      els.outputPath.value = state.outputDir || (hasSource ? '选择视频后自动生成' : '选择视频后自动生成');
    } else {
      els.outputPath.value = state.output || (hasSource ? '' : '选择视频后自动生成');
    }
    els.playBtn.disabled = !hasSource || state.busy || state.previewFailed;
    els.skipBackBtn.disabled = !hasSource || state.busy || state.previewFailed;
    els.skipForwardBtn.disabled = !hasSource || state.busy || state.previewFailed;
    els.volumeBtn.disabled = !hasSource || state.previewFailed;
    els.stageFullscreenBtn.classList.toggle('is-hidden', !hasSource);
    renderRangeUI(updateFields);
    updateModeUI();
    updateCutAvailability();
    els.cutProgress.classList.toggle('is-hidden', !state.busy);
    if (!state.busy) {
      els.cutProgressBar.style.width = '0%';
      els.cutProgressPct.textContent = '0%';
    }
  }

  function setActiveSegmentRange(start, end, { seek = null } = {}) {
    const index = state.activeSegment;
    if (!Number.isInteger(index) || index < 0 || index >= state.segments.length) return;
    const segment = state.segments[index];
    const lower = Math.max(0, Math.min(start, end));
    const upper = Math.min(state.duration, Math.max(start, end));
    if (upper - lower < 0.1) {
      showToast('单个删除片段至少需要 0.1 秒', 'error');
      renderRangeUI(true);
      return;
    }
    segment.start = lower;
    segment.end = upper;
    normalizeSegments(lower);
    timeline.setRegions(state.segments, state.activeSegment);
    renderRangeUI();
    if (seek !== null) seekTo(seek);
    updateCutAvailability();
  }

  function applyRangeFromInputs(changedField = null) {
    if (!state.source || state.busy) return;
    const active = activeSegment();
    if (!active) {
      renderRangeUI(true);
      return;
    }
    const start = parseTimeInput(els.rangeStartInput.value);
    const end = parseTimeInput(els.rangeEndInput.value);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      showToast('时间格式无法识别，请输入秒数或 MM:SS', 'error');
      renderRangeUI(true);
      return;
    }
    let newStart = clamp(start, 0, state.duration);
    let newEnd = clamp(end, 0, state.duration);
    if (newEnd <= newStart + 0.05) {
      if (changedField === els.rangeStartInput) {
        newStart = Math.min(newStart, Math.max(0, state.duration - 0.1));
        newEnd = Math.min(state.duration, Math.max(newStart + 0.1, newEnd));
        if (newEnd <= newStart + 0.05) newEnd = Math.min(state.duration, newStart + 1);
      } else {
        newEnd = Math.max(0.1, newEnd);
        newStart = Math.max(0, Math.min(newStart, newEnd - 0.1));
        if (newEnd <= newStart + 0.05) newStart = Math.max(0, newEnd - 1);
      }
      if (newEnd <= newStart + 0.05) {
        showToast('删除片段过短，至少需要 0.1 秒', 'error');
        renderRangeUI(true);
        return;
      }
    }
    if (start > state.duration || end > state.duration + 0.001) {
      showToast('时间超出视频时长，已自动限制', 'info');
    }
    setActiveSegmentRange(newStart, newEnd, { seek: newStart });
    timeline.setEnabled(true);
  }

  function markStartAtPlayhead() {
    if (!state.source || state.busy) return;
    const t = clamp(state.current, 0, state.duration);
    if (t >= state.duration - 0.05) {
      showToast('已到视频末尾，无法设为删除起点', 'error');
      return;
    }
    if (!activeSegment()) {
      if (t + 0.1 > state.duration) return;
      state.segments.push({ start: t, end: Math.min(state.duration, t + 1) });
      normalizeSegments(t);
      state.activeSegment = state.segments.length - 1;
    } else {
      const segment = activeSegment();
      let end = segment.end;
      if (t >= end - 0.05) end = Math.min(state.duration, t + 1);
      segment.start = t;
      segment.end = end;
      normalizeSegments(t);
    }
    timeline.setRegions(state.segments, state.activeSegment);
    renderRangeUI();
    seekTo(t);
    updateCutAvailability();
  }

  function markEndAtPlayhead() {
    if (!state.source || state.busy) return;
    const t = clamp(state.current, 0, state.duration);
    if (t <= 0.05) {
      showToast('已到视频开头，无法设为删除终点', 'error');
      return;
    }
    if (!activeSegment()) {
      state.segments.push({ start: Math.max(0, t - 1), end: t });
      normalizeSegments(t);
      state.activeSegment = state.segments.length - 1;
    } else {
      const segment = activeSegment();
      let start = segment.start;
      if (t <= start + 0.05) start = Math.max(0, t - 1);
      segment.start = start;
      segment.end = t;
      normalizeSegments(start);
    }
    timeline.setRegions(state.segments, state.activeSegment);
    renderRangeUI();
    seekTo(t);
    updateCutAvailability();
  }

  function seekTo(seconds, { fromVideo = false } = {}) {
    if (!state.source) return;
    const time = clamp(Number(seconds) || 0, 0, state.duration || 0);
    state.current = time;
    updateTimeLabels(time);
    timeline.setCurrent(time);
    if (!fromVideo && !state.previewFailed) {
      try {
        els.video.currentTime = time;
      } catch { /* media may not be ready */ }
    }
  }

  function updateTimeLabels(time) {
    els.currentTime.textContent = formatClock(time);
    els.totalTime.textContent = formatClock(state.duration);
  }

  async function openVideo() {
    if (state.busy) return;
    if (!state.engineReady) {
      showErrorModal('FFmpeg 组件缺失', '未找到 vendor/bin/ffmpeg.exe。请确认软件目录完整。', '当前无法读取或导出视频。');
      return;
    }
    let filePath;
    try {
      filePath = await api.openVideo();
    } catch (err) {
      showToast(errorText(err), 'error');
      return;
    }
    if (!filePath) return;
    await loadVideo(filePath);
  }

  async function loadVideo(filePath) {
    state.sourceToken += 1;
    const token = state.sourceToken;
    state.source = null;
    state.duration = 0;
    state.current = 0;
    state.segments = [];
    state.activeSegment = -1;
    state.editorStore = { single: null, segment: null };
    state.outputDir = '';
    state.previewFailed = false;
    state.usingProxy = false;
    state.pendingProxySeek = null;
    state.output = '';
    if (state.previewGenerating) {
      state.previewGenerating = false;
      api.cancelPreview().catch(() => {});
    }
    resetVideoStage();
    timeline.reset();
    clearSourceDetails();
    renderSingleUI();
    setLoading(true, '正在读取视频信息…');

    try {
      const info = await api.probe(filePath);
      if (token !== state.sourceToken) return;
      if (!info.video) throw new Error('所选文件不包含视频画面');
      if (!(info.duration > 0.1)) throw new Error('无法读取视频时长，文件可能已损坏');

      state.source = info;
      state.duration = info.duration;
      const [start, end] = defaultSelection(info.duration);
      state.segments = [{ start, end }];
      state.activeSegment = 0;
      state.current = 0;

      showSourceDetails(info);
      els.videoEmpty.classList.add('is-hidden');
      els.videoHud.classList.remove('is-hidden');
      els.videoShell.classList.add('has-video');
      timeline.setDuration(info.duration);
      timeline.setRegions(state.segments, state.activeSegment);
      timeline.setEnabled(true);
      timeline.setSprite(null);
      updateTimeLabels(0);
      setPreviewError(false);

      const output = await api.uniqueOutput(filePath, info.directory, '_裁切');
      if (token !== state.sourceToken) return;
      state.output = output;
      state.outputDir = joinPath(info.directory, '裁切片段');
      applyEditorModeUI();
      renderSingleUI();

      setLoading(true, '正在载入画面预览…');
      els.video.src = info.fileUrl;
      els.video.load();
      try {
        els.video.currentTime = 0;
      } catch { /* ignore */ }

      const thumbnailCount = info.duration > 30 * 60 ? 48 : 16;
      api.thumbnails(filePath, info.duration, thumbnailCount)
        .then((sprite) => {
          if (token !== state.sourceToken) return;
          if (sprite && sprite.dataUrl) timeline.setSprite(sprite.dataUrl, sprite.count);
        })
        .catch(() => {});
    } catch (err) {
      if (token !== state.sourceToken) return;
      setLoading(false);
      resetVideoStage();
      state.source = null;
      state.segments = [];
      state.activeSegment = -1;
      state.output = '';
      clearSourceDetails();
      renderSingleUI();
      showToast(errorText(err), 'error', 5200);
    }
  }

  function onVideoReady() {
    if (!state.source) return;
    setLoading(false);
    setPreviewError(false);
    els.videoEmpty.classList.add('is-hidden');
    els.videoHud.classList.remove('is-hidden');
    els.videoShell.classList.add('has-video');
    els.playBtn.disabled = state.busy || state.previewFailed;
    els.skipBackBtn.disabled = state.busy || state.previewFailed;
    els.skipForwardBtn.disabled = state.busy || state.previewFailed;
    els.volumeBtn.disabled = state.previewFailed;
    els.videoQualityBadge.textContent = state.source.video
      ? `${state.source.video.width} × ${state.source.video.height} · ${formatFps(state.source.video.fps)}${state.usingProxy ? ' · 兼容预览' : ''}`
      : '';
    if (state.pendingProxySeek !== null) {
      const target = state.pendingProxySeek;
      state.pendingProxySeek = null;
      try {
        els.video.currentTime = clamp(target, 0, state.duration);
      } catch { /* ignore */ }
    }
    updateTimeLabels(state.current);
  }

  function onVideoError() {
    if (!state.source) return;
    setLoading(false);
    state.previewFailed = true;
    els.videoShell.classList.add('has-video');
    els.videoEmpty.classList.add('is-hidden');
    els.videoHud.classList.remove('is-hidden');
    els.playBtn.disabled = true;
    els.skipBackBtn.disabled = true;
    els.skipForwardBtn.disabled = true;
    els.volumeBtn.disabled = true;
    setPreviewError(true);
  }

  async function generateCompatiblePreview() {
    if (!state.source || state.previewGenerating || !state.engineReady) return;
    state.previewGenerating = true;
    state.previewProgress = 0;
    const token = state.sourceToken;
    const savedTime = state.current;
    els.makePreviewBtn.disabled = true;
    els.makePreviewLabel.textContent = '正在生成…';
    els.cancelPreviewBtn.disabled = false;
    els.cancelPreviewBtn.classList.remove('is-hidden');
    els.previewProgressTrack.classList.remove('is-hidden');
    els.previewProgressText.textContent = '0%';
    els.previewProgressBar.style.width = '0%';
    setPreviewError(true);

    try {
      const response = await api.makePreview(state.source.path, state.duration);
      if (token !== state.sourceToken) return;
      if (!response || !response.ok) {
        if (response && response.cancelled) {
          showToast('兼容预览生成已取消', 'info');
        } else {
          throw new Error(response ? response.error : '预览生成失败');
        }
        return;
      }
      state.previewFailed = false;
      state.usingProxy = true;
      state.pendingProxySeek = savedTime;
      setPreviewError(false);
      setLoading(true, '正在载入兼容预览…');
      els.video.src = response.result.url;
      els.video.load();
    } catch (err) {
      if (token === state.sourceToken) {
        showToast(`兼容预览生成失败：${errorText(err)}`, 'error', 5200);
        setPreviewError(true);
      }
    } finally {
      if (token === state.sourceToken) {
        state.previewGenerating = false;
        els.makePreviewBtn.disabled = !state.engineReady;
        els.makePreviewLabel.textContent = '重新生成预览';
        els.cancelPreviewBtn.classList.add('is-hidden');
        els.previewProgressTrack.classList.add('is-hidden');
        els.previewProgressText.textContent = '';
      }
    }
  }

  function syncTimeFromVideo() {
    if (!state.source) return;
    const t = els.video.currentTime;
    if (!Number.isFinite(t)) return;
    state.current = clamp(t, 0, state.duration);
    updateTimeLabels(state.current);
    timeline.setCurrent(state.current);
  }

  function deletionAt(time) {
    return mergedSegments().find(
      (segment) => time >= segment.start - 0.02 && time < segment.end - 0.03
    ) || null;
  }

  function selectedSegmentAt(time) {
    return mergedSegments().find(
      (segment) => time >= segment.start - 0.02 && time < segment.end - 0.03
    ) || null;
  }

  function nextSelectedSegment(time) {
    return mergedSegments().find((segment) => segment.start > time + 0.03) || null;
  }

  function applySegmentPreviewSkip() {
    if (!state.skipRemove || !state.source || state.previewFailed) return false;
    const t = els.video.currentTime;
    if (selectedSegmentAt(t)) return false;
    const next = nextSelectedSegment(t);
    if (next) {
      seekTo(next.start);
      return true;
    }
    els.video.pause();
    return true;
  }

  function applySkipRemoved() {
    if (isSegmentMode()) return applySegmentPreviewSkip();
    if (!state.skipRemove || !state.source || state.previewFailed) return false;
    const t = els.video.currentTime;
    const segment = deletionAt(t);
    if (!segment) return false;
    if (segment.end >= state.duration - 0.04) {
      els.video.pause();
      seekTo(state.duration);
    } else {
      seekTo(segment.end);
    }
    return true;
  }

  function playbackTick() {
    state.rafId = 0;
    if (!state.source || els.video.paused) return;
    syncTimeFromVideo();
    applySkipRemoved();
    state.rafId = requestAnimationFrame(playbackTick);
  }

  function togglePlayback() {
    if (!state.source || state.busy || state.previewFailed) return;
    if (els.video.paused) {
      if (state.current >= state.duration - 0.05) {
        seekTo(0);
      }
      if (state.skipRemove) {
        if (isSegmentMode()) {
          if (!selectedSegmentAt(state.current)) {
            const next = nextSelectedSegment(state.current);
            if (next) seekTo(next.start);
            else if (state.current >= state.duration - 0.05) {
              const first = mergedSegments()[0];
              if (first) seekTo(first.start);
            }
          }
        } else {
          const segment = deletionAt(state.current);
          if (segment) {
            if (segment.end >= state.duration - 0.03) return;
            seekTo(segment.end);
          }
        }
      }
      els.video.play().catch((err) => showToast(errorText(err), 'error'));
    } else {
      els.video.pause();
    }
  }

  function seekBy(delta) {
    if (!state.source) return;
    seekTo(clamp(state.current + delta, 0, state.duration));
  }

  async function changeOutputPath() {
    if (!state.source || state.busy) return;
    if (isSegmentMode()) {
      const pickedDir = await api.chooseOutputDir();
      if (!pickedDir) return;
      state.outputDir = pickedDir;
      renderSingleUI();
      return;
    }
    const picked = await api.saveVideo({
      defaultPath: state.output || `${state.source.name.replace(/\.[^.]+$/, '')}_裁切${state.source.extension || '.mp4'}`,
      title: '选择输出文件'
    });
    if (!picked) return;
    let target = picked;
    if (!/\.[a-zA-Z0-9]{1,5}$/.test(target)) target += state.source.extension || '.mp4';
    if (pathKey(target) === pathKey(state.source.path)) {
      showToast('输出文件不能与源文件相同', 'error');
      return;
    }
    state.output = target;
    renderSingleUI();
  }

  async function startCut() {
    if (!state.source || state.busy || !state.engineReady) return;
    if (state.mode === 'gpu' && !state.gpu.available) {
      showToast('本机 GPU 编码器不可用，请切换到精确编码', 'error');
      return;
    }
    const stats = removedStats();
    if (!validSelection()) {
      showToast(stats.removed < 0.1 ? '请先选择至少一个删除片段' : '不能删除整段视频，请保留部分内容', 'error');
      return;
    }
    if (!state.output) {
      showToast('请选择输出文件位置', 'error');
      return;
    }
    if (pathKey(state.output) === pathKey(state.source.path)) {
      showToast('输出文件不能与源文件相同', 'error');
      return;
    }
    if (stats.removed >= state.duration - 0.05) {
      showToast('不能删除整段视频，请保留一部分内容', 'error');
      return;
    }

    if (!els.video.paused) els.video.pause();
    if (state.previewGenerating) {
      api.cancelPreview().catch(() => {});
      state.previewGenerating = false;
    }
    state.jobKind = 'cut';
    setBusy(true);
    els.cutProgress.classList.remove('is-hidden');
    els.cutProgressText.textContent = state.mode === 'copy'
      ? '正在流复制（不调用编码器）…'
      : (state.mode === 'gpu' ? 'GPU 硬件编码中…' : '正在编码，匹配原片码率…');
    els.cutProgressPct.textContent = '0%';
    els.cutProgressBar.style.width = '0%';
    els.cancelCutBtn.disabled = false;

    try {
      const response = await api.startCut({
        source: state.source.path,
        output: state.output,
        removes: state.segments.map((segment) => [segment.start, segment.end]),
        mode: state.mode
      });
      if (!response.ok) {
        if (response.cancelled) {
          showToast('裁切任务已取消', 'info');
        } else {
          throw new Error(response.error || '裁切失败');
        }
        return;
      }
      const result = response.result;
      showToast('裁切完成，参数已写入输出文件', 'success', 4200);
      showCutResult(result);
      try {
        const next = await api.uniqueOutput(state.source.path, state.source.directory, '_裁切');
        state.output = next;
      } catch { /* keep current */ }
    } catch (err) {
      if (!err.cancelled) showErrorModal('裁切失败', err);
    } finally {
      state.jobKind = null;
      setBusy(false);
      els.cutProgress.classList.add('is-hidden');
      renderSingleUI();
    }
  }

  function segmentResultName(mode) {
    if (mode === 'copy') return '仅裁切 · 流复制';
    if (mode === 'gpu') return 'GPU 硬件编码';
    return '精确编码';
  }

  function showSegmentResult(summary) {
    const success = summary.success || 0;
    const failed = summary.failed || 0;
    const total = summary.total || 0;
    const successResults = (summary.results || []).filter((item) => !item.error);
    const failedResults = (summary.results || []).filter((item) => item.error);
    let title = '分段导出完成';
    let description = `已导出 ${success} 个独立视频片段。`;
    let kind = 'success';
    if (summary.cancelled) {
      title = '分段导出已停止';
      description = `已完成 ${success} 个片段，任务在导出剩余片段前被停止。`;
      kind = 'info';
    } else if (success === 0 && failed > 0) {
      title = '分段导出失败';
      description = '所有选中的片段均未能导出，请查看错误信息。';
      kind = 'error';
    }

    const body = document.createDocumentFragment();
    const stats = el('div', 'result-stats');
    const stat1 = el('div', 'result-stat');
    stat1.append(el('span', '', '导出片段'), el('strong', '', `${success}/${total}`));
    const stat2 = el('div', 'result-stat');
    stat2.append(el('span', '', '片段总时长'), el('strong', '', formatClock(summary.outputDuration || 0)));
    const stat3 = el('div', 'result-stat');
    stat3.append(el('span', '', '总大小'), el('strong', '', formatSize(summary.totalSize || 0)));
    const stat4 = el('div', 'result-stat');
    stat4.append(el('span', '', '导出方式'), el('strong', '', segmentResultName(state.mode)));
    stats.append(stat1, stat2, stat3, stat4);
    body.appendChild(stats);

    const list = el('div', 'segment-result-list');
    for (const item of successResults) {
      const row = el('div', 'segment-result-row');
      row.appendChild(el('span', 'result-dot'));
      const copy = el('div', 'segment-result-copy');
      copy.append(
        el('div', 'segment-result-name', item.name),
        el('div', 'segment-result-path', item.output)
      );
      row.appendChild(copy);
      row.appendChild(el('span', 'segment-result-meta', `${formatClock(item.duration)} · ${formatSize(item.size)}`));
      list.appendChild(row);
    }
    for (const item of failedResults) {
      const row = el('div', 'segment-result-row error');
      row.appendChild(el('span', 'result-dot'));
      const copy = el('div', 'segment-result-copy');
      copy.append(
        el('div', 'segment-result-name', `片段 ${item.index + 1} · ${formatClock(item.start)} → ${formatClock(item.end)}`),
        el('div', 'segment-result-path', item.error || '导出失败')
      );
      row.appendChild(copy);
      list.appendChild(row);
    }
    if (list.childElementCount) body.appendChild(list);

    const note = el('div', 'result-note');
    note.appendChild(icon('shield'));
    const copyNote = state.mode === 'copy'
      ? ' 仅裁切模式全程使用流复制，未调用编码器；切点按关键帧定位，实际片段时长以列表为准。'
      : '';
    note.appendChild(el('div', '', `所有成功导出的片段作者参数均为 ${state.appInfo.author || 'xieming'}；每个片段按所选导出方式独立生成。${copyNote}`));
    body.appendChild(note);

    const actions = [];
    if (successResults.length) {
      actions.push({
        label: '打开第一个片段',
        icon: 'play',
        primary: true,
        onClick: () => api.openPath(successResults[0].output)
      });
    }
    if (summary.outputDir) {
      actions.push({
        label: '打开输出文件夹',
        icon: 'folder',
        onClick: () => api.openPath(summary.outputDir)
      });
    }
    actions.push({ label: '关闭', onClick: () => {} });
    openModal({ kind, title, description, body, actions });
  }

  function handleSegmentProgress(payload) {
    if (!state.busy || state.jobKind !== 'segment') return;
    const index = Number(payload.index) || 0;
    const total = Number(payload.total) || 1;
    const overall = Number.isFinite(payload.overall) ? payload.overall : 0;
    els.cutProgressBar.style.width = `${clamp(overall, 0, 1) * 100}%`;
    els.cutProgressPct.textContent = `${Math.round(clamp(overall, 0, 1) * 100)}%`;
    const action = state.mode === 'copy' ? '流复制' : '导出';
    if (payload.type === 'segment-start') {
      els.cutProgressText.textContent = `正在准备片段 ${index + 1}/${total}…`;
    } else if (payload.type === 'segment-progress') {
      els.cutProgressText.textContent = `正在${action}片段 ${index + 1}/${total} · ${Math.round((payload.segmentProgress || 0) * 100)}%`;
    } else if (payload.type === 'segment-done') {
      els.cutProgressText.textContent = `已导出片段 ${index + 1}/${total}`;
    } else if (payload.type === 'segment-error') {
      els.cutProgressText.textContent = `片段 ${index + 1}/${total} 导出失败`;
      showToast(errorText(payload.error), 'error', 4500);
    }
  }

  async function startSegmentExport() {
    if (!state.source || state.busy || !state.engineReady) return;
    if (state.mode === 'gpu' && !state.gpu.available) {
      showToast('本机 GPU 编码器不可用，请切换到精确编码', 'error');
      return;
    }
    if (!validSelection()) {
      showToast('请至少选择一个要导出的片段', 'error');
      return;
    }
    if (!state.outputDir) {
      showToast('请选择片段输出文件夹', 'error');
      return;
    }
    const segments = mergedSegments().map((segment) => [segment.start, segment.end]);
    if (!segments.length) return;
    if (!els.video.paused) els.video.pause();
    if (state.previewGenerating) {
      api.cancelPreview().catch(() => {});
      state.previewGenerating = false;
    }
    state.jobKind = 'segment';
    setBusy(true);
    els.cutProgress.classList.remove('is-hidden');
    els.cutProgressText.textContent = `正在准备导出 ${segments.length} 个片段…`;
    els.cutProgressPct.textContent = '0%';
    els.cutProgressBar.style.width = '0%';
    els.cancelCutBtn.disabled = false;

    try {
      const response = await api.startSegments({
        source: state.source.path,
        outputDir: state.outputDir,
        segments,
        mode: state.mode
      });
      if (!response.ok) {
        if (response.cancelled) {
          showToast('分段导出已取消', 'info');
        } else {
          throw new Error(response.error || '分段导出失败');
        }
        return;
      }
      const summary = response.result;
      if (!summary || summary.total === 0) {
        throw new Error('没有可导出的片段');
      }
      showSegmentResult(summary);
      if (summary.success > 0) {
        showToast(`已导出 ${summary.success} 个片段`, 'success', 4000);
      }
    } catch (err) {
      if (!err.cancelled) showErrorModal('分段导出失败', err);
    } finally {
      state.jobKind = null;
      setBusy(false);
      els.cutProgress.classList.add('is-hidden');
      renderSingleUI();
    }
  }

  function buildCompareBody(rows, headers = ['原视频', '输出视频']) {
    const table = el('div', 'compare-table');
    const head = el('div', 'compare-row head');
    head.append(el('div', '', '参数'), el('div', '', headers[0]), el('div', '', headers[1]));
    table.appendChild(head);
    for (const [label, original, output] of rows) {
      const row = el('div', 'compare-row');
      row.append(
        el('div', 'compare-label', label),
        el('div', 'compare-value', original || '—'),
        el('div', 'compare-value', output || '—')
      );
      table.appendChild(row);
    }
    return table;
  }

  function showCutResult(result) {
    const src = result.originalInfo;
    const out = result.info;
    const body = document.createDocumentFragment();

    const fileCard = el('div', 'result-file');
    const fileMark = el('div', 'result-file-icon');
    fileMark.appendChild(icon('video'));
    const fileCopy = el('div', 'result-file-copy');
    const parts = result.output.split(/[\\/]/);
    fileCopy.append(
      el('div', 'result-file-name', parts.pop() || result.output),
      el('div', 'result-file-path', result.output)
    );
    fileCard.append(fileMark, fileCopy);
    body.appendChild(fileCard);

    const stats = el('div', 'result-stats');
    const stat1 = el('div', 'result-stat');
    stat1.append(el('span', '', '删除时长'), el('strong', '', `${result.removedDuration.toFixed(2)} 秒`));
    const stat2 = el('div', 'result-stat');
    stat2.append(el('span', '', '保留时长'), el('strong', '', formatClock(result.keptDuration)));
    const stat3 = el('div', 'result-stat');
    stat3.append(el('span', '', '输出大小'), el('strong', '', formatSize(out.size)));
    const stat4 = el('div', 'result-stat');
    const modeName = result.mode === 'copy'
      ? '仅裁切 · 流复制'
      : (result.mode === 'gpu' ? 'GPU 硬件编码' : (result.encoderFallback ? 'GPU 回退 CPU' : '精确编码'));
    stat4.append(el('span', '', '导出方式'), el('strong', '', modeName));
    stats.append(stat1, stat2, stat3, stat4);
    body.appendChild(stats);

    body.appendChild(buildCompareBody([
      ['总比特率', formatBitrate(src.bitRate), formatBitrate(out.bitRate)],
      ['视频数据速率', formatBitrate(src.videoBitRate), formatBitrate(out.videoBitRate)],
      ['音频数据速率', src.audio ? formatBitrate(src.audio.bitRate) : '无音频', out.audio ? formatBitrate(out.audio.bitRate) : '无音频'],
      ['音频采样率', src.audio ? `${(src.audio.sampleRate / 1000).toFixed(1)} kHz · ${src.audio.channels}ch` : '—', out.audio ? `${(out.audio.sampleRate / 1000).toFixed(1)} kHz · ${out.audio.channels}ch` : '—'],
      ['画面尺寸', src.video ? `${src.video.width} × ${src.video.height}` : '—', out.video ? `${out.video.width} × ${out.video.height}` : '—'],
      ['帧率', src.video ? formatFps(src.video.fps) : '—', out.video ? formatFps(out.video.fps) : '—'],
      ['视频作者', outputAuthor(src), outputAuthor(out)]
    ]));

    const note = el('div', 'result-note');
    note.appendChild(icon('shield'));
    let noteText = `作者参数已统一写为 ${result.author}；`;
    if (result.mode === 'copy') {
      noteText += result.audioCopied
        ? '视频与音频流均未重新编码，画质零损失；切点按关键帧定位，实际输出时长以结果为准。'
        : '视频流未重新编码，画质零损失；切点按关键帧定位，实际输出时长以结果为准。';
    } else {
      const audioNote = result.audioCopied ? '音频轨以流复制方式保留，未重新编码；' : '';
      const encoderNote = result.hardware
        ? `使用 ${result.encoder} 硬件编码；`
        : (result.encoderFallback ? 'GPU 编码器不可用，已回退 CPU 编码；' : '');
      noteText += `${audioNote}${encoderNote}视频按原片码率目标编码，实际数值可能存在细微浮动。`;
    }
    note.appendChild(el('div', '', noteText));
    body.appendChild(note);

    openModal({
      title: '裁切完成',
      description: `已移除 ${result.removedDuration.toFixed(2)} 秒内容，并生成新的视频文件。`,
      body,
      actions: [
        {
          label: '打开视频',
          icon: 'play',
          primary: true,
          onClick: () => api.openPath(result.output)
        },
        {
          label: '打开文件夹',
          icon: 'folder',
          onClick: () => api.showItem(result.output)
        },
        { label: '继续裁切', onClick: () => { els.rangeStartInput.focus(); } }
      ]
    });
  }

  /* ------------------------------------------------------------------ */
  /* Batch mode                                                          */
  /* ------------------------------------------------------------------ */

  function initBatchPreferences() {
    const firstEnabled = getStoredBool('videocut.batchFirstEnabled', true);
    const lastEnabled = getStoredBool('videocut.batchLastEnabled', false);
    const firstValue = clamp(getStoredNumber('videocut.batchFirstSeconds', 3), 0, 86400);
    const lastValue = clamp(getStoredNumber('videocut.batchLastSeconds', 3), 0, 86400);
    els.cutFirstToggle.checked = firstEnabled;
    els.cutLastToggle.checked = lastEnabled;
    els.cutFirstSeconds.value = String(firstValue || 3);
    els.cutLastSeconds.value = String(lastValue || 3);
    updateBatchRuleUI();
    els.batchOutputDir.value = '';
  }

  function updateBatchRuleUI() {
    const firstOn = els.cutFirstToggle.checked;
    const lastOn = els.cutLastToggle.checked;
    els.cutFirstSeconds.disabled = !firstOn || batch.running;
    els.cutLastSeconds.disabled = !lastOn || batch.running;
    els.ruleFirstCard.classList.toggle('is-active', firstOn);
    els.ruleLastCard.classList.toggle('is-active', lastOn);

    const first = Number(els.cutFirstSeconds.value) || 0;
    const last = Number(els.cutLastSeconds.value) || 0;
    const messages = [];
    if (firstOn) messages.push(`片头 ${first > 0 ? first : '?'} 秒`);
    if (lastOn) messages.push(`片尾 ${last > 0 ? last : '?'} 秒`);
    if (!firstOn && !lastOn) {
      els.batchRuleSummary.textContent = '请至少勾选一条裁切规则';
      els.batchRuleSummary.classList.remove('is-valid');
    } else {
      els.batchRuleSummary.textContent = `每条视频将删除${messages.join(' + ')}`;
      els.batchRuleSummary.classList.toggle('is-valid', firstOn || lastOn);
    }
    store('videocut.batchFirstEnabled', firstOn);
    store('videocut.batchLastEnabled', lastOn);
    store('videocut.batchFirstSeconds', first);
    store('videocut.batchLastSeconds', last);
    updateBatchStartState();
  }

  function currentBatchRule() {
    const firstOn = els.cutFirstToggle.checked;
    const lastOn = els.cutLastToggle.checked;
    const first = firstOn ? Number(els.cutFirstSeconds.value) : 0;
    const last = lastOn ? Number(els.cutLastSeconds.value) : 0;
    const valid = (firstOn || lastOn) && (!firstOn || first > 0) && (!lastOn || last > 0);
    return {
      valid,
      first: valid ? Math.max(0, Number(first) || 0) : 0,
      last: valid ? Math.max(0, Number(last) || 0) : 0
    };
  }

  function updateBatchStartState() {
    const rule = currentBatchRule();
    const readyCount = batch.files.filter((entry) => entry.info).length;
    const modeReady = state.mode !== 'gpu' || state.gpu.available;
    const canStart = Boolean(
      state.engineReady &&
      !batch.running &&
      batch.probing === 0 &&
      readyCount > 0 &&
      rule.valid &&
      batch.outputDir &&
      modeReady
    );
    els.startBatchBtn.disabled = !canStart;
    els.batchStartText.textContent = batch.running ? '正在批量处理…' : '开始批量裁切';
    els.addBatchFilesBtn.disabled = batch.running;
    els.addBatchFolderBtn.disabled = batch.running;
    els.clearBatchBtn.disabled = batch.running || batch.files.length === 0;
    els.chooseBatchOutputBtn.disabled = batch.running;
    els.cutFirstToggle.disabled = batch.running;
    els.cutLastToggle.disabled = batch.running;
    els.batchEmptyFilesBtn.disabled = batch.running;
    els.batchEmptyFolderBtn.disabled = batch.running;
    updateModeUI();
  }

  function updateBatchMeta() {
    const total = batch.files.length;
    const ready = batch.files.filter((entry) => entry.info).length;
    const failed = batch.files.filter((entry) => entry.status === 'error').length;
    const probing = batch.files.filter((entry) => entry.status === 'probing').length;
    const totalDuration = batch.files.reduce((sum, entry) => sum + (entry.info ? entry.info.duration : 0), 0);
    els.batchCount.textContent = String(total);
    els.batchTotalDuration.textContent = totalDuration > 0 ? formatClock(totalDuration, false) : '00:00';
    if (!total) {
      els.batchReadyText.textContent = '等待添加素材';
    } else if (probing) {
      els.batchReadyText.textContent = `正在读取 ${probing} 个文件…`;
    } else if (failed) {
      els.batchReadyText.textContent = `${ready} 个就绪 · ${failed} 个读取失败`;
    } else {
      els.batchReadyText.textContent = `${ready} 个就绪`;
    }
    els.batchEmpty.classList.toggle('is-hidden', total > 0);
    els.openBatchOutputBtn.classList.toggle('is-hidden', !batch.outputDir || batch.running || (!batch.done && !batch.failed));
  }

  function batchStatusLabel(entry) {
    switch (entry.status) {
      case 'probing': return '读取信息';
      case 'ready': return '就绪';
      case 'queued': return '排队中';
      case 'processing': return `处理中 ${Math.round((entry.progress || 0) * 100)}%`;
      case 'done': return '已完成';
      case 'error': return '失败';
      case 'cancelled': return '已停止';
      default: return '等待';
    }
  }

  function createBatchRow(entry) {
    const row = el('div', 'batch-row');
    const fileCell = el('div', 'batch-file-cell');
    const fileIcon = el('div', 'batch-file-icon');
    fileIcon.appendChild(icon('video'));
    const fileCopy = el('div', 'batch-file-copy');
    const name = el('div', 'batch-file-name', entry.name);
    name.title = entry.name;
    const filePath = el('div', 'batch-file-path', entry.info ? entry.info.directory : shortPath(entry.path.replace(/[\\/][^\\/]+$/, ''), 74));
    filePath.title = entry.path;
    fileCopy.append(name, filePath);
    fileCell.append(fileIcon, fileCopy);

    const duration = el('div', 'batch-cell', '—');
    const size = el('div', 'batch-cell', '—');
    const statusCell = el('div', 'batch-status-cell');
    const pill = el('span', 'status-pill');
    const mini = el('div', 'mini-progress');
    const miniFill = el('span');
    mini.appendChild(miniFill);
    mini.classList.add('is-hidden');
    statusCell.append(pill, mini);

    const remove = el('button', 'row-remove');
    remove.type = 'button';
    remove.title = '从列表移除';
    remove.appendChild(icon('trash'));
    remove.addEventListener('click', () => removeBatchEntry(entry));

    row.append(fileCell, duration, size, statusCell, remove);
    entry.el = row;
    entry.statusEl = pill;
    entry.miniEl = mini;
    entry.miniFillEl = miniFill;
    entry.durationEl = duration;
    entry.sizeEl = size;
    updateBatchRow(entry);
    return row;
  }

  function updateBatchRow(entry) {
    if (!entry.el) return;
    const ready = Boolean(entry.info);
    entry.durationEl.textContent = ready ? formatClock(entry.info.duration) : '—';
    entry.sizeEl.textContent = ready ? formatSize(entry.info.size) : '—';
    entry.filePathEl = entry.filePathEl || entry.el.querySelector('.batch-file-path');
    if (ready && entry.filePathEl) entry.filePathEl.textContent = entry.info.directory;

    entry.statusEl.className = `status-pill ${entry.status || 'ready'}`;
    entry.statusEl.textContent = batchStatusLabel(entry);
    entry.el.classList.toggle('is-processing', entry.status === 'processing' || entry.status === 'queued');
    entry.el.classList.toggle('is-error', entry.status === 'error');
    entry.statusEl.title = entry.error || (entry.status === 'done' ? entry.output : '');
    entry.miniEl.classList.toggle('is-hidden', entry.status !== 'processing');
    if (entry.status === 'processing') {
      entry.miniFillEl.style.width = `${clamp((entry.progress || 0) * 100, 0, 100)}%`;
    }
    const remove = entry.el.querySelector('.row-remove');
    if (remove) remove.disabled = batch.running;
  }


  function refreshAllBatchRows() {
    for (const entry of batch.files) updateBatchRow(entry);
    updateBatchMeta();
    updateBatchStartState();
  }

  async function addBatchPaths(paths) {
    const fresh = [];
    for (const filePath of paths) {
      if (!filePath) continue;
      const key = pathKey(filePath);
      if (batch.map.has(key)) continue;
      const entry = {
        key,
        path: filePath,
        name: filePath.split(/[\\/]/).pop() || filePath,
        info: null,
        status: 'probing',
        error: '',
        progress: 0,
        output: ''
      };
      batch.map.set(key, entry);
      batch.files.push(entry);
      fresh.push(entry);
      els.batchList.appendChild(createBatchRow(entry));
    }
    if (!fresh.length) {
      showToast('所选视频已在列表中', 'info');
      return;
    }
    batch.probing += fresh.length;
    updateBatchMeta();
    updateBatchStartState();
    els.batchEmpty.classList.add('is-hidden');

    try {
      const results = await api.probeMany(fresh.map((entry) => entry.path));
      for (let i = 0; i < fresh.length; i += 1) {
        const entry = fresh[i];
        batch.probing = Math.max(0, batch.probing - 1);
        if (!batch.map.has(entry.key)) continue;
        const result = results[i];
        if (result && result.ok) {
          entry.info = result.info;
          entry.status = 'ready';
          entry.error = '';
        } else {
          entry.info = null;
          entry.status = 'error';
          entry.error = result ? result.error : '读取失败';
        }
        updateBatchRow(entry);
        if (entry.info && !batch.outputDir) {
          batch.outputDir = joinPath(entry.info.directory, '裁切输出');
          els.batchOutputDir.value = batch.outputDir;
        }
      }
    } catch (err) {
      for (const entry of fresh) {
        batch.probing = Math.max(0, batch.probing - 1);
        if (!batch.map.has(entry.key)) continue;
        entry.status = 'error';
        entry.error = errorText(err);
        updateBatchRow(entry);
      }
      showToast(errorText(err), 'error');
    } finally {
      updateBatchMeta();
      updateBatchStartState();
    }
  }

  async function addBatchFiles() {
    if (batch.running) return;
    try {
      const paths = await api.openFiles();
      if (!paths || !paths.length) return;
      await addBatchPaths(paths);
    } catch (err) {
      showToast(errorText(err), 'error');
    }
  }

  async function addBatchFolder() {
    if (batch.running) return;
    try {
      const folders = await api.openFolder();
      if (!folders || !folders.length) return;
      const files = await api.listFolder(folders);
      if (!files || !files.length) {
        showToast('所选文件夹中没有找到视频文件', 'info');
        return;
      }
      await addBatchPaths(files);
    } catch (err) {
      showToast(errorText(err), 'error');
    }
  }

  function removeBatchEntry(entry) {
    if (batch.running) return;
    const index = batch.files.indexOf(entry);
    if (index >= 0) batch.files.splice(index, 1);
    batch.map.delete(entry.key);
    if (entry.el) entry.el.remove();
    if (!batch.files.length) {
      batch.outputDir = '';
      els.batchOutputDir.value = '';
      batch.progress = 0;
    }
    updateBatchMeta();
    updateBatchStartState();
  }

  function clearBatch() {
    if (batch.running) return;
    batch.files = [];
    batch.map.clear();
    batch.outputDir = '';
    batch.probing = 0;
    batch.done = 0;
    batch.failed = 0;
    batch.lastOverall = 0;
    els.batchList.querySelectorAll('.batch-row').forEach((row) => row.remove());
    els.batchOutputDir.value = '';
    els.batchProgressBar.style.width = '0%';
    els.batchProgressPct.textContent = '';
    els.batchStatusText.textContent = '尚未开始';
    els.cancelBatchBtn.classList.add('is-hidden');
    els.openBatchOutputBtn.classList.add('is-hidden');
    updateBatchMeta();
    updateBatchStartState();
  }

  function setBatchOverall(progress, text) {
    batch.lastOverall = clamp(progress, 0, 1);
    els.batchProgressBar.style.width = `${batch.lastOverall * 100}%`;
    els.batchProgressPct.textContent = `${Math.round(batch.lastOverall * 100)}%`;
    if (text) els.batchStatusText.textContent = text;
  }

  async function chooseBatchOutput() {
    if (batch.running) return;
    try {
      const picked = await api.chooseOutputDir();
      if (!picked) return;
      batch.outputDir = picked;
      els.batchOutputDir.value = picked;
      updateBatchStartState();
    } catch (err) {
      showToast(errorText(err), 'error');
    }
  }

  function findBatchEntry(filePath) {
    return batch.map.get(pathKey(filePath)) || null;
  }

  function handleBatchProgress(payload) {
    if (!payload || !payload.type) return;
    const entry = findBatchEntry(payload.source);
    if (!entry) return;

    if (payload.type === 'file-start') {
      entry.status = 'processing';
      entry.progress = 0;
      entry.error = '';
      entry.output = '';
      updateBatchRow(entry);
      setBatchOverall(payload.overall || 0, `正在处理 ${payload.index + 1}/${payload.total} · ${payload.name}`);
    } else if (payload.type === 'file-progress') {
      entry.status = 'processing';
      entry.progress = payload.fileProgress || 0;
      updateBatchRow(entry);
      setBatchOverall(
        payload.overall || 0,
        `正在处理 ${payload.index + 1}/${payload.total} · ${payload.name} · ${Math.round(entry.progress * 100)}%`
      );
    } else if (payload.type === 'file-done') {
      entry.status = 'done';
      entry.progress = 1;
      entry.output = payload.output || '';
      batch.done += 1;
      updateBatchRow(entry);
      setBatchOverall(payload.overall || 0, `已完成 ${payload.index + 1}/${payload.total} · ${payload.name}`);
      els.openBatchOutputBtn.classList.remove('is-hidden');
    } else if (payload.type === 'file-error') {
      entry.status = 'error';
      entry.error = payload.error || '处理失败';
      batch.failed += 1;
      updateBatchRow(entry);
      setBatchOverall(payload.overall || 0, `处理失败 ${payload.index + 1}/${payload.total} · ${payload.name}`);
    } else if (payload.type === 'cancelled') {
      entry.status = 'cancelled';
      updateBatchRow(entry);
    }
  }

  async function startBatch() {
    if (batch.running) return;
    if (!state.engineReady) {
      showErrorModal('FFmpeg 组件缺失', '未找到 vendor/bin/ffmpeg.exe。请确认软件目录完整。', '当前无法执行批量裁切。');
      return;
    }
    const rule = currentBatchRule();
    const entries = batch.files.filter((entry) => entry.info);
    if (!entries.length) {
      showToast('请先添加可处理的视频文件', 'error');
      return;
    }
    if (!rule.valid) {
      showToast('请勾选裁切规则并输入大于 0 的秒数', 'error');
      return;
    }
    if (!batch.outputDir) {
      showToast('请选择批量输出文件夹', 'error');
      return;
    }

    batch.running = true;
    batch.done = 0;
    batch.failed = 0;
    batch.lastOverall = 0;
    for (const entry of entries) {
      entry.status = 'queued';
      entry.progress = 0;
      entry.error = '';
      entry.output = '';
      updateBatchRow(entry);
    }
    refreshAllBatchRows();
    setBatchOverall(0, '准备批量处理…');
    els.cancelBatchBtn.disabled = false;
    els.cancelBatchBtn.classList.remove('is-hidden');
    els.openBatchOutputBtn.classList.add('is-hidden');

    let response;
    try {
      response = await api.startBatch({
        files: entries.map((entry) => entry.path),
        removeFirst: rule.first,
        removeLast: rule.last,
        outputDir: batch.outputDir,
        mode: state.mode
      });
    } catch (err) {
      batch.running = false;
      refreshAllBatchRows();
      els.cancelBatchBtn.classList.add('is-hidden');
      showErrorModal('批量任务启动失败', err);
      return;
    }

    batch.running = false;
    const summary = response && response.summary;
    if (!response || !response.ok) {
      for (const entry of entries) {
        if (entry.status === 'queued' || entry.status === 'processing') {
          entry.status = 'cancelled';
          updateBatchRow(entry);
        }
      }
      refreshAllBatchRows();
      els.cancelBatchBtn.classList.add('is-hidden');
      els.openBatchOutputBtn.classList.toggle('is-hidden', !batch.outputDir);
      showErrorModal('批量任务失败', response ? response.error : '未知错误');
      return;
    }

    for (const entry of entries) {
      if (entry.status === 'queued' || entry.status === 'processing') {
        entry.status = summary && summary.cancelled ? 'cancelled' : 'error';
        entry.error = entry.error || (summary && summary.cancelled ? '任务已停止' : '未完成');
        updateBatchRow(entry);
      }
    }
    batch.running = false;
    refreshAllBatchRows();
    els.cancelBatchBtn.classList.add('is-hidden');
    els.openBatchOutputBtn.classList.remove('is-hidden');

    const complete = summary && (summary.success + summary.failed) >= summary.total;
    if (complete && !summary.cancelled) {
      setBatchOverall(1, `全部完成 · 成功 ${summary.success} 个${summary.failed ? `，失败 ${summary.failed} 个` : ''}`);
    } else if (summary && summary.cancelled) {
      els.batchStatusText.textContent = '任务已停止';
    } else {
      els.batchStatusText.textContent = '批量处理结束';
    }
    updateBatchMeta();
    showBatchSummary(summary, entries);
  }

  function showBatchSummary(summary, entries) {
    if (!summary) return;
    const cancelled = Boolean(summary.cancelled);
    const success = Number(summary.success) || 0;
    const failed = Number(summary.failed) || 0;
    const total = Number(summary.total) || entries.length;

    let title = '批量裁切完成';
    let description = `成功处理 ${success} 个视频${failed ? `，${failed} 个失败` : ''}。`;
    let kind = 'success';
    if (cancelled) {
      title = '批量任务已停止';
      description = `已完成 ${success} 个视频，任务在剩余文件处理前被停止。`;
      kind = 'info';
    } else if (success === 0 && failed > 0) {
      title = '批量处理未成功';
      description = `${failed} 个视频处理失败，请查看错误信息。`;
      kind = 'error';
    }

    const body = document.createDocumentFragment();
    const stats = el('div', 'result-stats');
    const stat1 = el('div', 'result-stat');
    stat1.append(el('span', '', '任务总数'), el('strong', '', String(total)));
    const stat2 = el('div', 'result-stat');
    stat2.append(el('span', '', '成功'), el('strong', '', String(success)));
    const stat3 = el('div', 'result-stat');
    stat3.append(el('span', '', '失败'), el('strong', '', String(failed)));
    stats.append(stat1, stat2, stat3);
    body.appendChild(stats);

    const resultMap = new Map();
    for (const item of (summary.results || [])) {
      resultMap.set(pathKey(item.source), item);
    }
    const list = el('div', 'batch-result-list');
    for (const entry of entries) {
      const result = resultMap.get(entry.key);
      const row = el('div', `batch-result-row${entry.status === 'error' ? ' error' : ''}`);
      row.appendChild(el('span', 'result-dot'));
      row.appendChild(el('span', 'batch-result-name', entry.name));
      if (entry.status === 'done' || (result && result.ok)) {
        row.appendChild(el('span', 'batch-result-error', '已输出'));
      } else if (entry.status === 'cancelled') {
        row.appendChild(el('span', 'batch-result-error', '未处理'));
      } else {
        row.appendChild(el('span', 'batch-result-error', entry.error || (result && result.error) || '失败'));
      }
      list.appendChild(row);
    }
    body.appendChild(list);

    const note = el('div', 'result-note');
    note.appendChild(icon('shield'));
    const batchModeNote = state.mode === 'copy'
      ? '本次使用无损裁切：音视频流不重新编码，切点按关键帧对齐，输出时长可能略有差异。'
      : (state.mode === 'gpu'
        ? '本次优先使用 GPU 硬件编码；不适用的文件会自动回退 CPU。'
        : '本次使用精确编码：逐帧裁切，H.264 双遍匹配原片码率。');
    note.appendChild(el('div', '', `全部输出文件作者参数均为 xieming；${batchModeNote}`));
    body.appendChild(note);

    const actions = [];
    if (batch.outputDir) {
      actions.push({
        label: '打开输出文件夹',
        icon: 'folder',
        primary: true,
        onClick: () => api.openPath(batch.outputDir)
      });
    }
    actions.push({ label: '关闭', onClick: () => {} });
    openModal({ kind, title, description, body, actions });
  }

  /* ------------------------------------------------------------------ */
  /* Video merge                                                         */
  /* ------------------------------------------------------------------ */

  function mergeStatusLabel(entry) {
    switch (entry.status) {
      case 'probing': return '读取信息';
      case 'error': return '失败';
      case 'merging': return '合并中';
      case 'done': return '已合并';
      default: return '就绪';
    }
  }


  function mergeSpecsDiffer() {
    const ready = merge.files.filter((entry) => entry.info);
    if (ready.length < 2) return false;
    const ref = ready[0].info;
    return ready.slice(1).some((entry) => {
      const info = entry.info;
      return info.video.width !== ref.video.width
        || info.video.height !== ref.video.height
        || Math.abs((info.video.fps || 0) - (ref.video.fps || 0)) > 0.02
        || Boolean(info.audio) !== Boolean(ref.audio)
        || (info.audio && ref.audio && (
          info.audio.sampleRate !== ref.audio.sampleRate
          || info.audio.channels !== ref.audio.channels
          || info.audio.codec !== ref.audio.codec
        ));
    });
  }

  const MERGE_COPY_TOLERANCE = 0.05;

  function relativeDelta(actual, reference) {
    const a = Number(actual) || 0;
    const b = Number(reference) || 0;
    if (a === b) return 0;
    return Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1);
  }

  function mergeCopyCheck() {
    const ready = merge.files.filter((entry) => entry.info);
    if (ready.length < 2) return { ok: false, reason: '至少需要两个可读取的视频', needsAdaptation: false };
    const ref = ready[0].info;
    let needsAdaptation = false;
    for (let index = 1; index < ready.length; index += 1) {
      const info = ready[index].info;
      const label = `第 ${index + 1} 个视频（${info.name}）`;
      if (info.video.codec !== ref.video.codec) {
        return { ok: false, reason: `${label}的视频编码与首段不同`, needsAdaptation: false };
      }
      if (Math.abs((info.video.rotation || 0) - (ref.video.rotation || 0)) > 0.1) {
        return { ok: false, reason: `${label}的旋转信息与首段不同`, needsAdaptation: false };
      }
      const widthDelta = relativeDelta(info.video.width, ref.video.width);
      const heightDelta = relativeDelta(info.video.height, ref.video.height);
      const fpsDelta = relativeDelta(info.video.fps || 0, ref.video.fps || 0);
      if (widthDelta > MERGE_COPY_TOLERANCE + 1e-9) {
        return { ok: false, reason: `${label}宽度偏差 ${(widthDelta * 100).toFixed(1)}%，超过 ±5% 容差`, needsAdaptation: false };
      }
      if (heightDelta > MERGE_COPY_TOLERANCE + 1e-9) {
        return { ok: false, reason: `${label}高度偏差 ${(heightDelta * 100).toFixed(1)}%，超过 ±5% 容差`, needsAdaptation: false };
      }
      if (fpsDelta > MERGE_COPY_TOLERANCE + 1e-9) {
        return { ok: false, reason: `${label}帧率偏差 ${(fpsDelta * 100).toFixed(1)}%，超过 ±5% 容差`, needsAdaptation: false };
      }
      if (widthDelta > 1e-6 || heightDelta > 1e-6 || fpsDelta > 1e-6) needsAdaptation = true;
      if ((info.video.pixFmt || '') !== (ref.video.pixFmt || '')) needsAdaptation = true;

      if (ref.audio) {
        if (info.audio) {
          if (info.audio.codec !== ref.audio.codec || info.audio.channels !== ref.audio.channels) {
            return { ok: false, reason: `${label}的音频编码或声道数与首段不同`, needsAdaptation: false };
          }
          const rateDelta = relativeDelta(info.audio.sampleRate, ref.audio.sampleRate);
          if (rateDelta > MERGE_COPY_TOLERANCE + 1e-9) {
            return { ok: false, reason: `${label}音频采样率偏差 ${(rateDelta * 100).toFixed(1)}%，超过 ±5% 容差`, needsAdaptation: false };
          }
          if (rateDelta > 1e-6) needsAdaptation = true;
        } else {
          needsAdaptation = true;
        }
      } else if (info.audio) {
        return { ok: false, reason: `${label}有音轨，但首段没有音轨`, needsAdaptation: false };
      }
    }
    return { ok: true, reason: '', needsAdaptation };
  }

  function updateMergeReference() {
    const first = merge.files[0] && merge.files[0].info;
    const audioEntry = merge.files.find((entry) => entry.info && entry.info.audio);
    if (first) {
      els.mergeRefVideo.textContent = `${first.video.width} × ${first.video.height}`;
      els.mergeRefFps.textContent = formatFps(first.video.fps);
    } else {
      els.mergeRefVideo.textContent = '—';
      els.mergeRefFps.textContent = '—';
    }
    if (audioEntry) {
      const audio = audioEntry.info.audio;
      els.mergeRefAudio.textContent = `${codecLabel(audio.codec)} · ${(audio.sampleRate / 1000).toFixed(1)} kHz · ${audio.channels}ch`;
    } else {
      els.mergeRefAudio.textContent = '无音频';
    }
    els.mergeRefBasis.textContent = state.mode === 'copy' ? '允许 ±5% 差异' : '首段参数';
  }

  function mergeModeTipText() {
    if (state.mode === 'gpu') {
      if (state.gpuChecking) return 'GPU 加速：正在检测硬件编码器…';
      if (!state.gpu.available) return 'GPU 加速：本机不可用';
      return `${state.gpu.label} 硬件编码，统一为首段画面参数`;
    }
    if (state.mode === 'copy') return '不调用编码器；参数差异 ≤5% 时尝试直接流复制';
    return '重新编码拼接，统一为首段画面参数';
  }

  function updateMergeHint() {
    const readyCount = merge.files.filter((entry) => entry.info).length;
    const failed = merge.files.filter((entry) => entry.status === 'error').length;
    let text = '';
    let tone = '';
    if (merge.running) {
      text = '正在按列表顺序合并，请勿关闭窗口。';
      tone = '';
    } else if (merge.files.length === 0) {
      text = '添加至少两个视频后即可合并；列表顺序就是最终拼接顺序。';
    } else if (merge.files.length < 2) {
      text = '再添加一个视频即可开始合并。';
    } else if (merge.probing > 0) {
      text = '正在读取视频参数…';
    } else if (failed > 0) {
      text = `有 ${failed} 个文件读取失败，请移除后重试。`;
      tone = 'is-error';
    } else if (readyCount < merge.files.length) {
      text = '部分视频尚未就绪。';
    } else if (state.mode === 'copy') {
      const check = mergeCopyCheck();
      if (!check.ok) {
        text = `${check.reason}。请改用精确编码或 GPU 加速。`;
        tone = 'is-error';
      } else if (check.needsAdaptation) {
        text = '部分视频参数在 ±5% 容差内不一致，将尝试直接流复制、不调用编码器；若无法无损合并会提示改用精确/GPU。';
        tone = '';
      } else {
        text = '所有视频编码参数一致，可以无损直接合并。';
        tone = 'is-good';
      }
    } else if (mergeSpecsDiffer()) {
      const first = merge.files[0].info;
      text = `各视频规格不同：将以首段 ${first.video.width}×${first.video.height} / ${formatFps(first.video.fps)} 为基准，其余画面自动缩放补黑边。`;
    } else {
      text = '各视频规格一致，将统一重新编码后按顺序拼接。';
      tone = 'is-good';
    }
    els.mergeHint.textContent = text;
    els.mergeHint.className = `merge-hint${tone ? ` ${tone}` : ''}`;
    els.mergeModeTip.textContent = mergeModeTipText();
    els.mergeModeTip.classList.toggle('is-warning', state.mode === 'copy');
  }

  function updateMergeStartState() {
    const ready = merge.files.length > 0 && merge.files.every((entry) => entry.info);
    const copyReady = state.mode !== 'copy' || mergeCopyCheck().ok;
    const modeReady = state.mode !== 'gpu' || state.gpu.available;
    const canStart = Boolean(
      !merge.running &&
      merge.files.length >= 2 &&
      ready &&
      merge.probing === 0 &&
      merge.output &&
      state.engineReady &&
      modeReady &&
      copyReady &&
      !merge.files.some((entry) => entry.status === 'error')
    );
    els.mergeBtn.disabled = !canStart;
    els.mergeBtnText.textContent = merge.running ? '正在合并…' : '开始合并';
    const locked = merge.running;
    els.addMergeFilesBtn.disabled = locked;
    els.addMergeFolderBtn.disabled = locked;
    els.mergeEmptyFilesBtn.disabled = locked;
    els.mergeEmptyFolderBtn.disabled = locked;
    els.clearMergeBtn.disabled = locked || merge.files.length === 0;
    els.changeMergeOutputBtn.disabled = locked || merge.files.length === 0;
    els.mergeOutputPath.disabled = merge.files.length === 0 || locked;
    els.mergeOutputPath.value = merge.output || (merge.files.length ? '正在生成输出文件名…' : '添加视频后自动生成');
    els.cancelMergeBtn.classList.toggle('is-hidden', !merge.running);
    els.openMergeOutputBtn.classList.toggle('is-hidden', !merge.doneOutput || merge.running);
    merge.files.forEach((entry, index) => updateMergeRow(entry, index));
    updateMergeReference();
    updateMergeHint();
    updateModeUI();
  }

  function updateMergeUI() {
    updateMergeStartState();
  }

  function updateMergeMeta() {
    const total = merge.files.length;
    const ready = merge.files.filter((entry) => entry.info).length;
    const failed = merge.files.filter((entry) => entry.status === 'error').length;
    const totalDuration = merge.files.reduce((sum, entry) => sum + (entry.info ? entry.info.duration : 0), 0);
    els.mergeCount.textContent = String(total);
    els.mergeTotalDuration.textContent = totalDuration > 0 ? formatClock(totalDuration, false) : '00:00';
    if (!total) els.mergeReadyText.textContent = '等待添加素材';
    else if (merge.probing) els.mergeReadyText.textContent = `正在读取 ${merge.probing} 个文件…`;
    else if (failed) els.mergeReadyText.textContent = `${ready} 个就绪 · ${failed} 个读取失败`;
    else els.mergeReadyText.textContent = `${ready} 个就绪`;
    els.mergeEmpty.classList.toggle('is-hidden', total > 0);
  }

  function updateMergeRow(entry, index) {
    if (!entry.el) return;
    entry.orderEl.textContent = String(index + 1);
    entry.durationEl.textContent = entry.info ? formatClock(entry.info.duration) : '—';
    entry.sizeEl.textContent = entry.info ? formatSize(entry.info.size) : '—';
    entry.filePathEl.textContent = entry.info ? entry.info.directory : shortPath(entry.path.replace(/[\\/][^\\/]+$/, ''), 70);
    entry.statusEl.className = `status-pill ${entry.status === 'merging' ? 'processing' : (entry.status || 'ready')}`;
    entry.statusEl.textContent = mergeStatusLabel(entry);
    entry.statusEl.title = entry.error || '';
    entry.el.classList.toggle('is-processing', entry.status === 'merging');
    entry.el.classList.toggle('is-error', entry.status === 'error');
    entry.upBtn.disabled = merge.running || index === 0;
    entry.downBtn.disabled = merge.running || index === merge.files.length - 1;
    entry.removeBtn.disabled = merge.running;
  }

  function createMergeRow(entry, index) {
    const row = el('div', 'batch-row merge-row');
    const order = el('div', 'merge-order', String(index + 1));
    const fileCell = el('div', 'batch-file-cell');
    const fileIcon = el('div', 'batch-file-icon');
    fileIcon.appendChild(icon('film'));
    const fileCopy = el('div', 'batch-file-copy');
    const name = el('div', 'batch-file-name', entry.name);
    name.title = entry.name;
    const filePath = el('div', 'batch-file-path', entry.info ? entry.info.directory : '—');
    filePath.title = entry.path;
    fileCopy.append(name, filePath);
    fileCell.append(fileIcon, fileCopy);

    const duration = el('div', 'batch-cell', '—');
    const size = el('div', 'batch-cell', '—');
    const statusCell = el('div', 'batch-status-cell');
    const pill = el('span', 'status-pill probing');
    statusCell.appendChild(pill);

    const actions = el('div', 'merge-actions');
    const up = el('button', 'merge-order-btn');
    up.type = 'button'; up.title = '上移'; up.appendChild(icon('arrow-up'));
    up.addEventListener('click', () => moveMergeEntry(index, -1));
    const down = el('button', 'merge-order-btn');
    down.type = 'button'; down.title = '下移'; down.appendChild(icon('arrow-down'));
    down.addEventListener('click', () => moveMergeEntry(index, 1));
    const remove = el('button', 'merge-remove-btn');
    remove.type = 'button'; remove.title = '从列表移除'; remove.appendChild(icon('trash'));
    remove.addEventListener('click', () => removeMergeEntry(index));
    actions.append(up, down, remove);

    row.append(order, fileCell, duration, size, statusCell, actions);
    entry.el = row;
    entry.orderEl = order;
    entry.filePathEl = filePath;
    entry.durationEl = duration;
    entry.sizeEl = size;
    entry.statusEl = pill;
    entry.upBtn = up;
    entry.downBtn = down;
    entry.removeBtn = remove;
    updateMergeRow(entry, index);
    return row;
  }

  function renderMergeList() {
    els.mergeList.querySelectorAll('.merge-row').forEach((row) => row.remove());
    merge.files.forEach((entry, index) => {
      els.mergeList.appendChild(createMergeRow(entry, index));
    });
    els.mergeEmpty.classList.toggle('is-hidden', merge.files.length > 0);
    updateMergeMeta();
  }

  async function ensureMergeOutput() {
    if (merge.output || merge.running) return;
    const entry = merge.files.find((item) => item.info);
    if (!entry) return;
    try {
      const output = await api.uniqueOutput(entry.path, entry.info.directory, '_合并');
      if (!merge.output) {
        merge.output = output;
        updateMergeStartState();
      }
    } catch { /* user can choose manually */ }
  }

  async function addMergePaths(paths) {
    if (merge.running) return;
    const fresh = [];
    for (const filePath of paths || []) {
      if (!filePath) continue;
      const key = pathKey(filePath);
      if (merge.files.some((entry) => entry.key === key)) continue;
      const entry = {
        key,
        path: filePath,
        name: filePath.split(/[\\/]/).pop() || filePath,
        info: null,
        status: 'probing',
        error: ''
      };
      merge.files.push(entry);
      fresh.push(entry);
    }
    if (!fresh.length) {
      showToast('所选视频已在合并列表中', 'info');
      return;
    }
    merge.probing += fresh.length;
    renderMergeList();
    updateMergeStartState();

    try {
      const results = await api.probeMany(fresh.map((entry) => entry.path));
      for (let index = 0; index < fresh.length; index += 1) {
        const entry = fresh[index];
        merge.probing = Math.max(0, merge.probing - 1);
        if (!merge.files.includes(entry)) continue;
        const result = results[index];
        if (result && result.ok) {
          entry.info = result.info;
          entry.status = 'ready';
          entry.error = '';
        } else {
          entry.info = null;
          entry.status = 'error';
          entry.error = result ? result.error : '读取失败';
        }
        const position = merge.files.indexOf(entry);
        if (position >= 0) updateMergeRow(entry, position);
      }
    } catch (err) {
      for (const entry of fresh) {
        merge.probing = Math.max(0, merge.probing - 1);
        if (!merge.files.includes(entry)) continue;
        entry.status = 'error';
        entry.error = errorText(err);
        const position = merge.files.indexOf(entry);
        if (position >= 0) updateMergeRow(entry, position);
      }
      showToast(errorText(err), 'error');
    } finally {
      await ensureMergeOutput();
      updateMergeMeta();
      updateMergeStartState();
      els.mergeStatusText.textContent = merge.files.length >= 2 ? '准备就绪，按列表顺序合并' : '尚未开始';
    }
  }

  async function addMergeFiles() {
    if (merge.running) return;
    try {
      const paths = await api.openFiles();
      if (paths && paths.length) await addMergePaths(paths);
    } catch (err) {
      showToast(errorText(err), 'error');
    }
  }

  async function addMergeFolder() {
    if (merge.running) return;
    try {
      const folders = await api.openFolder();
      if (!folders || !folders.length) return;
      const files = await api.listFolder(folders);
      if (!files || !files.length) {
        showToast('所选文件夹中没有找到视频文件', 'info');
        return;
      }
      await addMergePaths(files);
    } catch (err) {
      showToast(errorText(err), 'error');
    }
  }

  function removeMergeEntry(index) {
    if (merge.running) return;
    merge.files.splice(index, 1);
    if (!merge.files.length) {
      merge.output = '';
      merge.doneOutput = '';
      els.mergeStatusText.textContent = '尚未开始';
      els.mergeProgressBar.style.width = '0%';
      els.mergeProgressPct.textContent = '';
    }
    renderMergeList();
    updateMergeStartState();
  }

  function moveMergeEntry(index, delta) {
    if (merge.running) return;
    const target = index + delta;
    if (target < 0 || target >= merge.files.length) return;
    const [entry] = merge.files.splice(index, 1);
    merge.files.splice(target, 0, entry);
    renderMergeList();
    updateMergeStartState();
    showToast(`已将「${entry.name}」${delta < 0 ? '上移' : '下移'}至第 ${target + 1} 位`, 'info', 1600);
  }

  function clearMerge() {
    if (merge.running) return;
    merge.files = [];
    merge.probing = 0;
    merge.output = '';
    merge.doneOutput = '';
    merge.progress = 0;
    renderMergeList();
    els.mergeProgressBar.style.width = '0%';
    els.mergeProgressPct.textContent = '';
    els.mergeStatusText.textContent = '尚未开始';
    els.cancelMergeBtn.classList.add('is-hidden');
    els.openMergeOutputBtn.classList.add('is-hidden');
    updateMergeStartState();
  }

  async function changeMergeOutput() {
    if (merge.running || !merge.files.length) return;
    const first = merge.files.find((entry) => entry.info);
    const defaultPath = merge.output || (first
      ? await api.uniqueOutput(first.path, first.info.directory, '_合并')
      : '合并视频.mp4');
    const picked = await api.saveVideo({ defaultPath, title: '选择合并后的输出文件' });
    if (!picked) return;
    let target = picked;
    const fallbackExt = first ? first.info.extension : '.mp4';
    if (!/\.[a-zA-Z0-9]{1,5}$/.test(target)) target += fallbackExt || '.mp4';
    if (merge.files.some((entry) => pathKey(entry.path) === pathKey(target))) {
      showToast('输出文件不能与任一带入的视频相同', 'error');
      return;
    }
    merge.output = target;
    updateMergeStartState();
  }

  function setMergeOverall(progress, text) {
    merge.progress = clamp(progress, 0, 1);
    els.mergeProgressBar.style.width = `${merge.progress * 100}%`;
    els.mergeProgressPct.textContent = `${Math.round(merge.progress * 100)}%`;
    if (text) els.mergeStatusText.textContent = text;
  }

  async function startMerge() {
    if (merge.running) return;
    if (!state.engineReady) {
      showErrorModal('FFmpeg 组件缺失', '未找到 vendor/bin/ffmpeg.exe。请确认软件目录完整。', '当前无法执行视频合并。');
      return;
    }
    if (merge.files.length < 2) {
      showToast('至少需要两个视频才能合并', 'error');
      return;
    }
    if (merge.probing || merge.files.some((entry) => !entry.info || entry.status === 'error')) {
      showToast('请先等待所有视频读取完成，或移除失败的文件', 'error');
      return;
    }
    if (!merge.output) {
      showToast('请选择合并输出文件', 'error');
      return;
    }
    if (merge.files.some((entry) => pathKey(entry.path) === pathKey(merge.output))) {
      showToast('输出文件不能与任一带入的视频相同', 'error');
      return;
    }
    if (state.mode === 'gpu' && !state.gpu.available) {
      showToast('本机 GPU 编码器不可用，请切换到精确编码', 'error');
      return;
    }
    if (state.mode === 'copy') {
      const check = mergeCopyCheck();
      if (!check.ok) {
        showToast(`${check.reason}，请改用精确编码或 GPU 加速`, 'error', 5000);
        return;
      }
      if (check.needsAdaptation) {
        showToast('参数差异在 ±5% 容差内，将尝试直接流复制；不会自动重新编码', 'info', 4800);
      }
    }

    merge.running = true;
    merge.progress = 0;
    merge.doneOutput = '';
    for (const entry of merge.files) entry.status = 'merging';
    renderMergeList();
    updateMergeStartState();
    setMergeOverall(0, state.mode === 'copy' ? '正在准备流复制（不调用编码器）…' : (state.mode === 'gpu' ? '正在准备 GPU 编码…' : '正在准备精确编码…'));
    els.cancelMergeBtn.disabled = false;
    els.cancelMergeBtn.classList.remove('is-hidden');
    els.openMergeOutputBtn.classList.add('is-hidden');

    try {
      const response = await api.startMerge({
        files: merge.files.map((entry) => entry.path),
        output: merge.output,
        mode: state.mode
      });
      if (!response.ok) {
        if (response.cancelled) {
          showToast('视频合并已取消', 'info');
          for (const entry of merge.files) entry.status = entry.info ? 'ready' : 'error';
          renderMergeList();
          els.mergeStatusText.textContent = '合并已取消';
          els.mergeProgressPct.textContent = '';
          els.mergeProgressBar.style.width = '0%';
          return;
        }
        throw new Error(response.error || '视频合并失败');
      }
      const result = response.result;
      merge.doneOutput = result.output;
      for (const entry of merge.files) entry.status = 'done';
      renderMergeList();
      setMergeOverall(1, `合并完成 · ${result.inputCount} 个视频 · ${formatClock(result.info.duration)}`);
      showToast('视频合并完成，已写入作者参数', 'success', 4200);
      showMergeResult(result);
      try {
        const first = merge.files.find((entry) => entry.info);
        if (first) merge.output = await api.uniqueOutput(first.path, first.info.directory, '_合并');
      } catch { /* keep current */ }
    } catch (err) {
      for (const entry of merge.files) entry.status = entry.info ? 'ready' : 'error';
      renderMergeList();
      els.mergeStatusText.textContent = '合并失败';
      if (!err.cancelled) showErrorModal('视频合并失败', err);
    } finally {
      merge.running = false;
      updateMergeStartState();
      updateMergeMeta();
    }
  }

  function modeResultName(result) {
    if (result.mode === 'copy') return '仅合并 · 流复制';
    if (result.mode === 'gpu') return 'GPU 硬件编码';
    return result.encoderFallback ? 'GPU 回退 CPU' : '精确编码';
  }

  function showMergeResult(result) {
    const out = result.info;
    const first = result.originalInfo;
    const body = document.createDocumentFragment();

    const fileCard = el('div', 'result-file');
    const fileMark = el('div', 'result-file-icon');
    fileMark.appendChild(icon('film'));
    const fileCopy = el('div', 'result-file-copy');
    const parts = result.output.split(/[\\/]/);
    fileCopy.append(
      el('div', 'result-file-name', parts.pop() || result.output),
      el('div', 'result-file-path', result.output)
    );
    fileCard.append(fileMark, fileCopy);
    body.appendChild(fileCard);

    const stats = el('div', 'result-stats');
    const stat1 = el('div', 'result-stat');
    stat1.append(el('span', '', '已合并'), el('strong', '', `${result.inputCount} 个视频`));
    const stat2 = el('div', 'result-stat');
    stat2.append(el('span', '', '输出时长'), el('strong', '', formatClock(out.duration)));
    const stat3 = el('div', 'result-stat');
    stat3.append(el('span', '', '输出大小'), el('strong', '', formatSize(out.size)));
    const stat4 = el('div', 'result-stat');
    stat4.append(el('span', '', '导出方式'), el('strong', '', modeResultName(result)));
    stats.append(stat1, stat2, stat3, stat4);
    body.appendChild(stats);

    body.appendChild(buildCompareBody([
      ['画面尺寸', first.video ? `${first.video.width} × ${first.video.height}` : '—', out.video ? `${out.video.width} × ${out.video.height}` : '—'],
      ['帧率', first.video ? formatFps(first.video.fps) : '—', out.video ? formatFps(out.video.fps) : '—'],
      ['视频数据速率', formatBitrate(first.videoBitRate), formatBitrate(out.videoBitRate)],
      ['音频', first.audio ? `${codecLabel(first.audio.codec)} · ${(first.audio.sampleRate / 1000).toFixed(1)} kHz · ${first.audio.channels}ch` : '无音频', out.audio ? `${codecLabel(out.audio.codec)} · ${(out.audio.sampleRate / 1000).toFixed(1)} kHz · ${out.audio.channels}ch` : '无音频'],
      ['总比特率', formatBitrate(first.bitRate), formatBitrate(out.bitRate)],
      ['视频作者', outputAuthor(first), outputAuthor(out)]
    ], ['首段视频', '合并输出']));

    const note = el('div', 'result-note');
    note.appendChild(icon('shield'));
    let noteText;
    if (result.mode === 'copy') {
      noteText = `已按列表顺序无损合并 ${result.inputCount} 个视频，未调用编码器，音视频流直接复制；作者参数已统一写为 ${result.author}。`;
    } else {
      noteText = `已按列表顺序合并 ${result.inputCount} 个视频；以首段画面参数为基准统一尺寸与帧率，音频重新编码统一；作者参数已统一写为 ${result.author}。`;
    }
    note.appendChild(el('div', '', noteText));
    body.appendChild(note);

    openModal({
      title: '视频合并完成',
      description: `已按列表顺序合并 ${result.inputCount} 个视频，总时长 ${formatClock(result.info.duration)}。`,
      body,
      actions: [
        {
          label: '打开视频',
          icon: 'play',
          primary: true,
          onClick: () => api.openPath(result.output)
        },
        {
          label: '打开文件夹',
          icon: 'folder',
          onClick: () => api.showItem(result.output)
        },
        { label: '关闭', onClick: () => {} }
      ]
    });
  }

  function handleMergeProgress(payload) {
    if (!merge.running) return;
    const progress = clamp(Number(payload.progress) || 0, 0, 1);
    const prefix = state.mode === 'copy'
      ? '流复制中'
      : (state.mode === 'gpu' ? 'GPU 编码中' : '正在编码');
    setMergeOverall(
      progress,
      Number.isFinite(payload.seconds)
        ? `${prefix} · 已处理 ${formatClock(payload.seconds)}`
        : `${prefix}…`
    );
  }

  /* ------------------------------------------------------------------ */
  /* Page switching and static events                                    */
  /* ------------------------------------------------------------------ */

  function switchPage(page) {
    if (page === state.page) return;
    if ((state.busy || batch.running || merge.running) && page !== state.page) {
      showToast('任务正在运行中，请等待完成或先停止任务', 'info');
      return;
    }
    const oldPage = state.page;
    const oldEditor = oldPage === 'single' || oldPage === 'segment';
    const newEditor = page === 'single' || page === 'segment';
    if (oldEditor) saveEditorSelection(oldPage);
    state.page = page;
    for (const button of els.navButtons) {
      button.classList.toggle('is-active', button.dataset.page === page);
    }
    const pageSection = newEditor ? 'single' : page;
    for (const [name, node] of Object.entries(els.pages)) {
      node.classList.toggle('is-active', name === pageSection);
    }
    if (oldEditor) els.video.pause();
    if (newEditor) {
      restoreEditorSelection(page);
      applyEditorModeUI();
      renderSingleUI();
    }
    if (page === 'batch') {
      updateBatchMeta();
      updateBatchStartState();
    }
    if (page === 'merge') {
      updateMergeMeta();
      updateMergeUI();
    }
    requestAnimationFrame(() => timeline.resize());
  }

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (els.modalRoot.childElementCount) {
        closeModal();
        event.preventDefault();
      }
      return;
    }
    if (els.modalRoot.childElementCount) return;
    if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === 'o') {
      event.preventDefault();
      if (state.page === 'batch') addBatchFiles();
      else if (state.page === 'merge') addMergeFiles();
      else openVideo();
      return;
    }
    if (isTypingTarget(event.target)) return;
    if (state.page !== 'single' && state.page !== 'segment') return;
    if (event.key === ' ' && event.target.closest && event.target.closest('button')) return;

    if (event.key === ' ') {
      event.preventDefault();
      togglePlayback();
      return;
    }
    if (!state.source) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      seekBy(event.shiftKey ? -5 : -1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      seekBy(event.shiftKey ? 5 : 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      seekTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      seekTo(state.duration);
    } else if (event.key.toLowerCase() === 'i') {
      event.preventDefault();
      markStartAtPlayhead();
    } else if (event.key.toLowerCase() === 'o') {
      event.preventDefault();
      markEndAtPlayhead();
    }
  }

  function bindEvents() {
    for (const button of els.navButtons) {
      button.addEventListener('click', () => switchPage(button.dataset.page));
    }

    els.winMin.addEventListener('click', () => api.minimizeWindow());
    els.winMax.addEventListener('click', () => api.toggleMaximizeWindow());
    els.winClose.addEventListener('click', () => api.closeWindow());
    els.titlebar.addEventListener('dblclick', (event) => {
      if (event.target.closest('button, .topnav, .engine-badge, .window-controls')) return;
      api.toggleMaximizeWindow();
    });

    els.openVideoBtn.addEventListener('click', openVideo);
    els.emptyOpenBtn.addEventListener('click', openVideo);
    els.changeOutputBtn.addEventListener('click', changeOutputPath);
    els.cutBtn.addEventListener('click', () => {
      if (isSegmentMode()) startSegmentExport();
      else startCut();
    });
    els.cancelCutBtn.addEventListener('click', () => {
      els.cancelCutBtn.disabled = true;
      els.cutProgressText.textContent = '正在取消任务…';
      if (state.jobKind === 'segment') api.cancelSegments();
      else api.cancelCut();
    });
    els.makePreviewBtn.addEventListener('click', generateCompatiblePreview);
    els.cancelPreviewBtn.addEventListener('click', () => {
      els.cancelPreviewBtn.disabled = true;
      els.previewProgressText.textContent = '正在取消…';
      api.cancelPreview();
    });
    api.onPreviewProgress(({ progress }) => {
      if (!state.previewGenerating) return;
      state.previewProgress = clamp(Number(progress) || 0, 0, 1);
      els.previewProgressBar.style.width = `${state.previewProgress * 100}%`;
      els.previewProgressText.textContent = `${Math.round(state.previewProgress * 100)}%`;
    });

    els.playBtn.addEventListener('click', togglePlayback);
    els.skipBackBtn.addEventListener('click', () => seekBy(-5));
    els.skipForwardBtn.addEventListener('click', () => seekBy(5));
    els.video.addEventListener('click', () => {
      if (els.video.readyState >= 2) togglePlayback();
    });
    els.video.addEventListener('dblclick', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else els.videoCard.requestFullscreen?.();
    });
    els.video.addEventListener('loadeddata', onVideoReady);
    els.video.addEventListener('canplay', onVideoReady);
    els.video.addEventListener('error', onVideoError);
    els.video.addEventListener('play', () => {
      setPlayIcon(true);
      if (!state.rafId) state.rafId = requestAnimationFrame(playbackTick);
    });
    els.video.addEventListener('pause', () => {
      setPlayIcon(false);
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
    });
    els.video.addEventListener('timeupdate', () => {
      if (!state.source) return;
      syncTimeFromVideo();
      applySkipRemoved();
    });
    els.video.addEventListener('seeked', syncTimeFromVideo);
    els.video.addEventListener('ended', () => {
      setPlayIcon(false);
      syncTimeFromVideo();
    });

    els.skipRemoveToggle.addEventListener('change', () => {
      state.skipRemove = els.skipRemoveToggle.checked;
      store('videocut.skipRemoved', state.skipRemove);
      if (state.skipRemove && !els.video.paused) applySkipRemoved();
    });
    els.volumeBtn.addEventListener('click', () => {
      els.video.muted = !els.video.muted;
      state.muted = els.video.muted;
      els.volumeIcon.setAttribute('href', state.muted ? '#i-volume-off' : '#i-volume');
      els.volumeBtn.title = state.muted ? '取消静音' : '静音';
    });
    els.stageFullscreenBtn.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else els.videoCard.requestFullscreen?.();
    });

    els.setStartBtn.addEventListener('click', markStartAtPlayhead);
    els.setEndBtn.addEventListener('click', markEndAtPlayhead);
    els.markStartBtn.addEventListener('click', markStartAtPlayhead);
    els.markEndBtn.addEventListener('click', markEndAtPlayhead);
    els.addSegmentBtn.addEventListener('click', addSegmentAtCurrent);
    els.timelineZoomIn.addEventListener('click', () => timeline.zoomIn());
    els.timelineZoomOut.addEventListener('click', () => timeline.zoomOut());
    els.timelineScrollbar.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !timeline.getViewInfo().scrollable) return;
      event.preventDefault();
      timelineScrollDrag = event.pointerId;
      els.timelineScrollbar.setPointerCapture?.(event.pointerId);
      scrollTimelineFromPointer(event.clientX);
    });
    els.timelineScrollbar.addEventListener('pointermove', (event) => {
      if (timelineScrollDrag !== event.pointerId) return;
      scrollTimelineFromPointer(event.clientX);
    });
    const endTimelineScroll = (event) => {
      if (timelineScrollDrag !== event.pointerId) return;
      timelineScrollDrag = null;
    };
    els.timelineScrollbar.addEventListener('pointerup', endTimelineScroll);
    els.timelineScrollbar.addEventListener('pointercancel', endTimelineScroll);
    els.clearSegmentsBtn.addEventListener('click', clearSegments);
    document.querySelectorAll('.mode-tab').forEach((button) => {
      button.addEventListener('click', () => setExportMode(button.dataset.mode));
    });

    for (const input of [els.rangeStartInput, els.rangeEndInput]) {
      input.addEventListener('change', () => applyRangeFromInputs(input));
      input.addEventListener('blur', () => applyRangeFromInputs(input));
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          input.blur();
        }
      });
    }

    els.addBatchFilesBtn.addEventListener('click', addBatchFiles);
    els.addBatchFolderBtn.addEventListener('click', addBatchFolder);
    els.batchEmptyFilesBtn.addEventListener('click', addBatchFiles);
    els.batchEmptyFolderBtn.addEventListener('click', addBatchFolder);
    els.clearBatchBtn.addEventListener('click', clearBatch);
    els.chooseBatchOutputBtn.addEventListener('click', chooseBatchOutput);
    els.startBatchBtn.addEventListener('click', startBatch);
    els.cancelBatchBtn.addEventListener('click', () => {
      els.cancelBatchBtn.disabled = true;
      els.batchStatusText.textContent = '正在停止任务…';
      api.cancelBatch();
    });
    els.openBatchOutputBtn.addEventListener('click', () => {
      if (batch.outputDir) api.openPath(batch.outputDir);
    });

    els.addMergeFilesBtn.addEventListener('click', addMergeFiles);
    els.addMergeFolderBtn.addEventListener('click', addMergeFolder);
    els.mergeEmptyFilesBtn.addEventListener('click', addMergeFiles);
    els.mergeEmptyFolderBtn.addEventListener('click', addMergeFolder);
    els.clearMergeBtn.addEventListener('click', clearMerge);
    els.changeMergeOutputBtn.addEventListener('click', changeMergeOutput);
    els.mergeBtn.addEventListener('click', startMerge);
    els.cancelMergeBtn.addEventListener('click', () => {
      els.cancelMergeBtn.disabled = true;
      els.mergeStatusText.textContent = '正在停止合并…';
      api.cancelMerge();
    });
    els.openMergeOutputBtn.addEventListener('click', () => {
      if (merge.doneOutput) api.showItem(merge.doneOutput);
    });

    for (const toggle of [els.cutFirstToggle, els.cutLastToggle]) {
      toggle.addEventListener('change', updateBatchRuleUI);
    }
    for (const input of [els.cutFirstSeconds, els.cutLastSeconds]) {
      input.addEventListener('input', updateBatchRuleUI);
      input.addEventListener('blur', () => {
        const value = Number(input.value);
        if (!Number.isFinite(value) || value < 0) input.value = '3';
        updateBatchRuleUI();
      });
    }
    for (const card of [els.ruleFirstCard, els.ruleLastCard]) {
      card.addEventListener('click', (event) => {
        if (batch.running) return;
        if (event.target.closest('input, .rule-input-wrap')) return;
        const toggle = card === els.ruleFirstCard ? els.cutFirstToggle : els.cutLastToggle;
        toggle.checked = !toggle.checked;
        updateBatchRuleUI();
      });
    }

    document.addEventListener('keydown', handleKeydown);

    window.addEventListener('dragenter', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth += 1;
      showDropOverlay();
    });
    window.addEventListener('dragover', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      showDropOverlay();
    });
    window.addEventListener('dragleave', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) hideDropOverlay();
    });
    window.addEventListener('drop', (event) => {
      if (!isFileDrag(event)) return;
      event.preventDefault();
      hideDropOverlay();
      handleDroppedFiles(event.dataTransfer.files);
    });
    window.addEventListener('blur', hideDropOverlay);

    api.onOpenFiles((filePaths) => {
      const files = (Array.isArray(filePaths) ? filePaths : []).filter(Boolean);
      if (!files.length) return;
      if (state.busy || batch.running || merge.running) {
        showToast('任务进行中，暂时无法打开新视频', 'info');
        return;
      }
      if (files.length === 1) {
        if (state.page !== 'single' && state.page !== 'segment') switchPage('single');
        loadVideo(files[0]);
      } else {
        if (state.page !== 'batch') switchPage('batch');
        addBatchPaths(files);
      }
    });
    api.onCutProgress((payload) => {
      if (!state.busy || state.jobKind !== 'cut') return;
      const progress = clamp(Number(payload.progress) || 0, 0, 1);
      els.cutProgressBar.style.width = `${progress * 100}%`;
      els.cutProgressPct.textContent = `${Math.round(progress * 100)}%`;
      if (Number.isFinite(payload.seconds) && payload.seconds > 0) {
        const prefix = state.mode === 'copy'
          ? '流复制中'
          : (state.mode === 'gpu' ? 'GPU 编码中' : '正在编码');
        els.cutProgressText.textContent = `${prefix} · 已处理 ${formatClock(payload.seconds)}`;
      }
    });
    api.onBatchProgress(handleBatchProgress);
    api.onMergeProgress(handleMergeProgress);
    api.onSegmentProgress(handleSegmentProgress);
    api.onWindowState(({ maximized }) => {
      els.winMaxIcon.setAttribute('href', maximized ? '#i-window-restore' : '#i-window-max');
      els.winMax.title = maximized ? '还原' : '最大化';
    });
  }

  async function detectGpuInBackground() {
    state.gpuChecking = true;
    updateModeUI();
    try {
      const gpu = await api.detectGpu();
      state.gpu = gpu && gpu.available
        ? gpu
        : { available: false, label: '', vendor: '', encoders: {} };
      if (state.mode === 'gpu' && !state.gpu.available) {
        state.mode = 'cpu';
        state.pendingGpuMode = false;
        store('videocut.exportMode', 'cpu');
        showToast('未检测到可用的 GPU 硬件编码器，已切换为精确编码', 'info', 4500);
      } else if (state.pendingGpuMode && state.gpu.available) {
        state.pendingGpuMode = false;
      }
    } catch (err) {
      state.gpu = { available: false, label: '', vendor: '', encoders: {} };
      if (state.mode === 'gpu') {
        state.mode = 'cpu';
        store('videocut.exportMode', 'cpu');
      }
      showToast(`GPU 检测失败：${errorText(err)}`, 'error', 4000);
    } finally {
      state.gpuChecking = false;
      updateModeUI();
      updateCutAvailability();
      updateBatchStartState();
      updateMergeUI();
    }
  }

  async function init() {
    timeline = new Timeline(els.timelineCanvas, {
      onSeek: (time) => seekTo(time),
      onActiveChange: (index) => setActiveSegment(index, { syncTimeline: false }),
      onRangeChange: (index, start, end) => {
        if (!state.segments[index]) return;
        state.activeSegment = index;
        state.segments[index].start = start;
        state.segments[index].end = end;
        renderRangeUI();
        updateCutAvailability();
      },
      onRangeCreate: (index, anchor) => {
        state.segments.push({ start: anchor, end: anchor });
        state.activeSegment = index;
        renderRangeUI();
        updateCutAvailability();
      },
      onRangesCommit: () => {
        const active = state.segments[state.activeSegment];
        normalizeSegments(active ? active.start : null);
        timeline.setRegions(state.segments, state.activeSegment);
        renderRangeUI();
        updateCutAvailability();
      },
      onDragStart: () => {
        if (state.source && !els.video.paused) els.video.pause();
      },
      onViewChange: (info) => updateTimelineViewUI(info)
    });
    updateTimelineViewUI(timeline.getViewInfo());
    applyEditorModeUI();

    const savedMode = getStoredString('videocut.exportMode', 'cpu');
    if (savedMode === 'gpu') {
      state.mode = 'gpu';
      state.pendingGpuMode = true;
    } else if (savedMode === 'copy') {
      state.mode = 'copy';
    } else {
      state.mode = 'cpu';
    }

    bindEvents();
    renderSingleUI();
    initBatchPreferences();
    updateBatchMeta();
    updateBatchStartState();
    updateMergeMeta();
    updateMergeUI();
    updateModeUI();

    state.skipRemove = getStoredBool('videocut.skipRemoved', false);
    els.skipRemoveToggle.checked = state.skipRemove;

    try {
      state.appInfo = await api.getAppInfo();
      state.engineReady = Boolean(state.appInfo.ffmpegAvailable);
      els.makePreviewBtn.disabled = !state.engineReady;
      if (!state.engineReady) {
        els.engineBadge.classList.add('is-error');
        els.engineText.textContent = 'FFmpeg 未找到';
        state.gpuChecking = false;
        if (state.mode === 'gpu') {
          state.mode = 'cpu';
          store('videocut.exportMode', 'cpu');
        }
        showErrorModal(
          '缺少 FFmpeg 组件',
          `未在 ${state.appInfo.binDir || 'vendor/bin'} 找到 ffmpeg.exe / ffprobe.exe。`,
          '软件无法读取或导出视频，请重新安装完整版本。'
        );
      } else {
        els.engineText.textContent = 'FFmpeg 就绪';
        detectGpuInBackground();
      }
    } catch (err) {
      els.engineBadge.classList.add('is-error');
      els.engineText.textContent = '引擎检查失败';
      showToast(`无法检查 FFmpeg：${errorText(err)}`, 'error', 5000);
      state.gpuChecking = false;
      state.gpu = { available: false, label: '', vendor: '', encoders: {} };
    }
    updateModeUI();
    updateCutAvailability();
    updateBatchStartState();
    updateMergeMeta();
    updateMergeUI();

  }

  init();
})();