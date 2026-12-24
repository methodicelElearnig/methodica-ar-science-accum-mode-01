/* ═══════════════════ negative tests — methodica-science-accum-mode-01 ═══════════════════
   NOT DEPLOYED. Each mutation breaks ONE thing in the real source; the suite named beside it must then FAIL (exit code
   not 0). A suite that still passes is reported here as a hole. Every file is restored, also when a run throws. Do not
   run it with uncommitted work in the mutated files open in an editor.
   Runner from methodica-math-central-tendency-01/_test/mutations.js (2026-12-20); the list is this unit's.

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/mutations.js [filter]
*/
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const BASE = path.join(__dirname, '..');
const U = 'methodica-science-accum-mode-01';
const FILTER = process.argv[2] || '';
const RPT = 'verify-report.js', META = 'verify-metadata.js', RES = 'resume-walk.js', WG = 'write-guard.js', VA = 'verify-assets.js';
const P = 'unit-js/70-platform.js', E = 'unit-js/quiz-engine.js', EN = 'unit-js/engine.js', Q = 'unit-js/questions.js';
const S = (c) => U + '-' + c + '/script.js', H = (c) => U + '-' + c + '/index.html';

/* [name, file, find (string, once), replace, suite, suite argument] */
const M = [
  /* ── reporting ── */
  ['the answered hook taken out', E, 'try { onQuizAnswered(screen, q, st, correct); }', 'try { /* gone */ }', RPT, '01'],
  ['the hint hook taken out', E, 'try { onQuizHint(screen); }', 'try { /* gone */ }', RPT, '01'],
  ['a choice reported one option off', P, "if (q.type === 'single') return { choices: st.selected ? [_optIndex(q, st.selected)] : [] };", "if (q.type === 'single') return { choices: st.selected ? [_optIndex(q, st.selected) + 1] : [] };", RPT, '06'],
  ['a box board reported token-first', P, '        else pairs.push({ source: z, target: t });', '        else pairs.push({ source: t, target: z });', RPT, '03'],
  ['S15 read as a box board', S('01'), "var XAPI_DND = { 15: 'token' };", 'var XAPI_DND = {};', META, ''],
  ['S31 read as a box board', S('03'), "var XAPI_DND = { 31: 'group' };", 'var XAPI_DND = {};', RPT, '03'],
  ['S37 sends what was typed', P, '        return ok ? String(keys[i]) : v;', '        return v;', RPT, '04'],
  ['01 S13 in item 003', S('01'), "  13: ['004', 1],", "  13: ['003', 3],", META, ''],
  ['04 S37 / S38 question keys swapped', S('04'), "  37: ['002', 'q1'],", "  37: ['002', 'q2'],", META, ''],
  ['the S1 embed reported on item 002', S('01'), "var XAPI_YT_ITEMS = { 1: '001', 6: '002' };", "var XAPI_YT_ITEMS = { 1: '002', 6: '002' };", RPT, '01'],
  ['the S5 clip not reported', S('01'), "var XAPI_VIDEO_ITEMS = { 5: '002', 8: '002',", "var XAPI_VIDEO_ITEMS = { 8: '002',", RPT, '01'],
  ['the game clips never tagged', P, '  window.amGameBuild = function () { var r = f.apply(this, arguments); try { tagReportedVideos(); }', '  window.amGameBuild = function () { var r = f.apply(this, arguments); try { }', RPT, '02'],
  /* ── gates ── */
  ['02 passes at 6 of 8', S('02'), "['009/q1']], need: 7 };", "['009/q1']], need: 6 };", RPT, '02'],
  ['03 has no stop', S('03'), 'var XAPI_STOP = { at: 29, sets: PART_PASS.sets, need: PART_PASS.need };', 'var XAPI_STOP = null;', RPT, '03'],
  ['03 scores the harder questions too', S('03'), "var PART_PASS = { sets: [['001/q1'], ['002/q1'], ['003/q1']], need: 2 };", "var PART_PASS = { sets: [['001/q1'], ['002/q1'], ['003/q1'], ['004/q1'], ['005/q1'], ['005/q2']], need: 2 };", RPT, '03'],
  ['04 needs all 4', S('04'), "['002/q3']], need: 3 };", "['002/q3']], need: 4 };", META, ''],
  ['05 stops one screen late', S('05'), 'var XAPI_STOP = { at: 47,', 'var XAPI_STOP = { at: 48,', RPT, '05'],
  ['06 passes at 2 of 4', S('06'), "['001/q4']], need: 3 };", "['001/q4']], need: 2 };", RPT, '06'],
  /* ── resume ── */
  ['resume off', 'unit-js/10-identity.js', 'var RESUME_ENABLED = true;', 'var RESUME_ENABLED = false;', RES, '01'],
  ['the menu pick not restored', P, "  if (inPart(2) && typeof mc.menu === 'string') AM_MENU.pick = mc.menu;", '', RES, '01'],
  ['the game verdicts not restored', P, '    Object.keys(mc.game.results || {}).forEach(function (n) { AM_GAME.results[n] = !!mc.game.results[n]; });', '', RES, '02'],
  ['the S27 popups not restored', P, '  if (inPart(27) && mc.hs) AM_HS_OPEN[27] = _copy(mc.hs);', '', RES, '03'],
  ['the steps not restored', P, "  if (inPart(42) && typeof mc.steps === 'number') AM_STEPS.open = Math.max(1, Math.min(5, mc.steps));", '', RES, '05'],
  ['a settled lab row not repainted', P, "    if (r.done) { inp.value = '420'; inp.classList.remove('mark-bad'); inp.classList.add('mark-ok'); }", '', RES, '06'],
  ['the end button reopens after a resume', P, '    restoreScreenUI(currentScreen);\n    restoreEndedButton();\n  } catch (e) {\n    console.error(\'[resume] apply\', e);', '    restoreScreenUI(currentScreen);\n  } catch (e) {\n    console.error(\'[resume] apply\', e);', RES, '03'],
  ['a write before the restore', 'unit-js/40-resume.js', null, null, WG, ''],
  /* ── boot ── */
  ['the boot net no longer waits for a restore', H('03'), "  if (/[?&]registration=/.test(location.search)) window.__resumeInFlight = true;\n", '', WG, ''],
  ['the amPhoto template eager again', Q, '`<img loading="lazy" class="pm-photo"', '`<img class="pm-photo"', WG, ''],
  ['a frame gets the launch address', P, "u += '&origin=' + encodeURIComponent(window.location.origin);", "u += '&origin=' + encodeURIComponent(window.location.href);", WG, ''],
  ['engine.js no longer gives a frame its src', EN, "    f.setAttribute('src', f.getAttribute('data-src'));\n    f.removeAttribute('data-src');", '    /* gone */', WG, ''],
  ['a second ?v= on one page', H('05'), '<script src="../unit-js/90-boot.js?v=2026122203">', '<script src="../unit-js/90-boot.js?v=2026122204">', VA, ''],
];

function once(src, find, file) {
  const n = src.split(find).length - 1;
  if (n !== 1) throw new Error('"' + find.slice(0, 50) + '" occurs ' + n + 'x in ' + file);
}
function mutate(name, file, find, repl) {
  const p = path.join(BASE, file);
  const src = fs.readFileSync(p, 'utf8');
  let out;
  if (name === 'a write before the restore') {
    /* scheduleResumeSave loses its _resumeReady guard */
    const f = 'function scheduleResumeSave() {\n  if (!RESUME_ENABLED || !_resumeReady || _restoring || _resumeReadFailed) return;';
    once(src, f, file);
    out = src.replace(f, 'function scheduleResumeSave() {\n  if (!RESUME_ENABLED || _restoring || _resumeReadFailed) return;');
  } else {
    once(src, find, file);
    out = src.replace(find, repl);
  }
  fs.writeFileSync(p, out);
  return () => fs.writeFileSync(p, src);
}

let holes = 0, ran = 0;
for (const [name, file, find, repl, suite, arg] of M) {
  if (FILTER && name.indexOf(FILTER) === -1 && suite.indexOf(FILTER) === -1) continue;
  let restore = null, verdict;
  try {
    restore = mutate(name, file, find, repl);
    const r = spawnSync(process.execPath, [path.join(__dirname, suite)].concat(arg ? [arg] : []), { cwd: BASE, env: process.env, encoding: 'utf8', timeout: 600000 });
    const m = /(\d+)(?: passed,|\/\d+ checks passed —) (\d+)(?: failed| FAILED)?/.exec(r.stdout || '');
    verdict = (r.status !== 0 && m) ? 'caught (' + m[2] + ' failed)' : (r.status !== 0 ? 'caught (the suite crashed: exit ' + r.status + ')' : 'NOT CAUGHT');
  } catch (e) {
    verdict = 'NOT RUN: ' + e.message;
  } finally {
    if (restore) restore();
  }
  ran++;
  if (!/^caught/.test(verdict)) holes++;
  console.log((/^caught/.test(verdict) ? '  ok   ' : '  HOLE ') + name + '  ->  ' + suite + (arg ? ' ' + arg : '') + ': ' + verdict);
}
console.log('\nmutations: ' + (ran - holes) + ' caught, ' + holes + ' not caught, of ' + ran);
process.exitCode = holes ? 1 : 0;
