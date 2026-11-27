# Zero-Text Manga Transitions & Comic Spreads Catalog

All 10 bespoke creative transitions and 4 live-video manga spreads implemented in `scripts/manga_transitions.js` — designed to eliminate plain cuts and give every beat Persona-5 / Spider-Verse / Chainsaw-Man graphic punch with **ZERO text anywhere**.

---

## 1. The 10 Bespoke Transitions (`trans` property in `TIMELINE`)

| `trans` ID | Visual Effect | Best Placement | Default `transDur` |
|---|---|---|---|
| `ink_page_turn` | Supersonic shonen manga page curl with white folded spine, crimson edge & drop shadow | Intro reveal, entering interior blitz, entering 4-panel spread | `0.30s` |
| `iris_eye` | Crimson-rimmed optical aperture punching straight out of a character's eye | Eye close-up → roaring train / next arena | `0.34s` |
| `panel_strip_wipe` | 5 slanted diagonal comic strips slamming alternately from Left & Right | Monster reveal, slicing falling spears | `0.30s` |
| `manga_gutter_slam` | Tilted ink shutter with crimson+white rules snapping shut & open on beat | Before macro blade draw, before flame pillars | `0.26s` |
| `grid_zoom_out` | Outgoing shot pulls back onto black/accent comic page, incoming panel slams right & camera whip-zooms in | Macro footwork, chain-run launch, cyan awakening (`transCyan: true`) | `0.36s` |
| `halftone_ink_wipe` | Authentic Japanese Ben-Day halftone dot wave (black/white/crimson) sweeping diagonally | Entering diagonal spread, pre-reversal despair, epilogue dissolve | `0.30s` |
| `shatter_glass` | 24 angular polygonal manga glass shards exploding radially outward | Main music DROP (`m03 → m01`), right after boss mask cracks (`m07 → m04`) | `0.32s` |
| `x_cross_slash` | Twin blazing katana arcs slicing frame into 4 triangular quadrants that peel apart | Hard combat clashes & dual-color finale (`transDual: true`) | `0.30s` |
| `whip_pan_blur` | 5-tap directional motion-blur ghost smear + speed streaks (`whipDir: 'right'|'left'|'up'|'down'`) | Rapid horizontal cuts & sky-rocket upward transitions | `0.24s` |
| `diamond_prism_cyan` | Rotating electric-cyan geometric octagon prism & concentric hex halo bursting from center | Exact celesta hush / palette-reversal rescue moment! | `0.40s` |
| `slash_red` | Classic single diagonal katana slash peeling upper/lower halves apart | Clean mid-battle follow-up strikes | `0.26s` |

---

## 2. The 4 Exclusive Live-Video Manga Spreads (`type` in `TIMELINE`)

**Strict Rule**: Every panel slot MUST use a unique clip ID that never appears fullscreen anywhere else!

- **`diag2`**: Bold diagonal razor-split (`top` + `bot` clips sliding in from opposite sides with thick sumi-black + crimson/white diagonal gutter).
- **`vert3_pop`**: 3 slanted vertical columns slamming in alternately from top/bottom on 3 beats (ideal for showcasing an exclusive center hero plunge like `m10`).
- **`quad_shatter`**: Classic asymmetric Japanese shonen 4-panel spread (tall left hero + 2 stacked right panels + wide bottom impact strip) popping in sequentially.
- **`tri_slant`**: 3 tilted horizontal widescreen bands sliding alternately L/R with a sweeping tapered slash across the middle band.

---

## 3. WebGL2 Cinema Mastering (`scripts/manga_gl_post.js`)

Run every rendered 2D composite frame through `window.MontageGLPost`:
- **CAS Ink Sharpening (`sharp: 0.78–0.82`)**: Upscales 720p AI clips to razor-crisp 1080p G-pen ink lines without white halo ringing.
- **Selective Crimson / Electric-Cyan Bloom**: Only blooms saturated crimson/cyan plasma & white-hot cores — preserves pure `#050508` sumi-black shadows.
- **2-Frame Inverted B&W Impact Frames (`invertImpact: 1.0` for `34ms`)**: Authentic sakuga clash flashes preserving red/cyan pops!
- **Beat-Reactive Radial RGB Split (`chromatic`) + 35mm Manga Grain + Dynamic CinemaScope Letterbox + Zero-Copy Y-Flip (`toOutFbo = true`)**.
