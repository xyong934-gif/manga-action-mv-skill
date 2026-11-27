#!/usr/bin/env node
// Generic 60fps BGM Audio Energy, Kick & Beat-Peak Extractor (Zero npm dependencies)
// Outputs bgm_meta_60fps.json with { duration, fps, totalFrames, bpm, energy, kick, beat }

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

const AUDIO = getArg('input');
const OUTPUT = getArg('output', path.join(process.cwd(), 'bgm_meta_60fps.json'));
const FPS = parseInt(getArg('fps', '60'), 10);
const FFMPEG = findFFmpeg(getArg('ffmpeg'));

if (!AUDIO || !fs.existsSync(AUDIO)) {
  console.error('Usage: node analyze_bgm_60fps.js --input <bgm.mp3|wav> [--output bgm_meta_60fps.json] [--fps 60]');
  process.exit(1);
}

const SR = 22050;
const pcmBuf = execFileSync(FFMPEG, [
  '-i', AUDIO, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-hide_banner', '-loglevel', 'error', 'pipe:1'
], { maxBuffer: 150 * 1024 * 1024 });

const samples = new Float32Array(pcmBuf.buffer, pcmBuf.byteOffset, pcmBuf.byteLength / 4);
const duration = samples.length / SR;
const totalFrames = Math.round(duration * FPS);
const spf = SR / FPS;

const alphaKick = 1 - Math.exp(-2 * Math.PI * 160 / SR);
let lpKick = 0;

const energy = new Array(totalFrames);
const kick = new Array(totalFrames);
const beat = new Array(totalFrames);

let prevK = 0, maxE = 1e-6, maxK = 1e-6, maxB = 1e-6;
for (let f = 0; f < totalFrames; f++) {
  const s0 = Math.floor(f * spf);
  const s1 = Math.min(samples.length, Math.floor((f + 1) * spf));
  let sumE = 0, sumK = 0;
  const n = Math.max(1, s1 - s0);
  for (let i = s0; i < s1; i++) {
    const x = samples[i];
    lpKick += alphaKick * (x - lpKick);
    sumE += x * x;
    sumK += lpKick * lpKick;
  }
  const e = Math.sqrt(sumE / n);
  const k = Math.sqrt(sumK / n);
  const b = Math.max(0, k - prevK * 0.85);
  prevK = k;
  energy[f] = e; kick[f] = k; beat[f] = b;
  if (e > maxE) maxE = e;
  if (k > maxK) maxK = k;
  if (b > maxB) maxB = b;
}

for (let f = 0; f < totalFrames; f++) {
  energy[f] = +(energy[f] / maxE).toFixed(4);
  kick[f]   = +(kick[f] / maxK).toFixed(4);
  beat[f]   = +(beat[f] / maxB).toFixed(4);
}

console.log(`Audio: ${duration.toFixed(3)}s | ${totalFrames} frames @ ${FPS}fps`);
for (let sec = 0; sec < duration; sec += 4) {
  const f0 = Math.floor(sec * FPS), f1 = Math.min(totalFrames, Math.floor((sec + 4) * FPS));
  let ae = 0, ak = 0;
  for (let f = f0; f < f1; f++) { ae += energy[f]; ak += kick[f]; }
  const n = Math.max(1, f1 - f0);
  console.log(`${String(sec).padStart(3)}s | E:${(ae / n).toFixed(2)} K:${(ak / n).toFixed(2)} | ${'#'.repeat(Math.round((ae / n) * 24))}`);
}

fs.mkdirSync(path.dirname(path.resolve(OUTPUT)), { recursive: true });
fs.writeFileSync(OUTPUT, JSON.stringify({
  duration: +duration.toFixed(4),
  fps: FPS,
  totalFrames,
  energy,
  kick,
  beat
}));
console.log(`Saved -> ${OUTPUT}`);
