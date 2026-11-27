# Multi-Angle Cinema Shotbook & Prompt Templates

Use this reference during **Phase 1–3** to completely shatter repetitive 2D side-view AI anime loops and lock costume/camera continuity across Start+End pairs.

---

## 1. The 10 Anti-Repetition Cinema Camera Angles (Shotbook)

Never shoot 10 side-profile duels in a row. Alternate dramatically across these 10 distinct lenses, scales, and depths:

| # | Shot Type | Lens / Framing | Kinetic Action Arc (Start → End) |
|---|---|---|---|
| `m01` | **Over-the-Shoulder Deep Depth (OTS)** | 24mm tight behind hero's shoulder & scarf | Adversary charges from vanishing point → point-blank overhead slam onto hero's blade |
| `m02` | **Chain-Run Charge** | 20mm low-angle upward diagonal tracking | Hero plants shoe directly on curving airborne iron chain → sprints straight up into rising slash at boss's face |
| `m03` | **Vehicle Interior Blitz** | 18mm ultra-wide inside tilting train car | Hero bursts through shattered glass down leaning aisle → slices clean out far glass door trailing crimson ribbon |
| `m04` | **Strict 90° Top-Down God's-Eye** | 90° vertical overhead view | Hero's crimson trail & boss's black vortex orbit circular plaza → collide dead-center in 360° shockwave |
| `m05` | **Macro Footwork Launch** | 85mm ground-level puddle macro | Rain-soaked shoe coiled with red static beside wet rail → kicks out upper corner shattering concrete crater |
| `m06` | **Macro Weapon Friction** | 100mm extreme steel-on-steel close-up | Katana edge grinds along iron chain & striped shaft → shears thick chain link cleanly in molten spark cascade |
| `m07` | **Macro Boss Mask & Reflection** | 85mm extreme close-up on cracked mask | Hero's diving reflection gleams inside boss's red eye → razor slash blasts mask corner fragment toward lens |
| `m08` | **Vertical Truss Wall-Kick** | 20mm extreme Dutch-angle vertical girder | Both boots planted horizontally on vertical steel beam → kicks off into inverted corkscrew reverse-grip dive slash |
| `m09` | **Worm's-Eye Airborne Derailment** | 16mm monumental upward sky angle | Entire sliced train car tumbles mid-air overhead → both fighters collide dead-center in spherical shockwave dome |
| `m10` | **Exclusive Split-Panel Hero** | 24mm 3/4 frontal-below storm plunge | Hero plunges through lightning clouds overhead → sweeps screen-tearing diagonal crescent wave (reserved ONLY for multi-panel spread!) |

---

## 2. Codex / Image-Model Start+End Prompt Formula

### Core Style & Consistency Block (Prepend to ALL prompts)
```text
MUSEUM-GRADE THEATRICAL ANIME KEYFRAME DIRECTION (100% STRICT):
- Full-bleed 16:9 widescreen cinema frame. ZERO white borders, ZERO black bars, ZERO split panels, ZERO text, ZERO letters, ZERO SFX characters, ZERO watermarks.
- Visual Mastercraft: Theatrical Japanese anime sakuga movie key visual (MAPPA Chainsaw Man x Ufotable Demon Slayer x hand-inked G-pen manga) with variable-weight dip-ink linework, dense cross-hatching gradients, ultra-high-contrast pitch-black sumi ink (#050508), stark paper-white highlights, and blazing vermilion-crimson (#ff1a2c) glowing accents (switching to electric-cyan #1ceeff for the miracle reversal act).
- STRICT COMBAT LOGIC: Protagonist ALWAYS faces directly toward the enemy or forward movement target — NEVER turns back to the enemy!
- LOCK COSTUME 100%: [Insert exact character appearance, hair, eye color, shirt/blouse color, skirt/pants, scarf, shoes, weapon].
```

### Start Frame Prompt Template
```text
[CORE STYLE BLOCK]
SCENE (START): [Lens + camera angle from Shotbook above]. [Describe exact starting coiled pose, environment depth, rain/sparks, and eye-line locked onto adversary].
```

### End Frame Prompt Template (MUST attach `*_start.png` as visual reference!)
```text
[CORE STYLE BLOCK]
CRITICAL CONTINUITY: Keep the EXACT same camera lens, angle, lighting, environment, and character costumes as the attached START frame while advancing the kinetic action explosively forward!
SCENE (END): [Describe peak impact / follow-through climax moment matching the exact same stage].
```

---

## 3. Start+End Video Model Prompt Formula (Google Flow `Omni 1.2 Flash` / Similar)

- **Recommended Settings**: Mode = `Video → Frames (Start + End)`, Aspect = `16:9`, Duration = `4s`, Output = `x1`.
- **Prompt Template**:
```text
High-speed explosive theatrical anime sakuga action, NO slow motion, NO text.
[One vivid sentence describing the continuous explosive motion from Start frame to End frame — e.g., "The girl sprints at blistering speed straight up the giant curving wet iron chain links toward the towering horned warden, sparks bursting under her shoes, then vaults off the top link delivering a blinding diagonal crimson upward slash inches from his mask."]
Crisp monochrome G-pen manga ink style, sharp lines, intense rain and flying sparks.
```

---

## 4. Matching BGM Music Prompt (Suno / Udio)

```text
Dark Gothic Symphonic Rock, dramatic baroque harpsichord intro, explosive heavy metal electric guitar drop, 152 BPM, relentless double-kick drums, sudden ethereal celesta hush bridge for miracle reversal, triumphant heavy metal power-chord finale, instrumental, anime battle OST
```
