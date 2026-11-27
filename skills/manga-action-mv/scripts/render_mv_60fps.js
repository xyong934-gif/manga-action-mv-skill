#!/usr/bin/env node
// Generic 1080p60 WebGL2 Headless Chromium + FFmpeg Manga Action MV Renderer (Zero npm deps)
// Supports --keyframes (preview QA sheet) and full 60fps raw RGBA streaming with auto NVENC/VideoToolbox/libx264!

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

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

function findChrome(explicit) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ].filter(Boolean);
  const pwRoot = path.join(os.homedir(), process.platform === 'win32' ? 'AppData/Local/ms-playwright' : '.cache/ms-playwright');
  if (fs.existsSync(pwRoot)) {
    for (const d of fs.readdirSync(pwRoot).filter(x => x.startsWith('chromium'))) {
      candidates.push(
        path.join(pwRoot, d, 'chrome-win', 'chrome.exe'),
        path.join(pwRoot, d, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        path.join(pwRoot, d, 'chrome-linux', 'chrome')
      );
    }
  }
  for (const c of candidates) if (c && fs.existsSync(c)) return c;
  throw new Error('Chrome/Chromium not found. Install Chrome or pass --chrome "<path>"');
}

function detectVideoCodec(ffmpegPath) {
  try {
    const out = execFileSync(ffmpegPath, ['-hide_banner', '-encoders'], { encoding: 'utf8' });
    if (out.includes('h264_nvenc')) return ['h264_nvenc', '-preset', 'p5', '-cq', '19', '-b:v', '0', '-g', '60'];
    if (out.includes('h264_videotoolbox')) return ['h264_videotoolbox', '-b:v', '22M'];
  } catch {}
  return ['libx264', '-preset', 'medium', '-crf', '18'];
}

const WORK_DIR = path.resolve(getArg('workdir', process.cwd()));
const AUDIO = getArg('audio');
const OUT = path.resolve(getArg('output', path.join(WORK_DIR, 'manga_action_mv_1080p60.mp4')));
const HTML_ENTRY = getArg('html', 'render.html');
const FPS = parseInt(getArg('fps', '60'), 10);
const KEYFRAMES = process.argv.includes('--keyframes');
const FFMPEG = findFFmpeg(getArg('ffmpeg'));
const CHROME = findChrome(getArg('chrome'));

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };

async function main() {
  const t0 = Date.now();
  let ff = null, ffDone = Promise.resolve(), frames = 0;

  if (!KEYFRAMES) {
    const codecArgs = detectVideoCodec(FFMPEG);
    const ffArgs = ['-y', '-f', 'rawvideo', '-vcodec', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-r', String(FPS), '-i', '-'];
    if (AUDIO && fs.existsSync(AUDIO)) ffArgs.push('-i', AUDIO, '-map', '0:v:0', '-map', '1:a:0');
    ffArgs.push('-c:v', ...codecArgs, '-pix_fmt', 'yuv420p');
    if (AUDIO && fs.existsSync(AUDIO)) ffArgs.push('-c:a', 'aac', '-b:a', '256k', '-shortest');
    ffArgs.push('-movflags', '+faststart', OUT);

    console.log(`[Render 60fps] Codec=${codecArgs[0]} -> ${OUT}`);
    ff = spawn(FFMPEG, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    ff.stderr.on('data', d => { err += d.toString(); });
    ffDone = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error(err.slice(-1200)))));
  }

  let resD, rejD, settled = false;
  const doneP = new Promise((r, j) => { resD = r; rejD = j; });

  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const p = u.pathname;
    if (req.method === 'POST' && p === '/log') {
      const c = []; req.on('data', d => c.push(d)); req.on('end', () => { console.log('[PAGE]', Buffer.concat(c).toString()); res.end('ok'); }); return;
    }
    if (req.method === 'POST' && p === '/save') {
      const name = path.basename(u.searchParams.get('name') || 'out.png');
      const c = []; req.on('data', d => c.push(d)); req.on('end', () => {
        const b = Buffer.concat(c); fs.writeFileSync(path.join(WORK_DIR, name), b);
        console.log(`[SAVED] ${name} (${(b.length / 1024).toFixed(1)} KB)`); res.end('ok');
      }); return;
    }
    if (req.method === 'POST' && p === '/frame') {
      const c = []; req.on('data', d => c.push(d)); req.on('end', () => {
        frames++;
        if (ff && ff.stdin.writable) {
          const ok = ff.stdin.write(Buffer.concat(c));
          if (!ok) { ff.stdin.once('drain', () => res.end('ok')); return; }
        }
        res.end('ok');
      }); return;
    }
    if (req.method === 'POST' && p === '/done') { res.end('ok'); if (!settled) { settled = true; resD(); } return; }
    if (req.method === 'POST' && p === '/error') {
      const c = []; req.on('data', d => c.push(d)); req.on('end', () => { res.end('ok'); if (!settled) { settled = true; rejD(new Error(Buffer.concat(c).toString())); } }); return;
    }

    const fp = path.join(WORK_DIR, (p === '/' ? '/' + HTML_ENTRY : p).replace(/^\/+/, ''));
    if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('404: ' + p); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'manga-mv-chrome-'));
  const url = `http://127.0.0.1:${server.address().port}/${HTML_ENTRY}?mode=${KEYFRAMES ? 'keyframes' : 'render'}`;
  console.log('Launching WebGL2 Chromium:', url);

  const chromeArgs = [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', `--user-data-dir=${prof}`,
    '--enable-webgl', '--ignore-gpu-blocklist', '--window-size=1920,1080', url
  ];
  if (process.platform === 'win32') chromeArgs.splice(4, 0, '--use-gl=angle', '--use-angle=d3d11');
  const chrome = spawn(CHROME, chromeArgs, { stdio: 'ignore' });

  try { await doneP; } finally {
    try { chrome.kill(); } catch {}
    server.close();
    setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }, 400);
  }

  if (ff) {
    ff.stdin.end();
    await ffDone;
    const mb = (fs.statSync(OUT).size / 1048576).toFixed(2);
    console.log(`\nSUCCESS! Encoded ${frames} frames @ ${FPS}fps in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${OUT} (${mb} MB)`);
  } else {
    console.log('\nSTORYBOARD / TRANSITIONS QA READY!');
  }
}

main().catch(e => { console.error(e); process.exit(1); });
