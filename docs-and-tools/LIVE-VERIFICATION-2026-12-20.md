# Live verification — 2026-12-20

The deployed unit (package `deployments/2026-12-20`, `?v=2026122001`, library `xapi-720-l.js`, uploaded 20.12) played on
**live Kata** through fresh launch links, with the unit's own scripted learner (`_test/smoke.js`: `__run` enters every
screen in order and answers through the engine's own answer functions, `__ans`) in headless Chrome
(`_test/kata-probe.mjs`, a copy of central-tendency-01's). Guide §12, MOE runbook §3-§4. The six components were
**drafts** in Kata throughout. Round files: `../../kata-rounds/2026-12-20/` (`make-rounds.js`, `rounds/`, `rounds-b/`,
`out/`, `check/`) and `../../kata-rounds/2026-12-20-slow4g/`.

## Result

| Check | Result |
|---|---|
| Rounds | **21 of 21 pass** (17 full + 2 clip + 2 Slow 4G); every statement accepted by Kata (HTTP 200), 0 not accepted |
| Responses vs Kata's patterns (`check-responses.py --coverage`, 17 full rounds) | **62 of 62** correct answers equal `correctXapiResponsesPattern` character for character; 0 mismatch, 0 without a pattern, 0 `answered` on an unknown id |
| Coverage | every Kata question answered in every full round, except 03-004 q1 / 03-005 q1, q2 in 03-STOP (behind the stop on S29, by design); the component `completed` sent exactly once per full round |
| Resume on live Kata | every full round ends with a reload: nothing re-sent, the end (or stop) button shut, same screen; five rounds also reload part-way (below) |
| Slow 4G, cache off | 2 of 2 pass: the restore lands behind the cover on the same screen with the same look, nothing re-sent |
| Clips | S5 `<video>` (01-002) and S1 YouTube (01-001, the real player through its JS API, muted): `played` then `paused`, all HTTP 200; the iframe's `src` carries only `origin`, no launch parameter |
| MOE's checker on Kata's copy (`Check-Unit720.ps1`, report `Tools/moe-qa/reports/20261220-124626`) | critical 0, high 0, medium 0, **low 1**, to check 0 |

## Rounds

Each learner is new (`VADIM-QA-AM01-HE<component>-<round>-1220`), one round at a time. W = wrong until the attempts run out.

| Round | What it plays | Component `completed` |
|---|---|---|
| 01-RIGHT | S1 clip, S2 menu pick, hub S5 (clip ended) + S8, S11 jar heated, a first wrong check on S14, **reload** (all back, S14 pending); then right | true 1 |
| 01-WRONG | S14, S15 wrong | true 0 (no gate) |
| 01-CLIP | the S5 clip, real `<video>`, muted: play 4 s, pause | none expected; `played`, `paused` on 01-002 |
| 01-YT | the S1 YouTube clip, real player: play 7 s, pause | none expected; `played`, `paused` on 01-001 |
| 02-RIGHT | the game, 8 of 8 | true 1 |
| 02-K | round 17 right (tablet opened), round 18 wrong, **reload on S19** (verdicts back); the rest right = 7 of 8 | true 0.875 |
| 02-K1 | rounds 17, 18 wrong = 6 of 8 | **false** 0.75, end S25 |
| 03-RIGHT | S27 popups 0 + 2, S27 right, a pending S28 pick, **reload on S28** (popups, verdict, pick back) | true 1 |
| 03-K | S27 wrong (2 of 3) | true 0.667 |
| 03-STOP | S27, S28 wrong (1 of 3) | **false** 0.333, the component ends on **S29** (stop button shut after reload) |
| 04-RIGHT / 04-K / 04-K1 | 4, 3, 2 of 4 (S37 value boxes wrong in K, S37 + S38 in K1) | true 1 / true 0.75 / **false** 0.5 |
| 05-RIGHT | three steps open on S42, **reload** (3 steps, המשך shut) | true 1 |
| 05-K / 05-K1 | S45 wrong / S43 + S45 wrong | true 0.75 / **false** 0.5, ends on **S47** |
| 06-RIGHT | S51 right, S52 lab: bottle weighed (row 1 = 420), into the freezer, **reload** (lab back, המשך shut) | true 1 |
| 06-K / 06-K1 | S54 wrong / S51 + S53 wrong | true 0.75 / **false** 0.5, ends on **S55** |

The first 06-RIGHT run (`superseded/`) jumped to S52 without answering S51: the unit correctly sent 3 of 4 (true 0.75).
The round was fixed (`rounds-b/`, learner `…-1220b`) and passed. Not a unit finding.

An item `completed` carries all-of-its-questions (e.g. 05-001 / 06-001 false 0.75 in a K round) while the component
carries the gate — as in central-tendency-01 (published).

## Slow 4G (Chrome's preset, cache off)

| Round | First launch | Reload |
|---|---|---|
| 01 (a first wrong check on S14) | library in 4.8 s, cover dropped at 8.6 s | cover dropped at 10.1 s **on S14**, the screen identical, nothing re-sent |
| 02 (round 17 right, then S18) | library in 4.3 s, cover dropped at 7.7 s | cover dropped at 10.0 s **on S18**, identical, round 17's verdict back, nothing re-sent |

## MOE's checker — low

- low: 05 and 06 share the name "שאלת שיא" — by design (two versions of the peak question, both `order: 5`), as on
  partical-01.
