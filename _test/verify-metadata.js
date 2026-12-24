/* ═══════════════════ the code's catalogue maps against metadata/ — methodica-science-accum-mode-01 ═══════════════════
   NOT DEPLOYED. Static (jsdom only to evaluate questions.js), no page boot.  Written 2026-12-20 for this unit, on the
   pattern of the donors' verify-metadata.js (central-tendency-01, materials-climate-02).

   Per component (script.js + metadata/<component>.json + the page markup):
     a  ids: XAPI_COMP_ID = the metadata id; XAPI_METADATA_FILE = ../metadata/<component>.json?v=<the page's ?v=>
     b  SCREEN_TO_SUBCONTENT covers exactly the screens that exist in PART_CONFIG's range (markup sections + engine
        question screens; S44 is retired), names only catalogue items, every catalogue item, pages 1..k in order
     c  XAPI_QMAP: every catalogue question exactly once; the screen is an engine question in range; its item is the
        item SCREEN_TO_SUBCONTENT gives that screen
     d  type and SHAPE: the engine question can only produce what the catalogue type needs, and its key is the
        catalogue's key (by the rule 70-platform.js quizAnswerSpec uses - XAPI_DND box / token / group)
     e  gates: PART_PASS / XAPI_STOP equal the table below, WRITTEN BY HAND from the screen texts (never read from the page)
   And: _test/kata-patterns.json has exactly the catalogue's questions; metadata/ = Kata (metadata-from/) when present.

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/verify-metadata.js
*/
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JSDOM } = require('jsdom');
const ROOT = path.join(__dirname, '..');
const UNIT = 'methodica-science-accum-mode-01';
const COMPS = ['01', '02', '03', '04', '05', '06'];
const RETIRED = [44];
let pass = 0, fails = [];
const ok = (g, m, c, d) => { if (c) pass++; else fails.push('[' + g + '] ' + m + (d ? '  —  ' + d : '')); };
const eq = (g, m, a, b) => ok(g, m, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) + ' vs ' + JSON.stringify(b));
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* EXPECTED GATES - from the opening screens (CATALOGUE-MAP.md "Gates"); required questions only (17.12.2026 rule) */
const GATES = {
  '01': { pass: null, stop: null },
  '02': { pass: { sets: ['002/q1', '003/q1', '004/q1', '005/q1', '006/q1', '007/q1', '008/q1', '009/q1'], need: 7 }, stop: null },
  '03': { pass: { sets: ['001/q1', '002/q1', '003/q1'], need: 2 }, stop: 29 },
  '04': { pass: { sets: ['001/q1', '002/q1', '002/q2', '002/q3'], need: 3 }, stop: null },
  '05': { pass: { sets: ['001/q1', '001/q2', '001/q3', '001/q4'], need: 3 }, stop: 47 },
  '06': { pass: { sets: ['001/q1', '001/q2', '001/q3', '001/q4'], need: 3 }, stop: 55 },
};
const TYPES = { single: ['choice'], dropdown: ['matching', 'performance'], dnd: ['matching', 'sequencing'], 'value-input': ['performance'] };

/* the engine's question list and the model's pills (AM_TRANS) */
const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only' });
dom.window.eval(read('unit-js/questions.js') + '\n;window.__Q = QUESTIONS; window.__T = AM_TRANS;');
const QS = dom.window.__Q, TRANS = dom.window.__T.map(t => t[0]);
const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const allQ = new Set();
for (const c of COMPS) {
  const part = UNIT + '-' + c;
  const meta = JSON.parse(read('metadata/' + part + '.json'));
  const html = read(part + '/index.html');
  const sb = { window: {}, XAPI_ID_PREFIX: 'https://lomdot.education.gov.il/metodica/720active/science/accum-mode/01/' };
  vm.runInNewContext(read(part + '/script.js'), sb);
  const P = sb.window.PART_CONFIG, S2S = sb.SCREEN_TO_SUBCONTENT, QM = sb.XAPI_QMAP, DND = sb.XAPI_DND || {};
  const items = meta.subContent.map(i => i.id.replace(/\/$/, '').split('-').pop());
  const qOf = it => (meta.subContent[items.indexOf(it)] || {}).questions || [];

  /* a */
  eq(c, 'a: XAPI_COMP_ID = metadata id', sb.XAPI_COMP_ID, meta.id);
  const pv = (html.match(/script\.js\?v=(\d+)/) || [])[1];
  eq(c, 'a: XAPI_METADATA_FILE', sb.XAPI_METADATA_FILE, '../metadata/' + part + '.json?v=' + pv);

  /* b */
  const exist = [];
  for (let n = P.start; n <= P.end; n++) {
    if (RETIRED.includes(n)) continue;
    if (new RegExp('data-screen="' + n + '"').test(html) || QS.some(q => q.screen === n)) exist.push(n);
  }
  eq(c, 'b: SCREEN_TO_SUBCONTENT covers exactly the existing screens', Object.keys(S2S).map(Number).sort((a, b) => a - b), exist);
  const seenItems = [];
  Object.keys(S2S).map(Number).sort((a, b) => a - b).forEach(n => {
    const [it, pg] = S2S[n];
    ok(c, 'b: S' + n + ' names a catalogue item (' + it + ')', items.includes(it));
    const prev = seenItems.filter(x => x[0] === it).length;
    ok(c, 'b: S' + n + ' page ' + pg + ' follows ' + prev + ' of item ' + it, pg === prev + 1);
    seenItems.push([it, pg]);
  });
  eq(c, 'b: every catalogue item has screens, in order', [...new Set(seenItems.map(x => x[0]))], items);

  /* c */
  const mapped = [];
  Object.keys(QM).forEach(s => {
    const n = Number(s), [it, qk] = QM[s];
    ok(c, 'c: S' + n + ' is an engine question in range', QS.some(q => q.screen === n) && n >= P.start && n <= P.end);
    ok(c, 'c: S' + n + ' item ' + it + ' = its screen item', S2S[n] && S2S[n][0] === it, JSON.stringify(S2S[n]));
    mapped.push(it + '/' + qk);
  });
  const catQ = [];
  meta.subContent.forEach((i, k) => (i.questions || []).forEach(q => { const key = items[k] + '/' + q.questionId.replace(/\/$/, '').split('/').pop(); catQ.push(key); allQ.add(c + '-' + key); }));
  eq(c, 'c: XAPI_QMAP = the catalogue questions, each once', mapped.slice().sort(), catQ.slice().sort());
  QS.filter(q => q.screen >= P.start && q.screen <= P.end).forEach(q => ok(c, 'c: engine question S' + q.screen + ' is mapped', !!QM[q.screen]));

  /* d */
  Object.keys(QM).forEach(s => {
    const n = Number(s), [it, qk] = QM[s], q = QS.find(x => x.screen === n);
    const m = qOf(it).find(x => x.questionId.replace(/\/$/, '').endsWith('/' + qk));
    if (!q || !m) return ok(c, 'd: S' + n + ' found', false);
    const T = m.questionType, A = m.answers, CA = m.correctAnswers;
    ok(c, 'd: S' + n + ' ' + q.type + ' can give ' + T, (TYPES[q.type] || []).includes(T));
    const tag = 'd: S' + n + ' (' + it + '/' + qk + ' ' + T + ')';
    if (q.type === 'single') {
      const ids = q.options.length ? q.options.map(o => o.id) : TRANS;
      eq(c, tag + ' options = answers (count)', ids.length, A.length);
      if (q.options.length) eq(c, tag + ' option texts = answers', q.options.map(o => strip(o.html || o.label)), A);
      eq(c, tag + ' key', [A[ids.indexOf(q.correct)]], CA);
    } else if (q.type === 'dropdown' && T === 'matching') {
      eq(c, tag + ' one menu per source', q.blanks.length, A.source.length);
      q.blanks.forEach((b, i) => ok(c, tag + ' menu ' + i + ' pool within target', b.pool.every(v => A.target.includes(v)), b.pool.join('/')));
      eq(c, tag + ' key', q.blanks.map((b, i) => A.source[i] + '>' + b.correct).sort(), CA.map(x => x.source + '>' + x.target).sort());
    } else if (q.type === 'dropdown' && T === 'performance') {
      eq(c, tag + ' one menu per step, key', q.blanks.map(b => b.correct), CA.map(x => x.response));
    } else if (q.type === 'value-input') {
      eq(c, tag + ' box labels = stepIds', q.inputLabels, CA.map(x => x.stepId));
      eq(c, tag + ' keys = responses (the key text is what a right box sends)', q.correctInputs.map(String), CA.map(x => String(x.response)));
    } else if (q.type === 'dnd' && T === 'sequencing') {
      eq(c, tag + ' tokens = answers', q.tokens.map(strip), A);
      eq(c, tag + ' key in box order', q.zones.filter(z => z.correct != null).map(z => A[z.correct]), CA);
    } else if (q.type === 'dnd') {
      const mode = DND[n] || 'box', got = [];
      if (mode === 'box') {
        eq(c, tag + ' box: one keyed box per source', q.zones.filter(z => z.correct != null).length, A.source.length);
        eq(c, tag + ' box: one token per target', q.tokens.length, A.target.length);
        q.zones.forEach((z, i) => { if (z.correct != null) got.push(A.source[i] + '>' + A.target[z.correct]); });
      } else if (mode === 'token') {
        eq(c, tag + ' token: one token per source', q.tokens.length, A.source.length);
        eq(c, tag + ' token: one box per target', q.zones.length, A.target.length);
        q.zones.forEach((z, i) => got.push(A.source[z.correct] + '>' + A.target[i]));
      } else {
        eq(c, tag + ' group: one token per source', q.tokens.length, A.source.length);
        eq(c, tag + ' group: one column per target', (q.groups || []).length, A.target.length);
        (q.groups || []).forEach((g, gi) => g.want.forEach(t => got.push(A.source[t] + '>' + A.target[gi])));
      }
      eq(c, tag + ' key', got.sort(), CA.map(x => x.source + '>' + x.target).sort());
    }
  });

  /* e */
  const G = GATES[c], PP = sb.PART_PASS || null, ST = sb.XAPI_STOP || null;
  eq(c, 'e: PART_PASS', PP ? { sets: PP.sets.map(s => s.join('+')), need: PP.need } : null, G.pass);
  eq(c, 'e: XAPI_STOP at', ST ? ST.at : null, G.stop);
  if (ST) eq(c, 'e: XAPI_STOP judges the PART_PASS sets', [ST.sets === PP.sets, ST.need], [true, PP.need]);
  if (G.stop) ok(c, 'e: the stop screen is the last required question', QM[G.stop] && G.pass.sets[G.pass.sets.length - 1] === QM[G.stop].join('/'));
}

/* Kata's patterns and Kata's copy */
const pats = JSON.parse(read('_test/kata-patterns.json'));
eq('kata', 'kata-patterns.json = the catalogue questions', Object.keys(pats).sort(), [...allQ].sort());
Object.keys(pats).forEach(k => ok('kata', k + ': one pattern', Array.isArray(pats[k]) && pats[k].length === 1 && !!pats[k][0]));
if (fs.existsSync(path.join(ROOT, 'metadata-from'))) {
  const own = new Set(['correctXapiResponsesPattern', 'xapiInteractionComponents', 'createdAt', 'updatedAt', 'hostedContentRef', 'uniqueKey', 'status', 'manufacturer', 'title']);
  const norm = o => Array.isArray(o) ? o.map(norm) : (o && typeof o === 'object') ? Object.fromEntries(Object.keys(o).filter(k => !own.has(k)).sort().map(k => [k, norm(o[k])])) : o;
  for (const f of fs.readdirSync(path.join(ROOT, 'metadata')).filter(f => f.endsWith('.json'))) {
    const p2 = path.join(ROOT, 'metadata-from', f);
    if (!fs.existsSync(p2)) continue;
    eq('kata', f + ': metadata/ = Kata (outside Kata-owned fields)', norm(JSON.parse(read('metadata/' + f))), norm(JSON.parse(fs.readFileSync(p2, 'utf8'))));
  }
}

console.log('\nverify-metadata: ' + pass + ' passed, ' + fails.length + ' failed');
if (fails.length) { console.log('\nFAILURES:'); fails.forEach(f => console.log('  ' + f)); }
process.exit(fails.length ? 1 : 0);
