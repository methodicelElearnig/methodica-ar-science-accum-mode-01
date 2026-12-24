# Unit: methodica-science-accum-mode-01-main

720 SCIENCE unit, יעד 27 "מעברים בין מצבי צבירה". Hebrew RTL, client `-main` shape: component folders
`methodica-science-accum-mode-01-01…06` + shared `unit-js/`, `unit-css/`, `unit-assets/`. Screens are numbered globally;
each component's `script.js` `PART_CONFIG` bounds its range. Everything stays in this one folder; renders go to scratch only.

## Facts
- **Deck:** `spec/deck.pptx` (69 slides, none hidden). `spec/deck.pdf` page = slide. Cards in `docs/forensics/slides-*.md`
  (slides 3-20 have no card file), popup breaks in `docs/forensics/popup-lines-all.md`, map in `KICKOFF.md`.
- **Engine:** partical-01's shared layer (30.11.26) lifted as is. Lifted functions keep their names (mu / mc / cm / m2 / pm);
  this unit's own code and CSS carry the prefix `am`. The unit's CSS block is at the END of `unit-css/styles.css`.
- **Companions:** TWO, chosen on S0 - `character-wheel` / `character-grey` (`CHARACTER_ASSETS` in unit.js; a slot is
  `<img|video data-char-pose="…">`, authored as the tag its pose needs).
- **Narration never gates** (standing 24.11). Popup videos gate nothing. The opening video (S1) is not delivered yet.
- **PowerPoint:** when scripting it, address the presentation BY NAME after `open` - `active presentation` can be another
  deck Elad has open (30.11: it exported and closed his intro-func-03 deck).

## Toolchain
Gates take the COMPONENT folder (maven-skills): deck_coverage -> verify_build -> check_structure -> check_feedback ->
check_persistence -> check_wide (base url, e.g. http://127.0.0.1:8810, served from the unit root) + `tools/clip_scan.py .`.
Headless only (scratch Playwright venv). `.deckignore` lives in each component folder; reasons in `docs/deckignore-notes.md`.

## State (01.12.26)
ALL SIX components built - 57 screens, global 0-56 (01: 0-15, 02 the game: 16-25, 03: 26-33, 04: 34-39, 05 peak A: 40-48, 06 peak B:
49-56). Gates clean per component (verify: deliberate items in the OPEN-QUESTIONS files). Engine additions made HERE (lift from
this unit): `quizDndHintRounds`, `tolerance`, `groups` with `loose` + `byIndex`, drawers open DOWN, ✓/✗ icons with inner air,
hint card 542 always. Hand-built interactions in unit.js: the game (`AM_GAME`), hotspots (`amHs*`), "?" popups (`amInfo*`), steps
(`amStep*`), the freezing experiment (`amLab*`). NOT done: a unit-wide walk across all component hops, lomda-qa audit, commit.

## Platform rollout (reporting, issue report, resume) - from 20.12.26

- **Plan:** `C:\Users\Vadim\.claude\plans\pasted-content-id-dfaf-i-added-proud-lobster.md` (phases 0-7), approved 20.12.26.
- **Method:** `../../../Documentation/reporting-and-resume/ADDING-REPORTING-AND-RESUME.md` ("§", at `a0b9bf2`) +
  `BOOT-AND-RESUME-HARDENING-2026-11-03.md` ("H"). Library `xapi-720-l.js`.
- **Donors (read-only, copy FROM, never change):**
  - `methodica-math-central-tendency-01` (main) - its `unit-js/` tree (component 01) is this engine: same `engine.js`,
    its hook diffs for `engine.js` / `quiz-engine.js` / `report-modal.js` apply cleanly. Shared layer, `_test/*`, `docs-and-tools/*`.
  - `methodica-science-materials-climate-02` (main) - second reference (clips, YouTube, narration gates). NOT its engine diff.
- **Metadata:** `metadata/` (7 files, supplied 15.12.26, committed as supplied). Ids
  `https://lomdot.education.gov.il/metodica/720active/science/accum-mode/01/<slug>/`, unit id = bare slug. After Kata
  registration Kata is the source of truth: read it back and diff before every package; never push metadata from files as
  a side effect of a code change.
- **CDN:** `gs://dgt-gcp-moe-metodica/720/science/accum-mode/01/`.
- **Waits for Vadim's word:** Kata writes (drafts, PATCH, publish), CDN upload/delete, other repos, Documentation.
  Phase branches `vadimr/<phase>` -> PR into `main`; merged by us when conflict-free, branch deleted after.
- **No Arab sectors** - `targetSectors` stays as supplied.
- **Preview:** launch entry `accum-mode-01` (port 8886) serves `git-repo/`, so the unit sits on a subpath:
  `http://localhost:8886/methodica-science-accum-mode-01/`.

- **State (20.12.2026):** PRs #1-#4 merged (hygiene, optimization 34.93 -> 26.28 MB, catalogue map, Kata drafts: 30 created,
  no drift, 28 patterns in `_test/kata-patterns.json`). Phase 3 (PR #5): reporting + issue report ON, resume OFF
  (`RESUME_ENABLED = false`); `_test/trace-walk.js` = statement trace in Chrome, 28/28 right answers = Kata.
- **Resume ON (phase 4, PR #6, 20.12.2026):** one document per component; the hand-built screens' state in `mc`
  (70-platform.js captureHandBuilt: S1 clip, S2 menu, S4 hub, ended clips, jars heated, game verdicts / stage, S27 popups,
  S42 steps, S52 lab). `_test/resume-walk.js` = reload scenarios in Chrome (43/43).
- **Suites (phase 5, PR #7, 20.12.2026):** `_test/README.md` - verify-metadata 396, verify-assets 581, write-guard 109,
  verify-report 90, resume-walk 43, mutations 31/31 caught. Phase 5 also made the amPhoto template lazy (S32, S39, S51 photos).
- **Package 20.12.2026: `../../deployments/2026-12-20`** (from a fresh clone of `a5b3596`, 129 files, 26,587,278 bytes,
  `?v=2026122001`; verify-package PASS; the package walked from the subpath: 0 problems, 28/28 = Kata, 43/43 reloads).
  **UPLOADED 20.12.2026** (his word): bucket = package 129/129 (MD5 + size), CDN bytes 129/129, live pages 6/6 load
  `xapi-720-l.js` with no failed request. The foreign build left there on 15.09 (pages titled "מדידת מסה", seven
  components) is gone: 205 leftover files deleted 20.12 (his word), all answer 0 bytes. Trap: a zero-byte `01/` marker
  object makes `rsync` to the folder root fail - rsync per top-level folder. Record: `DEPLOY.md` § Upload record.
  **Live Kata rounds 20.12.2026** (his word): 21/21 pass, responses 62/62 = Kata, checker crit/high/med 0 (low: 05/06
  same name, by design) - `docs-and-tools/LIVE-VERIFICATION-2026-12-20.md`, rounds in `../../kata-rounds/2026-12-20`.
  **PUBLISHED in Kata 20.12.2026** (his word): published=6, Kata before/after differ only in `status`; Kata = repo.
  Left: READY FOR MOE QA (Nimrod sends), one real issue report, Documentation rows (his OK).
- **S44 does not exist** (removed by the producer 13.12.26; the engine steps over it) - 05 maps 40-43, 45-48.

### Screen -> item -> question (28 questions, all through quiz-engine)
| Comp | Item: screens | Questions (screen, engine type -> Kata type) |
|---|---|---|
| 01 | 001: S0-S3 · 002: S4-S10 · 003: S11-S12 · 004: S13-S14 · 005: S15 | 004 S14 dropdown -> matching · 005 S15 dnd -> matching |
| 02 | 001: S16 · 002-008: S17-S23 (one round each) · 009: S24-S25 | rounds S17-S23 single -> choice · 009 S24 dropdown -> performance |
| 03 | 001: S26-S27 · 002: S28 · 003: S29 · 004: S30-S31 · 005: S32-S33 | S27 dnd, S28 dropdown -> matching · S29 dnd -> sequencing · S31 dnd, S32 dropdown -> matching · S33 single -> choice |
| 04 | 001: S34-S36 · 002: S37-S39 | S36 dnd -> matching · S37 value-input -> performance · S38 dropdown -> matching · S39 single -> choice |
| 05 | 001: S40-S48 | S43 dropdown, S45 dnd, S46 dnd (cloze) -> matching · S47 single -> choice |
| 06 | 001: S49-S56 | S51, S53, S54, S55 single -> choice |
(Item spans are the phase-0 reading; `docs-and-tools/CATALOGUE-MAP.md` is authoritative once written.)

### Gates (screen texts; required questions only, 17.12 rule)
| Comp | Gate |
|---|---|
| 01 | none |
| 02 | 7 of 8 ("7 סיבובים לפחות"); S25 is the end, `completed` there |
| 03 | 2 of S27-S29; below -> `completed` success:false on S29, S30 never shown; S31-S33 reported, never scored |
| 04 | 60 % rule -> 3 of 4 |
| 05, 06 | 3 of 4 ("להצליח ב-3 לפחות"), stop on the last question |
