# ⚔️ Manga Action MV Skill (`manga-action-mv`)

一套可交互引导的 **Agent Skill**：将高燃黑白红（+ 高潮电光青反转）日式漫画风打斗 MV 的完整制作工作流封装成开箱即用的引导流程与零依赖脚本——彻底告别 AI 动漫视频常见的「变装糊脸、2D 横版动作重复、拖沓慢动作、廉价浮夸文字」！

> An interactive Agent Skill for producing razor-sharp **1080p 60fps multi-camera manga action MVs**: guides users step-by-step through **multi-angle Start+End Codex keyframes → Start+End video generation → strict zero-reuse beat-synced speed-ramped editing → 10 bespoke zero-text manga & cinema transitions → WebGL2 CAS/bloom/impact-frame mastering**.

![12 Bespoke Manga Transitions & Spreads](./assets/showcase_transitions.png)

---

## ✨ 核心特性 / Highlights

- **全流程交互式导演引导（含多工具智能分支）**：加载后对 AI 说“帮我做一条黑白红高燃漫画风打斗 MV”，Agent 会分步询问主角/反派设定、主战场、音乐、配色反转与节奏偏好；生曲/生图/生视频三步均支持**智能分支**——支持带浏览器的 Agent 在你确认积分后自动去 **Google Flow** 批量跑片，也支持一键导出提示词给 **可灵 / 即梦 / Vidu / Runway / Suno**，或者直接投喂已有 `.mp4` 片段直通精剪渲染！
- **铁律一 · 程序级强校验“一镜只用一次”（Zero Reuse）**：内置 `assertZeroReuse(TIMELINE)` 断言，严禁同一段视频素材既放全屏又塞进分屏/弹窗水时长。
- **铁律二 · 10 大电影机位彻底打破 2D 侧拍单调**：内置完整镜头库（过肩深纵深 OTS、踩锁链冲锋、倾覆车厢破窗穿梭、90° 上帝视角垂直俯拍、3 组极近微距动作特写、垂直蹬钢梁反手斩、大仰角高空脱轨交锋、专属分屏俯冲斜斩），首尾帧像素级锚定，零变装零背对反派。
- **铁律三 · 零慢动作 + 零文字 + 10 种花式漫画与电影转场**：自动掐掉 AI 短片末尾定格，提速至 `1.25×–1.75×` 踩准 60fps 鼓点，内置 **10 种零文字创意转场**（漫画高速翻页、瞳孔穿镜、五条错位斜切刷屏、漫画快门黑框、漫画跨页退格跳镜、G 笔网点墨浪、24 瓣破镜碎裂、十字双刃四瓣斩裂、极速甩镜、电光青几何晶体破局）+ **4 套独享漫画跨页** + **RTX WebGL2 锐化/局部辉光/2 帧黑白反色冲击帧**。

![Multi-Angle Start+End Keyframe Pairs](./assets/showcase_multicam_pairs.png)

![Final 1080p60 Decoded Frames](./assets/showcase_final_4frames.png)

---

## 📦 安装使用 / Installation

将 `skills/manga-action-mv` 复制到你的全局或项目 Agent Skills 目录即可：

- **Antigravity（全局）**：`~/.gemini/config/skills/manga-action-mv/`
- **Antigravity（项目级）**：`<your-project>/.agents/skills/manga-action-mv/`
- **Claude Code**：`~/.claude/skills/manga-action-mv/`
- **Codex**：`~/.codex/skills/manga-action-mv/`

```bash
git clone https://github.com/xyong934-gif/manga-action-mv-skill.git
cp -r manga-action-mv-skill/skills/manga-action-mv ~/.gemini/config/skills/
```

安装完成后，直接对你的 AI 助手说：

> **“用 `manga-action-mv` 帮我做一条高燃漫画风打斗 MV”**

AI 就会按 6 个阶段一步步提问、审核首尾关键帧、抽帧质检短片、预览转场分镜，最后一键输出 `1080p 60fps` 终极成片！

---

## 🗂️ 仓库结构 / Repository Structure

```text
manga-action-mv-skill/
├── README.md
├── LICENSE
├── assets/
│   ├── showcase_transitions.png               # 12 种漫画转场与热血跨页实拍总览
│   ├── showcase_multicam_pairs.png            # 多机位首尾双锁关键帧对照示例
│   └── showcase_final_4frames.png             # 最终 1080p 60fps 成片解码质检帧
└── skills/
    └── manga-action-mv/
        ├── SKILL.md                           # 6 阶段交互式导演引导流程
        ├── references/
        │   ├── camera-shotbook.md             # 10 大反单调电影机位库 + Codex/Flow/Suno 提示词公式
        │   └── transitions-catalog.md         # 10 种零文字创意转场 + 4 套漫画跨页 + WebGL2 后期说明
        └── scripts/
            ├── analyze_bgm_60fps.js           # 60fps 音频能量/重鼓点/节拍峰值提取脚本（零依赖）
            ├── extract_clip_frames.js         # 批量抽帧 + 清单生成 + 4 阶段动作质检图脚本（零依赖）
            ├── manga_gl_post.js               # WebGL2 电影级后期着色器（CAS 锐化/局部辉光/反色冲击帧/色散）
            ├── manga_transitions.js           # 10 种创意转场 + 4 套漫画跨页 + 零复用强校验模块
            └── render_mv_60fps.js             # 跨平台 Headless Chromium + FFmpeg 1080p60 渲染管线
```

## 🛠️ 环境依赖 / Prerequisites

- **Node.js**（v18+，零 `npm install`）
- **FFmpeg**（自动检测 NVIDIA NVENC / Apple VideoToolbox / CPU `libx264`）
- **Chrome / Chromium**（支持 WebGL2 硬件加速）

## 📄 License

MIT
