# Kata registration — 2026-12-20

The unit was new to Kata; `metadata/` (supplied 15.12.2026, committed as supplied) was the source, unchanged.
**From this send on, Kata is the source of truth**: before any change that ends in a package, run
`retrieve-metadata.ps1` and diff `metadata/` against `metadata-from/`.

| Step | Command | Result |
|---|---|---|
| Read-only check | GET objective; `send-metadata.ps1 -Preflight` | objective `MOE.SCI.G7.CHEM.PHASE-CHANGE.STATE-CHANGE.NAME-MEASURE` 200; unit and 6 components 404 (absent=7, exists=0) |
| Dry run | `send-metadata.ps1 -DryRun` | created=30, updated=1, failed=0 |
| **Live send** (unit owner's OK, 20.12.2026) | `send-metadata.ps1` | **created=30** (1 unit, 6 components, 23 items, all HTTP 201), **updated=1** (03 `recommendedAfterFail` → 02, HTTP 200), failed=0 |
| Read back | `retrieve-metadata.ps1 -KeepRaw -FailOnDrift` | unit=1, components=6, items=23, warnings=0, no drift |
| Status | `send-metadata.ps1 -Status` | draft=6, published=0 (20.12, before publish) → **published=6** (20.12, after) |

The API key came from `$env:KATA_API_KEY` (the shared key file of the other units) and was never written to this repo or a log.

## Kata vs `metadata/`

Same values everywhere (semantic diff of every file), except fields Kata owns:

- `correctXapiResponsesPattern` and `xapiInteractionComponents`, computed by Kata for all **28** questions. The patterns
  are in `_test/kata-patterns.json` (retrieved 2026-12-20, drafts — refresh after any metadata re-send).
- `createdAt` / `updatedAt` = the send time; unit `manufacturer` derived by Kata.
- Sent by the script, not in the files: unit `title` as `{ he }`, component `hostedContentRef`
  = `https://lomdot.education.gov.il/metodica/720/science/accum-mode/01/<component>/index.html`.

| Type | Questions | Pattern form |
|---|---|---|
| choice (13) | 02-002…008, 03-005 q2, 04-002 q3, 05-001 q4, 06-001 q1-q4 | the option text |
| matching (12) | 01-004, 01-005, 03-001, 03-002, 03-004, 03-005 q1, 04-001, 04-002 q2, 05-001 q1-q3 | `source[.]target[,]…` in **`correctAnswers` order** (01-005: התכה first, not `answers.source` order) |
| sequencing (1) | 03-003 | the three tokens in order, joined `[,]` |
| performance (2) | 02-009, 04-002 q1 | `stepId[.]response[,]…` in step order; 04-002 q1 carries `100.0`, `98.8`, `100.1`, `95.0` |

## Not done

- **Published 20.12.2026** on Vadim's word, after the live rounds (`LIVE-VERIFICATION-2026-12-20.md`):
  `retrieve-metadata.ps1 -FailOnDrift` first (Kata = repo, 0 warnings), then `send-metadata.ps1 -Publish`:
  published=6, read-back-not-published=0. Kata before vs after (`Tools/moe-qa/reports/20261220-124626` →
  `20261220-131326`): only the six components' `status` changed (draft → published); checker crit/high/med 0, low 1.
  Reversible (unpublish exists).
- No `arab-sector` / `druze-sector` / `bedouin-sector`; no Arabic title (no Arabic twin).
- Nothing is on the CDN yet: the `hostedContentRef` addresses serve nothing until the first package is uploaded.
