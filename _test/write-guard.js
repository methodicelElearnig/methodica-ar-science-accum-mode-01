/* ═══════════════════ write-guard + leave save — methodica-science-accum-mode-01 ═══════════════════
   Copied from methodica-math-central-tendency-01/_test/write-guard.js (2026-12-20); changed: one engine tree, and the C4
   sample screens are this unit's (01: the S5 clip, the S11 jar pictures, the S1 YouTube embed; 02: the S25 end pictures).
   --- the donor's note:
   Copied from methodica-math-func-algebric-03/_test/write-guard.js (2026-12-14); changed: the template checks read
   BOTH engine trees (unit-js/ and unit-js/math/), and the C4 sample screens are this unit's (01: the S9 clip and
   the S3 pictures; 02: the S20 photo built by a template and the S23 applet built into a hidden screen).
   Func-algebric-03's note: copied from methodica-science-materials-climate-02/_test/write-guard.js (2026-12-13).
   NOT DEPLOYED. Dev tooling only.

   No write before the restore, and the leave save through xapi-720-l.js
   (Documentation/reporting-and-resume/BOOT-AND-RESUME-HARDENING-2026-11-03.md §2.1-2.3, §2.6, §2.10;
   KNOWN-ISSUE-drain-overwrites-payload.md). The checks of §2.6, on this unit's harness:
   a-j  a saved document on screen 2 → a character pick + navigation before stage B writes nothing; the
        drain writes the document AS READ; the restore lands on 2; the debounced document (held by
        reference) still says 2; markSent before stage B marks in memory only; a failed read (not a 404)
        closes every write until a read succeeds; a 404 is a fresh document.
   k-l  the source shape of 40-resume.js / 50-loader.js.
   m-p  every part: the net raises __resumeInFlight itself (only with a registration) and keeps 800 /
        6000 (the science family's ceiling); the two preloads equal the loader's URLs (letter included); preconnect to Kata; raster
        images off the landing screen lazy.
   s-t  the leave save: the shape, and flushResumeSaveOnLeave through saveState720OnLeave on -l and
        through saveState720 on -k (no such function — the rollback path).
   The first check of each group fails on the code before 2026-11-10.

   Also C4: no clip or embed off a landing screen carries an inline src (markup and script templates);
   goTo gives a data-src clip its src and poster, a YouTube embed its src, and turns a screen's lazy
   images eager.
   Copied from methodica-science-materials-climate-01 (12.12.26; the materials-uses-01 / percent-07 line):
   only the C4 block is this unit's. The landing screen is the component's first (PART_CONFIG.start).

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/write-guard.js
*/
'use strict';

const fs = require('fs');
const path = require('path');
const H = require('./harness');
const { JSDOM } = require('jsdom');
const R = H.makeReporter('write-guard');
const { ok, eq } = R;
const CDN = 'https://lomdot.education.gov.il/metodica/720active/common/';

/* part 01 on the stub, then an in-memory store behind loadState720 / saveState720 / the debounced
   write (kept by reference, as the library does) — the stage-A/B window replayed by hand */
async function bootStore(libFile) {
  const b = H.boot('01', { search: '?slxapi=1&registration=REG-WG&xapiLib=../_test/' + (libFile || 'xapi-720-k.js') });
  await b.ready;
  const w = b.w;
  w.__store = null;
  w.__lr = { op: 'load', status: 404, ok: true, reason: 'absent' };
  w.loadState720 = function () {
    const d = w.__store ? JSON.parse(JSON.stringify(w.__store)) : null;
    w.__lr = d ? { op: 'load', status: 200, ok: true, reason: 'ok' } : { op: 'load', status: 404, ok: true, reason: 'absent' };
    return d;
  };
  w.saveState720 = function (id, doc) { w.__store = JSON.parse(JSON.stringify(doc)); return true; };
  w.saveState720Debounced = function (id, doc) { w.__debouncedDoc = doc; };
  w.stateLastResult720 = function () { return w.__lr; };
  /* this harness runs the real loader, so stage B is already done: reopen the window between the
     stages (no restore yet, writes closed) before each case */
  b.exec('_resumeReady = false; _resumeReadFailed = false; _unitState = null; _pendingProfile = null;');
  b.seed = d => { w.__store = JSON.parse(JSON.stringify(d)); };
  b.stored = () => w.__store;
  b.slug = H.PART_DIR('01');
  return b;
}
const SEED = slug => ({ v: 6, component: slug, payload: { currentScreen: 2 }, done: {}, doneItems: {}, hints: {},
                        ui: { character: 'character-1' }, results: {} });
const screenOf = d => (d && d.payload ? d.payload.currentScreen : null);

(async () => {
  /* the version the unit writes, so the seed is not discarded as foreign */
  const probe = H.boot('01');
  await probe.ready;
  const VER = probe.val('RESUME_STATE_VERSION');
  probe.close();
  const seed = slug => Object.assign(SEED(slug), { v: VER });

  /* a-d: the drain */
  let b = await bootStore();
  b.seed(seed(b.slug));
  b.exec("readUnitState(); setUnitCharacter('character-2'); goTo(1);");
  ok('write-guard', 'a: a card pick + navigation before stage B writes nothing',
     screenOf(b.stored()) === 2 && b.val('_pendingProfile && _pendingProfile.character') === 'character-2', JSON.stringify(b.stored()).slice(0, 200));
  b.exec('_resumeReady = true; drainPendingUnitState();');
  ok('write-guard', 'b: the drain persists the document AS READ: saved payload intact, character updated',
     screenOf(b.stored()) === 2 && b.stored().ui.character === 'character-2' && b.stored().component === b.slug, JSON.stringify(b.stored()).slice(0, 300));
  b.exec('applyExecutionState(_unitState.payload);');
  ok('write-guard', 'c: the restore lands on the saved screen after the drain', b.val('currentScreen') === 2, 'currentScreen=' + b.val('currentScreen'));
  ok('write-guard', 'd: the debounced document (held by reference) still carries the saved payload',
     screenOf(b.w.__debouncedDoc) === 2, JSON.stringify(b.w.__debouncedDoc && b.w.__debouncedDoc.payload).slice(0, 200));

  /* e-f: markSent */
  b = await bootStore();
  b.seed(seed(b.slug));
  b.exec('readUnitState(); goTo(1); markSent("doneItems", "x");');
  ok('write-guard', 'e: markSent before stage B marks in memory but writes nothing',
     screenOf(b.stored()) === 2 && !(b.stored().doneItems || {}).x && b.val('_unitState.doneItems.x') === true, JSON.stringify(b.stored()).slice(0, 200));
  b.exec('_resumeReady = true; flushResumeSave();');
  ok('write-guard', 'f: the key marked in memory rides the next save', b.stored().doneItems.x === true);

  /* g-j: a failed read */
  b = await bootStore();
  b.seed(seed(b.slug));
  const realLoad = b.w.loadState720;
  b.w.loadState720 = function () { b.w.__lr = { op: 'load', status: 500, ok: false, reason: 'rejected' }; return null; };
  b.exec('readUnitState();');
  ok('write-guard', 'g: a read that fails (not a 404) is flagged, not taken as a fresh document',
     b.val('_resumeReadFailed') === true && b.val('_unitState.payload') === null);
  b.w.__debouncedDoc = undefined;
  b.exec('_resumeReady = true; window.__p = persistUnitState(_unitState); flushResumeSave(); flushResumeSaveOnLeave(); markSent("done", "y"); goTo(1); scheduleResumeSave();');
  ok('write-guard', 'h: after a failed read every write is refused and the stored document is untouched',
     b.w.__p === false && screenOf(b.stored()) === 2 && b.stored().done.y === undefined && b.w.__debouncedDoc === undefined, JSON.stringify(b.stored()).slice(0, 200));
  b.w.loadState720 = realLoad;
  b.exec('readUnitState();');
  ok('write-guard', 'i: a read that succeeds afterwards clears the flag and restores the payload',
     b.val('_resumeReadFailed') === false && b.val('_unitState.payload.currentScreen') === 2);
  b.w.__store = null;
  b.exec('readUnitState();');
  ok('write-guard', 'j: a 404 ("nothing saved yet") is NOT a failed read', b.val('_resumeReadFailed') === false && b.val('_unitState.payload') === null);

  /* k-l, s: source shape */
  const r40 = fs.readFileSync(path.join(H.BASE, 'unit-js', '40-resume.js'), 'utf8');
  const r50 = fs.readFileSync(path.join(H.BASE, 'unit-js', '50-loader.js'), 'utf8');
  const code = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');   /* comments may name what is forbidden */
  const body = (src, fn) => ((code(src).split('function ' + fn + '(')[1] || '').split(/\nfunction /)[0]);
  ok('shape', 'k: the drain persists _unitState, never a capture',
     /persistUnitState\(_unitState\)/.test(body(r40, 'drainPendingUnitState')) && !/captureUnitState\(/.test(body(r40, 'drainPendingUnitState')));
  ok('shape', 'k: markSent persists only once _resumeReady', /if \(!_resumeReady\) return;[\s\S]{0,40}persistUnitState\(captureUnitState\(\)\)/.test(body(r40, 'markSent')));
  const persist = body(r40, 'persistUnitState');
  ok('shape', 'k: persistUnitState refuses after a failed read, before any write',
     /if \(_resumeReadFailed\) \{[\s\S]{0,200}return false;/.test(persist) &&
     persist.indexOf('if (_resumeReadFailed)') < persist.indexOf('saveState720'));
  ok('shape', 'k: scheduleResumeSave / flushResumeSave bail after a failed read',
     /_resumeReadFailed\) return;/.test(body(r40, 'scheduleResumeSave')) && /_resumeReadFailed\) return;/.test(body(r40, 'flushResumeSave')));
  ok('shape', 'l: stage A keeps the cover on a failed read', /if \(!_payload && !_resumeReadFailed\) dropBootCover\(\);/.test(r50));
  ok('shape', 'l: stage B retries the read once', /if \(_resumeReadFailed\) \{\s*_saved = readUnitState\(\);/.test(r50));
  ok('shape', 'l: the stage-B catch keeps a failed session closed', /_resumeReady = !_resumeReadFailed;/.test(r50));
  ok('shape', 'l: a screen reached during the window is saved', /if \(!_resumed && currentScreen !== PART_FIRST\) \{ try \{ scheduleResumeSave\(\); \}/.test(r50));
  ok('shape', 'l: the loader compares with PART_FIRST, never with screen 0', !/currentScreen [!=]== 0\b|resetScreenState\(0\)/.test(code(r50)));
  const letter = (r50.match(/RESUME_ENABLED \? 'xapi-720-([a-z])\.js'/) || [])[1];
  ok('shape', 's: the loader loads xapi-720-l.js and the regex lists l', letter === 'l' && /XAPI_USING_G = \/xapi-720-\[ghijkl\]\\\.js\//.test(r50), 'letter ' + letter);
  const leaving = body(r40, 'flushResumeSaveLeaving');
  ok('shape', 's: the leave flush has the write guards and typeof-guards saveState720OnLeave',
     /_resumeReadFailed\) return;/.test(leaving) && /typeof window\.saveState720OnLeave === 'function'/.test(leaving));
  ok('shape', 's: the leave handler goes through flushResumeSaveLeaving', /flushResumeSaveLeaving\(\);/.test(body(r40, 'flushResumeSaveOnLeave')));

  /* t: the leave save, behavioural, on the -l stub and on the -k stub */
  for (const lib of ['l', 'k']) {
    b = await bootStore('xapi-720-' + lib + '.js');
    b.seed(seed(b.slug));
    if (lib === 'l') { b.w.__leave = []; const real = b.w.saveState720OnLeave; b.w.saveState720OnLeave = function (id, doc) { b.w.__leave.push(screenOf(doc)); return b.w.saveState720(id, doc); }; void real; }
    b.exec('readUnitState(); _resumeReady = true; applyExecutionState(_unitState.payload); goTo(1); flushResumeSaveOnLeave();');
    ok('leave', 't -' + lib + ': the leave write carries the new screen', screenOf(b.stored()) === 1, JSON.stringify(b.stored() && b.stored().payload).slice(0, 120));
    if (lib === 'l') ok('leave', 't -l: it goes through saveState720OnLeave', b.w.__leave.length === 1 && b.w.__leave[0] === 1, JSON.stringify(b.w.__leave));
    else ok('leave', 't -k: the -k stub has no saveState720OnLeave (the unit falls back to saveState720)', b.val('typeof saveState720OnLeave') === 'undefined');
    ok('leave', 't -' + lib + ': no console.error', b.errors.length === 0, b.errors.slice(0, 2).join(' | '));
  }

  /* m-p: every part's markup */
  for (const c of H.COMPONENTS) {
    const html = fs.readFileSync(path.join(H.BASE, H.PART_DIR(c), 'index.html'), 'utf8');
    const inl = (html.match(/<script>[\s\S]*?<\/script>/g) || []).filter(s => /boot-cover/.test(s));
    ok(c, 'm: exactly one inline script handles boot-cover', inl.length === 1, String(inl.length));
    const net = inl[0] || '';
    ok(c, 'm: the net raises __resumeInFlight itself on a registration', /if \(\/\[\?&\]registration=\/\.test\(location\.search\)\) window\.__resumeInFlight = true;/.test(net));
    ok(c, 'm: the net keeps 800 ms and the 6000 ceiling', /setTimeout\(tick, 800\)/.test(net) && /< 6000/.test(net));
    for (const q of ['?slxapi=1&registration=abc', '']) {
      const d = new JSDOM(html, { url: 'http://localhost:8777/' + H.PART_DIR(c) + '/index.html' + q, runScripts: 'dangerously' });
      const on = d.window.__resumeInFlight === true;
      ok(c, 'n: __resumeInFlight ' + (q ? 'raised with' : 'not raised without') + ' a registration', q ? on : !on);
      d.window.close();
    }
    const pre = [...html.matchAll(/<link rel="preload" as="script"[^>]*>/g)].map(m => m[0]);
    ok(c, 'o: two script preloads, the exact loader URLs, letter ' + letter + ', no crossorigin / ?',
       pre.length === 2 && pre[0].includes('href="' + CDN + 'xapiwrapper.min.js"') && pre[1].includes('href="' + CDN + 'xapi-720-' + letter + '.js"') &&
       !pre.some(p => /crossorigin|\.js\?/.test(p)), pre.join(' '));
    ok(c, 'o: preconnect to Kata', /<link rel="preconnect" href="https:\/\/kata\.cet\.ac\.il">/.test(html));
    /* central-tendency-01 14.12.26: the metadata file is fetched by script (XAPI_METADATA_FILE), so its address carries
       the pages' ?v= too - a fixed address served a stale CloudFront copy for hours after a metadata re-upload */
    const pv = (html.match(/script\.js\?v=(\d+)/) || [])[1];
    const mf = (fs.readFileSync(path.join(H.BASE, H.PART_DIR(c), 'script.js'), 'utf8').match(/XAPI_METADATA_FILE = '([^']+)'/) || [])[1] || '';
    ok(c, 'q: XAPI_METADATA_FILE carries the page ?v=', !!pv && mf === '../metadata/' + H.PART_DIR(c) + '.json?v=' + pv, mf + ' vs v=' + pv);
    const m0 = html.search(new RegExp('<section class="screen[^"]*" data-screen="' + H.RANGE[c][0] + '"'));
    const nxt = m0 < 0 ? -1 : html.slice(m0 + 10).search(/<section\b/);
    const end0 = m0 < 0 ? -1 : (nxt < 0 ? html.length : m0 + 10 + nxt);
    const bad = [];
    for (const m of html.matchAll(/<img\b[^>]*src="(?:assets\/|\.\.\/unit-assets\/)[^>]*>/g)) {
      const inLanding = m0 >= 0 && m.index >= m0 && m.index < end0;
      const svg = /src="[^"]*\.svg(\?[^"]*)?"/.test(m[0]);   /* central-tendency-01: SVG icons carry ?v= */
      if ((inLanding || svg) === /loading="lazy"/.test(m[0])) bad.push(m[0].slice(0, 80));
    }
    ok(c, 'p: every raster image off the landing screen is lazy; none on it, no SVG icon', bad.length === 0, bad.slice(0, 2).join(' | '));
  }
  /* p, script-built screens: the quiz screens (questions.js) are built by script into hidden screens,
     so their images need loading="lazy" in the templates too */
  for (const f of ['unit-js/questions.js', 'unit-js/unit.js']) {
    const src = fs.readFileSync(path.join(H.BASE, f), 'utf8');
    const eager = (src.match(/<img\b[^>]*src="(?:assets|\.\.\/unit-assets)\/img\/[^"]*"[^>]*/g) || []).filter(t => !/loading="lazy"/.test(t) && !/\.svg/.test(t));
    ok('p', f + ': every raster image in a template is lazy', eager.length === 0, eager.slice(0, 2).join(' | '));
    const clips = (src.match(/<video\b[^>]*>/g) || []).filter(t => /\ssrc="/.test(t));
    ok('p', f + ': no template clip carries an inline src', clips.length === 0, clips.slice(0, 2).join(' | '));
  }

  /* C4: a hidden <video autoplay> with an inline src is downloaded at page load, ahead of the restore.
     Off the landing screen a clip carries data-src and gets its src when its screen opens. */
  for (const c of H.COMPONENTS) {
    const html = fs.readFileSync(path.join(H.BASE, H.PART_DIR(c), 'index.html'), 'utf8');
    const secs = [...html.matchAll(/<section class="screen[^"]*" data-screen="(\d+)"[\s\S]*?<\/section>/g)];
    const bad = [];
    secs.filter(m => Number(m[1]) !== H.RANGE[c][0]).forEach(m => { (m[0].match(/<video\b[^>]*>/g) || []).forEach(v => { if (/\ssrc="/.test(v)) bad.push(m[1]); }); });
    ok('c4', c + ': no <video> off the landing screen carries an inline src', bad.length === 0, bad.join(', '));
  }
  /* an embed (the two YouTube players of 01) follows the same rule */
  for (const c of H.COMPONENTS) {
    const html = fs.readFileSync(path.join(H.BASE, H.PART_DIR(c), 'index.html'), 'utf8');
    const bad = (html.match(/<iframe\b[^>]*>/g) || []).filter(t => /\ssrc="/.test(t));
    ok('c4', c + ': no <iframe> carries an inline src', bad.length === 0, bad.slice(0, 1).join(''));
  }
  /* At boot nothing off the landing screen has a src; goTo() gives a clip its src and poster and an
     embed its src the first time its screen opens, and turns the screen's lazy images eager -
     checked on 01 (the S5 clip, the S11 jar pictures, the S1 YouTube embed) and 02 (the S25 end pictures). */
  for (const [c, clipScreen, lazyScreen, embedScreen] of [['01', 5, 11, 1], ['02', null, 25, null]]) {
    const d = H.boot(c);
    await d.ready;
    const first = H.RANGE[c][0];
    const withSrc = d.val('[...document.querySelectorAll(".screen")].filter(s => Number(s.dataset.screen) !== ' + first + ').reduce((n, s) => n + s.querySelectorAll("video[src], video[poster], iframe[src]").length, 0)');
    ok('c4', c + ': at boot no clip or embed off the landing screen has a src or a poster', withSrc === 0, String(withSrc));
    if (clipScreen !== null) {
      const vsel = '.screen[data-screen="' + clipScreen + '"] video';
      ok('c4', c + ': the S' + clipScreen + ' clip waits with data-src', d.val('!!document.querySelector(\'' + vsel + '[data-src]\')') === true);
      d.exec('goTo(' + clipScreen + ');');
      eq('c4', c + ': goTo(' + clipScreen + ') gives the clip its src and poster, and clears the data- attributes',
        d.json('(function () { var v = document.querySelector(\'' + vsel + '[id]\'); return [/\\.mp4/.test(v.getAttribute("src") || ""), /\\.jpg/.test(v.getAttribute("poster") || ""), v.hasAttribute("data-src"), v.hasAttribute("data-poster")]; })()'), [true, true, false, false]);
    }
    const sel = '.screen[data-screen="' + lazyScreen + '"] img[loading]';   /* the raster images; SVG icons carry no loading attribute */
    ok('c4', c + ': screen ' + lazyScreen + ' has a lazy image before it opens',
      d.val('[...document.querySelectorAll(\'' + sel + '\')].some(i => i.getAttribute("loading") === "lazy")') === true);
    d.exec('goTo(' + lazyScreen + ');');
    /* jsdom does not reflect img.loading to the attribute: the property is what goTo sets */
    ok('c4', c + ': goTo(' + lazyScreen + ') turns its lazy images eager',
      d.val('[...document.querySelectorAll(\'' + sel + '\')].every(i => i.loading === "eager")') === true);
    if (embedScreen !== null) {
      d.exec('goTo(' + embedScreen + ');');
      /* accum-mode-01: a YouTube embed gets its src with enablejsapi and the page ORIGIN only (70-platform.js ytArm) - never the
         launch query, which carries the token (§6.9.1) */
      eq('c4', c + ': goTo(' + embedScreen + ') gives the embed its src: YouTube, enablejsapi, the origin, no launch query', d.json('(function () { var f = document.querySelector(\'.screen[data-screen="' + embedScreen + '"] iframe\'); var s = f.getAttribute("src") || ""; return [/^https:\\/\\/www\\.youtube-nocookie\\.com\\/embed\\//.test(s), /[?&]enablejsapi=1/.test(s), /[?&]origin=/.test(s), /registration|slxapi/.test(s), f.hasAttribute("data-src")]; })()'), [true, true, true, false, false]);
    }
    ok('c4', c + ': no console error', d.errors.length === 0, d.errors.slice(0, 2).join(' | '));
    d.close();
  }
  R.done();
})().catch(e => { console.error(e); process.exitCode = 2; });
