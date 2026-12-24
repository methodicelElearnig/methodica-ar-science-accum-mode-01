# Optimization report - 2026-12-20

Done before reporting pins any path (ADDING-REPORTING-AND-RESUME §15, BOOT-AND-RESUME-HARDENING §2.3-2.5).
Baseline: `OPTIMIZATION-BASELINE.md`. Tools from methodica-math-central-tendency-01 and
methodica-science-materials-climate-02 (same science engine), retargeted.

| | Before (`346d1ee`) | After |
|---|---:|---:|
| Shipped | 34,928,761 bytes (138 files) | **26,277,957 bytes (122 files)** |
| Clips | 19,710,358 (24) | 14,053,171 (23) |
| Images, JPEG | 4,112,695 (38) | 3,831,412 (34) |
| Images, PNG | 2,665,104 (17) | 634,537 (11) |
| CSS | 620,122 | 400,405 |
| Audio | 7,293,714 (17) | 6,841,439 (16), untouched but one dead file |
| Boot media per component | 1.49-12.81 MB, 404s in five | 0.33-0.46 MB (02: 3.49), zero 404s |

## Commits (one class of change each)

| Commit | What |
|---|---|
| `d0f51f5` | Baseline, asset-contract guard, browser tools; 8 files nothing loads + a tracked `.DS_Store` (1,401,117 bytes) |
| `398ca6e` | **Fix:** the game's three sound loops were created at volume 0 on every component; their files exist only in 02, so 01 and 03-06 fetched three 404s each at boot. A loop is now created when its volume first goes above 0 |
| `cd7eeda` | `state-{solid,liquid,gas}.png` (×3, byte-identical) → `unit-assets/img/`; `pause-bar-2.svg` = `pause-bar-1.svg` |
| `64a4b34` | 7 images at ≤ 2 × drawn box, types kept |
| `26bceee` | 14 clips re-encoded, SSIM 0.982-0.994 |
| `964693e` | Lazy by default, the `goTo` swap, one `?v=` |
| `473d1b6` | `styles.css` pruned, 0 computed-style differences |

## Images

`docs-and-tools/reencode-media.py`, rows in `reencode-rows.md`. Boxes by `_test/measure-boxes.js` at 1280×710 **and**
1024×768, both companions, every screen; each screen is measured a second time with its hidden dialogs shown (game
phenomenon popups, model reminders, the S24 table) and the end screen in both outcomes. Posters take their clip's box,
the companion stills the S0 select clips' (they are those clips' posters), `jar-cold` the jar it overlays
(`boxes-from-raw.py`). Written: `menu`, `puddle`, `bottle`, `bottle-frozen`, `freezer`, `character-wheel`,
`character-grey`. Twelve photos kept (the producer's encoding; a re-encode saved under 10 %). Not touched: the three
ground tiles (CSS backgrounds).

Names are kept: this unit was never deployed. **After the first deployment a changed image or clip needs a new name**
(guide §15.2 rule 6).

## Clips

`docs-and-tools/reencode-clips.py`, rows in `reencode-clip-rows.md`. Every clip is silent.
- Companion clips (`unit-assets/video`, 12): `libx264 high, slow, crf 24, maxrate 440k, -an`, 2 × drawn box; all
  written. `wheel-warmup` fell to SSIM 0.966 at 440k: capped at 800k instead (0.982).
- Content clips (components' `assets/video`, 11, real footage): a gentler profile (crf 23, 700k cap), written only
  for ≥ 10 % at SSIM ≥ 0.97: `lava` and `wing` written, nine kept.

## Boot

- `loading="lazy"` on 22 raster images in the markup off the landing screens and on 9 script templates; SVG icons stay
  eager.
- `data-src` (+ `data-poster`, `preload="none"`) on the S5-S10 transition clips, the S11 narration part 2, both
  YouTube frames (S1, S6) and the seven game-round clips; companion slots on S13 / S30 have no markup `src`.
- `engine.js goTo()`: the first time a screen opens, clips / audio get `src` and `poster`, frames `src`, lazy images
  turn eager - before the screen's enter hook.
- `amYtLeave` reloads a frame only if it has a `src` (a never-opened frame would have got `src="null"`).
- `?v=2026122001` on every reference of the six pages; `AM_V`, `AM_QV` and the narration template use it.

Cold Chrome, 1280×710, served from `/720/science/accum-mode/01/`, first 4 s (`_test/boot-bytes.js`):

| Component | Before | After |
|---|---:|---:|
| 01 | 9,823,425 (30) + 3 × 404 | 462,223 (10) |
| 02 | 12,811,083 (35) | 3,485,606 (13) |
| 03 | 2,464,906 (5) + 3 × 404 | 398,572 (2) |
| 04 | 1,488,098 (6) + 3 × 404 | 325,202 (2) |
| 05 | 2,083,825 (6) + 3 × 404 | 336,975 (1) |
| 06 | 2,722,510 (9) + 3 × 404 | 400,281 (2) |

02's landing screen (S16) is the game itself: it plays the music (1.72 MB, 160 kbps stereo), the fire loop (0.72 MB)
and its narration (0.54 MB) at once. Audio was left untouched on purpose (a re-encoded MP3 loop can gain a seam);
re-encoding the music at 96 kbps would save about 0.7 MB if the producer wants it.

## CSS

`docs-and-tools/prune-css.js` (materials-climate-02's, unchanged): 2,219 rules, 98 selectors, 1,209 declarations that
can never win, 6 replaced `@keyframes`. `_test/css-snapshot.js` before / after: **161 states, 45,140 element records,
0 differences**, 0 page errors (every screen; quiz screens wrong / hint / wrong; this unit's hand-built states).
The game's live effects layer (`.am-fx`, a random rAF loop) is outside the snapshot: two runs of the same code
differed only there (105 records); with it left out two runs are identical. All its rules are kept.

## Checks

- `node _test/verify-assets.js`: **508/508**; negative-tested: a lazy attribute removed, a second `?v=`, a duplicate
  image, an inline `src` on a hidden clip - each fails.
- `node _test/walk-media.js`: 114 screen entries (57 screens × 2 companions), 0 problems, zero 404s.
