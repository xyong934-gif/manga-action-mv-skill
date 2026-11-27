---
name: manga-action-mv
description: >-
  Interactive step-by-step anime director skill for producing high-octane 1080p
  60fps monochrome-and-crimson (with optional climax palette-reversal) manga
  action MVs using multi-angle Start+End keyframes, short AI video clips, strict
  zero-reuse beat-synced speed-ramped editing, 10 bespoke zero-text manga &
  cinema transitions, live-video comic spreads, and WebGL2 cinema post-processing
  (CAS ink sharpening, selective bloom, 2-frame inverted B&W impact frames). Use
  whenever the user asks to create a manga/anime sakuga action MV, multi-camera
  AI anime battle video, or manga-panel transition AMV.
---

# High-Octane Multi-Camera Manga Action MV Director (`manga-action-mv`)

Turn a character concept (and optional adversary / rescue cameo) + BGM track into a razor-sharp, theatrical **1080p 60fps manga-style action MV** — completely eliminating the classic traps of AI anime videos ("blurry costume drift", "boring repetitive 2D side-view loops", "sluggish slow-motion slideshow", and "goofy floating SFX text").

---

## Core Iron Laws (NEVER VIOLATE)

1. **Interactive Step-by-Step Direction**: Always ask concise questions to align on character design, story beats, BGM, and visual checkpoints before generating assets or rendering the final movie.
2. **Iron Law #1 — Strict Zero Reuse (`assertZeroReuse`)**: Every video clip ID may appear **AT MOST ONCE** across the entire MV — never recycle a fullscreen clip inside a manga split-panel or inset pop-up. Close-up eye shots appear at most once.
3. **Iron Law #2 — Multi-Angle Cinema Variety & Combat Logic**: Break 2D side-view monotony using radically varied film cameras (OTS deep-depth, chain-run upward tracking, vehicle interior blitz, strict 90° top-down, extreme weapon/footwork/mask macros, vertical wall-kick, worm's-eye derailment, exclusive split-panel plunges). The protagonist **never turns their back to the enemy** or poses idly at the camera.
4. **Iron Law #3 — Zero Slow Motion & Zero Floating Text**: Trim off the slow settling tail of every 4s AI clip, speed-ramp active motion (`1.25×–1.75×`) onto real 60fps drum hits, pair with **10 bespoke zero-text manga/cinema transitions + 2-frame inverted B&W impact frames**, and put **ZERO text, character names, or goofy SFX words** in the video unless explicitly requested.

---

## Step-by-Step Guided Workflow

### Phase 1 — Interactive Creative Intake (Ask Before Generating)

Greet the user and confirm only the missing details from these 5 brief questions:

1. **主角与反派设定（Characters & Visual Lock）**：
   - 已经有主角/反派参考图吗？有请直接发给我；没有请描述外貌、**核心服装（严格锁死避免视频模型变装）**与武器。
   - 是否需要高潮反转角色或配色反转？（经典配方：黑白 G 笔排线 + 刺眼赤红主调，高潮救场瞬间切**电光青**反转破局！）
2. **主战场与招牌名场面（World & Set-Pieces）**：
   - 想把战斗放在什么世界观？（如雨夜铁道道口、崩塌高架与特快列车、暴雨摩天楼顶、废墟古堡等）
   - 有没有特别想放进去的电影名场面？（可参考 [references/camera-shotbook.md](./references/camera-shotbook.md) 的 10 大反单调电影机位）
3. **背景音乐（BGM Audio — 智能分支）**：
   - **分支 A（已有音乐）**：直接发 `.mp3` / `.wav` 文件路径，马上进入 60fps 鼓点分析。
   - **分支 B（还没做音乐）**：直接按你的剧情氛围输出可复制粘贴的 **Suno / Udio 曲风提示词**（见 [references/camera-shotbook.md](./references/camera-shotbook.md)），并主动询问：*“需要我用内置浏览器打开 Suno（你已登录的情况下）协助生成，还是你拿提示词自己生成后把音频发给我？”* 建议保留清晰的「铺垫 → 爆裂 Drop → 静默反转 → 终结高潮」结构。
4. **时长与节奏偏好（Duration & Pacing）**：
   - 建议先锁定 **01:00 – 01:30** 紧凑精华版（单点无痕剪辑音频，绝不拖沓注水），全片严格 **1080p 60fps**、零慢动作。
5. **文字与转场偏好（Text & Transitions）**：
   - 默认**全程零文字** + 启用 **10 种漫画分镜与电影创意转场**（翻页、瞳孔穿镜、五条错位刷屏、漫画退格跳镜、G 笔网点墨浪、24 瓣破镜碎裂、十字双刃四瓣斩裂、极速甩镜、电光青几何晶体破局等，见 [references/transitions-catalog.md](./references/transitions-catalog.md)）。

Wait for the user's answers before starting Phase 2.

---

### Phase 2 — Multi-Angle Start+End Keyframe Generation & User Approval

Use the camera diversity shotbook and prompt formulas in [references/camera-shotbook.md](./references/camera-shotbook.md). First check available tools and offer a clear path:

- **Branch A — Built-in Image Generation (Default when available)**:
  1. **Stage 1 (`starts`)**: Generate 8–12 distinct, radically varied cinema-angle Start keyframes (`16:9` full-bleed, zero borders, zero text) locking character reference images.
  2. **Stage 2 (`ends`)**: For each Start keyframe, pass **the exact generated `*_start.png` + character refs** as visual anchors to generate the explosive `*_end.png` climax frame — locking camera angle, lighting, environment, and costume 100%.
- **Branch B — External Image Tool (No image tool / User prefers Midjourney, Flux, Gemini, Codex)**:
  - Export a clean, numbered shotlist (`start` + `end` copy-paste prompts for all 8–12 camera angles) so the user can generate the images externally and drop `*_start.png` / `*_end.png` into `<project_dir>/keyframes/`.
- **Branch C — Existing Clips Fast-Track**:
  - If the user already has battle video clips ready, skip directly to Phase 3 Step 2 (frame extraction & motion QA).

**Mandatory Visual QA Gate** (for Branch A & B):
- Stitch Start | End pairs into side-by-side contact sheets (`qa_pairs_*.png`), inspect every pair yourself (re-roll any costume drift, anatomy flaw, or bad eye-line), and **present all pairs to the user for approval** before spending video-generation credits!

---

### Phase 3 — Start+End Video Generation & Motion QA

1. **Interactive Video Generation Branch (ALWAYS ask before spending credits)**:
   Present the user with a clear choice once all Start+End pairs are approved:
   - **Branch A — Browser Auto-Run on Google Flow** *(when the current Agent has browser automation)*:
     - Confirm the user is signed into Google Flow (`flow.google.com`) and confirm the estimated credit cost first.
     - Automatically upload each approved `Start + End` pair into Google Flow (`Omni 1.2 Flash`, `16:9`, `4s`, `x1`), paste the tailored high-velocity motion prompt (`NO slow motion, NO text`, see [references/camera-shotbook.md](./references/camera-shotbook.md)), generate in batches, and download finished `.mp4` clips into `<project_dir>/clips/`.
   - **Branch B — Bring Your Own Video Tool (Google Flow / Kling 可灵 / Seedance 即梦 / Vidu / Runway)**:
     - Export a tidy, shot-by-shot pack containing each `Start + End` image path paired with its ready-to-paste English motion prompt.
     - Once the user generates the clips and drops the `.mp4` files into `<project_dir>/clips/`, immediately continue to Step 2.
   - **Branch C — Existing Clips Fast-Track**:
     - If the user already supplied raw `.mp4` clips in `<project_dir>/clips/`, proceed straight to Step 2.
2. Extract crisp 24fps JPEG frames, generate `frames_manifest.json`, and build 4-stage motion QA contact sheets (`5% / 35% / 65% / 95%`) using the bundled zero-dependency script:
   ```bash
   node "<skill_dir>/scripts/extract_clip_frames.js" \
     --clips "<project_dir>/clips" \
     --out "<project_dir>/frames" \
     --manifest "<project_dir>/frames_manifest.json" \
     --qa "<project_dir>/qa_clips_motion.png"
   ```
3. Inspect `qa_clips_motion.png` visually to verify zero morph glitches and record each clip's **pure kinetic active window `[s0, s1]`** (trimming off the slow settling last `0.7s–1.1s`!).

---

### Phase 4 — 60fps Audio Beat Analysis & Zero-Reuse Director Assembly

1. Analyze BGM at 60fps for frame-accurate beat punches, camera shake, and impact frames:
   ```bash
   node "<skill_dir>/scripts/analyze_bgm_60fps.js" \
     --input "<project_dir>/bgm.wav" \
     --output "<project_dir>/bgm_meta_60fps.json" \
     --fps 60
   ```
2. Copy [scripts/manga_gl_post.js](./scripts/manga_gl_post.js) and [scripts/manga_transitions.js](./scripts/manga_transitions.js) into `<project_dir>/`.
3. Build the project's `timeline.js` + `render.html` mapping every unique clip to exact musical hits (see [references/transitions-catalog.md](./references/transitions-catalog.md)):
   - **Call `window.MANGA_FX.assertZeroReuse(TIMELINE)`** at startup so duplicate clip usage fails fast.
   - Assign distinct creative transitions across cuts (`ink_page_turn`, `iris_eye`, `panel_strip_wipe`, `manga_gutter_slam`, `grid_zoom_out`, `halftone_ink_wipe`, `shatter_glass`, `x_cross_slash`, `whip_pan_blur`, `diamond_prism_cyan`, `slash_red`) and reserve exclusive unused clips for multi-panel manga spreads (`diag2`, `vert3_pop`, `quad_shatter`, `tri_slant`).
   - Place exact 2-frame inverted B&W impact flashes (`IMPACT_TIMES`) on peak blade clashes and musical drops.

---

### Phase 5 — Transition & Storyboard Preview Gate

Run keyframes mode first to inspect transitions and spreads before full 60fps rendering:
```bash
node "<skill_dir>/scripts/render_mv_60fps.js" \
  --workdir "<project_dir>" \
  --audio "<project_dir>/bgm.wav" \
  --keyframes
```
Inspect the generated transition & storyboard QA sheet yourself, polish any timing/framing/transition spacing, and optionally show the user before final encoding.

---

### Phase 6 — 1080p 60fps RTX WebGL2 Final Render & Decoded-MP4 QA

1. Encode the full 1080p 60fps master MP4 (`render_mv_60fps.js` auto-detects `h264_nvenc` / `h264_videotoolbox` / `libx264` and streams zero-copy Y-flipped RGBA straight from `MontageGLPost` into FFmpeg):
   ```bash
   node "<skill_dir>/scripts/render_mv_60fps.js" \
     --workdir "<project_dir>" \
     --audio "<project_dir>/bgm.wav" \
     --output "<project_dir>/manga_action_mv_1080p60.mp4"
   ```
2. **Mandatory Decoded-MP4 Verification**:
   - Check output stream specs (`1920x1080`, `60 fps`, exact audio duration, `aac 256k`).
   - Decode 4 representative frames directly from the encoded MP4 into `qa_encoded_4.png` via FFmpeg and visually inspect via image reader to confirm upright orientation, zero black frames, and razor-sharp G-pen ink clarity.
3. Deliver the final 1080p 60fps MP4 + storyboard/transition QA sheets to the user!
