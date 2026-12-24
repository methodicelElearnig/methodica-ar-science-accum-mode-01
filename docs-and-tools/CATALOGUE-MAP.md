# Catalogue map — screens, items, questions

Source: `metadata/*.json` as supplied 15.12.2026 (6 components, 23 items, 28 questions). The same map will live in each
component's `script.js` (`SCREEN_TO_SUBCONTENT`, `XAPI_QMAP`); `_test/verify-metadata.js` holds the two together.
Every question is an engine question (`unit-js/questions.js`); no sub screens, no embedded questions.

| Comp | Item | Screens | Question: screen, engine type → catalogue type | Response (§6.3c, built from the catalogue by index) |
|---|---|---|---|---|
| 01 | 001 | 0-3 | none (S0 companion, S1 YouTube: `played` / `paused`, S2 menu pick: no feedback, no key → nothing sent) | |
| 01 | 002 | 4-10 | none (S5, S7-S10 clips; S6 YouTube: `played` / `paused`) | |
| 01 | 003 | 11, 12 | none (the two jar experiments) | |
| 01 | 004 | 13, 14 | S14, dropdown (8 menus) → matching | menu i = `source[i]`, the picked word = `target` text |
| 01 | 005 | 15 | S15, dnd (3 tokens, 3 boxes) → matching | token i = `source[i]`; box z = `target[z]` |
| 02 | 001 | 16 | none (the game's launch) | |
| 02 | 002-008 | 17-23, one each | S17-S23, single on the model's six pills → choice | pill id → `answers` text (`AM_TRANS` order = `answers` order) |
| 02 | 009 | 24, 25 | S24, dropdown (2 menus) → **performance** | step i = `correctAnswers[i].stepId` (מסת הגוף / נפח הגוף), the picked word |
| 03 | 001 | 26, 27 | S27, dnd on the landscape (6 boxes, reusable tokens) → matching | box z = `source[z]`; token = `target` (token order = `target` order) |
| 03 | 002 | 28 | S28, dropdown (4 menus) → matching | menu i = `source[i]` |
| 03 | 003 | 29 | S29, dnd (5 tokens, 3 numbered boxes) → sequencing | the tokens in box order, joined `[,]` |
| 03 | 004 | 30, 31 | S31, dnd in two columns (חימום / קירור) → matching | token i = `source[i]`; column = `target[0 / 1]` |
| 03 | 005 | 32, 33 | q1 S32, dropdown (2 menus) → matching · q2 S33, single → choice | |
| 04 | 001 | 34-36 | S36, dnd in three columns (גז / נוזל / מוצק) → matching | token i = `source[i]` (the screen adds the transition temperature to each card); column = `target[0-2]` |
| 04 | 002 | 37-39 | q1 S37, four number boxes (tolerance 0.1) → **performance** · q2 S38, dropdown (3) → matching · q3 S39, single → choice | q1: step i = `inputLabels[i]` = `correctAnswers[i].stepId` |
| 05 | 001 | 40-43, 45-48 (S44 retired by the producer 13.12) | q1 S43, dropdown (3) → matching · q2 S45, dnd in two columns → matching · q3 S46, dnd cloze (2 boxes) → matching · q4 S47, single → choice | q2: column = `target[0 / 1]`; q3: box z = `source[z]`, token = `target` |
| 06 | 001 | 49-56 | q1 S51, q2 S53, q3 S54, q4 S55: single → choice | |

**Checked 20.12.2026** against `questions.js`: every answer key and every option / menu / token / box / column order
equals the catalogue's. S36's cards show more text than the catalogue's `source` (the transition temperature after
the "?"): the response uses the catalogue text by index, never the card's.

**S37, a value accepted within 0.1 (proposal, waits for Vadim's word).** The screen accepts 99.9 or `100` for the key
`100.0`; Kata's pattern carries the key's text. No sibling has a tolerance question. Proposed, by §6.3c rule 6
("numbers in Kata's format"): a box the engine judges right sends the key's own text (`100.0`), so a right answer
always matches Kata; a wrong box sends what was typed (trimmed). The alternative (always as typed) makes MOE's runbook
check flag right answers like `99.9`.

## Gates (screen texts; required questions only, 17.12.2026 rule)

| Comp | Screen text | Required / gate | Below the gate |
|---|---|---|---|
| 01 | none | S14, S15: none (`success: true`) | |
| 02 | S16 "לענות נכון על 7 סיבובים לפחות" | 8 questions (S17-S24), 7 right | S25 (the end screen, already the last) sends `completed` success:false |
| 03 | S26 "3 שאלות ... ענו נכון על 2 שאלות כדי להתקדם" | S27, S28, S29: 2 of 3; S31-S33 reported, never scored | `completed` success:false on S29; S30 ("עוד 2 תרגילים") is not shown |
| 04 | S34 "2 שאלות מתקדמות", no promise | S36-S39: 60 % rule → 3 of 4 | `completed` success:false on S39 |
| 05 | S40 "יש בה 4 סעיפים. עליכם להצליח ב-3 לפחות" | S43, S45, S46, S47: 3 of 4 | `completed` success:false on S47; S48 not shown |
| 06 | S49 same text | S51, S53, S54, S55: 3 of 4 | `completed` success:false on S55; S56 not shown |

A question counts as right when it ends right on any attempt (the engine's verdict), as in every sibling.
