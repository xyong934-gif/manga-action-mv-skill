#!/usr/bin/env node
// Generic Video Clip Frame Extractor + Manifest Builder + 4-Stage Motion QA Sheet Generator (Zero npm deps)
// Scans --clips directory for *.mp4 files, extracts crisp JPEG frames into --out/<id>/f_%04d.jpg,
// writes frames_manifest.json, and builds a 4-column [5%, 35%, 65%, 95%] motion QA PNG!

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function getArg(name, fallback = null) {
  const idx = process.argv.indexOf('--' + name);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

function findFFmpeg(explicit) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const candidates = [
    process.env.FFMPEG_PATH, 'ffmpeg',
    'E:\\Program Files\\Topaz Labs LLC\\Topaz Video\\ffmpeg.exe',
    'C:\\ffmpeg\\bin\\ffmpeg.exe', '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg'
  ].filter(Boolean);
  for (const c of candidates) {
    try { execFileSync(c, ['-version'], { stdio: 'ignore' }); return c; } catch {}
  }
  throw new Error('FFmpeg not found. Install FFmpeg or pass --ffmpeg "<path>"');
}

const CLIPS_DIR = getArg('clips');
const OUT_FRAMES = getArg('out', path.join(process.cwd(), 'frames'));
const MANIFEST_PATH = getArg('manifest', path.join(process.cwd(), 'frames_manifest.json'));
const QA_PATH = getArg('qa', path.join(process.cwd(), 'qa_clips_motion.png'));
const BASE_URL = getArg('baseUrl', '/frames');
const FFMPEG = findFFmpeg(getArg('ffmpeg'));

if (!CLIPS_DIR || !fs.existsSync(CLIPS_DIR)) {
  console.error('Usage: node extract_clip_frames.js --clips <dir> [--out frames] [--manifest frames_manifest.json] [--qa qa_clips_motion.png]');
  process.exit(1);
}

const mp4s = fs.readdirSync(CLIPS_DIR).filter(f => f.toLowerCase().endsWith('.mp4')).sort();
if (!mp4s.length) {
  console.error(`No .mp4 files found in ${CLIPS_DIR}`);
  process.exit(1);
}

fs.mkdirSync(OUT_FRAMES, { recursive: true });
const manifest = {};

for (const file of mp4s) {
  const id = path.basename(file, path.extname(file));
  const src = path.join(CLIPS_DIR, file);
  const dstDir = path.join(OUT_FRAMES, id);
  fs.mkdirSync(dstDir, { recursive: true });

  // Probe source FPS (fallback 24)
  let fps = 24;
  try { execFileSync(FFMPEG, ['-i', src], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) {
    const m = (e.stderr || '').match(/(\d+(?:\.\d+)?)\s*fps/);
    if (m) fps = Math.round(parseFloat(m[1]));
  }

  execFileSync(FFMPEG, [
    '-y', '-i', src, '-vsync', '0', '-q:v', '2', path.join(dstDir, 'f_%04d.jpg'), '-loglevel', 'error'
  ]);
  const count = fs.readdirSync(dstDir).filter(x => x.endsWith('.jpg')).length;
  manifest[id] = { base: `${BASE_URL}/${id}`, count, fps };
  console.log(`[Extracted] ${id} -> ${count} frames @ ${fps}fps`);
}

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
console.log(`[Manifest] Saved -> ${MANIFEST_PATH}`);

// Build 4-column [5%, 35%, 65%, 95%] motion QA contact sheets (max 5 clips per sheet)
const ids = Object.keys(manifest);
const perSheet = 5;
for (let b = 0; b < ids.length; b += perSheet) {
  const slice = ids.slice(b, b + perSheet);
  const ffArgs = ['-y'];
  const fcParts = [];
  const layouts = [];
  let idx = 0;

  slice.forEach((id, r) => {
    const cnt = manifest[id].count;
    const picks = [0.05, 0.35, 0.65, 0.95].map(p => Math.max(1, Math.min(cnt, Math.round(cnt * p))));
    picks.forEach((fn, c) => {
      ffArgs.push('-i', path.join(OUT_FRAMES, id, `f_${String(fn).padStart(4, '0')}.jpg`));
      fcParts.push(`[${idx}:v]scale=480:270[v${idx}]`);
      layouts.push(`${c * 480}_${r * 270}`);
      idx++;
    });
  });

  const inputsTag = Array.from({ length: idx }, (_, k) => `[v${k}]`).join('');
  const fc = `${fcParts.join(';')};${inputsTag}xstack=inputs=${idx}:layout=${layouts.join('|')}[out]`;
  const sheetOut = ids.length <= perSheet
    ? QA_PATH
    : QA_PATH.replace(/\.png$/i, `_part${Math.floor(b / perSheet) + 1}.png`);

  execFileSync(FFMPEG, [...ffArgs, '-filter_complex', fc, '-map', '[out]', sheetOut, '-loglevel', 'error']);
  console.log(`[Motion QA] Saved -> ${sheetOut}`);
}
