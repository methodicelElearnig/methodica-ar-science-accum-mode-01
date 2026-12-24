# `_test/` — regression oracle (methodica-science-accum-mode-01)

**Not deployed.** The package allowlist leaves the whole folder out. Written 2026-12-20 for this unit; tools and runner
ported from methodica-math-central-tendency-01 and methodica-science-materials-climate-02. Every expected result in the
suites is written by hand (`docs-and-tools/CATALOGUE-MAP.md`), never read back from the page.

## Suites (pass / fail)

| File | Runs in | What it holds |
|---|---|---|
| `verify-metadata.js` | node + jsdom (questions.js only) | The code's maps against the catalogue: ids and the metadata address with the page `?v=`; `SCREEN_TO_SUBCONTENT` covers exactly the existing screens (S44 retired); every catalogue question mapped once; each engine question's type and shape can give its catalogue type, and its key is the catalogue's (by the `XAPI_DND` box / token / group rule); the gates against a hand-written table; `kata-patterns.json` = the catalogue's questions; `metadata/` = Kata (`metadata-from/`) outside Kata-owned fields. |
| `verify-report.js [component]` | real Chrome | Every component walked right: each right answer = Kata's pattern, items open and close in order, the component `completed` last; a failing round at every gate (02 6/8, 03 stop at S29, 04 2/4, 05 stop at S47, 06 stop at S55) and 03 exactly at its gate (2/3, the harder three not scored); one hint = one `requested`; S37's tolerance rule; YouTube and clip `played` / `paused` on their items. |
| `resume-walk.js [component]` | real Chrome | Reloads on the same registration: each component lands where it was left with its answers (pending ones too) and its hand-built state (S1 clip, S2 menu, S4 model, jars, game verdicts and stages, S27 popups, S42 steps, S52 lab); a component ended or stopped keeps its end button shut; nothing reported twice, no `answered` re-sent. |
| `write-guard.js` | node + jsdom | The hardening contract (BOOT-AND-RESUME-HARDENING §2): no write before the restore, a failed read closes writes, the leave save through `xapi-720-l.js`; every page's boot net, preloads and preconnect; media off the boot path (markup and templates); `goTo` gives clips, frames and lazy images their sources, a YouTube frame only the page origin. |
| `verify-assets.js` | node | The static asset contract (§15): case-exact references, CSS `url()`, one `?v=`, no duplicates, nothing unreferenced, lazy media off each landing screen. |
| `mutations.js [filter]` | — | Breaks one thing at a time in the real source and expects the named suite to fail. |

## Tools (no verdict)

| File | What it does |
|---|---|
| `trace-walk.js` | The statement trace of each component (`PLANS` for wrong answers), right answers against Kata. |
| `smoke.js` | In-page helpers (`__ans`, `__run`, `__compare`, `__trace`) for a manual browser pass. |
| `xapi-720-l.js`, `xapi-720-k.js` | Stand-ins for the CDN library: statements and the state document in `sessionStorage` (a reload in the same tab = the same registration). |
| `harness.js` | The jsdom boot the jsdom suites share. |
| `boot-bytes.js`, `walk-media.js`, `measure-boxes.js`, `css-snapshot.js` | Real-Chrome tools of the optimization (boot bytes, a media walk of every screen with both companions, drawn boxes, computed-style snapshots). |
| `kata-patterns.json` | Kata's `correctXapiResponsesPattern` for the 28 questions (drafts, retrieved 2026-12-20; refresh after any metadata re-send). |

## Running

jsdom, css-tree and puppeteer-core live OUTSIDE the OneDrive folder, in `%LOCALAPPDATA%\lomda-test-tf`; Chrome at its
default path (or `CHROME=`).

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\lomda-test-tf\node_modules"
```

```powershell
node _test/verify-metadata.js; node _test/verify-assets.js; node _test/write-guard.js; node _test/verify-report.js; node _test/resume-walk.js
```

```powershell
node _test/mutations.js
```
