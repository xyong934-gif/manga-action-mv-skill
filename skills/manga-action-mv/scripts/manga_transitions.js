// Reusable Zero-Text Manga-Panel Spreads, 10 Bespoke Cinema Transitions & Zero-Reuse Guard
// Drop into any 1080p60 Manga Action MV project alongside manga_gl_post.js!

(function (global) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
  const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a), 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeIn = t => { t = clamp(t, 0, 1); return t * t * t; };
  const easeInOut = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOutBack = t => { t = clamp(t, 0, 1); const c1 = 1.35, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

  function speedRamp(p, strength = 0.24) {
    p = clamp(p, 0, 1);
    return clamp(p + Math.sin(p * Math.PI * 2) * (-strength * 0.12), 0, 1);
  }

  function makeRNG(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  // HARD IRON LAW #1 GUARD: Throws immediately if any clip ID is reused across fullscreen or panels!
  function assertZeroReuse(timeline) {
    const seen = new Set();
    const record = (id, where) => {
      if (!id) return;
      if (seen.has(id)) throw new Error(`ZERO-REUSE VIOLATION: Duplicate clip "${id}" at ${where}`);
      seen.add(id);
    };
    timeline.forEach((seg, idx) => {
      if (seg.clip) record(seg.clip, `seg[${idx}]`);
      if (seg.top) record(seg.top.clip, `seg[${idx}].top`);
      if (seg.bot) record(seg.bot.clip, `seg[${idx}].bot`);
      if (seg.cols) seg.cols.forEach((c, j) => record(c.clip, `seg[${idx}].cols[${j}]`));
      if (seg.panels) seg.panels.forEach((p, j) => record(p.clip, `seg[${idx}].panels[${j}]`));
      if (seg.quads) seg.quads.forEach((q, j) => record(q.clip, `seg[${idx}].quads[${j}]`));
    });
    return seen.size;
  }

  function buildGlassShards(seed = 202655) {
    const rnd = makeRNG(seed);
    const cols = 4, rows = 3, pts = [];
    for (let r = 0; r <= rows; r++) {
      const row = [];
      for (let c = 0; c <= cols; c++) {
        let x = (c / cols) * 1920, y = (r / rows) * 1080;
        if (c > 0 && c < cols) x += (rnd() - 0.5) * 190;
        if (r > 0 && r < rows) y += (rnd() - 0.5) * 140;
        row.push([x, y]);
      }
      pts.push(row);
    }
    const shards = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[r][c], p10 = pts[r][c + 1], p11 = pts[r + 1][c + 1], p01 = pts[r + 1][c];
        const tris = (r + c) % 2 === 0 ? [[p00, p10, p11], [p00, p11, p01]] : [[p00, p10, p01], [p10, p11, p01]];
        for (const poly of tris) {
          const cx = (poly[0][0] + poly[1][0] + poly[2][0]) / 3;
          const cy = (poly[0][1] + poly[1][1] + poly[2][1]) / 3;
          const dx = cx - 960, dy = cy - 540, len = Math.hypot(dx, dy) || 1;
          const distN = clamp(len / 950, 0.15, 1.0);
          shards.push({
            poly, cx, cy,
            vx: (dx / len) * (580 + rnd() * 720) + (rnd() - 0.5) * 260,
            vy: (dy / len) * (460 + rnd() * 620) + (rnd() - 0.5) * 220,
            rot: (rnd() - 0.5) * 1.9,
            delay: (1.0 - distN) * 0.14 + rnd() * 0.08,
            isRed: rnd() < 0.35
          });
        }
      }
    }
    return shards;
  }

  function strokeMangaBorder(ctx, x, y, w, h, borderCol = '#ffffff', outerW = 14, innerW = 4) {
    ctx.strokeStyle = '#040407'; ctx.lineWidth = outerW; ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = borderCol; ctx.lineWidth = innerW; ctx.strokeRect(x, y, w, h);
  }

  function drawTaperedSlash(ctx, x0, y0, cx, cy, x1, y1, prog, opts = {}) {
    if (prog <= 0 || prog >= 1) return;
    const col = opts.color || '#ff1a2c';
    const secCol = opts.dualCyan ? '#1aeaff' : null;
    const maxW = (opts.width || 38) * Math.sin(prog * Math.PI);
    if (maxW < 0.8) return;
    const trace = (hw, dx = 0, dy = 0) => {
      const steps = 16, L = [], R = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, omt = 1 - u;
        const px = omt * omt * x0 + 2 * omt * u * cx + u * u * x1 + dx;
        const py = omt * omt * y0 + 2 * omt * u * cy + u * u * y1 + dy;
        const tx = 2 * omt * (cx - x0) + 2 * u * (x1 - cx);
        const ty = 2 * omt * (cy - y0) + 2 * u * (y1 - cy);
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len, ny = tx / len;
        const w = hw * Math.pow(Math.sin(u * Math.PI), 0.72);
        L.push([px + nx * w, py + ny * w]); R.push([px - nx * w, py - ny * w]);
      }
      ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(L[i][0], L[i][1]);
      for (let i = steps - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
      ctx.closePath();
    };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.38; ctx.fillStyle = col; trace(maxW * 1.45); ctx.fill();
    ctx.globalAlpha = 0.88; ctx.fillStyle = col; trace(maxW * 0.80); ctx.fill();
    if (secCol) {
      ctx.globalAlpha = 0.34; ctx.fillStyle = secCol; trace(maxW * 1.15, 0, 12); ctx.fill();
      ctx.globalAlpha = 0.88; ctx.fillStyle = secCol; trace(maxW * 0.54, 0, 12); ctx.fill();
    }
    ctx.globalAlpha = 1.0; ctx.fillStyle = '#ffffff'; trace(maxW * 0.30); ctx.fill();
    ctx.restore();
  }

  // Composites any of the 10 bespoke transitions from `prev` canvas -> `curr` canvas at wp in [0, 1]
  function composeTransition(ctx, prev, curr, kind, wp, seg, t, post, helpers) {
    const { shards, drawSpeedLines } = helpers;

    if (kind === 'ink_page_turn') {
      const p = easeInOut(wp);
      ctx.drawImage(curr, 0, 0);
      const foldX = lerp(2180, -340, p), tilt = 220;
      const shGrad = ctx.createLinearGradient(foldX, 0, foldX + 260, 0);
      shGrad.addColorStop(0, 'rgba(4,4,8,0.88)'); shGrad.addColorStop(1, 'rgba(4,4,8,0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath(); ctx.moveTo(foldX, 0); ctx.lineTo(foldX + 280, 0); ctx.lineTo(foldX + 280 - tilt, 1080); ctx.lineTo(foldX - tilt, 1080); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(foldX, 0); ctx.lineTo(foldX - tilt, 1080); ctx.lineTo(-200, 1080); ctx.closePath(); ctx.clip(); ctx.drawImage(prev, 0, 0); ctx.restore();
      const curlW = Math.sin(p * Math.PI) * 210 + 34;
      const cGrad = ctx.createLinearGradient(foldX - curlW, 0, foldX, 0);
      cGrad.addColorStop(0, '#101018'); cGrad.addColorStop(0.22, '#f6f6fc'); cGrad.addColorStop(0.68, '#d4d4e0'); cGrad.addColorStop(0.92, '#ff1c2e'); cGrad.addColorStop(1, '#040407');
      ctx.fillStyle = cGrad;
      ctx.beginPath(); ctx.moveTo(foldX - curlW, 0); ctx.lineTo(foldX, 0); ctx.lineTo(foldX - tilt, 1080); ctx.lineTo(foldX - tilt - curlW, 1080); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#040407'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(foldX, -20); ctx.lineTo(foldX - tilt, 1100); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(foldX - 6, -20); ctx.lineTo(foldX - tilt - 6, 1100); ctx.stroke();
      return;
    }

    if (kind === 'iris_eye') {
      const p = easeIn(wp);
      ctx.save(); const zOut = lerp(1.0, 1.95, p); ctx.translate(960, 540); ctx.scale(zOut, zOut); ctx.drawImage(prev, -960, -540); ctx.restore();
      const rad = lerp(24, 1450, p);
      ctx.save(); ctx.beginPath(); ctx.ellipse(960, 540, rad * 1.32, rad * 0.92, -0.06, 0, Math.PI * 2); ctx.clip();
      const zIn = lerp(1.38, 1.0, easeOut(wp)); ctx.translate(960, 540); ctx.scale(zIn, zIn); ctx.drawImage(curr, -960, -540); ctx.restore();
      ctx.save();
      ctx.strokeStyle = '#040407'; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(960, 540, rad * 1.32, rad * 0.92, -0.06, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ff1a2c'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(960, 540, rad * 1.32, rad * 0.92, -0.06, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(960, 540, rad * 1.32, rad * 0.92, -0.06, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      post.chromatic += Math.sin(wp * Math.PI) * 0.42;
      return;
    }

    if (kind === 'panel_strip_wipe') {
      ctx.drawImage(prev, 0, 0);
      const bands = 5;
      ctx.save(); ctx.translate(960, 540); ctx.rotate(-0.085); ctx.translate(-960, -540);
      const totalH = 1420, topY = 540 - totalH * 0.5, bh = totalH / bands;
      for (let i = 0; i < bands; i++) {
        const bp = clamp((wp - i * 0.12) / 0.52, 0, 1);
        if (bp <= 0.001) continue;
        const dir = i % 2 === 0 ? 1 : -1, ease = easeInOut(bp);
        const bx = dir > 0 ? lerp(2180, -240, ease) : lerp(-2640, -240, ease), bw = 2400, y = topY + i * bh;
        ctx.save(); ctx.beginPath(); ctx.rect(bx, y, bw, bh + 2); ctx.clip();
        ctx.translate(960, 540); ctx.rotate(0.085); ctx.translate(-960, -540); ctx.drawImage(curr, 0, 0); ctx.restore();
        const leadX = dir > 0 ? bx : (bx + bw);
        ctx.strokeStyle = '#040407'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(leadX, y); ctx.lineTo(leadX, y + bh); ctx.stroke();
        ctx.strokeStyle = i % 2 === 0 ? '#ff1c2e' : '#ffffff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(leadX, y); ctx.lineTo(leadX, y + bh); ctx.stroke();
        ctx.strokeStyle = '#040407'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw, y); ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (kind === 'manga_gutter_slam') {
      const half = wp < 0.48, p = half ? easeIn(wp / 0.48) : easeOut((wp - 0.48) / 0.52);
      ctx.drawImage(half ? prev : curr, 0, 0);
      const closeAmt = half ? p : (1 - p);
      ctx.save(); ctx.translate(960, 540); ctx.rotate(-0.11); ctx.translate(-960, -540);
      const coverH = closeAmt * 760;
      ctx.fillStyle = '#040407'; ctx.fillRect(-350, -220, 2620, coverH + 220); ctx.fillRect(-350, 1080 - coverH, 2620, coverH + 220);
      ctx.fillStyle = '#ff1c2e'; ctx.fillRect(-350, coverH - 8, 2620, 8); ctx.fillRect(-350, 1080 - coverH, 2620, 8);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-350, coverH - 14, 2620, 3); ctx.fillRect(-350, 1080 - coverH + 11, 2620, 3);
      ctx.restore();
      if (wp >= 0.45 && wp <= 0.53) post.flash = 0.55;
      return;
    }

    if (kind === 'grid_zoom_out') {
      const accent = seg.transCyan ? '#1ceeff' : '#ff1c2e';
      ctx.fillStyle = '#040407'; ctx.fillRect(0, 0, 1920, 1080);
      ctx.save(); ctx.strokeStyle = seg.transCyan ? 'rgba(28,238,255,0.22)' : 'rgba(255,28,46,0.22)'; ctx.lineWidth = 3;
      for (let gx = -400; gx < 2300; gx += 110) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx - 260, 1080); ctx.stroke(); }
      ctx.restore();
      const pA = easeOut(clamp(wp / 0.48, 0, 1)), pB = easeInOut(clamp((wp - 0.44) / 0.56, 0, 1));
      ctx.save(); ctx.translate(lerp(960, 480, pA) - pB * 1150, lerp(540, 490, pA)); ctx.rotate(lerp(0, -0.055, pA)); ctx.scale(lerp(1.0, 0.46, pA), lerp(1.0, 0.46, pA));
      ctx.drawImage(prev, -960, -540); strokeMangaBorder(ctx, -960, -540, 1920, 1080, '#ffffff', 30, 10); ctx.restore();
      ctx.save(); ctx.translate(lerp(1460 + (1 - pA) * 760, 960, pB), lerp(590 + (1 - pA) * 260, 540, pB)); ctx.rotate(lerp(0.055, 0, pB)); ctx.scale(lerp(0.46, 1.0, pB), lerp(0.46, 1.0, pB));
      if (pB < 0.92) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(-930, -510, 1920, 1080); }
      ctx.drawImage(curr, -960, -540); strokeMangaBorder(ctx, -960, -540, 1920, 1080, accent, 32, 10); ctx.restore();
      post.chromatic += Math.sin(wp * Math.PI) * 0.25;
      return;
    }

    if (kind === 'halftone_ink_wipe') {
      const p = easeInOut(wp);
      ctx.drawImage(prev, 0, 0);
      const xTop = lerp(-0.32, 1.38, p) * 2200, xBot = xTop - 420;
      ctx.save(); ctx.beginPath(); ctx.moveTo(-400, 0); ctx.lineTo(xTop, 0); ctx.lineTo(xBot, 1080); ctx.lineTo(-400, 1080); ctx.closePath(); ctx.clip(); ctx.drawImage(curr, 0, 0); ctx.restore();
      const step = 36;
      ctx.save();
      for (let gy = 18; gy < 1080; gy += step) {
        const edgeX = lerp(xTop, xBot, gy / 1080);
        for (let dx = -240; dx <= 240; dx += step) {
          const gx = Math.round((edgeX + dx) / step) * step, d = (gx - edgeX) / 220, r = (1 - Math.abs(d)) * 21;
          if (r < 2) continue;
          ctx.fillStyle = Math.abs(d) < 0.22 ? '#ff1c2e' : (d < 0 ? '#040407' : '#f4f4fa');
          ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (kind === 'shatter_glass') {
      ctx.drawImage(curr, 0, 0);
      for (const sh of shards) {
        const sp = clamp((wp - sh.delay) / (1 - sh.delay), 0, 1);
        if (sp >= 0.99) continue;
        const mv = Math.pow(sp, 1.35);
        ctx.save();
        ctx.globalAlpha = 1 - smooth(0.65, 1.0, sp);
        ctx.translate(sh.cx + sh.vx * mv * 1.25, sh.cy + sh.vy * mv * 1.25 + mv * mv * 280);
        ctx.rotate(sh.rot * mv * 1.2); ctx.scale(lerp(1.0, 0.65, mv), lerp(1.0, 0.65, mv)); ctx.translate(-sh.cx, -sh.cy);
        ctx.beginPath(); ctx.moveTo(sh.poly[0][0], sh.poly[0][1]); ctx.lineTo(sh.poly[1][0], sh.poly[1][1]); ctx.lineTo(sh.poly[2][0], sh.poly[2][1]); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.drawImage(prev, 0, 0); ctx.restore();
        ctx.strokeStyle = '#040407'; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = sh.isRed ? '#ff1c2e' : '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.restore();
      }
      post.chromatic += Math.sin(wp * Math.PI) * 0.45;
      return;
    }

    if (kind === 'x_cross_slash') {
      const sep = easeIn(wp) * 980, isDual = !!seg.transDual;
      ctx.drawImage(curr, 0, 0);
      const quads = [
        { pts: [[0, 0], [1920, 0], [960, 540]], dx: 0, dy: -sep * 0.75 },
        { pts: [[1920, 0], [1920, 1080], [960, 540]], dx: sep * 0.95, dy: 0 },
        { pts: [[1920, 1080], [0, 1080], [960, 540]], dx: 0, dy: sep * 0.75 },
        { pts: [[0, 1080], [0, 0], [960, 540]], dx: -sep * 0.95, dy: 0 }
      ];
      for (const q of quads) {
        ctx.save(); ctx.translate(q.dx, q.dy);
        ctx.beginPath(); ctx.moveTo(q.pts[0][0], q.pts[0][1]); ctx.lineTo(q.pts[1][0], q.pts[1][1]); ctx.lineTo(q.pts[2][0], q.pts[2][1]); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.drawImage(prev, 0, 0); ctx.restore();
        ctx.strokeStyle = '#040407'; ctx.lineWidth = 14; ctx.stroke();
        ctx.strokeStyle = isDual ? '#1ceeff' : '#ff1c2e'; ctx.lineWidth = 4.5; ctx.stroke();
        ctx.restore();
      }
      drawTaperedSlash(ctx, -60, -40, 960, 540, 1980, 1120, wp, { width: 44, color: '#ff1a2c' });
      drawTaperedSlash(ctx, -60, 1120, 960, 540, 1980, -40, wp, { width: 44, color: isDual ? '#1ceeff' : '#ff1a2c', dualCyan: isDual });
      post.chromatic += Math.sin(wp * Math.PI) * 0.50;
      return;
    }

    if (kind === 'whip_pan_blur') {
      const dir = seg.whipDir || 'right';
      const vx = dir === 'right' ? -1920 : (dir === 'left' ? 1920 : 0);
      const vy = dir === 'up' ? 1080 : (dir === 'down' ? -1080 : 0);
      const p = easeInOut(wp), smear = Math.sin(wp * Math.PI);
      ctx.fillStyle = '#040407'; ctx.fillRect(0, 0, 1920, 1080);
      for (let s = -2; s <= 2; s++) {
        ctx.save(); ctx.globalAlpha = s === 0 ? 0.55 : 0.16;
        ctx.drawImage(prev, vx * p + vx * 0.045 * s * smear, vy * p + vy * 0.045 * s * smear);
        ctx.drawImage(curr, vx * (p - 1) + vx * 0.045 * s * smear, vy * (p - 1) + vy * 0.045 * s * smear);
        ctx.restore();
      }
      if (drawSpeedLines) drawSpeedLines(ctx, t * 2.5, smear * 0.85, false);
      post.chromatic += smear * 0.45;
      return;
    }

    if (kind === 'diamond_prism_cyan') {
      const p = easeInOut(wp);
      ctx.drawImage(prev, 0, 0);
      const rad = lerp(20, 1650, easeIn(wp)), sides = 8, rot = lerp(-0.6, 0.45, p);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = rot + (i / sides) * Math.PI * 2, r = rad * (i % 2 === 0 ? 1.15 : 0.92);
        const x = 960 + Math.cos(a) * r, y = 540 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.save(); ctx.clip(); const zIn = lerp(1.22, 1.0, easeOut(wp)); ctx.translate(960, 540); ctx.scale(zIn, zIn); ctx.drawImage(curr, -960, -540); ctx.restore();
      ctx.strokeStyle = '#040407'; ctx.lineWidth = 22; ctx.stroke();
      ctx.strokeStyle = '#1ceeff'; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -rot * 1.4 + (i / 6) * Math.PI * 2;
        const x = 960 + Math.cos(a) * rad * 1.24, y = 540 + Math.sin(a) * rad * 1.24;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.strokeStyle = 'rgba(32,244,255,0.75)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
      post.flash = Math.sin(wp * Math.PI) * 0.35; post.flashCol = [0.22, 0.96, 1.0]; post.chromatic += Math.sin(wp * Math.PI) * 0.40;
      return;
    }

    // Default diagonal slash_red split-peel
    const sep = easeOut(wp) * 1150;
    ctx.drawImage(curr, 0, 0);
    const drawHalf = (upper) => {
      ctx.save(); ctx.translate(upper ? -sep * 0.55 : sep * 0.55, upper ? -sep * 0.32 : sep * 0.32);
      ctx.beginPath();
      if (upper) { ctx.moveTo(-200, -200); ctx.lineTo(2200, -200); ctx.lineTo(2200, 180); ctx.lineTo(-200, 960); }
      else { ctx.moveTo(-200, 960); ctx.lineTo(2200, 180); ctx.lineTo(2200, 1300); ctx.lineTo(-200, 1300); }
      ctx.closePath(); ctx.clip(); ctx.drawImage(prev, 0, 0); ctx.restore();
    };
    drawHalf(true); drawHalf(false);
    drawTaperedSlash(ctx, -60, 920, 960, 560, 1980, 200, wp, { width: 48, color: '#ff1a2c' });
    post.chromatic += Math.sin(wp * Math.PI) * 0.45;
  }

  global.MANGA_FX = {
    clamp, lerp, smooth, easeOut, easeIn, easeInOut, easeOutBack, speedRamp, makeRNG,
    assertZeroReuse, buildGlassShards, strokeMangaBorder, drawTaperedSlash, composeTransition
  };
})(typeof window !== 'undefined' ? window : globalThis);
