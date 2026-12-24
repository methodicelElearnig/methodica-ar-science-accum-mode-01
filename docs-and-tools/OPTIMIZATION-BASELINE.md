# Optimization baseline - 2026-12-20

Producer state `6bd1be0` ("4th qa commit") + phase 0 (`346d1ee`, no shipped file changed). Measured before any
optimization (guide §15.4 steps 1-3). Tools: `docs-and-tools/size-by-type.py`, `_test/boot-bytes.js`,
`_test/verify-assets.js` (all retargeted from methodica-math-central-tendency-01 / methodica-science-materials-climate-02).

## Shipped tree (`python docs-and-tools/size-by-type.py 346d1ee`)

138 files, **34,928,761 bytes (34.93 MB)**:

| Type | Files | Bytes |
|---|---:|---:|
| mp4 | 24 | 19,710,358 |
| mp3 | 17 | 7,293,714 |
| jpg | 38 | 4,112,695 |
| png | 17 | 2,665,104 |
| css | 2 | 620,122 |
| js | 12 | 341,023 |
| html | 6 | 122,895 |
| woff2 | 2 | 35,988 |
| svg | 13 | 15,947 |
| `.DS_Store`, `.deckignore` | 7 | 10,915 |

## Boot (cold Chrome, 1280×710, served from `/720/science/accum-mode/01/`, first 4 s)

| Component | Media requests | Bytes | 404 |
|---|---:|---:|---|
| 01 | 30 | 9,823,425 | the three game loops (`assets/audio/sfx/…` exist only in 02) |
| 02 | 35 | 12,811,083 | - |
| 03 | 5 | 2,464,906 | the three game loops |
| 04 | 6 | 1,488,098 | the three game loops |
| 05 | 6 | 2,083,825 | the three game loops |
| 06 | 9 | 2,722,510 | the three game loops |

02 loads all seven round clips (`preload="metadata"` on a short clip fetches most of it), their posters, the game
music (1.7 MB) and both scene pictures at boot. 01 loads the four transition clips of S5-S10, both companions' select
clips and the warm-up clip.

## What the census found

- **Dead files (8):** `narration-s11.mp3` (S11 uses `s11a` / `s11b`), `jar-hot.jpg`, `jar-particles.jpg`,
  `jar-particles-gas.jpg` (the S11/S12 jars are drawn on a canvas over `jar-empty` / `jar-cold`), `sublimation.mp4` +
  `sublimation-poster.jpg` (S6 is a YouTube embed now), `hint/cursor.svg`, `hint/spark.svg`; plus a tracked `.DS_Store`.
- **Byte-identical:** `state-{solid,liquid,gas}.png` ×3 (components 01, 02, 03); `pause-bar-2.svg` = `pause-bar-1.svg`.
  The model template in `questions.js` names `assets/img/state-*.png` part-locally, so a hint showing the model in a
  component without the copy (04-06) would 404.
- **Runtime-built names:** the game scene `nim-${k}.jpg` / `nim-${k}-tile.jpg`; round clip + poster `${ph.file}` from
  `AM_ROUNDS`; `amPhoto(file)`; the game sounds `${AM_SFX_DIR}${k}.mp3`; companion poses `CHARACTER_ASSETS`; narration
  `MU_NARR`.
- **Versions:** four different `?v=` on code references (`2026120174`, `2026120708`, `2026121320`, `2026121502`), plus
  `AM_QV = 2026120170`, `AM_V = 2026121502` and a literal `2026121401` on narration in the scripts.
- **Lazy:** no `loading="lazy"` anywhere; every clip carries an inline `src`; 9 `preload="auto"`.
- **Fonts:** already two variable woff2 (`assistant-var-hebrew/latin`), 36 KB.
- `verify-assets.js` at baseline: 475/534.
