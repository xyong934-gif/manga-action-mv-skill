// RTX WebGL2 Cinema Mastering Shader for Proposal A (Codex x Google Flow Omni 1.2 Flash)
// Features:
//   - Contrast-Adaptive Anime Ink Sharpening (CAS) -> ultra-crisp 720p-to-1080p G-pen upscaling!
//   - Hardware Selective Crimson + Electric-Cyan + White-Hot Bloom (preserves pitch-black sumi ink!)
//   - Authentic 2-Frame Inverted B&W Sakuga Impact Frames (冲击帧) keeping crimson/cyan pops!
//   - Beat-Reactive Radial Chromatic Aberration RGB Split + 35mm Manga Grain + Dynamic CinemaScope Letterbox

(function () {
  const VS = `#version 300 es
  precision highp float;
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }`;

  const BLOOM_EXTRACT = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uSrc;
  void main() {
    vec3 c = texture(uSrc, vUv).rgb;
    float maxC = max(c.r, max(c.g, c.b));
    float minC = min(c.r, min(c.g, c.b));
    float sat = maxC - minC;
    // Selectively bloom blazing crimson/cyan plasma & white-hot slash cores (never grey paper!)
    float energy = smoothstep(0.46, 0.88, sat) * 1.12 + smoothstep(0.93, 1.0, minC) * 0.48;
    fragColor = vec4(c * energy, 1.0);
  }`;

  const BLUR_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uTex;
  uniform vec2 uDir;
  void main() {
    vec3 sum = texture(uTex, vUv).rgb * 0.227027;
    vec2 d1 = uDir * 1.384615;
    vec2 d2 = uDir * 3.230769;
    sum += (texture(uTex, vUv + d1).rgb + texture(uTex, vUv - d1).rgb) * 0.316216;
    sum += (texture(uTex, vUv + d2).rgb + texture(uTex, vUv - d2).rgb) * 0.070270;
    fragColor = vec4(sum, 1.0);
  }`;

  const MASTER_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uSrc;
  uniform sampler2D uBloom;
  uniform vec2 uRes;
  uniform float uTime;
  uniform float uSharp;
  uniform float uBloomStr;
  uniform float uChromatic;
  uniform float uInvertImpact;
  uniform float uFlash;
  uniform vec3 uFlashCol;
  uniform float uFade;
  uniform float uLetterboxPx;
  uniform float uFlipY;

  float grain(vec2 uv, float t) {
    vec2 p = uv * uRes + fract(t * 23.71) * 511.0;
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  }

  // Lightweight Contrast-Adaptive Sharpening (CAS) for razor-sharp anime G-pen ink lines
  vec3 sampleCAS(vec2 uv) {
    vec2 px = 1.0 / uRes;
    vec3 c = texture(uSrc, uv).rgb;
    vec3 n = texture(uSrc, uv + vec2(0.0, -px.y)).rgb;
    vec3 s = texture(uSrc, uv + vec2(0.0,  px.y)).rgb;
    vec3 w = texture(uSrc, uv + vec2(-px.x, 0.0)).rgb;
    vec3 e = texture(uSrc, uv + vec2( px.x, 0.0)).rgb;
    vec3 blur = (n + s + w + e) * 0.25;
    vec3 hi = c - blur;
    // Clamp overshoot so white lines never ring
    hi = clamp(hi, vec3(-0.22), vec3(0.22));
    return clamp(c + hi * uSharp, 0.0, 1.0);
  }

  void main() {
    vec2 uv = vec2(vUv.x, uFlipY > 0.5 ? vUv.y : (1.0 - vUv.y));
    vec2 centered = uv - 0.5;

    // Kick-reactive Radial Chromatic Aberration (RGB Split) + CAS sharpening
    float ca = (0.0005 + uChromatic * 0.011) * (0.30 + dot(centered, centered) * 2.4);
    vec2 dir = centered * ca;
    vec3 col;
    if (ca > 0.0012) {
      col.r = sampleCAS(uv + dir).r;
      col.g = sampleCAS(uv).g;
      col.b = sampleCAS(uv - dir).b;
    } else {
      col = sampleCAS(uv);
    }

    // Subtle cinema S-curve contrast punch (deepens blacks without crushing highlights)
    col = mix(col, smoothstep(0.02, 0.98, col), 0.24);

    // Hardware Selective Crimson/Cyan Bloom
    vec3 bloom = texture(uBloom, uv).rgb;
    col = col + bloom * uBloomStr;

    // Authentic 2-Frame Sakuga Inverted High-Contrast B&W Impact Frame (冲击帧!)
    if (uInvertImpact > 0.05) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      float hard = smoothstep(0.28, 0.54, lum);
      vec3 inv = vec3(1.0 - hard);
      float redPop = smoothstep(0.30, 0.68, col.r - max(col.g, col.b));
      float cyanPop = smoothstep(0.28, 0.65, min(col.g, col.b) - col.r);
      inv = mix(inv, vec3(1.0, 0.08, 0.16), redPop * 0.88);
      inv = mix(inv, vec3(0.10, 0.94, 1.0), cyanPop * 0.88);
      col = mix(col, inv, uInvertImpact);
    }

    col += uFlashCol * uFlash;

    // Cinema vignette + subtle 35mm manga grain
    float vig = smoothstep(1.22, 0.34, length(centered * vec2(1.08, 1.0)));
    col *= mix(0.80, 1.02, vig);
    col += grain(uv, uTime) * 0.018;

    // Dynamic CinemaScope letterbox bars
    float bar = uLetterboxPx / uRes.y;
    float inFrame = step(bar, uv.y) * step(uv.y, 1.0 - bar);
    col *= inFrame;

    col *= clamp(uFade, 0.0, 1.0);
    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  class MontageGLPost {
    constructor(glCanvas) {
      this.W = 1920; this.H = 1080;
      glCanvas.width = this.W; glCanvas.height = this.H;
      const gl = glCanvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL2 unavailable');
      this.gl = gl;

      const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      this.extractProg = this._prog(VS, BLOOM_EXTRACT, ['uSrc']);
      this.blurProg = this._prog(VS, BLUR_FS, ['uTex', 'uDir']);
      this.masterProg = this._prog(VS, MASTER_FS, [
        'uSrc', 'uBloom', 'uRes', 'uTime', 'uSharp', 'uBloomStr', 'uChromatic',
        'uInvertImpact', 'uFlash', 'uFlashCol', 'uFade', 'uLetterboxPx', 'uFlipY'
      ]);

      this.srcTex = this._tex(this.W, this.H);
      this.bloomA = this._fbo(this.W >> 2, this.H >> 2);
      this.bloomB = this._fbo(this.W >> 2, this.H >> 2);
      this.outFbo = this._fbo(this.W, this.H);
      this.pixelBuf = new Uint8Array(this.W * this.H * 4);
    }

    _sh(type, src) {
      const gl = this.gl;
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }

    _prog(vs, fs, uniforms) {
      const gl = this.gl;
      const p = gl.createProgram();
      gl.attachShader(p, this._sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, this._sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'aPos');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const locs = {};
      for (const u of uniforms) locs[u] = gl.getUniformLocation(p, u);
      return { p, locs };
    }

    _tex(w, h) {
      const gl = this.gl;
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      return t;
    }

    _fbo(w, h) {
      const gl = this.gl;
      const tex = this._tex(w, h);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { fbo, tex, w, h };
    }

    process(srcCanvas, opts, toOutFbo = true) {
      const gl = this.gl;
      gl.bindVertexArray(this.vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);

      // 1. Selective bloom extract
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomA.fbo);
      gl.viewport(0, 0, this.bloomA.w, this.bloomA.h);
      gl.useProgram(this.extractProg.p);
      gl.uniform1i(this.extractProg.locs.uSrc, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 2. Two-pass separable Gaussian blur
      gl.useProgram(this.blurProg.p);
      gl.uniform1i(this.blurProg.locs.uTex, 0);
      for (const sp of [1.2, 2.6]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomB.fbo);
        gl.bindTexture(gl.TEXTURE_2D, this.bloomA.tex);
        gl.uniform2f(this.blurProg.locs.uDir, sp / this.bloomA.w, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomA.fbo);
        gl.bindTexture(gl.TEXTURE_2D, this.bloomB.tex);
        gl.uniform2f(this.blurProg.locs.uDir, 0, sp / this.bloomA.h);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // 3. Final Master Pass
      gl.bindFramebuffer(gl.FRAMEBUFFER, toOutFbo ? this.outFbo.fbo : null);
      gl.viewport(0, 0, this.W, this.H);
      gl.useProgram(this.masterProg.p);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
      gl.uniform1i(this.masterProg.locs.uSrc, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.bloomA.tex);
      gl.uniform1i(this.masterProg.locs.uBloom, 1);

      const u = this.masterProg.locs;
      gl.uniform2f(u.uRes, this.W, this.H);
      gl.uniform1f(u.uTime, opts.time || 0);
      gl.uniform1f(u.uSharp, opts.sharp !== undefined ? opts.sharp : 0.72);
      gl.uniform1f(u.uBloomStr, opts.bloomStr !== undefined ? opts.bloomStr : 0.44);
      gl.uniform1f(u.uChromatic, opts.chromatic || 0.03);
      gl.uniform1f(u.uInvertImpact, opts.invertImpact || 0.0);
      gl.uniform1f(u.uFlash, opts.flash || 0.0);
      const fc = opts.flashCol || [1, 1, 1];
      gl.uniform3f(u.uFlashCol, fc[0], fc[1], fc[2]);
      gl.uniform1f(u.uFade, opts.fade !== undefined ? opts.fade : 1.0);
      gl.uniform1f(u.uLetterboxPx, opts.letterboxPx !== undefined ? opts.letterboxPx : 64.0);
      gl.uniform1f(u.uFlipY, toOutFbo ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    readRGBA() {
      const gl = this.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.outFbo.fbo);
      gl.readPixels(0, 0, this.W, this.H, gl.RGBA, gl.UNSIGNED_BYTE, this.pixelBuf);
      return this.pixelBuf;
    }
  }

  window.MontageGLPost = MontageGLPost;
})();
