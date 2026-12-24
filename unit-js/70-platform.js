'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01 - platform glue (all six components, one engine: unit-js/quiz-engine.js).

   Written 2026-12-20 from methodica-math-central-tendency-01's component-01 glue (the same science quiz-engine,
   the same engine.js) and methodica-science-materials-climate-02's YouTube block. Answer shapes
   (docs-and-tools/CATALOGUE-MAP.md; the response layer, 20-xapi.js, builds Kata's string from the metadata):
     single      -> choice: the option's INDEX (S33, S39, S47, S51-S55; the game rounds S17-S23: the model's six
                    pills are the options, drawn in the stem in the catalogue's answers order)
     dropdown    -> matching: menu i = answers.source[i], the picked word = target · S24 -> performance steps
     dnd         -> matching, by XAPI_DND (script.js): 'box' = box z is source[z], the token is the target (S27, S46);
                    'token' = token i is source[i], box z is target[z] (S15); 'group' = token i is source[i], its
                    column is target[c] (S31, S36, S45) · S29 -> sequencing: the tokens in box order
     value-input -> S37 performance: a box the engine judges right (within q.tolerance) sends the KEY's text
                    (Kata's pattern says 100.0, the learner may type 99.9 or 100 - §6.3c rule 6); a wrong box sends
                    what was typed, trimmed
   Gates (CATALOGUE-MAP.md "Gates"): PART_PASS / XAPI_STOP in script.js; only the required questions are scored
   (17.12.2026 rule). Video: the two YouTube embeds (S1, S6) and the learner-played clips (S5, S8-S10, the game
   rounds) report played / paused on their item (guide §6.9). Component-wide: the S0 companion pick is kept for
   the whole unit (40-resume.js setUnitCharacter).

   Definition-only. Seams it reads (script.js): PART_CONFIG, SCREEN_TO_SUBCONTENT, XAPI_QMAP, XAPI_EVAL_ITEMS,
     XAPI_DND, PART_PASS, XAPI_STOP, XAPI_YT_ITEMS, XAPI_VIDEO_ITEMS.
   Resume (2026-12-20, phase 4): one state document per component; the engine questions as the donors keep them, this
   unit's hand-built screens in `mc` (captureHandBuilt below).
   ═══════════════════════════════════════════════════════════════════ */

var PART_FIRST = (window.PART_CONFIG && typeof window.PART_CONFIG.start === 'number') ? window.PART_CONFIG.start : 0;
var PART_LAST  = (window.PART_CONFIG && typeof window.PART_CONFIG.end === 'number') ? window.PART_CONFIG.end : TOTAL_SCREENS - 1;
var PART_PREV  = (window.PART_CONFIG && window.PART_CONFIG.prev) || null;

/* The screen whose forward click ends the component: always the last one in this unit. */
function partEndScreen() { return (typeof PART_END_SCREEN === 'number') ? PART_END_SCREEN : PART_LAST; }

/* No field ids to watch - initQuizFieldSaves() covers picking and typing instead (40-resume.js O-2 hook). */
var RESUME_INPUT_IDS = [];
var RESUME_TEXT_IDS  = [];

function _pq(n) { return QUESTIONS.find(function (x) { return x.screen === n; }) || null; }
/* An ENGINE question built on its own screen. */
function _eq(n) { var q = _pq(n); return (q && q.embedIn === undefined && document.getElementById('q' + n)) ? q : null; }
function _hostOf(n) {
  n = Number(n);
  var q = _pq(n);
  return (q && q.embedIn !== undefined) ? q.embedIn : n;
}
function _inPartN(n) { return inPart(_hostOf(n)); }
function _inPartQ(q) { return _inPartN(q.screen); }
/* The key the reporting layer follows a screen by: this unit has no sub screens and no scroll screens, so a
   screen is its own key. */
function xapiScreenKey(n) { return Number(n); }
function _partQuestions() { return QUESTIONS.filter(function (q) { return _inPartQ(q) && quizState[q.screen]; }); }
function _qmap(n) { return (typeof XAPI_QMAP !== 'undefined' && XAPI_QMAP[n]) || null; }

/* Every '<item>/<qKey>' this component answers; with scoredOnly, only the graded items' questions. */
function _partQKeys(scoredOnly) {
  var out = [];
  var map = (typeof XAPI_QMAP !== 'undefined') ? XAPI_QMAP : {};
  Object.keys(map).forEach(function (s) {
    if (scoredOnly && !_xapiIsEval(map[s][0])) return;
    [].concat(map[s][1]).forEach(function (qk) {
      var key = map[s][0] + '/' + qk;
      if (out.indexOf(key) === -1) out.push(key);
    });
  });
  return out;
}

/* ═══════════════════ Reporting call sites ═══════════════════ */

/* The numeric normaliser the response layer asks for (20-xapi.js xapiNumericResponse): the value as the
   grading reads it (quiz-engine.js quizNumValue). No numeric question here; kept for the layer's contract. */
function quizNum(t) {
  var x = (typeof quizNumValue === 'function') ? quizNumValue(t) : null;
  return x === null ? String(t == null ? '' : t).trim() : String(x);
}
function _optIndex(q, id) {
  var opts = q.options || [];
  for (var i = 0; i < opts.length; i++) if (opts[i].id === id) return i;
  /* the game rounds (S17-S23): the options are the model's six pills, drawn in the stem (questions.js
     amModelHTML) in AM_TRANS order = the catalogue's answers order */
  var dom = document.querySelectorAll('#q' + q.screen + ' .scq-opt[data-id]');
  for (var j = 0; j < dom.length; j++) if (dom[j].dataset.id === id) return j;
  return -1;
}
function _dndMode(n) { return (typeof XAPI_DND !== 'undefined' && XAPI_DND && XAPI_DND[n]) || 'box'; }
/* the column a box belongs to (q.groups[c].zones), -1 outside every column */
function _groupOf(q, z) {
  var gs = q.groups || [];
  for (var c = 0; c < gs.length; c++) if ((gs[c].zones || []).indexOf(z) !== -1) return c;
  return -1;
}

/* The typed spec xapiResponse() takes (20-xapi.js), never a string joined here. */
function quizAnswerSpec(q, st) {
  try {
    if (q.type === 'single') return { choices: st.selected ? [_optIndex(q, st.selected)] : [] };
    if (q.type === 'multi') return { choices: (st.selectedSet || []).map(function (id) { return _optIndex(q, id); }) };
    if (q.type === 'dropdown') {
      var vals = (st.selectedSet || []).slice();
      return { pairs: vals.map(function (v, i) { return { source: i, target: v }; }).filter(function (p) { return !!p.target; }),
               steps: vals.slice(),
               choices: vals.filter(function (v) { return !!v; }) };
    }
    if (q.type === 'dnd') {
      var drops = st.drops || {}, pairs = [], order = [], mode = _dndMode(q.screen);
      q.zones.forEach(function (_, z) {
        var t = drops[z];
        if (t === undefined || t === null) return;
        t = Number(t);
        order.push(t);
        if (mode === 'token') pairs.push({ source: t, target: z });
        else if (mode === 'group') { var c = _groupOf(q, z); if (c !== -1) pairs.push({ source: t, target: c }); }
        else pairs.push({ source: z, target: t });
      });
      return { pairs: pairs, order: order };
    }
    if (q.type === 'value-input') {
      /* S37: four boxes = one performance question, box i = step i (inputLabels = the catalogue stepIds). A box the
         engine judges right sends the key's own text (§6.3c rule 6, CATALOGUE-MAP.md), a wrong one what was typed. */
      var ins = document.querySelectorAll('#q' + q.screen + ' .vi-input'), keys = q.correctInputs || [];
      var steps = (q.inputLabels || keys).map(function (_, i) {
        var v = (st.selectedSet || [])[i];
        v = String(v != null && v !== '' ? v : (ins[i] ? ins[i].value : '')).trim();
        var ok = keys[i] != null && v !== '' && typeof quizSameValue === 'function' && quizSameValue(v, String(keys[i]), q.tolerance);
        return ok ? String(keys[i]) : v;
      });
      return (q.inputLabels || []).length > 1 ? { steps: steps } : { value: steps[0] };
    }
    return { text: JSON.stringify(st.selectedSet || st.selected || '') };
  } catch (e) { console.error('[xAPI] answer spec', q && q.screen, e); return { text: '' }; }
}

/* quizCheck(), after the verdict and BEFORE any marking, on every submit. isLast = correct || attempts
   exhausted. A question without an XAPI_QMAP entry reports nothing. */
function onQuizAnswered(screen, q, st, correct) {
  var m = _qmap(screen);
  if (!m) return;
  var isLast = correct || st.attempts >= q.maxAttempts;
  xapiAnswered(m[0], m[1], correct, isLast, quizAnswerSpec(q, st));
}
/* quizCheck()'s tail, after the last commitment on every path (§8.3, D-13). */
function onQuizCommitted(screen) {
  if (_restoring) return;
  flushResumeSave();
}
/* quizOpenHint(), after its done-guard: reported once per question (the hints ledger). */
function onQuizHint(screen) {
  var m = _qmap(screen);
  if (m) xapiRequestedHint(m[0], m[1]);
}

/* ── YouTube (01 S1, S6): played / paused on the item (guide §6.9) - materials-climate-02's block ──
   The embeds are static <iframe data-yt data-src> (engine.js gives them their src when the screen opens). ytArm()
   is called there, BEFORE the src is set: it adds enablejsapi=1 and the page's ORIGIN - never anything from
   location.href (§6.9.1: the launch URL carries the token) - so the player posts its state. One flag per embed:
   "a played is open". PLAYING sends `played` only while it is off, PAUSED sends `paused` only while it is on, ENDED
   closes it silently (§6.9.2). Leaving the screen reloads the embed (unit.js amYtLeave): the wrapper at the end of
   this file sends the open played's `paused` first. unit.js keeps its own S1 listener (the המשך gate). */
var YT_STATE = {};    // screen -> { open: bool, t: seconds }
function _ytScreen(f) { var s = f && f.closest ? f.closest('.screen') : null; return s ? Number(s.dataset.screen) : null; }
function _ytItem(n) { return (typeof XAPI_YT_ITEMS !== 'undefined' && XAPI_YT_ITEMS && XAPI_YT_ITEMS[n]) || null; }
function ytSrc(src) {
  var u = String(src || '');
  if (!/[?&]enablejsapi=1/.test(u)) u += (u.indexOf('?') === -1 ? '?' : '&') + 'enablejsapi=1';
  if (!/[?&]origin=/.test(u) && /^https?:$/.test(window.location.protocol)) u += '&origin=' + encodeURIComponent(window.location.origin);
  return u;
}
function _ytSend(verb, n) {
  var item = _ytItem(n), st = YT_STATE[n];
  if (!item || !st) return;
  if (!window.XAPI_USING_G || typeof sendStatement720 !== 'function') return;
  try { sendStatement720(verb, 'question', null, { time: st.t || 0, objectId: xapiItemId(item) }); } catch (e) { console.error('[xAPI] youtube', verb, e); }
}
/* the player's state: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued */
function ytOnState(n, state, time) {
  var st = YT_STATE[n] || (YT_STATE[n] = { open: false, t: 0 });
  if (typeof time === 'number' && isFinite(time)) st.t = time;
  if (state === 1) { if (st.open) return; st.open = true; _ytSend('played', n); }
  else if (state === 2) { if (!st.open) return; st.open = false; _ytSend('paused', n); }
  else if (state === 0) st.open = false;
}
function _ytListen(f) {
  var tries = 0;
  clearInterval(f._xapiListen);
  f._xapiListen = setInterval(function () {
    if (f._xapiHeard || ++tries > 25 || !f.getAttribute('src')) { clearInterval(f._xapiListen); return; }
    try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'yt' + _ytScreen(f), channel: 'widget' }), 'https://www.youtube-nocookie.com'); } catch (e) {}
  }, 400);
}
function ytArm(f) {
  if (!f || !f.hasAttribute || !f.hasAttribute('data-yt')) return;
  var n = _ytScreen(f);
  if (!_ytItem(n)) return;
  if (f.hasAttribute('data-src')) f.setAttribute('data-src', ytSrc(f.getAttribute('data-src')));
  if (f._xapiArmed) return;
  f._xapiArmed = true;
  f.addEventListener('load', function () { f._xapiHeard = false; _ytListen(f); });
}
function ytLeave(f) {
  var n = _ytScreen(f), st = YT_STATE[n];
  if (st && st.open) { st.open = false; _ytSend('paused', n); }
}
window.addEventListener('message', function (e) {
  if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin || '')) return;
  var frames = document.querySelectorAll('iframe[data-yt]'), f = null;
  for (var i = 0; i < frames.length; i++) if (frames[i].contentWindow === e.source) { f = frames[i]; break; }
  if (!f) return;
  var d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
  f._xapiHeard = true;
  var info = d && d.info;
  if (!info || typeof info !== 'object') return;
  var n = _ytScreen(f);
  if (!_ytItem(n)) return;
  if (typeof info.currentTime === 'number') (YT_STATE[n] || (YT_STATE[n] = { open: false, t: 0 })).t = info.currentTime;
  if (typeof info.playerState === 'number') ytOnState(n, info.playerState, info.currentTime);
});

/* ── The learner-played clips: <video data-xapi-report="<item>"> (20-xapi.js xapiWireVideos, guide §6.9.2) ──
   XAPI_VIDEO_ITEMS (script.js) names the screens; the attribute is set here, not in the producer's markup or
   templates. The game's round clips are built by unit.js amGameBuild (on the first game screen), so they are
   tagged and wired again right after it. Never a loop clip (the companions are loops and are not listed). */
function tagReportedVideos() {
  var m = (typeof XAPI_VIDEO_ITEMS !== 'undefined' && XAPI_VIDEO_ITEMS) ? XAPI_VIDEO_ITEMS : {};
  Object.keys(m).forEach(function (n) {
    var v = document.getElementById('s' + n + '-video');
    if (v && !v.loop && !v.hasAttribute('data-xapi-report')) v.setAttribute('data-xapi-report', m[n]);
  });
  if (typeof xapiWireVideos === 'function') { try { xapiWireVideos(); } catch (e) { console.error('[xAPI] wire videos', e); } }
}

/* An explicit result for every graded item's 'completed' (xapiItemResult, 20-xapi.js), from XAPI_Q_RESULTS:
   success = all its questions right, scaled = right / count. */
var XAPI_ITEM_RESULT = {};
Object.keys((typeof XAPI_EVAL_ITEMS !== 'undefined') ? XAPI_EVAL_ITEMS : {}).forEach(function (item) {
  XAPI_ITEM_RESULT[item] = function () {
    var keys = _partQKeys(true).filter(function (k) { return k.split('/')[0] === item; });
    var n = keys.filter(function (k) { return !!XAPI_Q_RESULTS[k]; }).length;
    return { success: keys.length > 0 && n === keys.length, score: { scaled: keys.length ? n / keys.length : 0 } };
  };
});

/* ═══════════════════ The end of the component ═══════════════════ */

/* The button whose click ends this component: the last screen's own המשך / סיימתי (every last screen here is a
   hand-built or story screen: S15 is the one engine question, its check turned המשך). */
function lastScreenButton() {
  var e = partEndScreen();
  if (_eq(e)) return document.getElementById('q' + e + '-check');
  return document.getElementById('s' + e + '-continue') ||
         document.querySelector('.screen[data-screen="' + e + '"] .btn-continue');
}

/* The component result, from XAPI_Q_RESULTS (the same truth the 'answered' statements carried). Unanswered
   questions count as not correct. A set is one required question (all its parts right).
   • PART_PASS: success = sets passed (of gateSets, when given) >= need; scaled = sets passed / sets - the sets are
     the REQUIRED questions only (03: S31-S33 are reported, never scored; 17.12.2026 rule).
   • no PART_PASS (01): success true with its score (right / its questions). */
function _setsPassed(sets) {
  return sets.filter(function (set) {
    return set.every(function (k) { return XAPI_Q_RESULTS[k] === true; });
  }).length;
}
function partResult() {
  var pass = (typeof PART_PASS !== 'undefined') ? PART_PASS : null;
  if (pass && pass.sets) {
    var gate = _setsPassed(pass.gateSets || pass.sets);
    return { success: gate >= pass.need, score: { scaled: _setsPassed(pass.sets) / pass.sets.length } };
  }
  var keys = _partQKeys(true);
  if (!keys.length) return { success: true };
  var n = keys.filter(function (k) { return !!XAPI_Q_RESULTS[k]; }).length;
  return { success: true, score: { scaled: n / keys.length } };
}

/* ── A mid-component stop (XAPI_STOP: 03 at S29, 04 at S39, 05 at S47, 06 at S55) ──
   Below the promised gate the forward click off the last required question ends the component there
   ('completed', success:false) and the screens after it are not shown. FAILS OPEN: every question of every set
   must have a recorded result before the verdict counts. */
function _stop() { return (typeof XAPI_STOP !== 'undefined' && XAPI_STOP) ? XAPI_STOP : null; }
function _stopFailed() {
  var s = _stop();
  if (!s || !s.sets) return false;
  var complete = s.sets.every(function (set) {
    return set.every(function (k) { return typeof XAPI_Q_RESULTS[k] === 'boolean'; });
  });
  if (!complete) return false;
  return _setsPassed(s.sets) < s.need;
}
function stopBlocks(n) { var s = _stop(); return !!s && n === s.at && inPart(n) && _stopFailed(); }
function stopButton() {
  var s = _stop();
  if (!s) return null;
  return document.getElementById('q' + s.at + '-check') || document.getElementById('s' + s.at + '-continue') ||
         document.querySelector('.screen[data-screen="' + s.at + '"] .btn-continue');
}

/* End the component HERE, on the stop screen. Idempotent (ledger-guarded); navigates nowhere. */
function endComponentAtStop() {
  var res = partResult();
  try { xapiEndComponent(res, stopButton()); } catch (e) { console.error('[xAPI] end at stop', e); }
  try { setUnitResult(partResultKey(), 'fail'); } catch (e) { console.error('[resume] result', e); }
  flushResumeSave();
}

function partResultKey() { return 'methodica_science_accum_mode_01_c' + currentPartSlug().slice(-2) + '_result'; }

/* engine.js goTo() calls this instead of hopping when n leaves [PART_FIRST, PART_LAST]. Forward off the end
   screen = the learner's last click: report the component, disable the button, record the verdict, flush -
   and navigate NOWHERE (the platform owns routing, §8.12). Only a DEV_NAV walkthrough (?dev=1 without
   ?registration) goes on to the next component. */
function partExit(dir, n) {
  if (_restoring) return;
  if (dir < 0) {
    if (DEV_NAV) goToPrevPart();
    return;
  }
  var e = partEndScreen();
  if (currentScreen !== e) return;
  /* an engine question on the end screen must be answered */
  if (_eq(e) && !(quizState[e] && quizState[e].done)) return;
  var res = partResult();
  try { xapiEndComponent(res, lastScreenButton()); } catch (err) { console.error('[xAPI] end component', err); }
  try { setUnitResult(partResultKey(), res.success ? 'pass' : 'fail'); } catch (err) { console.error('[resume] result', err); }
  flushResumeSave();
  if (DEV_NAV && window.PART_CONFIG && window.PART_CONFIG.next) goToNextPart();
}

/* ═══════════════════ Resume hooks ═══════════════════
   One state document per component (40-resume.js v6): where the learner is, the verdicts, every engine
   question's state (submitted AND pending, §8.8 rule 4) and the hand-built screens' state (`mc`). Resume is OFF
   until the resume phase (10-identity.js RESUME_ENABLED); these seams are already called by engine.js. */
var RESUME_Q_FIELDS = ['attempts', 'done', 'wasCorrect', 'hintUsed', 'selected', 'selectedSet', 'lastWrongSig', 'tgl', 'drops', 'dndHintDone'];

function _copy(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
function _pick(src, fields) {
  var o = {};
  fields.forEach(function (k) {
    if (src[k] === undefined) return;
    o[k] = (src[k] && typeof src[k] === 'object') ? _copy(src[k]) : src[k];
  });
  return o;
}

/* This component's payload. */
function capturePartPayload() {
  var qs = {};
  _partQuestions().forEach(function (q) { qs[q.screen] = _pick(quizState[q.screen], RESUME_Q_FIELDS); });
  var p = { currentScreen: currentScreen, qResults: _copy(XAPI_Q_RESULTS), q: qs };
  var mc = captureHandBuilt();
  if (Object.keys(mc).length) p.mc = mc;
  return p;
}

/* Refill an object in place - other files hold the reference. */
function _refill(target, src) {
  Object.keys(target).forEach(function (k) { delete target[k]; });
  Object.keys(src || {}).forEach(function (k) { target[k] = src[k]; });
}

/* Restores the variables. Idempotent - applyExecutionState runs it twice. */
function applyResumeVars(st) {
  if (!st) return;
  if (st.qResults && typeof st.qResults === 'object') {
    _refill(XAPI_Q_RESULTS, {});
    Object.keys(st.qResults).forEach(function (k) { XAPI_Q_RESULTS[k] = !!st.qResults[k]; });
  }
  var qs = st.q || {};
  Object.keys(qs).forEach(function (key) {
    var n = Number(key), q = _pq(n);
    if (!q || !_inPartQ(q) || !quizState[n]) return;
    var src = qs[key] || {};
    RESUME_Q_FIELDS.forEach(function (k) {
      if (src[k] === undefined) return;
      quizState[n][k] = (src[k] && typeof src[k] === 'object') ? _copy(src[k]) : src[k];
    });
  });
  applyHandBuilt((st.mc && typeof st.mc === 'object') ? st.mc : {});
}

/* Nothing here lives only in the DOM once the painters have run. */
function applyResumeDom(st) { /* intentionally empty - see restoreScreenUI */ }

/* The dispatch: an engine question on its own screen. Every painter repaints from state, never resets it,
   never reports, is idempotent and safe on a clean screen. */
function restoreScreenUI(n) {
  if (!_inPartN(n)) return;
  paintHandBuilt(n);
  var q = _eq(n);
  if (q) paintQuestion(n, q);
}

/* ── engine questions (materials-climate-02's painters via central-tendency-01, the same science quiz-engine:
   the Retry gate and its untouched-retry rule through quizSetCheck) ── */
function _hintBtn(n) { return document.getElementById('q' + n + '-hint'); }
function _retryTitle(q, partial) {
  return q.fb ? { title: partial ? (q.fb.retryPartial || FB_PARTIAL_RETRY) : q.fb.retry, body: partial ? '' : (q.fb.retryBody || '') } : null;
}
/* the answer the last wrong check was given: [selected, selectedSet, drops, tailValue] (quizAnswerSig) */
function _lastWrong(st) {
  try { var a = JSON.parse(st.lastWrongSig); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function _ddSelects(n) { return Array.prototype.slice.call(document.querySelectorAll('#q' + n + ' .dd-select')); }
function _ddSync(n) { _ddSelects(n).forEach(function (s) { try { quizDdSync(s); } catch (e) {} }); }

/* Put the learner's own answer back on the screen with no verdict marks: the state every marker
   of the engine starts from. */
function _paintAnswer(n, q, st) {
  var sec = document.getElementById('q' + n);
  sec.classList.remove('is-solved');
  var vals = st.selectedSet || [];
  if (q.type === 'single' || q.type === 'multi') {
    var picked = q.type === 'multi' ? vals : (st.selected ? [st.selected] : []);
    sec.querySelectorAll('.scq-opt').forEach(function (o) {
      o.classList.remove('selected', 'correct', 'wrong', 'locked');
      var on = picked.indexOf(o.dataset.id) !== -1;
      if (on) o.classList.add('selected');
      o.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  } else if (q.type === 'dropdown') {
    _ddSelects(n).forEach(function (s, i) {
      s.value = vals[i] || '';
      if (!vals[i]) s.selectedIndex = 0;
      s.classList.remove('wrong', 'correct');
      s.disabled = false;
    });
    try { quizFitSelects(n); } catch (e) {}
    _ddSync(n);
  } else if (q.type === 'value-input') {
    sec.querySelectorAll('.vi-input').forEach(function (inp, i) {
      inp.value = vals[i] != null ? vals[i] : '';
      inp.classList.remove('wrong', 'correct');
      inp.disabled = false;
    });
  } else if (q.type === 'dnd') {
    st.heldToken = null;
    q.zones.forEach(function (_, i) {
      var box = document.getElementById('q' + n + '-zone-' + i);
      if (box) box.classList.remove('mark-ok', 'mark-bad');
    });
    quizDndRender(n, q);
  }
}
function _hasAnswer(q, st) {
  if (q.type === 'single') return !!st.selected;
  if (q.type === 'dnd') return Object.keys(st.drops || {}).length > 0;
  return (st.selectedSet || []).some(function (v) { return !!v; });
}
function _answerReady(q, st) {
  var vals = st.selectedSet || [];
  if (q.type === 'single') return !!st.selected;
  if (q.type === 'multi') return vals.length > 0;
  if (q.type === 'dnd') return Object.keys(st.drops || {}).length >= (q.minDrops || q.zones.length);
  if (q.type === 'value-input') return vals.length >= (q.correctInputs || []).length && !vals.some(function (v) { return v === '' || v == null; });
  return vals.length >= q.blanks.length && !vals.some(function (v) { return !v; });
}

function _paintDone(n, q, st) {
  var hb = _hintBtn(n);
  if (hb) hb.style.display = 'none';
  if (st.wasCorrect) {
    quizMarkOutcome(n, q, true);
    quizShowFeedback(n, 'correct', q.fb && q.fb.correct);
  } else {
    var partial = quizIsPartial(q, st);
    quizMarkOutcome(n, q, false);
    var fb = q.fb ? Object.assign({}, q.fb.wrong) : null;
    if (fb && partial) fb.title = q.fb.finalPartial || FB_PARTIAL_FINAL;
    quizShowFeedback(n, 'wrong', fb);
    if (q.type === 'value-input' || q.type === 'dnd' || (q.type === 'dropdown' && q.answerToggle !== false)) quizAnswerToggleAdd(n, q);
    var tb = document.querySelector('#q' + n + '-feedbox .fb-answer-toggle');
    if (st.tgl === 'answer' && tb) { tb.click(); st.tgl = 'answer'; }
  }
  quizFinish(n);
  if (q.type === 'dropdown') _ddSync(n);
}

function _paintPending(n, q, st) {
  var sec = document.getElementById('q' + n);
  var check = document.getElementById('q' + n + '-check');
  if (check) navLabel(check, 'هل إجابتي صحيحة؟');
  quizHideFeedback(n);
  var untouched = false;
  if (st.attempts > 0) {
    var hb = _hintBtn(n);
    if (hb && q.hintPolicy === 'after-wrong') hb.style.visibility = 'visible';
    if (st.lastWrongSig) {
      var lw = _lastWrong(st), lwSel = lw[0], lwSet = Array.isArray(lw[1]) ? lw[1] : [];
      if (q.type === 'single') {
        if (!st.selected) {
          var w = lwSel ? sec.querySelector('.scq-opt[data-id="' + lwSel + '"]') : null;
          if (w) w.classList.add('wrong');
          quizShowFeedback(n, 'wrong', _retryTitle(q, false));
          untouched = true;
        }
      } else if (quizAnswerSig(st) === st.lastWrongSig) {
        var partial = quizIsPartial(q, st);
        quizMarkRetry(n, q);
        quizShowFeedback(n, 'wrong', _retryTitle(q, partial));
        untouched = true;
      } else if (q.type === 'dropdown') {
        st.retryVals = lwSet.slice();
        st.retryOk = lwSet.map(function (v, i) { return !!q.blanks[i] && v === q.blanks[i].correct; });
        _ddSelects(n).forEach(function (s, i) { s.classList.toggle('correct', !!st.retryOk[i] && s.value === st.retryVals[i]); });
      } else if (q.type === 'dnd') {
        var board = lw[2] || {}, drops = st.drops || {};
        q.zones.forEach(function (z, i) {
          var box = document.getElementById('q' + n + '-zone-' + i);
          if (box && board[i] !== undefined && drops[i] === board[i] && quizDndZoneOk(z, board[i])) box.classList.add('mark-ok');
        });
      }
    }
  }
  if (q.type === 'dropdown') _ddSync(n);
  quizSetCheck(n, untouched || !_answerReady(q, st));
}

function paintQuestion(n, q) {
  var st = quizState[n];
  if (!st || !document.getElementById('q' + n)) return;
  if (!st.done && !st.attempts && !_hasAnswer(q, st)) return;      // clean screen - leave untouched
  _paintAnswer(n, q, st);
  if (st.done) _paintDone(n, q, st);
  else _paintPending(n, q, st);
  try { quizStepperUpdate(n); } catch (e) {}
}

/* The hand-built screens' commitments (unit.js): a gate earned or a verdict given is flushed at once
   (§6.9.3, §8.3); anything else waits for the debounced save. */
function onUnitState(flush) {
  if (flush) flushResumeSave(); else scheduleResumeSave();
}

/* Every navigation repaints the target screen from state (engine.js goTo, after resetScreenState).
   Skipped while restoring - applyExecutionState paints explicitly. */
function repaintScreen(n) {
  if (_restoring) return;
  beginRepaint();
  try {
    restoreScreenUI(n);
    restoreEndedButton();
  } catch (e) { console.error('[resume] repaintScreen', e); }
  finally { endRepaint(); }
}

/* Replay a saved payload onto this component. */
function applyExecutionState(st, screenOverride) {
  if (!st) return;
  _restoring = true;
  var _origSend = window.sendStatement720;
  window.sendStatement720 = function () {};
  var _inRange = function (v) {
    return typeof v === 'number' && v >= PART_FIRST && v <= PART_LAST &&
           !!document.querySelector('.screen[data-screen="' + v + '"]');
  };
  try {
    applyResumeVars(st);
    var _n = _inRange(screenOverride) ? screenOverride
           : (_inRange(st.currentScreen) ? st.currentScreen : PART_FIRST);
    goTo(_n);
    applyResumeVars(st);
    applyResumeDom(st);
    restoreScreenUI(currentScreen);
    restoreEndedButton();
  } catch (e) {
    console.error('[resume] apply', e);
  } finally {
    window.sendStatement720 = _origSend;
    _restoring = false;
  }
  try { xapiSeedAnsweredFromResume(); } catch (e) {}
  xapiCurrentItem = null;
}

/* The S0 companion pick (unit.js selectOption) is the learner's for the whole unit: keep it in the unit-wide store
   too, so a later component (or another device) paints the same companion (40-resume.js adoptUnitCharacter). */
(function () {
  var f = window.selectOption;
  if (typeof f !== 'function') return;
  window.selectOption = function (cardEl) {
    var r = f.apply(this, arguments);
    try { if (cardEl && cardEl.dataset && cardEl.dataset.value && typeof setUnitCharacter === 'function') setUnitCharacter(cardEl.dataset.value); }
    catch (e) { console.error('[resume] companion', e); }
    return r;
  };
})();

/* ── The hand-built screens (unit.js; a gate is state, §8.8 rule 11) ──
     vid1    S1        the opening YouTube clip ended (amVidDone: המשך opens) - also kept by unit.js in sessionStorage
     menu    S2        the menu pick (AM_MENU.pick: המשך opens on a pick)
     hub     S4-S10    the model: popups visited, reminders shown, pills touched (AM_HUB: the third המשך advances anyway)
     clips   S5-S10, S13, the game rounds    a clip that ENDED opens its המשך (MU_VID[n])
     sim     S11, S12  each jar was heated once (AM_SIM[n].ran: המשך opens). The jar itself comes back COLD: its hot frame,
                       volume readout and particles are an animation, not state.
     game    S17-S25   each round's verdict and stage (AM_GAME.results: the fire, the bar, the end screen's count; .stage:
                       the tablet opened). results also follow from quizState; they are kept so the scene never disagrees.
     hs      S27       the landscape popups opened (AM_HS_OPEN[27]: the drag slots live inside them)
     steps   S42       how many of the five steps are shown (AM_STEPS.open: המשך opens at 5)
     lab     S52       where the bottle is, frozen or not, and each table row: open / settled (a settled row reads 420)
   Each object is refilled IN PLACE (unit.js holds the reference) and only for the screens of this component. The
   screens' own enter functions (resetScreenState, every goTo) repaint from these objects, so paintHandBuilt only adds
   what no enter function paints: the lab's settled values.
   Not saved, by design: the S0 pick of this visit (the companion itself is unit-wide), a jar's hot look, half-typed
   lab values, the narration position and "heard" marks (narration never gates), a popup or the hint card left open. */
function _inPartAny(list) { return list.some(function (n) { return inPart(n); }); }
function captureHandBuilt() {
  var mc = {};
  if (inPart(1) && amVidDone) mc.vid1 = true;
  if (inPart(2) && AM_MENU.pick) mc.menu = AM_MENU.pick;
  if (inPart(4)) mc.hub = { visited: _copy(AM_HUB.visited), nags: AM_HUB.nags, touched: !!AM_HUB.touched };
  var clips = {};
  Object.keys(MU_VID).forEach(function (n) { if (MU_VID[n] && inPart(Number(n))) clips[n] = true; });
  if (Object.keys(clips).length) mc.clips = clips;
  var sim = {};
  [11, 12].forEach(function (n) { if (inPart(n) && AM_SIM[n].ran) sim[n] = 1; });
  if (Object.keys(sim).length) mc.sim = sim;
  if (inPart(17)) mc.game = { results: _copy(AM_GAME.results), stage: _copy(AM_GAME.stage) };
  if (inPart(27) && AM_HS_OPEN[27]) mc.hs = _copy(AM_HS_OPEN[27]);
  if (inPart(42)) mc.steps = AM_STEPS.open;
  if (inPart(52)) mc.lab = { at: AM_LAB.at, frozen: !!AM_LAB.frozen, rows: AM_LAB.rows.map(function (r) { return { open: !!r.open, done: !!r.done }; }) };
  return mc;
}
function applyHandBuilt(mc) {
  if (mc.vid1 && inPart(1)) { amVidDone = true; try { sessionStorage.setItem('am-vid-done', '1'); } catch (e) {} }
  if (inPart(2) && typeof mc.menu === 'string') AM_MENU.pick = mc.menu;
  if (inPart(4) && mc.hub && typeof mc.hub === 'object') {
    _refill(AM_HUB.visited, mc.hub.visited || {});
    AM_HUB.nags = Number(mc.hub.nags) || 0;
    AM_HUB.touched = !!mc.hub.touched;
  }
  if (mc.clips) Object.keys(mc.clips).forEach(function (n) { if (inPart(Number(n))) MU_VID[n] = true; });
  if (mc.sim) [11, 12].forEach(function (n) { if (inPart(n) && mc.sim[n]) { AM_SIM[n].ran = true; AM_SIM[n].hot = false; AM_SIM[n].busy = false; } });
  if (inPart(17) && mc.game) {
    _refill(AM_GAME.results, {});
    Object.keys(mc.game.results || {}).forEach(function (n) { AM_GAME.results[n] = !!mc.game.results[n]; });
    _refill(AM_GAME.stage, mc.game.stage || {});
  }
  if (inPart(27) && mc.hs) AM_HS_OPEN[27] = _copy(mc.hs);
  if (inPart(42) && typeof mc.steps === 'number') AM_STEPS.open = Math.max(1, Math.min(5, mc.steps));
  if (inPart(52) && mc.lab) {
    if (['start', 'scale', 'freezer'].indexOf(mc.lab.at) !== -1) AM_LAB.at = mc.lab.at;
    AM_LAB.frozen = !!mc.lab.frozen; AM_LAB.busy = false;
    (mc.lab.rows || []).forEach(function (r, i) { if (AM_LAB.rows[i]) { AM_LAB.rows[i].open = !!r.open; AM_LAB.rows[i].done = !!r.done; } });
  }
}
function paintHandBuilt(n) {
  if (n !== 52 || !inPart(52)) return;
  /* a settled row reads 420 with its ✓, as amLabCheck left it; an open row comes back empty */
  AM_LAB.rows.forEach(function (r, i) {
    var inp = document.getElementById('s52-in-' + i) || (typeof amLabEl === 'function' ? amLabEl('in-' + i) : null);
    if (!inp) return;
    if (r.done) { inp.value = '420'; inp.classList.remove('mark-bad'); inp.classList.add('mark-ok'); }
  });
  try { amLabPaint(); } catch (e) {}
}

/* Pending answers are saved as they are made (O-2): a pick, a drop or a typed value arms the debounced
   save. Bubble phase on document, so the element's own handler has already updated its state. */
function initQuizFieldSaves() {
  var arm = function (e) {
    var t = e && e.target;
    if (t && t.closest && t.closest('.quiz-screen, .screen')) scheduleResumeSave();
  };
  document.addEventListener('input', arm);
  document.addEventListener('change', arm);
  document.addEventListener('click', arm);
  document.addEventListener('pointerup', arm);
}
function onCustomState() { scheduleResumeSave(); }

/* The part's own boot, called once from 90-boot.js (was engine.js's DOMContentLoaded block): build the
   question screens, scale, tag the reported clips, land. */
function partBoot() {
  if (typeof quizBuildScreens === 'function') quizBuildScreens();
  scaleApp();
  tagReportedVideos();
  /* NOT a hard goTo(0): goTo() treats n < PART_FIRST as leaving the component. */
  goTo(firstScreen());
}

/* unit.js functions are global declarations called by name from the markup or from each other through the
   window property, so wrapping the window property catches every call. */
function _wrapAfter(name, after) {
  var f = window[name];
  if (typeof f !== 'function') return;
  window[name] = function () {
    var r = f.apply(this, arguments);
    try { if (!_restoring && !resumeIsPainting()) after.apply(this, arguments); } catch (e) { console.error('[platform] ' + name, e); }
    return r;
  };
}
function _wrapBefore(name, before) {
  var f = window[name];
  if (typeof f !== 'function') return;
  window[name] = function () {
    try { before.apply(this, arguments); } catch (e) { console.error('[platform] ' + name, e); }
    return f.apply(this, arguments);
  };
}
/* The hand-built gates, flushed at once when earned (§8.3); a choice that gates nothing arms the debounced save. A gate set
   on a timer (a jar's run, the lab's freezing) is flushed when the timer has run. */
_wrapAfter('amVidOpen', function () { onUnitState(true); });
_wrapAfter('amMenuPick', function () { onUnitState(true); });
_wrapAfter('amHubOpen', function () { onUnitState(false); });
_wrapAfter('amHubNag', function () { onUnitState(false); });
_wrapAfter('muVidDone', function () { onUnitState(true); });
_wrapAfter('amSimRun', function (n, hot) { if (hot) setTimeout(function () { onUnitState(true); }, AM_SIM_MS + 60); });
_wrapAfter('amPhClose', function () { onUnitState(false); });
_wrapAfter('amHsOpen', function () { onUnitState(false); });
_wrapAfter('amStepOpen', function () { onUnitState(AM_STEPS.open >= 5); });
_wrapAfter('amLabMove', function () { onUnitState(false); });
_wrapAfter('amLabFreeze', function () { setTimeout(function () { onUnitState(true); }, 2300); });
_wrapAfter('amLabReset', function () { onUnitState(false); });
_wrapAfter('amLabCheck', function (i) { if (AM_LAB.rows[i] && AM_LAB.rows[i].done) onUnitState(true); });

/* the game's round clips exist once amGameBuild has run (02, on the first game screen) */
(function () {
  var f = window.amGameBuild;
  if (typeof f !== 'function') return;
  window.amGameBuild = function () { var r = f.apply(this, arguments); try { tagReportedVideos(); } catch (e) { console.error('[xAPI] game clips', e); } return r; };
})();
/* leaving a YouTube screen reloads the embed (unit.js amYtLeave): close an open `played` first */
_wrapBefore('amYtLeave', function (n) {
  document.querySelectorAll('[data-screen="' + n + '"] iframe[data-yt]').forEach(function (f) { ytLeave(f); });
});
