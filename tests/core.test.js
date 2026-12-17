'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const ff = require('../src/lib/ffmpeg');

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'videocut-test-'));
const fixture = path.join(workDir, 'fixture.mp4');
const fixtureMkv = path.join(workDir, 'fixture.mkv');
const fixtureFlacMkv = path.join(workDir, 'fixture-flac.mkv');
const copyFixture = path.join(workDir, 'copy-fixture.mp4');
const silentFixture = path.join(workDir, 'silent.mp4');
const mergeSecond = path.join(workDir, 'merge-second.mp4');
const mergeNear = path.join(workDir, 'merge-near.mp4');
let passed = 0;

function ok(condition, message) {
  assert.ok(condition, message);
  passed += 1;
}

function closeTo(actual, expected, tolerance, message) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message}: expected ${expected} +/- ${tolerance}, got ${actual}`
  );
  passed += 1;
}

function run(args) {
  const result = spawnSync(ff.FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    encoding: 'utf8',
    windowsHide: true
  });
  if (result.status !== 0) {
    throw new Error(`fixture command failed:\n${result.stderr}`);
  }
}

function authorOf(info) {
  const tags = (info && info.tags) || {};
  for (const key of Object.keys(tags)) {
    if (['artist', 'author', 'creator'].includes(key.toLowerCase()) && tags[key]) return tags[key];
  }
  return '';
}

async function main() {
  run([
    '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=25',
    '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=44100',
    '-t', '8',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '1500k',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
    '-metadata', 'artist=Before', '-metadata', 'title=Fixture',
    fixture
  ]);
  run(['-i', fixture, '-c', 'copy', '-metadata', 'artist=Before', fixtureMkv]);
  run(['-i', fixture, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-c:a', 'flac', fixtureFlacMkv]);
  run([
    '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=25',
    '-f', 'lavfi', '-i', 'sine=frequency=660:sample_rate=48000',
    '-t', '8',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '1300k',
    '-g', '25', '-keyint_min', '25', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
    '-metadata', 'artist=Before',
    copyFixture
  ]);
  run([
    '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=25',
    '-f', 'lavfi', '-i', 'sine=frequency=880:sample_rate=44100',
    '-t', '5',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '1500k',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
    mergeSecond
  ]);
  run([
    '-f', 'lavfi', '-i', 'testsrc2=size=608x342:rate=24',
    '-f', 'lavfi', '-i', 'sine=frequency=550:sample_rate=44100',
    '-t', '3',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '1300k',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
    mergeNear
  ]);
  run([
    '-f', 'lavfi', '-i', 'testsrc=size=480x270:rate=24',
    '-t', '5',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '900k',
    '-pix_fmt', 'yuv420p',
    silentFixture
  ]);

  // Range math: deletion is expressed as removed intervals, the encoder keeps the complement.
  let plan = ff.computeKeepRanges(10, [[3, 5]]);
  ok(plan.keep.length === 2 && plan.keep[0][0] === 0 && plan.keep[0][1] === 3, 'middle removal creates two keep ranges');
  ok(plan.keep[1][0] === 5 && plan.keep[1][1] === 10, 'middle removal keeps the tail');
  closeTo(plan.keptDuration, 8, 1e-6, 'middle removal kept duration');
  closeTo(plan.removedDuration, 2, 1e-6, 'middle removal removed duration');

  plan = ff.computeKeepRanges(10, [[0, 2], [8, 10]]);
  ok(plan.keep.length === 1 && plan.keep[0][0] === 2 && plan.keep[0][1] === 8, 'head and tail removal keeps the middle');
  const merged = ff.mergeRanges([[1, 3], [2, 5], [7, 8]], 10);
  ok(merged.length === 2 && merged[0][1] === 5, 'overlapping removals merge');
  assert.throws(() => ff.computeKeepRanges(5, [[0, 5]]), /不能删除整段视频|保留内容过短/);
  passed += 1;

  // Probe and exact-range middle deletion.
  const src = await ff.probe(fixture);
  closeTo(src.duration, 8, 0.15, 'probe duration');
  ok(src.video && src.video.codec === 'h264', 'probe detects h264 video');
  ok(src.audio && Math.abs(src.audio.sampleRate - 44100) < 1, 'probe detects audio sample rate');
  ok(src.videoBitRate > 0 && src.audioBitRate > 0, 'probe finds stream bitrates');
  ok(src.video.width === 640 && src.video.height === 360, 'probe detects resolution');

  const middleOut = path.join(workDir, 'middle.mp4');
  let progressSeen = false;
  const result = await ff.cutVideo({
    source: fixture,
    output: middleOut,
    removes: [[2, 4]],
    onProgress: (progress) => {
      if (progress > 0.1) progressSeen = true;
    }
  });
  ok(fs.existsSync(middleOut), 'middle cut writes the output');
  ok(progressSeen, 'cut reports progress');
  ok(result.audioCopied, 'AAC audio is copied without re-encoding');
  closeTo(result.info.duration, 6, 0.12, 'middle cut duration');
  ok(result.info.video.width === 640 && result.info.video.height === 360, 'cut preserves resolution');
  ok(result.info.video.codec === 'h264', 'cut preserves video codec');
  closeTo(result.info.video.fps, 25, 0.1, 'cut preserves frame rate');
  ok(result.info.audio && result.info.audio.codec === 'aac', 'cut preserves audio codec');
  closeTo(result.info.audio.sampleRate, 44100, 0.1, 'cut preserves audio sample rate');
  ok(result.info.audio.channels === 2, 'cut preserves audio channels');
  ok(authorOf(result.info) === 'xieming', 'output author is xieming');
  ok(result.originalInfo.tags.title === 'Fixture', 'source metadata is retained');
  ok(result.info.tags.title === 'Fixture', 'output retains source title');
  closeTo(result.info.videoBitRate, src.videoBitRate, src.videoBitRate * 0.18, 'video data rate is close to source');
  closeTo(result.info.bitRate, src.bitRate, src.bitRate * 0.12, 'total bitrate is close to source');
  closeTo(result.removedDuration, 2, 0.02, 'removed duration matches request');
  closeTo(result.keptDuration, 6, 0.02, 'kept duration matches request');

  // Tail deletion.
  const tailOut = path.join(workDir, 'tail.mp4');
  const tail = await ff.cutVideo({ source: fixture, output: tailOut, removes: [[6, 8]] });
  closeTo(tail.info.duration, 6, 0.12, 'tail cut duration');
  ok(authorOf(tail.info) === 'xieming', 'tail cut author is xieming');

  // Matroska probe derives per-stream rates when ffprobe omits them.
  const mkvInfo = await ff.probe(fixtureMkv);
  ok(mkvInfo.videoBitRate > 0, 'MKV video rate is derived from packets');
  ok(mkvInfo.audioBitRate > 0, 'MKV audio rate is derived from packets');
  const mkvOut = path.join(workDir, 'middle.mkv');
  const mkvCut = await ff.cutVideo({ source: fixtureMkv, output: mkvOut, removes: [[1, 2]] });
  closeTo(mkvCut.info.duration, 7, 0.12, 'MKV cut duration');
  ok(authorOf(mkvCut.info) === 'xieming', 'MKV output author is xieming');
  ok(mkvCut.info.audio && mkvCut.info.audio.sampleRate === 44100, 'MKV audio parameters preserved');

  // Audio fallback: FLAC cannot be copied into MP4, so it is re-encoded at the source rate.
  const flacOut = path.join(workDir, 'flac-cut.mp4');
  const flacCut = await ff.cutVideo({ source: fixtureFlacMkv, output: flacOut, removes: [[1, 2]] });
  ok(!flacCut.audioCopied, 'incompatible audio is re-encoded');
  ok(flacCut.info.audio && flacCut.info.audio.codec === 'aac', 're-encoded audio uses target container codec');
  closeTo(flacCut.info.audio.sampleRate, 44100, 0.1, 're-encoded audio keeps sample rate');
  closeTo(flacCut.info.duration, 7, 0.12, 're-encoded audio cut duration');
  ok(authorOf(flacCut.info) === 'xieming', 'audio re-encode output author is xieming');

  // Video-only input follows the no-audio path.
  const silentInfo = await ff.probe(silentFixture);
  ok(!silentInfo.audio && silentInfo.video, 'silent fixture has no audio');
  const silentOut = path.join(workDir, 'silent-cut.mp4');
  const silentCut = await ff.cutVideo({ source: silentFixture, output: silentOut, removes: [[1, 2]] });
  closeTo(silentCut.info.duration, 4, 0.1, 'silent cut duration');
  ok(!silentCut.info.audio, 'silent output stays silent');
  ok(authorOf(silentCut.info) === 'xieming', 'silent output author is xieming');

  // Multiple deleted segments are compiled into a single output in one pass.
  const multiOut = path.join(workDir, 'multi.mp4');
  const multi = await ff.cutVideo({ source: fixture, output: multiOut, removes: [[1, 2], [5, 6]] });
  closeTo(multi.info.duration, 6, 0.12, 'multi-segment cut duration');
  ok(authorOf(multi.info) === 'xieming', 'multi-segment output author is xieming');
  ok(!ff.computeKeepRanges(8, [[1, 2], [5, 6]]).keep.some(([a, b]) => a < 5 && b > 5), 'multi-segment plan preserves all requested content');

  // Lossless copy mode snaps edit points to keyframes and copies both streams.
  const copyInfo = await ff.probe(copyFixture);
  const keyframes = await ff.probeKeyframeTimes(copyFixture);
  ok(keyframes.length >= 8, 'keyframe probe finds source keyframes');
  const snapped = ff.snapRemovalsToKeyframes([[0, 1.2]], [0, 2, 4, 6, 8], 8);
  ok(snapped.plan.removed[0][0] === 0 && snapped.plan.removed[0][1] === 2, 'head cut snaps forward to cover requested deletion');
  const snapTail = ff.snapRemovalsToKeyframes([[6.8, 8]], [0, 2, 4, 6, 8], 8);
  ok(snapTail.plan.removed[0][0] === 6 && snapTail.plan.removed[0][1] === 8, 'tail cut snaps backward to cover requested deletion');

  const copyOut = path.join(workDir, 'copy.mp4');
  const copyCut = await ff.cutVideo({ source: copyFixture, output: copyOut, removes: [[2, 4]], mode: 'copy' });
  ok(copyCut.videoCopied, 'copy mode does not re-encode video');
  ok(copyCut.audioCopied, 'copy mode does not re-encode audio');
  ok(copyCut.mode === 'copy', 'copy mode reported in result');
  ok(copyCut.encoder === 'copy' && copyCut.videoCopied && copyCut.reencoded === false, 'copy mode never uses an encoder');
  closeTo(copyCut.info.duration, 6, 0.12, 'copy mode duration');
  ok(authorOf(copyCut.info) === 'xieming', 'copy mode output author is xieming');
  closeTo(copyCut.info.videoBitRate, copyInfo.videoBitRate, copyInfo.videoBitRate * 0.08, 'copy mode keeps video bitrate');
  closeTo(copyCut.info.audioBitRate, copyInfo.audioBitRate, copyInfo.audioBitRate * 0.12, 'copy mode keeps audio bitrate');

  const fakeGpu = { available: true, label: 'Test GPU', vendor: 'qsv', encoders: { h264: 'h264_qsv', hevc: null } };
  const gpuSelection = ff.selectVideoEncoder(copyInfo, copyOut, 'gpu', fakeGpu);
  ok(gpuSelection.hardware && gpuSelection.name === 'h264_qsv', 'hardware encoder is selected for H.264 when GPU is available');
  const webmSelection = ff.selectVideoEncoder(copyInfo, path.join(workDir, 'out.webm'), 'gpu', fakeGpu);
  ok(!webmSelection.hardware, 'GPU mode falls back to CPU for WebM output');

  const copyMultiOut = path.join(workDir, 'copy-multi.mp4');
  const copyMulti = await ff.cutVideo({ source: copyFixture, output: copyMultiOut, removes: [[1, 2], [5, 6]], mode: 'copy' });
  ok(copyMulti.videoCopied && copyMulti.audioCopied, 'multi-segment copy keeps both streams untouched');
  closeTo(copyMulti.info.duration, 6, 0.12, 'multi-segment copy duration');
  ok(authorOf(copyMulti.info) === 'xieming', 'multi-segment copy output author is xieming');

  const anotherCopyOut = path.join(workDir, 'copy-another.mp4');
  const anotherCopy = await ff.cutVideo({ source: copyFixture, output: anotherCopyOut, removes: [[4, 5.2]], mode: 'copy' });
  ok(anotherCopy.videoCopied && anotherCopy.reencoded === false, 'unaligned copy still uses stream copy only');
  ok(authorOf(anotherCopy.info) === 'xieming', 'unaligned copy output author is xieming');

  // Video merge in lossless mode.
  const mergeCopyOut = path.join(workDir, 'merge-copy.mp4');
  const mergeCopy = await ff.mergeVideos({
    files: [fixture, mergeSecond],
    output: mergeCopyOut,
    mode: 'copy'
  });
  ok(mergeCopy.merge && mergeCopy.inputCount === 2, 'copy merge reports two inputs');
  ok(mergeCopy.videoCopied && mergeCopy.audioCopied && mergeCopy.reencoded === false, 'copy merge never uses an encoder');
  closeTo(mergeCopy.info.duration, 13, 0.16, 'copy merge duration is sum of inputs');
  ok(authorOf(mergeCopy.info) === 'xieming', 'copy merge output author is xieming');

  await assert.rejects(
    () => ff.mergeVideos({
      files: [fixture, silentFixture],
      output: path.join(workDir, 'merge-bad-copy.mp4'),
      mode: 'copy'
    }),
    /超过|宽度|分辨率|音轨/
  );
  passed += 1;

  // Small parameter deltas are accepted for a pure-copy attempt, never silently re-encoded.
  const toleranceCheck = ff.mergeCopyCompatibility([await ff.probe(fixture), await ff.probe(mergeNear)]);
  ok(toleranceCheck.ok && toleranceCheck.needsAdaptation, 'copy merge accepts small parameter deltas for a lossless attempt');

  // Re-encoding merge normalizes mixed inputs and fills missing audio with silence.
  const mergeCpuOut = path.join(workDir, 'merge-cpu.mp4');
  const mergeCpu = await ff.mergeVideos({
    files: [fixture, silentFixture],
    output: mergeCpuOut,
    mode: 'cpu'
  });
  closeTo(mergeCpu.info.duration, 13, 0.2, 're-encoded merge duration');
  ok(mergeCpu.info.video.width === 640 && mergeCpu.info.video.height === 360, 'merge uses first video resolution');
  closeTo(mergeCpu.info.video.fps, 25, 0.1, 'merge uses first video frame rate');
  ok(Boolean(mergeCpu.info.audio), 'merge fills silent audio for a video without audio');
  ok(authorOf(mergeCpu.info) === 'xieming', 're-encoded merge output author is xieming');
  ok(mergeCpu.mode === 'cpu' && !mergeCpu.videoCopied, 're-encoded merge reports CPU mode');

  await assert.rejects(
    () => ff.mergeVideos({ files: [fixture], output: path.join(workDir, 'one.mp4'), mode: 'copy' }),
    /至少需要两个视频/
  );
  passed += 1;

  // Segment export saves each selected range as an independent file.
  const segmentDir = path.join(workDir, 'segments');
  const segmented = await ff.exportSegments({
    source: fixture,
    outputDir: segmentDir,
    segments: [[1, 3], [5, 6]],
    mode: 'cpu'
  });
  ok(segmented.total === 2 && segmented.success === 2 && segmented.failed === 0, 'segment export completes both ranges');
  ok(segmented.results.every((item) => fs.existsSync(item.output)), 'each segment gets its own output file');
  closeTo(segmented.results[0].duration, 2, 0.12, 'first exported segment duration');
  closeTo(segmented.results[1].duration, 1, 0.12, 'second exported segment duration');
  ok(segmented.results.every((item) => item.mode === 'cpu'), 'segment export reports CPU mode');
  const seg1 = await ff.probe(segmented.results[0].output);
  const seg2 = await ff.probe(segmented.results[1].output);
  ok(authorOf(seg1) === 'xieming' && authorOf(seg2) === 'xieming', 'segment export author is xieming');
  ok(segmented.results[0].name.includes('片段1') && segmented.results[1].name.includes('片段2'), 'segment filenames are numbered');

  const wholeSegment = await ff.exportSegments({
    source: fixture,
    outputDir: segmentDir,
    segments: [[0, 8]],
    mode: 'cpu'
  });
  ok(wholeSegment.success === 1, 'whole-video segment export succeeds');
  closeTo(wholeSegment.results[0].duration, 8, 0.12, 'whole-video segment duration');
  ok(authorOf(await ff.probe(wholeSegment.results[0].output)) === 'xieming', 'whole-video segment author is xieming');

  // Output cannot overwrite the input.
  await assert.rejects(
    () => ff.cutVideo({ source: fixture, output: fixture, removes: [[1, 2]] }),
    /输出文件不能与源文件相同/
  );
  passed += 1;

  console.log(`\n核心测试通过：${passed} 项检查`);
}

main()
  .catch((err) => {
    console.error('\n测试失败：', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
  });