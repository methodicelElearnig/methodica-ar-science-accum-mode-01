/* In-page helpers for a manual browser pass with the stand-in library - a TOOL, not a suite.
 * methodica-science-accum-mode-01 (2026-12-20, from central-tendency-01): __ans answers the game rounds through the
 * model's pills (the options live in the stem), drops only on boxes that have a key (the column boards carry empty
 * boxes), and answers a wrong value-input with 999; the trace strips this unit's slug.
 * methodica-math-central-tendency-01 (2026-12-14, from func-algebric-03): __expected also builds true-false keys; the
 * trace strips this unit's slug. Both engines (01 science, 02-07 rv2) answer through the same engine functions.
 * methodica-math-func-algebric-03 (2026-12-13, from materials-climate-02): __ans also answers dropdowns and value
 * inputs; __run(plans) walks the component by goTo (no button gates), answering every question it meets;
 * __expected() builds the pattern Kata will compute from metadata/ (choice = the right text(s) in answers order,
 * matching = source[.]target in correctAnswers order, performance = stepId[.]response, numeric = the first key),
 * and __compareMeta() holds every right `answered` against it.
 * Open a component with  ?slxapi=1&registration=X&xapiLib=../_test/xapi-720-l.js  and load this file:
 *
 *   await new Promise(r => { const s = document.createElement('script'); s.src = '../_test/smoke.js'; s.onload = r; document.head.appendChild(s); });
 *   await __walk({ 11: 'RR', 12: 'WW' })      // per question screen: R = a right answer, W = a wrong one, per attempt
 *   __trace()                                  // the statements, one short line each
 *
 * __walk goes forward from the current screen to the component's end, answering every question it meets
 * (default 'R'), filling the free text, flipping the cards, drawing the S4 lines and scrolling S13 to its end.
 */
(function () {
  'use strict';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const Q = n => QUESTIONS.find(x => x.screen === n);

  window.__ans = function (n, right) {
    const q = Q(n), sec = document.getElementById('q' + n);
    if (q.type === 'single') {
      const id = right ? q.correct : [...sec.querySelectorAll('.scq-opt[data-id]')].map(e => e.dataset.id).find(i => i !== q.correct);
      quizSelect(n, sec.querySelector('[data-id="' + id + '"]'));
    } else if (q.type === 'multi') {
      const ids = [...sec.querySelectorAll('[data-id]')].map(e => e.dataset.id);
      const want = right ? q.correctSet : [ids.find(i => !q.correctSet.includes(i))];
      sec.querySelectorAll('[data-id].selected').forEach(e => quizSelect(n, e));
      want.forEach(id => { const e = sec.querySelector('[data-id="' + id + '"]'); if (!e.classList.contains('selected')) quizSelect(n, e); });
    } else if (q.type === 'dnd') {
      const keyed = q.zones.map((z, i) => [z, i]).filter(([z]) => z.correct != null);
      keyed.forEach(([z, i], k) => { const t = right ? z.correct : keyed[(k + 1) % keyed.length][0].correct; quizDndPick(n, t); quizDndDrop(n, i); });
    } else if (q.type === 'dropdown') {
      sec.querySelectorAll('.dd-select').forEach((sel, i) => {
        const key = q.blanks[i].correct;
        const val = right ? key : [...sel.options].map(o => o.value).find(v => v && v !== key);
        sel.value = val;
      });
      quizDropdownChange(n);
    } else if (q.type === 'value-input') {
      sec.querySelectorAll('.vi-input').forEach((inp, i) => { inp.value = right ? String(q.correctInputs[i]) : '999'; });
      quizInputChange(n);
    } else if (q.type === 'statement') {
      sec.querySelectorAll('.stmt-row').forEach((r, i) => {
        const want = String(q.statements[i].correct);   /* 01's keys are booleans, data-val a string */
        quizStatementPick(n, i, [...r.querySelectorAll('.stmt-pill')].find(p => right ? p.dataset.val === want : p.dataset.val !== want));
      });
    }
    if (q.embedIn !== undefined) cmEmbedCheck(n); else quizCheck(n);
  };

  window.__fwd = async function () {
    const b = [...document.querySelectorAll('.screen.active .btn-continue, .screen.active .quiz-check')]
      .find(x => x.offsetParent && !x.disabled && !x.closest('.cm-embed'));
    if (!b) return 'NO-FWD@' + currentScreen;
    const from = currentScreen;
    b.click(); await sleep(450);
    return currentScreen === from ? 'STAY@' + from : currentScreen;
  };

  async function answer(n, plan) {
    const st = quizState[n];
    for (const ch of (plan || 'R')) { if (st.done) break; window.__ans(n, ch === 'R'); await sleep(450); }
    if (!st.done) { window.__ans(n, true); await sleep(450); }
  }

  window.__walk = async function (plans) {
    plans = plans || {};
    const log = [];
    for (let guard = 0; guard < 40; guard++) {
      const n = currentScreen;
      const box = document.getElementById('s' + n + '-answer');
      if (box && !box.value) { box.value = 'תשובה לבדיקה'; box.dispatchEvent(new Event('input', { bubbles: true })); if (typeof m2HookGate === 'function') m2HookGate(n); }
      if (n === 3) { document.querySelectorAll('#s3 .frc-card').forEach(c => { if (!c.classList.contains('is-flipped')) c.click(); }); await sleep(200); }
      if (n === 4 && !m2Lines.done) {
        const right = (plans[4] || 'R') === 'R';
        M2_LINES_KEY.forEach((k, i) => {
          const t = (right || i !== 3) ? k : (k === 'ada' ? 'mit' : 'ada');
          document.querySelector('#s4 .m2-li[data-i="' + i + '"]').click();
          document.querySelector('#s4 .m2-lt[data-t="' + t + '"]').click();
        });
        await sleep(200); document.getElementById('s4-check').click(); await sleep(400);
      }
      if (Q(n) && Q(n).embedIn === undefined && document.getElementById('q' + n)) await answer(n, plans[n]);
      for (const q of QUESTIONS.filter(x => x.embedIn === n)) await answer(q.screen, plans[q.screen]);
      const sc = document.getElementById('s' + n + '-scroll');
      if (sc) { sc.scrollTop = sc.scrollHeight; sc.dispatchEvent(new Event('scroll')); await sleep(500); }
      const r = await window.__fwd();
      log.push(r);
      if (typeof r === 'string') break;
    }
    return log;
  };

  /* every right `answered` of this run against Kata's pattern (_test/kata-patterns.json): [key, 'MATCH' | the two strings] */
  window.__compare = async function () {
    const pats = await (await fetch('../_test/kata-patterns.json?cb=' + Date.now())).json();
    const comp = XAPI_COMP_SLUG.slice(-2);
    return __stmts().filter(s => /^answered/.test(s.verb) && s.result && s.result.success).map(s => {
      const p = String(s.opts.questionId).replace(/\/$/, '').split('/');
      const key = comp + '-' + p[p.length - 2].slice(-3) + '/' + p[p.length - 1];
      const want = pats[key] || [];
      return want.includes(s.result.response) ? [key, 'MATCH'] : [key, 'DIFF', s.result.response, want[0]];
    });
  };

  window.__run = async function (plans) {
    plans = plans || {};
    const P = window.PART_CONFIG;
    for (let n = Math.max(currentScreen, P.start); n <= P.end; n++) {
      if (!document.querySelector('.screen[data-screen="' + n + '"]')) continue;   /* a retired number (05: S44) */
      if (n !== currentScreen) { goTo(n); await sleep(300); }
      if (currentScreen !== n) return 'STOPPED@' + currentScreen;   /* XAPI_STOP ended the component */
      if (Q(n) && Q(n).embedIn === undefined && document.getElementById('q' + n)) await answer(n, plans[n]);
      for (const q of QUESTIONS.filter(x => x.embedIn === n)) await answer(q.screen, plans[q.screen]);
    }
    goTo(P.end + 1); await sleep(300);
    return 'END@' + currentScreen;
  };

  window.__expected = function (item, qKey) {
    const m = xapiQMeta(item, qKey), ca = m.correctAnswers || [], L = '[,]', D = '[.]';
    if (m.questionType === 'choice') return (m.answers || []).filter(a => ca.includes(a)).join(L);
    if (m.questionType === 'matching') return ca.map(c => c.source + D + c.target).join(L);
    if (m.questionType === 'performance') return ca.map(c => c.stepId + D + c.response).join(L);
    if (m.questionType === 'numeric') return String(ca[0]);
    if (m.questionType === 'true-false') return String(ca[0]);
    return null;
  };
  window.__compareMeta = function () {
    return __stmts().filter(s => /^answered/.test(s.verb) && s.result && s.result.success).map(s => {
      const p = String(s.opts.questionId).replace(/\/$/, '').split('/');
      const item = p[p.length - 2].slice(-3), qk = p[p.length - 1];
      const want = __expected(item, qk);
      return want === s.result.response ? [item + '/' + qk, 'MATCH'] : [item + '/' + qk, 'DIFF', s.result.response, want];
    });
  };

  window.__trace = function () {
    return __stmts().map(s => [
      s.verb,
      String((s.opts && (s.opts.objectId || s.opts.questionId)) || '').replace(/\/$/, '').split('/').slice(-1)[0].replace(/^methodica-science-accum-mode-01-/, ''),
      s.result ? JSON.stringify({ s: s.result.success, sc: s.result.score && s.result.score.scaled, r: s.result.response }) : ''
    ].join(' '));
  };
})();
