'use strict';
/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01 - unit behaviour (יעד 27: מעברים בין מצבי צבירה - SCIENCE).
   Kickoff 30.11.26. Shared layer = partical-01 (the newest science unit, itself materials-uses-01's QA'd layer:
   engine.js, quiz-engine.js, styles.css) lifted as is - THE bubble, the glove gestures, THE video control,
   the Text-Reading האזנה button, template FlipCards, the ScrollSet with embedded questions. Lifted
   functions keep their names (mu / mc / cm / m2 / pm); what this unit adds carries the prefix `am`.
   Screens are numbered ONCE across all six components; window.PART_CONFIG bounds each range.
   KICKOFF.md = the map.
   ═══════════════════════════════════════════════════════════════════ */

const TOTAL_SCREENS = 57;   /* raised as components land (KICKOFF.md screen map) */
const AM_V = '2026122203';

/* TWO companions, chosen on screen 0 (deck slide 3): the WHEELCHAIR monster (right in the deck, "כיסא גלגלים") and
   the GREY standing one (left, "עומד אפור"), both from ~/Documents/monsters. A pose is a still (.png) or a clip
   (.mp4); a slot is authored as the matching tag (<img> for stills, <video> for clips). */
const CHARACTER_IDS = ['character-wheel', 'character-grey'];
const DEFAULT_CHARACTER = 'character-wheel';
const CHARACTER_STORAGE_KEY = 'accummode01_selectedCharacter';
const CHARACTER_ASSETS = {
  'character-wheel': { standing: '../unit-assets/img/character-wheel.png',
    warmup: '../unit-assets/video/wheel-warmup.mp4',
    practice: '../unit-assets/video/wheel-practice.mp4',   /* S26 deck 36 - popcorn (my pick, no pose named) */
    cheer: '../unit-assets/video/wheel-cheer.mp4',
    advanced: '../unit-assets/video/wheel-advanced.mp4',     /* S34 deck 45 - rocket chair ("עלינו רמה"); Elad 01.12: NOT the climbing clip - that one is the peak animation */
    peak: '../unit-assets/video/wheel-peak.mp4' },           /* the peak questions (components 05-06) - climbing the mountain */        /* S30 deck 40 - the bubble screen */   /* S13 deck 18 - "דמות משחקת" before the warm-up questions */
  'character-grey':  { standing: '../unit-assets/img/character-grey.png',
    warmup: '../unit-assets/video/grey-workout.mp4',
    practice: '../unit-assets/video/grey-practice.mp4',    /* S26 - lifting the barbell */
    cheer: '../unit-assets/video/grey-cheer.mp4',
    advanced: '../unit-assets/video/grey-advanced.mp4',      /* S34 - jetpack */
    peak: '../unit-assets/video/grey-peak.mp4' },         /* S30 - reading in the rocking chair */
};
const CHARACTER_HEAD_X = { 'character-wheel': { standing: 0.42 }, 'character-grey': { standing: 0.5 } };
window.lomdaState = window.lomdaState || { selectedCharacter: null };
function getStoredCharacter() {
  try { const v = localStorage.getItem(CHARACTER_STORAGE_KEY); return CHARACTER_IDS.includes(v) ? v : null; } catch (e) { return null; }
}
window.lomdaState.selectedCharacter = getStoredCharacter();
function amWho() { return CHARACTER_IDS.includes(window.lomdaState.selectedCharacter) ? window.lomdaState.selectedCharacter : DEFAULT_CHARACTER; }
function characterAsset(pose) { const a = CHARACTER_ASSETS[amWho()]; return a[pose] || a.standing; }
function muPaintCharacters(scope) {
  const who = amWho();
  (scope || document).querySelectorAll('[data-char-pose]').forEach(el => {
    const want = characterAsset(el.dataset.charPose) + '?v=' + AM_V;
    if (el.getAttribute('src') !== want) { el.setAttribute('src', want); if (el.tagName === 'VIDEO') el.load(); }
    if (el.tagName === 'VIDEO') { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
    el.dataset.char = who;
    el.dataset.headX = (CHARACTER_HEAD_X[who] || {})[el.dataset.charPose] || 0.5;
  });
}
/* S0 · deck slide 3 - TwoOptionSelection (library template). The pick persists under CHARACTER_STORAGE_KEY; בחרתי opens on a pick. */
let amPickedThisVisit = null;   /* QA 06.12 (Elad ds 0, Figma 5733:24150 State01): S0 opens unpicked; only a pick made on this visit shows again */
function selectOption(cardEl) {
  amPickedThisVisit = cardEl.dataset.value;
  document.querySelectorAll('#s0 .option-card').forEach(c => { c.classList.remove('selected'); c.setAttribute('aria-checked', 'false'); });
  cardEl.classList.add('selected'); cardEl.setAttribute('aria-checked', 'true');
  window.lomdaState.selectedCharacter = cardEl.dataset.value;
  try { localStorage.setItem(CHARACTER_STORAGE_KEY, cardEl.dataset.value); } catch (e) {}
  const cont = document.getElementById('s0-continue'); if (cont) cont.disabled = false;
}
function s0Enter() {
  const saved = amPickedThisVisit;   /* the stored character (localStorage) still paints the companions on every other screen */
  document.querySelectorAll('#s0 .option-card').forEach(card => {
    const isSel = !!saved && card.dataset.value === saved;
    card.classList.toggle('selected', isSel); card.setAttribute('aria-checked', isSel ? 'true' : 'false');
  });
  const cont = document.getElementById('s0-continue'); if (cont) cont.disabled = !saved;
}
document.addEventListener('keydown', e => {
  const card = e.target.closest && e.target.closest('#s0 .option-card');
  if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectOption(card); }
});

/* ─── per-screen entry ─────────────────────────────────────── */
let muLastScreen = null;
let muFresh = true;
function resetScreenState(n) {
  /* the DEV harness re-sends DEV_GOTO until the component answers - a fresh entry only when the screen changed */
  if (muFresh !== undefined && muLastScreen !== n && muLastScreen != null) { muReadLeave(muLastScreen); if (muLastScreen === 11) muReadLeave('11b'); muVidLeave(muLastScreen); amYtLeave(muLastScreen); }
  muFresh = (muLastScreen !== n);
  muLastScreen = n;
  if (!AM_GAME.built) { AM_GAME.built = true; amGameBuild(); }   /* the engine's screens exist by the first entry */
  if (typeof quizResetScreenState === 'function') quizResetScreenState(n);
  if (typeof quizDdClose === 'function') quizDdClose();
  const sec = document.querySelector(`[data-screen="${n}"]`);
  if (MU_NARR[n]) { muReadEnsure(n); muReadEnter(n); }   /* every narrated screen */
  switch (n) {
    /* -- component 01 - deck 3-20 -- */
    case 3: amStoryEnter(3); break;                 /* deck 7: the האזנה button above the story card */
    case 0: s0Enter(); break;                       /* deck 3: the companion choice */
    case 1: amOpenEnter(); break;                   /* deck 4: the opening video */
    case 2: amMenuEnter(); break;                   /* deck 6: the menu pick (no feedback) */
    case 4: amHubEnter(); break;                    /* deck 8: the model, six transitions */
    case 5: case 6: case 7: case 8: case 9: case 10: amPopEnter(n); break;   /* deck 9-15: the transition popups */
    case 11: case 12: amSimEnter(n); break;         /* deck 16-17: the closed jar / the particle jar */
    case 13: muClipPlay(13); break;                 /* deck 18: transition with the companion clip */
    /* -- component 02 - deck 22-34 (the game) -- */
    case 16: amLaunchEnter(); break;                /* deck 22: the game launch */
    case 17: case 18: case 19: case 20: case 21: case 22: case 23: amRoundEnter(n); break;   /* deck 23-31: the seven model rounds */
    case 24: amRoundEnter(24); amTable(false); break;   /* deck 32: the last question */
    case 25: amEndEnter(); break;                   /* deck 33 / 34: the end screen */
    /* -- component 03 - deck 36-43 -- */
    case 26: case 30: muClipPlay(n); break;         /* deck 36 / 40: transitions with the companion clip */
    case 27: amHsEnter(27); break;                  /* deck 37: the hotspots on the landscape */
    /* -- component 04 - deck 45-50 -- */
    case 34: muClipPlay(34); break;                 /* deck 45: transition with the companion clip */
    case 36: amInfoClose(); break;                  /* deck 47: the "?" popups start closed */
    /* -- component 05 - deck 52-60 (peak A) -- */
    case 40: muClipPlay(40); break;                 /* deck 52: the peak launch */
    case 41: case 48: amStoryEnter(n); break;       /* deck 53 / 60: story cards (the האזנה button sits above the card) */
    case 42: amStepsEnter(); break;                 /* deck 54: the five steps */
    /* -- component 06 - deck 62-69 (peak B) -- */
    case 49: muClipPlay(49); break;                 /* deck 62: the peak launch */
    case 50: case 56: amStoryEnter(n); break;       /* deck 63 / 69: story cards */
    case 52: amLabEnter(); break;                   /* deck 65: the freezing experiment */
  }
  if (sec && sec.classList.contains('pm-q-photo--wide') && !sec.classList.contains('pm-photo-pin')) requestAnimationFrame(() => pmPhotoAlign(sec));
  if (sec) muPaintCharacters(sec);
  if (sec) requestAnimationFrame(() => { if (typeof decorateBubbles === 'function') decorateBubbles(sec); muHang(sec); });
}
/* STANDING (Elad 24.11 ds 27, [[720-section-hanging-indent]]): in a lettered section the second line starts under the TEXT,
   not under "א." - intro-func-03 if3Hang / air-uses auHang lifted as is. The probe sits in <body>, outside the scaled stage. */
function muHang(sec) {
  if (!sec) return;
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;top:-9999px;left:-9999px';
  document.body.appendChild(probe);
  sec.querySelectorAll('p').forEach(p => {
    if (p.dataset.hang) return;
    const m = p.textContent.trim().match(/^([\u05d0-\u05ea\u0621-\u064a]\u0640?)\.\s/);
    if (!m) return;
    const cs = getComputedStyle(p.querySelector('strong') || p);
    probe.style.font = cs.font;
    probe.textContent = m[0];
    const w = Math.round(probe.getBoundingClientRect().width);
    if (!w) return;
    p.dataset.hang = '1';
    p.style.paddingInlineStart = w + 'px';
    p.style.textIndent = -w + 'px';
    sec.style.setProperty('--mu-hang', w + 'px');   /* QA 07.12 ds 44: titles outside the stem (.am-flow-title) hang on it too */
    for (let q = p.nextElementSibling; q && q.tagName === 'P'; q = q.nextElementSibling) {
      const t = q.textContent.trim(), b = q.querySelector('strong'), bold = b && b.textContent.trim() === t;
      if (!bold || /^[\u05d0-\u05ea\u0621-\u064a]\u0640?\.\s/.test(t)) break;
      q.dataset.hang = '1';
      q.style.paddingInlineStart = w + 'px';
    }
  });
  probe.remove();
}

/* ═══════════════════════════════════════════════════════════════════
   THE speech bubble - Figma "Speech Bubbles" 3139:28942 (STANDING 10.11.26, Elad: "use only this
   from now on"). Lifted from template-library/_engine-proportion-03/unit-js/unit.js as is: radius 11,
   3px Subject/500 outline, beak 32.6 wide x 14.9 deep, mitred tip. Plus the photo-speaker branch of
   materials-climate-02 (Elad 17.11): `data-mouth="x%,y%"` of the photo box -> the beak comes FROM THE
   MOUTH (base on the bubble edge facing it, `data-tail-at` picks where, tip 5px short of the lips),
   drawn here with the same Figma radius / stroke / mitre.
   ═══════════════════════════════════════════════════════════════════ */
const BUBBLE_R = 11, BUBBLE_I = 1.5, BEAK_HALF = 16.3, BEAK_DEPTH = 14.9;
function bubblePathBottom(w, h, tx) {
  const r = BUBBLE_R, i = BUBBLE_I, td = BEAK_DEPTH, tw = BEAK_HALF;
  const cx = Math.min(w - r - tw - 2, Math.max(r + tw + 2, w * (isFinite(tx) ? tx : 0.5)));
  return `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
    ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
    ` H ${cx + tw} L ${cx} ${h - i + td} L ${cx - tw} ${h - i}` +
    ` H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r}` +
    ` V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}
function bubblePathSideLeft(w, h) {
  const r = BUBBLE_R, i = BUBBLE_I, cy = h / 2, td = BEAK_DEPTH, th = BEAK_HALF;
  return `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
    ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
    ` H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r}` +
    ` V ${cy + th} L ${i - td} ${cy} L ${i} ${cy - th}` +
    ` V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}
function bubblePathSideRight(w, h) {
  const r = BUBBLE_R, i = BUBBLE_I, cy = h / 2, td = BEAK_DEPTH, th = BEAK_HALF;
  return `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
    ` V ${cy - th} L ${w - i + td} ${cy} L ${w - i} ${cy + th}` +
    ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
    ` H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r}` +
    ` V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}
/* the mouth beak: base centred at x = tx*w on the edge facing the mouth, tip 5px short of it */
function bubblePathMouth(w, h, tx, mx, my, maxLen) {
  const r = BUBBLE_R, i = BUBBLE_I, tw = BEAK_HALF;
  const top = my < 0;
  const cx = Math.min(w - r - tw - 2, Math.max(r + tw + 2, w * (isFinite(tx) ? tx : 0.5)));
  const by = top ? i : h - i, L = Math.hypot(mx - cx, my - by) || 1, k = Math.max(0, Math.min(L - 5, maxLen || Infinity)) / L;   /* data-beak caps the length (Elad 24.11 ds 15: the beak never covers a face) */
  const px = cx + (mx - cx) * k, py = by + (my - by) * k;
  return top
    ? `M ${i + r} ${i} H ${cx - tw} L ${px} ${py} L ${cx + tw} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r}` +
      ` V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i} H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r} V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`
    : `M ${i + r} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i} ${i + r} V ${h - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i}` +
      ` H ${cx + tw} L ${px} ${py} L ${cx - tw} ${h - i} H ${i + r} A ${r} ${r} 0 0 1 ${i} ${h - i - r} V ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`;
}

/* x of the companion's HEAD in layout px (offsets, so the stage scale never skews it) */
function cmHeadX(fig) {
  const hx = parseFloat(fig.dataset.headX);
  if (!isFinite(hx) || !fig.naturalWidth) return fig.offsetLeft + fig.offsetWidth / 2;
  const artW = Math.min(fig.offsetWidth, fig.offsetHeight * fig.naturalWidth / fig.naturalHeight);
  return fig.offsetLeft + (fig.offsetWidth - artW) / 2 + hx * artW;
}

function decorateBubbles(scope) {
  (scope || document).querySelectorAll('.speech-bubble').forEach(b => {
    const w = b.offsetWidth, h = b.offsetHeight;
    if (!w || !h) return;
    const fig = b.closest('.character-widget') && !b.dataset.tailAt
      ? b.closest('.character-widget').querySelector(':scope > img') : null;
    const tx = fig && fig.offsetWidth
      ? (cmHeadX(fig) - b.offsetLeft) / w
      : parseFloat(b.dataset.tailAt);
    const mouth = b.dataset.mouth && b.offsetParent ? b.dataset.mouth.split(',').map(parseFloat) : null;
    const P = mouth ? b.offsetParent : null;
    const key = w + 'x' + h + (fig ? 'f' + fig.offsetWidth + 'n' + fig.naturalWidth + 'h' + (fig.dataset.headX || '') : '') +
      (P ? 'm' + P.clientWidth + 'x' + P.clientHeight + '@' + b.offsetLeft + ',' + b.offsetTop : '');
    if (fig && !fig.complete && !fig.dataset.tailWait) {
      fig.dataset.tailWait = '1';
      fig.addEventListener('load', () => decorateBubbles(b.parentElement), { once: true });
    }
    if (b.dataset.bubbleSize === key) return;
    b.dataset.bubbleSize = key;
    const stale = b.querySelector('.bubble-shape');
    if (stale) stale.remove();
    if (!b.dataset.bubbleWatched) {
      b.dataset.bubbleWatched = '1';
      if (window.ResizeObserver) new ResizeObserver(() => decorateBubbles(b.parentElement || b)).observe(b);
    }
    let svg;
    if (mouth) {
      const mx = P.clientWidth * mouth[0] / 100 - b.offsetLeft, my = P.clientHeight * mouth[1] / 100 - b.offsetTop;
      svg = `<svg class="bubble-shape" style="left:0;top:0;width:${w}px;height:${h}px;overflow:visible" viewBox="0 0 ${w} ${h}" ` +
        `xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="${bubblePathMouth(w, h, tx, mx, my, parseFloat(b.dataset.beak))}" fill="white" stroke-width="3" stroke-linejoin="miter"/></svg>`;
    } else if (b.classList.contains('side-bubble--right')) {
      const td = BEAK_DEPTH + 4;
      svg = `<svg class="bubble-shape" style="left:0;top:0;width:${w + td}px;height:${h}px;overflow:visible" ` +
        `viewBox="0 0 ${w + td} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<path d="${bubblePathSideRight(w, h)}" fill="white" stroke-width="3" stroke-linejoin="miter"/></svg>`;
    } else if (b.classList.contains('side-bubble')) {
      const td = BEAK_DEPTH + 4;
      svg = `<svg class="bubble-shape" style="left:${-td}px;top:0;width:${w + td}px;height:${h}px;overflow:visible" ` +
        `viewBox="${-td} 0 ${w + td} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<path d="${bubblePathSideLeft(w, h)}" fill="white" stroke-width="3" stroke-linejoin="miter"/></svg>`;
    } else {
      const td = BEAK_DEPTH + 4;
      svg = `<svg class="bubble-shape" style="left:0;top:0;width:${w}px;height:${h + td}px;overflow:visible" ` +
        `viewBox="0 0 ${w} ${h + td}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<path d="${bubblePathBottom(w, h, tx)}" fill="white" stroke-width="3" stroke-linejoin="miter"/></svg>`;
    }
    b.insertAdjacentHTML('afterbegin', svg);
  });
}
/* the photo box re-lays out with the window (the stage is fluid) - re-aim mouth beaks */
window.addEventListener('resize', () => requestAnimationFrame(() => {
  const sec = document.querySelector(`[data-screen="${typeof currentScreen !== 'undefined' ? currentScreen : -1}"]`);
  if (sec) decorateBubbles(sec);
}));

function advanceScreen() { goTo(currentScreen + 1); }

/* ── gestures: the GLOVE HAND (Elad 22.11.26, standing) on the approved ripple sprites ── */
function makeDragHint(id) {
  const el = document.createElement('div');
  el.className = 'drag-hint';
  el.id = id;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="drag-hint__travel">' +
      '<div class="drag-hint__ripple"><img src="../unit-assets/img/hint/ripple-ring-2.svg" alt=""></div>' +
      '<div class="drag-hint__cursor drag-hint__hand"><img src="../unit-assets/img/hint/hand.svg" alt=""></div>' +
    '</div>';
  return el;
}
function stageScale() {
  const app = document.getElementById('app');
  if (!app) return 1;
  const m = new DOMMatrixReadOnly(getComputedStyle(app).transform);
  return m.a || 1;
}
function makeClickHint(id) {
  const el = document.createElement('div');
  el.className = 'click-hint';
  el.id = id;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="click-hint__ripple1"><img src="../unit-assets/img/hint/ripple-ring-1.svg" alt=""></div>' +
    '<div class="click-hint__ripple2"><img src="../unit-assets/img/hint/ripple-ring-2.svg" alt=""></div>' +
    /* QA 06.12 (Elad ds 2, גורף): Figma "curser click" 2877:24378 = hand + the two thin rings only; its Spark Dots are hidden */
    '<div class="click-hint__cursor click-hint__hand"><img src="../unit-assets/img/hint/hand.svg" alt=""></div>';
  /* a tap hint plays twice, then goes (scroll hints end on hintDrift) */
  el.addEventListener('animationend', e => {
    if (e.animationName === 'hintR1Op' && !el.id.endsWith('-hint-scroll')) el.remove();
    if (e.target === el && e.animationName === 'hintDrift') el.remove();
  });
  return el;
}
function muRectIn(sec, el) {
  const sc = stageScale(), sr = sec.getBoundingClientRect(), r = el.getBoundingClientRect();
  return { l: (r.left - sr.left) / sc, t: (r.top - sr.top) / sc, w: r.width / sc, h: r.height / sc };
}
function muTapHint(sec, el, id, dx, dy) {
  if (!sec || !el || document.getElementById(id)) return null;
  const r = muRectIn(sec, el), h = makeClickHint(id);
  h.style.left = (r.l + r.w / 2 + (dx || 0) - 150) + 'px';
  h.style.top = (r.t + r.h / 2 + (dy || 0) - 150) + 'px';
  sec.appendChild(h);
  return h;
}
const muDropHint = id => { const h = document.getElementById(id); if (h) h.remove(); };

/* ═══ THE video control (STANDING, Elad 19.11 + 23.11: "videos get controls like we did") - Figma Video Controls
   6640:37353: ONE 40px #303030 round button (white icon, hover #000) at the video's bottom-left; play <-> pause, at the
   END it becomes restart; a click anywhere on the video toggles too. It pulses until the first play (a deck "blinking
   play button"). Optional per screen: `data-gate` behaviour below = המשך + the end-bubble open when the video ends,
   and stay open on a revisit. Leaving the screen pauses it. ═══ */
const MU_VID = {};
function muVidEls(n) { return { v: document.getElementById(`s${n}-video`), b: document.getElementById(`s${n}-vc`), c: document.getElementById(`s${n}-continue`), box: document.querySelector(`#s${n} .mu-vid-box`) }; }
function muVidPaint(n) {
  const { v, b } = muVidEls(n);
  if (!v || !b) return;
  const ended = v.ended, playing = !v.paused && !ended;
  b.classList.toggle('is-playing', playing);
  b.classList.toggle('is-ended', ended);
  const box = b.closest('.mu-vid-box'); if (box) box.classList.toggle('is-playing', playing);
  b.setAttribute('aria-label', ended ? 'تشغيل الفيديو من البداية' : playing ? 'إيقاف الفيديو' : 'تشغيل الفيديو');
}
function muVidDone(n) {
  MU_VID[n] = true;
  const { c, box } = muVidEls(n);
  if (c) c.disabled = false;
  if (box) { box.classList.add('is-done'); requestAnimationFrame(() => decorateBubbles(box)); }
}
function muVidToggle(n) {
  const { v, b } = muVidEls(n);
  if (!v) return;
  if (b) b.classList.add('was-played');
  muDropHint(`s${n}-hint-play`);
  if (v.paused || v.ended) { muReadLeave(n); if (v.ended) v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  else v.pause();
  muVidPaint(n);
}
function muVidEnter(n) {
  const { v, c, box } = muVidEls(n);
  if (!v) return;
  if (!v.dataset.wired) {
    v.dataset.wired = '1';
    ['play', 'pause', 'ended'].forEach(ev => v.addEventListener(ev, () => muVidPaint(n)));
    v.addEventListener('ended', () => muVidDone(n));
    /* Elad 23.11 (ds 0): a bubble with data-say-at="s" rises on the video clock, the moment she SAYS it (measured from
       the clip's audio), not at the end; once said it stays */
    v.addEventListener('timeupdate', () => muVidSay(n));
    v.addEventListener('error', () => muVidDone(n));   /* a missing file never locks the screen */
  }
  if (c) c.disabled = !MU_VID[n];   /* deck notes + 25.11 standing (qa-rounds 2026-11-25 §4): המשך opens when the video has ENDED; once seen it stays open; a load error opens it */
  if (box) box.classList.toggle('is-done', !!MU_VID[n]);
  /* Elad 24.11 (ds 0): no second (big) play button - the template control only, with the click hint on it until the first play */
  const vb = document.getElementById(`s${n}-vc`), sec = document.getElementById(`s${n}`);
  if (vb && sec && !vb.classList.contains('was-played') && v.paused) requestAnimationFrame(() => muTapHint(sec, vb, `s${n}-hint-play`));
  muVidPaint(n);
}
function muVidSay(n) {
  const { v, box } = muVidEls(n);
  if (!v || !box) return;
  box.querySelectorAll('.mu-vid-bubble[data-say-at]').forEach(bb => {
    if (!bb.classList.contains('is-said') && v.currentTime >= parseFloat(bb.dataset.sayAt)) {
      bb.classList.add('is-said'); requestAnimationFrame(() => decorateBubbles(box));
    }
  });
}
function muVidLeave(n) { const { v } = muVidEls(n); if (v && !v.paused) { v.pause(); muVidPaint(n); } }

/* ═══ Text Reading with Audio - With Image (Figma 6737:29097 / 29191 / 6743:29255 / 29307, Elad 23.11): the mode
   button plays the screen's narration (label האזנה + play icon) and turns into עצירה + pause while it plays; a second
   click pauses. המשך opens once the narration has played to its end (grey in every template state) - or at once when
   the file is missing, so the screen never locks. Leaving the screen stops the audio. ═══ */
const MU_READ = {};
function muReadEls(n) { return { a: document.getElementById(`s${n}-narration`), b: document.getElementById(`s${n}-audio`), c: document.getElementById(`s${n}-continue`) }; }
function muReadPaint(n) {
  const { a, b } = muReadEls(n);
  if (!a || !b) return;
  const on = !a.paused && !a.ended;
  b.classList.toggle('is-playing', on);
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'إيقاف القراءة الصوتية' : 'الاستماع إلى النص');
  const l = b.querySelector('.tra-label');
  if (l) l.textContent = on ? l.dataset.pause : l.dataset.play;
}
/* Elad 23.11: every screen with a producer voice-over gets the template's האזנה button (built here when the screen's
   markup lacks it - engine question screens, popups); the file per screen: */
const MU_NARR = { 3: 'narration-s3.mp3', 4: 'narration-s4.mp3', 11: 'narration-s11a.mp3', 12: 'narration-s12.mp3', 16: 'narration-s16.mp3', 41: 'narration-s41.mp3', 42: 'narration-s42.mp3', 48: 'narration-s48.mp3', 50: 'narration-s50.mp3', 52: 'narration-s52.mp3' };   /* producer voice-overs: "יעד 27 שקף 7 / 8 / 17 / 18" -> deck 7 / 8 / 16 / 17 (see OPEN-QUESTIONS-comp01 #1) */
const MU_READ_ICON = `<span class="tra-icon" aria-hidden="true">
  <img class="tra-ico-bg" src="../unit-assets/img/audio/circle.svg" alt="">
  <img class="tra-ico tra-ico-play" src="../unit-assets/img/audio/play.svg" alt="">
  <img class="tra-ico tra-ico-play-h" src="../unit-assets/img/audio/play-hover.svg" alt="">
  <img class="tra-ico tra-ico-bar1" src="../unit-assets/img/audio/pause-bar-1.svg" alt="">
  <img class="tra-ico tra-ico-bar2" src="../unit-assets/img/audio/pause-bar-1.svg" alt="">
  <img class="tra-ico tra-ico-pause-h" src="../unit-assets/img/audio/pause-hover.svg" alt=""></span>`;
function muReadEnsure(n) {
  if (!MU_NARR[n] || document.getElementById(`s${n}-audio`)) return;
  const sec = document.querySelector(`[data-screen="${n}"]`);
  if (!sec) return;
  sec.insertAdjacentHTML('afterbegin', `<audio id="s${n}-narration" src="assets/audio/${MU_NARR[n]}?v=${AM_V}" preload="auto"></audio>`);
  const btn = `<button type="button" class="tra-btn" id="s${n}-audio" aria-label="الاستماع إلى النص" aria-pressed="false" onclick="muReadToggle(${n})">` +
    `<span class="tra-label" data-play="استماع" data-pause="إيقاف">استماع</span>${MU_READ_ICON}</button>`;
  const title = sec.querySelector('.mu-pop-title');
  if (title) { title.classList.add('has-tra'); title.insertAdjacentHTML('beforeend', btn.replace('class="tra-btn"', 'class="tra-btn tra-btn--inline"')); }
  else { sec.classList.add('has-tra'); sec.insertAdjacentHTML('beforeend', btn); }
}
/* the 16.11 standing rule (materials-climate-02 m2Narr*): on a narrated screen whose copy is wrapped in .tra-nl[data-t],
   each sentence shows once the AUDIO CLOCK passes its data-t (pause / replay never drift); heard once = the whole text,
   also on a revisit. No "הצגת הטקסט" button (Elad 23.11: never - the template decides) */
let muReadRaf = 0;
/* Elad 24.11 (ds 0, תיקון גורף): the unit has a lot of narration - listening is NOT required. The text is on screen from
   the start, המשך is open, and the האזנה button simply plays the voice-over when the learner wants it. */
function muReadText(n) {
  document.querySelectorAll(`[data-screen="${n}"] .tra-nl`).forEach(l => l.classList.add('is-shown'));
}
function muReadTick(n) {
  cancelAnimationFrame(muReadRaf);
  const { a } = muReadEls(n);
  const step = () => { if (!a || a.paused) return; muReadText(n); muReadRaf = requestAnimationFrame(step); };
  step();
}
function muReadGated() { return false; }   /* Elad 24.11: narration never gates המשך */
function muReadOpen(n) { MU_READ[n] = true; if (!muReadGated(n)) return; const { c } = muReadEls(n); if (c) c.disabled = false; }
function muReadToggle(n) {
  const { a } = muReadEls(n);
  if (!a) return;
  PM_READ_HEARD[n] = true; muDropHint(`s${n}-hint-audio`);
  if (a.paused || a.ended) {
    muVidLeave(n);   /* one medium at a time: the narration pauses the screen's video */
    if (a.ended) a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => muReadOpen(n));
  } else a.pause();
  muReadPaint(n);
}
function muReadEnter(n) {
  const { a, c } = muReadEls(n);
  if (!a) return;
  if (!a.dataset.wired) {
    a.dataset.wired = '1';
    ['play', 'pause', 'ended'].forEach(ev => a.addEventListener(ev, () => muReadPaint(n)));
    a.addEventListener('play', () => muReadTick(n));
    a.addEventListener('ended', () => { muReadOpen(n); muReadText(n, true); });
    a.addEventListener('error', () => muReadOpen(n));
    if (a.error) muReadOpen(n);   /* (networkState 3 is also the state of a just-inserted <audio> - it marked fresh screens as heard) */
  }
  if (c && muReadGated(n)) c.disabled = !MU_READ[n];
  muReadPaint(n); muReadText(n);
}
function muReadLeave(n) {
  const { a } = muReadEls(n);
  if (a && !a.paused) { a.pause(); muReadPaint(n); }
}

/* ═══ S4 · deck 7-8 · ScratchCardsReveal - air-uses-01 S13 (QA 03.11 + 10.11) as is: the cover is a
   brushed-silver foil with the card's picture on a white disc and a "גרדו כאן" tag; scratching erases it
   (destination-out), 75% cleans the whole card; Enter / Space reveals; the revealed card keeps its picture as the
   icon (top-left). Identical to air-uses-01 (Elad 23.11: "the logic for the scratch cards we already have"). המשך after
   all three. ═══ */
const MU_SC = { brush: 46, threshold: 0.75, revealed: [false, false, false], inited: false };
function muScratchPaint(card) {
  const cv = card.querySelector('.au-scratch-cover');
  const w = card.clientWidth, h = card.clientHeight;
  const ratio = stageScale() * (window.devicePixelRatio || 1);
  cv.width = Math.round(w * ratio); cv.height = Math.round(h * ratio);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const ctx = cv.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#C9D1DC'); g.addColorStop(.35, '#EEF2F7'); g.addColorStop(.5, '#D5DCE6');
  g.addColorStop(.7, '#F4F6FA'); g.addColorStop(1, '#BCC5D2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
  for (let x = -h; x < w; x += 9) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
  ctx.restore();
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.5)' : 'rgba(120,132,150,.18)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
  }
  const R = Math.min(w, h) / 2 - 58, cx = w / 2, cy = h / 2 - 14;
  ctx.save(); ctx.shadowColor = 'rgba(40,60,90,.22)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  const img = new Image();
  /* Elad 24.11 (ds 4): the picture COVERS the whole inner circle (cover-fit to its diameter, aspect kept - it was a
     1.5R square with a white rim inside the disc) */
  img.onload = () => { const d = 2 * R, k = Math.max(d / img.naturalWidth, d / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih); ctx.restore();
    /* Elad 24.11 (ds 4): the card's title on its front, as the deck draws it - a white label over the bottom of the picture
       (taken from the back's own title; part of the cover, so scratching takes it away too) */
    const t = card.querySelector('.au-scratch-body strong'), title = t ? t.textContent.replace(/[:\s]+$/, '') : '';
    const label = () => { if (!title) return;
      ctx.save(); ctx.font = '700 22px Calibri, Carlito, Arial, sans-serif'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lw = ctx.measureText(title).width + 36, lh = 40, ly = cy + R * 0.62;
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.roundRect(cx - lw / 2, ly - lh / 2, lw, lh, 10); ctx.fill();
      ctx.fillStyle = '#303030'; ctx.fillText(title, cx, ly + 1); ctx.restore(); };
    (document.fonts && document.fonts.load) ? document.fonts.load('700 22px Calibri').then(label, label) : label(); };
  img.src = card.dataset.cover;
  muScratchMask(card);
}
/* the cover carries a PHOTO, which taints the canvas whenever the page is not same-origin (file://, some LMS
   hosts) - getImageData then throws and no card ever opened. The share scratched is read from a twin MASK canvas
   that only ever receives the erase strokes (never a picture), so it can always be read. */
function muScratchMask(card) {
  const cv = card.querySelector('.au-scratch-cover');
  if (!card._mask) card._mask = document.createElement('canvas');
  const m = card._mask;
  m.width = cv.width; m.height = cv.height;
  const x = m.getContext('2d', { willReadFrequently: true });
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height);
  return m;
}
function muScratchErased(cv) {
  const m = cv.parentElement._mask || cv;
  let d;
  try { d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data; } catch (e) { return 0; }
  let clear = 0, total = 0;
  for (let i = 3; i < d.length; i += 64) { total++; if (d[i] <= 10) clear++; }
  return total ? clear / total : 0;
}
function muScratchReveal(card) {
  const i = Number(card.dataset.index);
  if (MU_SC.revealed[i]) return;
  MU_SC.revealed[i] = true;
  muDropHint('s4-hint-scratch');
  const cv = card.querySelector('.au-scratch-cover');
  if (cv) { const x = cv.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.restore(); }
  card.classList.add('is-revealed');
  card.setAttribute('aria-expanded', 'true');
  const c = document.getElementById('s4-continue');
  if (c) c.disabled = !MU_SC.revealed.every(Boolean);
}
function muScratchInit() {
  if (MU_SC.inited) return;
  MU_SC.inited = true;
  document.querySelectorAll('#s4 .au-scratch').forEach(card => {
    const cv = card.querySelector('.au-scratch-cover');
    let on = false, lx = 0, ly = 0;
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * card.clientWidth, y: (e.clientY - r.top) / r.height * card.clientHeight }; };
    const erase = (x0, y0, x1, y1) => {
      muDropHint('s4-hint-scratch');
      card.classList.add('is-scratching');
      const ctx = cv.getContext('2d');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (MU_SC.brush / 2)));
      const ratio = cv.width / card.clientWidth;
      const mx = card._mask ? card._mask.getContext('2d') : null;
      if (mx) { mx.setTransform(ratio, 0, 0, ratio, 0, 0); mx.globalCompositeOperation = 'destination-out'; mx.fillStyle = '#000'; }
      for (let s = 0; s <= steps; s++) {
        const px = x0 + (x1 - x0) * s / steps, py = y0 + (y1 - y0) * s / steps;
        ctx.beginPath(); ctx.arc(px, py, MU_SC.brush, 0, Math.PI * 2); ctx.fill();
        if (mx) { mx.beginPath(); mx.arc(px, py, MU_SC.brush, 0, Math.PI * 2); mx.fill(); }
      }
    };
    cv.addEventListener('pointerdown', e => {
      if (MU_SC.revealed[card.dataset.index]) return;
      on = true; cv.setPointerCapture(e.pointerId);
      const p = pt(e); lx = p.x; ly = p.y; erase(lx, ly, lx, ly);
    });
    let lastCheck = 0;
    cv.addEventListener('pointermove', e => {
      if (!on) return; const p = pt(e); erase(lx, ly, p.x, p.y); lx = p.x; ly = p.y;
      const t = performance.now();
      if (t - lastCheck > 120) { lastCheck = t; if (muScratchErased(cv) >= MU_SC.threshold) { on = false; muScratchReveal(card); } }
    });
    const end = () => { if (!on) return; on = false; if (muScratchErased(cv) >= MU_SC.threshold) muScratchReveal(card); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); muScratchReveal(card); } });
  });
}
function muScratchEnter() {
  muScratchInit();
  const paint = () => document.querySelectorAll('#s4 .au-scratch').forEach(card => {
    if (!MU_SC.revealed[card.dataset.index]) { card.classList.remove('is-scratching'); muScratchPaint(card); }
  });
  paint();
  const c = document.getElementById('s4-continue');
  if (c) c.disabled = !MU_SC.revealed.every(Boolean);
  if (!MU_SC.revealed.some(Boolean)) requestAnimationFrame(() => {
    const h = muTapHint(document.getElementById('s4'), document.querySelector('#s4 .au-scratch[data-index="0"]'), 's4-hint-scratch');
    if (h) h.classList.add('au-scrub');
  });
}

/* ═══ S5 · deck 9 · the tests hub (TextWithCallout media=image): each photo opens its PopupPage (deck 10-12 =
   screens 6-8, each a one-attempt hotspot question). Any order; a visited test gets the ✓ chip; המשך after
   all three (notes). A popup's forward / back both return to the hub (nextScreen / backScreen = 5). ═══ */
const MU_HUB = { visited: {} };
function muHubOpen(n) { goTo(n); }
/* STANDING (Elad 23.11, ds 8): every hotspot question opens with the glove tap hint on its first hotspot - the S5 hint
   (makeClickHint: ripples + sparks + hand), plays twice and goes; gone at the first touch; not once answered */
function muHotspotHint(sec, n) {
  const id = sec.id + '-hint-hs';
  const st = typeof quizState !== 'undefined' && quizState[n];
  if (st && (st.done || st.selected)) { muDropHint(id); return; }
  requestAnimationFrame(() => {
    const h = muTapHint(sec, sec.querySelector('.mu-hs'), id);
    /* Elad 23.11 (ds 6): NO hand on a hotspot - the ripples + sparks alone mark it */
    if (h) { const hand = h.querySelector('.click-hint__hand'); if (hand) hand.remove(); }
    if (h) sec.addEventListener('pointerdown', () => muDropHint(id), { once: true });
  });
}
function muHubVisit(n) { MU_HUB.visited[n] = true; }
function muHubEnter() {
  const sec = document.getElementById('s5');
  if (!sec) return;
  sec.querySelectorAll('.mu-test').forEach(t => {
    const seen = !!MU_HUB.visited[t.dataset.target];
    t.classList.toggle('is-visited', seen);
    t.setAttribute('aria-label', t.dataset.name + (seen ? ' - تمّت مشاهدتها' : ''));
  });
  const all = [6, 7, 8].every(k => MU_HUB.visited[k]);
  const c = document.getElementById('s5-continue');
  if (c) c.disabled = !all;
  if (!Object.keys(MU_HUB.visited).length) requestAnimationFrame(() => {
    muTapHint(sec, sec.querySelector('.mu-test[data-target="6"] .mu-test-img'), 's5-hint-test');
  });
  else muDropHint('s5-hint-test');
}

/* HookOpenQuestion (deck 33): המשך opens once ANY text is in the box (notes) */
function muOpenGate(n) { const ta = document.getElementById(`s${n}-answer`), c = document.getElementById(`s${n}-continue`); if (ta && c) c.disabled = !ta.value.trim(); }

function muSSBubbles(n) { const host = document.getElementById(`s${n}`); if (host) requestAnimationFrame(() => decorateBubbles(host)); }

/* a companion clip restarts on every entry */
function muClipPlay(n) { const v = document.querySelector(`[data-screen="${n}"] video.mu-monster`); if (v) { try { v.currentTime = 0; } catch (e) {} const p = v.play(); if (p && p.catch) p.catch(() => {}); } }

/* ═══ S10 · deck 14-15 · FlipCards (template-library, Elad 22.11.26) - the template's JS as is ═══ */
const FLIP_SCREEN_ID = 's10', FLIP_CARDS = [0, 1, 2];
const mcFlipState = { flipped: {} };
function mcFlip(cardEl) {
  const i = Number(cardEl.dataset.index);
  const inner = cardEl.querySelector('.frc-card-inner');
  cardEl.classList.add('is-turning');
  if (inner) inner.addEventListener('transitionend', () => cardEl.classList.remove('is-turning'), { once: true });
  const open = cardEl.classList.toggle('is-flipped');
  cardEl.setAttribute('aria-expanded', String(open));
  const front = cardEl.querySelector('.frc-card-front'), back = cardEl.querySelector('.frc-card-back');
  if (front) front.toggleAttribute('aria-hidden', open);
  if (back) back.toggleAttribute('aria-hidden', !open);
  mcFlipState.flipped[i] = true;
  const h = document.getElementById(FLIP_SCREEN_ID + '-hint-cards');
  if (h) h.remove();
  mcFlipGate();
}
function mcFlipGate() {
  const c = document.getElementById(FLIP_SCREEN_ID + '-continue');
  if (c) c.disabled = FLIP_CARDS.some(i => !mcFlipState.flipped[i]);
}
function mcFlipEnter() {
  mcFlipGate();
  if (document.getElementById(FLIP_SCREEN_ID + '-hint-cards')) return;
  if (!FLIP_CARDS.some(k => mcFlipState.flipped[k])) mcFlipHint(0);
}
function mcFlipHint(k) {
  const sec = document.getElementById(FLIP_SCREEN_ID);
  const card = sec && sec.querySelector(`.frc-card[data-index="${k}"]`);
  if (!card) return;
  const old = document.getElementById(FLIP_SCREEN_ID + '-hint-cards');
  if (old) old.remove();
  const hint = makeClickHint(FLIP_SCREEN_ID + '-hint-cards');
  sec.appendChild(hint);
  requestAnimationFrame(() => {
    const sc = stageScale(), sr = sec.getBoundingClientRect(), r = card.getBoundingClientRect();
    hint.style.left = ((r.right - sr.left) / sc - 150 - 18) + 'px';
    hint.style.top = ((r.top - sr.top) / sc - 150 + 18) + 'px';
  });
}

/* ═══ S11 · deck 16 · the three boxes "float up like magic bubbles" (notes) - one after the other on a
   FRESH entry (the 09.11 rule: deck staged reveals are back); המשך stays open. ═══ */
const muRiseTimers = [];
function muBubblesRise(n) {
  if (!muFresh) return;
  const items = [...document.querySelectorAll(`#s${n} .mu-rise`)];
  muRiseTimers.splice(0).forEach(clearTimeout);
  items.forEach(it => it.classList.remove('is-in'));
  void document.body.offsetWidth;
  items.forEach((it, i) => muRiseTimers.push(setTimeout(() => it.classList.add('is-in'), 400 + i * 700)));
}

/* ═══════════════════════════════════════════════════════════════════
   Scroll screens with questions inside (deck 19+20 = S13), LIFTED WHOLESALE from character-materials-02 (26.10,
   approved; ScrollSetScreen policy, maven-skills §8l): one .cm-ss-sec per deck slide, the questions are ENGINE
   questions embedded in place (QUESTIONS `embedIn` + a pseudo screen outside every part range), each with its
   own צדקתי? and inline feedback; the screen's המשך opens once every question is answered AND the learner
   reached the end. A section after an unanswered question stays closed (cmSSReveal). Unchanged except: no inline
   (non-engine) questions in this unit - CM_SCROLL_QS is empty.
   ═══════════════════════════════════════════════════════════════════ */
const CM_SCROLL_QS = [];
const cmSS = { scr: {} };
const cmSSq = id => CM_SCROLL_QS.find(q => q.id === id);
const cmSSBox = id => document.querySelector(`[data-ss-q="${id}"]`);
const cmSSScr = n => (cmSS.scr[n] = cmSS.scr[n] || { end: false, devOpen: 0, hintTop: 0 });
const cmSSQs = n => CM_SCROLL_QS.filter(q => q.screen === n);
const CM_BULB = `<svg class="quiz-hint-icon" viewBox="0 0 25.9999 22.2883" fill="none" aria-hidden="true"><path d="M17.7925 2.76345C16.3676 1.37911 14.5057 0.68776 12.5488 0.815545C9.07995 1.04163 6.27286 3.9168 6.01796 7.50134C5.85646 9.77363 6.7035 11.9443 8.34374 13.4548C9.23036 14.2723 9.74016 15.465 9.74016 16.7265H11.2284H14.7733H16.2615C16.2615 15.4847 16.7919 14.2707 17.7181 13.3959C19.17 12.0263 20.0012 10.0751 20.0012 8.04361C20.0012 6.01215 19.1953 4.12486 17.7909 2.76018L17.7925 2.76345ZM13.0001 5.54524C11.6701 5.54524 10.5856 6.66582 10.5856 8.04525C10.5856 8.46956 10.2515 8.81524 9.84149 8.81524C9.43143 8.81524 9.09736 8.46956 9.09736 8.04525C9.09736 5.8172 10.8484 4.00527 13.0001 4.00527C13.4133 4.00527 13.7473 4.35094 13.7473 4.77525C13.7473 5.19957 13.4133 5.54524 13.0001 5.54524Z" fill="currentColor"/><path d="M9.73858 19.6245C9.73858 20.3289 9.99823 20.9908 10.478 21.4904L10.4938 21.5068C10.9783 22.0098 11.6242 22.2883 12.3114 22.2883H13.6888C14.3775 22.2883 15.025 22.0114 15.5111 21.5052C15.9956 21.0039 16.2631 20.3355 16.2631 19.6277V17.9895H9.73858V19.6245ZM11.2268 19.5294H14.7717V19.6277C14.7717 19.9243 14.6609 20.2077 14.4566 20.419C14.254 20.6254 13.9753 20.7483 13.6888 20.7483H12.3114C12.028 20.7483 11.7588 20.6336 11.5561 20.4305L11.5451 20.4174C11.3424 20.211 11.2268 19.9226 11.2268 19.6261V19.5311V19.5294Z" fill="currentColor"/><path d="M25.2558 7.27531H22.607C22.1954 7.27531 21.8629 7.62099 21.8629 8.0453C21.8629 8.46961 22.197 8.81529 22.607 8.81529H25.2558C25.6674 8.81529 25.9999 8.46961 25.9999 8.0453C25.9999 7.62099 25.6658 7.27531 25.2558 7.27531Z" fill="currentColor"/><path d="M4.1386 8.0453C4.1386 7.61935 3.80453 7.27531 3.39447 7.27531H0.744124C0.332481 7.27531 0 7.62099 0 8.0453C0 8.46961 0.334064 8.81529 0.744124 8.81529H3.39289C3.80453 8.81529 4.13701 8.46961 4.13701 8.0453H4.1386Z" fill="currentColor"/><path d="M20.8702 3.11398C21.0175 3.11398 21.1663 3.06811 21.2961 2.97472L23.4667 1.40198C23.804 1.15788 23.8847 0.677863 23.6488 0.328911C23.4129 -0.0200418 22.949 -0.105232 22.6118 0.140509L20.4412 1.71325C20.1039 1.95736 20.0232 2.43737 20.2591 2.78632C20.4032 3.00094 20.6343 3.11562 20.8702 3.11562V3.11398Z" fill="currentColor"/><path d="M4.70372 13.1172L2.53309 14.69C2.19586 14.9341 2.11512 15.4141 2.35102 15.763C2.49509 15.9777 2.72625 16.0923 2.96215 16.0923C3.10939 16.0923 3.25822 16.0465 3.38804 15.9531L5.55867 14.3803C5.8959 14.1362 5.97665 13.6562 5.74074 13.3073C5.50484 12.9583 5.04095 12.8731 4.70372 13.1189V13.1172Z" fill="currentColor"/><path d="M23.4668 14.6884L21.2961 13.1157C20.9589 12.8716 20.495 12.9567 20.2591 13.3041C20.0232 13.653 20.1055 14.133 20.4412 14.3771L22.6118 15.9499C22.7416 16.0449 22.8904 16.0891 23.0377 16.0891C23.272 16.0891 23.5032 15.9744 23.6488 15.7598C23.8847 15.4109 23.8024 14.9309 23.4668 14.6868V14.6884Z" fill="currentColor"/><path d="M5.55869 1.71322L3.38806 0.140478C3.05083 -0.103625 2.58694 -0.0184349 2.35104 0.328879C2.11513 0.677832 2.19746 1.15785 2.53311 1.40195L4.70374 2.97469C4.83356 3.06971 4.98239 3.11395 5.12963 3.11395C5.36395 3.11395 5.5951 2.99927 5.74076 2.78465C5.97666 2.4357 5.89434 1.95569 5.55869 1.71158V1.71322Z" fill="currentColor"/></svg>`;
function cmScrollBuild() {
  if (typeof CM_SCROLL_QS === 'undefined') return;
  CM_SCROLL_QS.forEach(q => {
    const scroll = document.getElementById(`s${q.screen}-scroll`);
    if (!scroll) return;   /* another component's screen */
    cmSS[q.id] = { attempts: 0, done: false, sel: [] };
    const stem = scroll.querySelector(`[data-ss-stem="${q.id}"]`);
    if (stem && q.stem) stem.innerHTML = q.stem;
    const tbl = scroll.querySelector(`[data-ss-table="${q.id}"]`);
    if (tbl && q.content) tbl.innerHTML = q.content;
    const box = cmSSBox(q.id);
    if (!box) return;
    const multi = q.type === 'multi';
    /* 26.10: a dropdown question (deck 57's key tree) - selects in the layout */
    const ddSel = i => `<select class="dd-select" data-slot="${i}" onchange="cmSSDropChange('${q.id}')">
      <option value="" disabled hidden selected>${q.blanks[i].placeholder || 'اختاروا'}</option>${q.blanks[i].pool.map(v => `<option value="${v}">${v}</option>`).join('')}</select>`;
    const answers = q.type === 'dropdown'
      ? q.layout.replace(/\{\{(\d+)\}\}/g, (_, i) => ddSel(Number(i)))
      : null;
    box.innerHTML = answers !== null ? `${answers}
      <div class="cm-ss-actions">
        <button type="button" class="quiz-check cm-ss-check" disabled onclick="cmSSCheck('${q.id}')"><span class="nav-label" data-label="هل إجابتي صحيحة؟">هل إجابتي صحيحة؟</span></button>
        ${q.hint && q.hintPolicy !== 'none' ? `<button type="button" class="quiz-hint cm-ss-hintbtn"${q.hintPolicy === 'after-wrong' ? ' hidden' : ''} aria-expanded="false" onclick="cmSSHintToggle('${q.id}')">${CM_BULB}<span class="nav-label" data-label="هل يمكنني الحصول على تلميح؟">هل يمكنني الحصول على تلميح؟</span></button>` : ''}
      </div>
      <div class="cm-ss-fb" aria-live="polite"></div>` : `
      <div class="scq-answers" role="${multi ? 'group' : 'radiogroup'}" aria-label="خيارات الإجابة">
        ${q.options.map(o => `
        <div class="scq-opt ${multi ? 'is-multi' : ''}" role="${multi ? 'checkbox' : 'radio'}" aria-checked="false" tabindex="0"
             data-id="${o.id}" onclick="cmSSSelect('${q.id}', this)"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cmSSSelect('${q.id}', this);}">
          <span class="scq-radio ${multi ? 'is-box' : ''}"></span>
          <span class="scq-opt-text">${o.html}</span>
        </div>`).join('')}
      </div>
      <div class="cm-ss-actions">
        <button type="button" class="quiz-check cm-ss-check" disabled onclick="cmSSCheck('${q.id}')"><span class="nav-label" data-label="هل إجابتي صحيحة؟">هل إجابتي صحيحة؟</span></button>
        ${q.hint && q.hintPolicy !== 'none' ? `<button type="button" class="quiz-hint cm-ss-hintbtn"${q.hintPolicy === 'after-wrong' ? ' hidden' : ''} aria-expanded="false" onclick="cmSSHintToggle('${q.id}')">${CM_BULB}<span class="nav-label" data-label="هل يمكنني الحصول على تلميح؟">هل يمكنني الحصول على تلميح؟</span></button>` : ''}
      </div>
      <div class="cm-ss-fb" aria-live="polite"></div>`;
  });
  document.querySelectorAll('.cm-ss-screen').forEach(sec => {
    const n = Number(sec.dataset.screen), scroll = document.getElementById(`s${n}-scroll`);
    if (!scroll) return;
    /* the gesture goes on the learner's own scroll - not on the smooth
       scrollIntoView that brings a feedback panel into view (a move of 40px+
       away from where the hint was shown) */
    scroll.addEventListener('scroll', () => {
      const h = document.getElementById(`s${n}-hint-scroll`);
      if (h && Math.abs(scroll.scrollTop - cmSSScr(n).hintTop) > 40) h.remove();
      cmSSLatchEnd(n);
    }, { passive: true });
    cmSSReveal(n);
  });
}
/* Elad 26.10: the scroll opens step by step - a section AFTER an unanswered
   question stays closed until that question is answered (S5: deck 8 + 9 show on
   entry; 9 opens 10 + 11, 11 opens 12 + 13, 13 opens 14, 14 opens 15).
   `devOpen` lets the DEV bar's n.k reach a section without answering. */
function cmSSReveal(n) {
  const secs = [...document.querySelectorAll(`#s${n} .cm-ss-sec`)];
  let open = true;
  secs.forEach((sec, i) => {
    sec.classList.toggle('is-locked', !open && i >= cmSSScr(n).devOpen);
    const qb = sec.querySelector('[data-ss-q]');
    if (qb && !(cmSS[qb.dataset.ssQ] && cmSS[qb.dataset.ssQ].done)) open = false;
    const eb = sec.querySelector('[data-embed-q]');
    if (eb && !(typeof quizState !== 'undefined' && quizState[eb.dataset.embedQ] && quizState[eb.dataset.embedQ].done)) open = false;
  });
}
/* the scroll gesture beside the bar whenever there is more below the view -
   on entry and again each time an answer opens the next section (Elad 26.10) */
function cmSSHint(n, delay) {
  const sec = document.getElementById(`s${n}`), sc = document.getElementById(`s${n}-scroll`);
  if (!sec || !sc || typeof makeClickHint !== 'function') return;
  setTimeout(() => {
    if (!sec.classList.contains('active')) return;
    const id = `s${n}-hint-scroll`, old = document.getElementById(id);
    if (old) old.remove();
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 8) return;   /* nothing more below */
    cmSSScr(n).hintTop = sc.scrollTop;
    const hint = makeClickHint(id);
    hint.addEventListener('animationend', e => {
      if (e.target === hint && e.animationName === 'hintDrift') hint.remove();
    });
    sec.appendChild(hint);
  }, delay);
}
function cmSSLatchEnd(n) {
  const sc = document.getElementById(`s${n}-scroll`);
  /* "the end" is the end of the WHOLE scroll: only once the last section is open */
  const last = document.querySelector(`#s${n} .cm-ss-sec:last-child`);
  if (sc && sc.clientHeight && last && !last.classList.contains('is-locked') &&
      sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 8) cmSSScr(n).end = true;
  cmSSGate(n);
}
function cmSSGate(n) {
  const btn = document.getElementById(`s${n}-continue`);
  if (!btn || typeof CM_SCROLL_QS === 'undefined') return;
  const embedsDone = (typeof QUESTIONS === 'undefined') || QUESTIONS.filter(q => q.embedIn === n)
    .every(q => quizState[q.screen] && quizState[q.screen].done);
  /* Elad 24.11 (ds 15): המשך opens once every question is answered (its feedback seen) - no need to scroll to the end */
  btn.disabled = !(embedsDone && cmSSQs(n).every(q => cmSS[q.id] && cmSS[q.id].done));
}
/* on entry: re-check the gate, and show the scroll gesture when there is more
   below (measured on entry - a display:none scroller measures 0) */
function cmScrollEnter(n) {
  if (!document.getElementById(`s${n}-scroll`)) return;
  cmSSReveal(n);
  cmSSLatchEnd(n);
  /* Elad 24.11 (ds 13, גורף): on a scroll with question SECTIONS the gesture waits for the first section's צדקתי? -
     never on entry (cmEmbedCheck / the resolved handler show it); a plain reading scroll keeps it on entry */
  if (!document.querySelector(`#s${n} [data-embed-q], #s${n} [data-ss-q]`)) cmSSHint(n, 320);
}
/* DEV bar: "n.k" lands on the k-th deck slide inside a scroll screen and
   reports the step back, so the arrows walk n.1 … n.last (engine.js hook) */
function devGoToStep(n, k) {
  const sc = document.getElementById(`s${n}-scroll`);
  if (!sc) return;
  cmSSScr(n).devOpen = Math.max(cmSSScr(n).devOpen, k);   /* review only: open up to slide k */
  cmSSReveal(n);
  muSSBubbles(n);
  const sec = sc.querySelectorAll('.cm-ss-sec')[k - 1];
  if (!sec) return;
  sc.scrollTop = sec.offsetTop;
  if (window.parent !== window) window.parent.postMessage({ type: 'DEV_SCREEN', screen: n, step: k }, '*');
}
/* ── an ENGINE question embedded in a scroll section (26.10, deck 69: a drag in a
   scroll). Its QUESTIONS entry carries `embedIn: <host screen>` and a pseudo screen
   number outside every part range, so quizBuildScreens skips it; here it is built
   into [data-embed-q] as a .quiz-screen wrapper, so the engine's own drag, marks,
   retry, partly-right wording, answer toggle and hint card all work unchanged. The
   scroll-set rules hold: its צדקתי? sits under the question and never becomes המשך,
   the feedback is inline, the screen's המשך is the only way on. ── */
function cmEmbedBuild() {
  if (typeof QUESTIONS === 'undefined') return;
  QUESTIONS.filter(q => q.embedIn !== undefined).forEach(q => {
    const host = document.querySelector(`[data-embed-q="${q.screen}"]`);
    if (!host) return;
    quizState[q.screen] = { attempts: 0, done: false, hintUsed: false, selected: null, selectedSet: [], drops: {} };
    host.innerHTML = `<div class="quiz-screen cm-embed" id="q${q.screen}" data-screen="${q.screen}">
      ${q.stem ? `<div class="quiz-stem">${q.stem}</div>` : ''}
      ${quizInteractionHTML(q)}
      <div class="cm-ss-actions">
        <button type="button" class="quiz-check cm-ss-check" id="q${q.screen}-check" disabled onclick="cmEmbedCheck(${q.screen})"><span class="nav-label" data-label="هل إجابتي صحيحة؟">هل إجابتي صحيحة؟</span></button>
        ${q.hintPolicy === 'none' ? '' : `<button type="button" class="quiz-hint cm-ss-hintbtn" id="q${q.screen}-hint" onclick="quizOpenHint(${q.screen})"${q.hintPolicy === 'after-wrong' ? ' style="visibility:hidden"' : ''}>${CM_BULB}<span class="nav-label" data-label="هل يمكنني الحصول على تلميح؟">هل يمكنني الحصول على تلميح؟</span></button>`}
      </div>
      <div class="quiz-feedbox" id="q${q.screen}-feedbox"></div>
    </div>`;
    if (q.type === 'dnd') quizDndRender(q.screen, q);
    /* resolved: the bar label stays צדקתי? (disabled), the host scroll opens on */
    window[`s${q.screen}Resolved`] = () => {
      const c = document.getElementById(`q${q.screen}-check`);
      if (c) { navLabel(c, 'هل إجابتي صحيحة؟'); c.disabled = true; }
      cmSSReveal(q.embedIn); cmSSGate(q.embedIn);
      /* Elad 23.11 (ds 15): the scroll gesture replays only when an answer OPENS a new section - never after the screen's
         last question (nothing new to scroll to) */
      /* a section that just opened was display:none when its bubbles were drawn - draw them now */
      muSSBubbles(q.embedIn);
      const sibs = QUESTIONS.filter(x => x.embedIn === q.embedIn);
      if (sibs[sibs.length - 1] !== q) cmSSHint(q.embedIn, 900);
      else { const h = document.getElementById(`s${q.embedIn}-hint-scroll`); if (h) h.remove(); }
      const fb = document.getElementById(`q${q.screen}-feedbox`);
      if (fb) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
  });
}
function cmEmbedCheck(n) {
  const st = quizState[n];
  if (!st || st.done) return;   /* the engine would treat a second press as "next" */
  quizCheck(n);
  const fb = document.getElementById(`q${n}-feedbox`);
  if (fb && !st.done) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  /* Elad 24.11 (ds 13): the first press of צדקתי? in the FIRST section brings the scroll gesture (a resolved answer gets it
     from the resolved handler, which opens the next section) */
  const q = QUESTIONS.find(x => x.screen === n), first = q && QUESTIONS.find(x => x.embedIn === q.embedIn);
  if (q && first === q && !st.done) cmSSHint(q.embedIn, 900);
}
/* on entering a host screen: the drag gesture hint, measured now (visible) */
function cmEmbedEnter(host) {
  QUESTIONS.filter(q => q.embedIn === host && q.type === 'dnd').forEach(q => quizDndHintInit(q.screen));
}

cmScrollBuild();
cmEmbedBuild();

/* ═══ S13 · deck 19+20 - the scroll's own stepper strip (stations 3-4 of c02): station 3 is current until the
   deck-19 question resolves, then 4. The drag hint of the deck-20 question is measured when its section OPENS
   (a locked section is display:none and measures 0). ═══ */
/* this unit: S13 = deck 19-22, the four sections of comp 02's one question (notes "שאלה 1 - סעיף k מתוך 4") */
const M2_SS_STEPS = {};   /* per scroll screen: { group, total, parts: [pseudo screens], first } - filled as components land */
function m2SSStepper(n) {
  const cfg = M2_SS_STEPS[n], host = document.getElementById(`s${n}-stepper`);
  if (!cfg || !host) return;
  const k = cfg.parts.findIndex(s => !(quizState[s] && quizState[s].done));
  const cur = cfg.first + (k < 0 ? cfg.parts.length - 1 : k);
  if (!host.firstChild) host.innerHTML = quizStepperHTML({ step: { group: cfg.group, index: cur, total: cfg.total } });
  quizStepperPaint(host.querySelector('.qstepper'), cfg.group, cur);
}
function m2SSEnter(n) {
  m2SSStepper(n);
  const host = document.getElementById(`s${n}`);
  if (host && typeof decorateBubbles === 'function') requestAnimationFrame(() => decorateBubbles(host));
  cmScrollEnter(n);
  cmEmbedEnter(n);
}
/* chain onto the resolved hooks cmEmbedBuild installed: repaint the strip; when a part opens the next section,
   give its drag the gesture once it is visible */
Object.entries(M2_SS_STEPS).forEach(([n, cfg]) => {
  n = Number(n);
  cfg.parts.forEach((s, i) => {
    const before = window[`s${s}Resolved`];
    window[`s${s}Resolved`] = () => {
      if (before) before();
      m2SSStepper(n);
      /* a section that just opened was display:none when its bubbles were drawn - draw them now (S35's closing) */
      const host = document.getElementById(`s${n}`);
      if (host && typeof decorateBubbles === 'function') requestAnimationFrame(() => { decorateBubbles(host); muPaintCharacters(host); });
      const next = cfg.parts[i + 1];
      const nq = next && QUESTIONS.find(q => q.screen === next);
      if (nq && nq.type === 'dnd') setTimeout(() => quizDndHintInit(next), 400);
    };
  });
});


/* ═══ component 01 · this unit's own pieces (prefix pm) ═══════════════════════════════════════════ */

/* S1 · deck 4 · HookOpenQuestion: "סיימתי" opens once something is written; pressing it locks the answer, brings the
   companion + its bubble up, and only then המשך appears (deck notes). The state survives a revisit. */
const PM_HOOK = {};
function pmHookInput(n) {
  const ta = document.getElementById(`s${n}-answer`), d = document.getElementById(`s${n}-done`);
  if (ta && d && !PM_HOOK[n]) d.disabled = !ta.value.trim();
}
function pmHookPaint(n) {
  const sec = document.getElementById(`s${n}`), ta = document.getElementById(`s${n}-answer`);
  const d = document.getElementById(`s${n}-done`), c = document.getElementById(`s${n}-continue`);
  if (!sec) return;
  const done = !!PM_HOOK[n];
  sec.classList.toggle('is-done', done);
  if (ta) ta.readOnly = done;
  if (d) d.disabled = done || !(ta && ta.value.trim());
  if (c) c.hidden = !done;
  if (done) requestAnimationFrame(() => decorateBubbles(sec));
}
function pmHookDone(n) { PM_HOOK[n] = true; pmHookPaint(n); }
function pmHookEnter(n) { pmHookPaint(n); }

/* Elad 25.11 (ds 20): on a question whose story runs the full width, the photo's TOP sits on the top of the bold question
   line (the text's own top, not the line box) - measured, so it holds for any story length and window size. */
function pmPhotoAlign(sec) {
  const ask = sec.querySelector('.quiz-stem p.mu-ask'), box = sec.querySelector('.quiz-content'), cols = sec.querySelector('.quiz-cols');
  if (!ask || !box || !cols || !ask.firstChild) return;
  const r = document.createRange(); r.selectNodeContents(ask);
  const k = stageScale(), t = (r.getBoundingClientRect().top - cols.getBoundingClientRect().top) / k;
  const fs = parseFloat(getComputedStyle(ask).fontSize), lh = r.getBoundingClientRect().height / k;
  box.style.top = Math.round(t + Math.max(0, (lh - fs * 1.05) / 2)) + 'px';   /* glyph top inside its line */
}
window.addEventListener('resize', () => requestAnimationFrame(() => {
  const sec = document.querySelector('.screen.active.pm-q-photo--wide:not(.pm-photo-pin)'); if (sec) pmPhotoAlign(sec);
}));

/* Elad 25.11 (ds 52): a click hint (the glove) on the האזנה button, until the learner presses it once */
const PM_READ_HEARD = {};
function pmReadHint(n) {
  if (PM_READ_HEARD[n]) return;
  const sec = document.getElementById(`s${n}`);
  requestAnimationFrame(() => { const b = document.getElementById(`s${n}-audio`); if (sec && b) muTapHint(sec, b, `s${n}-hint-audio`, -52, 6); });
}

/* ═══════════════════════════════════════════════════════════════════
   methodica-science-accum-mode-01 - this unit's own behaviour (prefix am)
   ═══════════════════════════════════════════════════════════════════ */

/* S1 · deck 4 · the opening video = a YouTube embed (Elad 01.12, link from the new deck's notes). The iframe cannot tell
   us when it ended, so המשך is open from the start; when the learner leaves the screen the player is reloaded, which stops
   the sound (a playing embed would otherwise keep talking under the next screen). */
/* QA 06.12 (Elad ds 1): המשך opens only when the opening clip has ENDED - func-agebric-03's S6 gate (25.11) as is:
   player state 0 over the IFrame postMessage channel (enablejsapi=1, no external script). Once seen it stays open.
   Safety: a player ERROR opens it at once, and if the player never answers (offline, blocked) it opens after 8 s,
   so no learner is ever stuck. Leaving the screen stops the clip (amYtLeave). */
let amVidDone = false;
try { amVidDone = sessionStorage.getItem('am-vid-done') === '1'; } catch (e) {}
function amYtPost(f, msg) { try { f.contentWindow.postMessage(JSON.stringify(msg), '*'); } catch (e) {} }
function amYtListen(f) {
  let tries = 0;
  clearInterval(f._amListen);
  f._amListen = setInterval(() => {
    if (f.dataset.ytHeard === '1' || ++tries > 40) { clearInterval(f._amListen); return; }
    amYtPost(f, { event: 'listening', id: f.id, channel: 'widget' });
  }, 400);
}
function amVidOpen() {
  amVidDone = true;
  try { sessionStorage.setItem('am-vid-done', '1'); } catch (e) {}
  const b = document.getElementById('s1-continue'); if (b) b.disabled = false;
}
window.addEventListener('message', e => {
  if (!/youtube(-nocookie)?\.com$/.test((e.origin || '').replace(/^https?:\/\/(www\.)?/, ''))) return;
  const f = document.getElementById('s1-yt');
  if (!f || f.contentWindow !== e.source) return;
  let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
  f.dataset.ytHeard = '1';
  if (d && d.event === 'onError') { amVidOpen(); return; }   /* the clip cannot play (embed refused, removed, file://): never lock */
  if (d && d.info && d.info.playerState === 0) amVidOpen();
});
function amOpenEnter() {
  const f = document.getElementById('s1-yt'), b = document.getElementById('s1-continue');
  if (!f || !b) return;
  b.disabled = !amVidDone;
  if (amVidDone) return;
  if (!f._amWired) { f._amWired = true; f.addEventListener('load', () => { f.dataset.ytHeard = ''; amYtListen(f); }); }
  amYtListen(f);
  clearTimeout(f._amSafe);
  f._amSafe = setTimeout(() => { if (f.dataset.ytHeard !== '1' && currentScreen === 1) amVidOpen(); }, 8000);
}
function amYtLeave(n) {
  /* a frame that was never opened has no src yet (data-src, rollout phase 1): nothing to stop */
  document.querySelectorAll(`[data-screen="${n}"] iframe[data-yt]`).forEach(f => { const src = f.getAttribute('src'); if (src) f.setAttribute('src', src); });
}

/* S2 · deck 6 · the menu: a single choice with NO feedback and NO key (notes: "אחרי לחיצה - רק חיווי גרפי על התפריט ...
   + כפתור המשך פעיל"). The pick can be changed; it is remembered on a revisit. */
const AM_MENU = { pick: null };
function amMenuPick(el) { AM_MENU.pick = el.dataset.id; amMenuEnter(); }
function amMenuEnter() {
  const sec = document.getElementById('s2'); if (!sec) return;
  sec.querySelectorAll('.am-menu-opt').forEach(o => { const on = o.dataset.id === AM_MENU.pick; o.classList.toggle('selected', on); o.setAttribute('aria-checked', String(on)); });
  const c = document.getElementById('s2-continue'); if (c) c.disabled = !AM_MENU.pick;
  if (!AM_MENU.pick) requestAnimationFrame(() => muTapHint(sec, sec.querySelector('.am-menu-opt'), 's2-hint-menu', 0, 8));
  else muDropHint('s2-hint-menu');
}

/* S4 · deck 8 · the model: six transition pills, each opens its popup screen (5-10 = deck 9, 10, 12, 13, 14, 15).
   Notes: the pills blink (twice - standing) until touched; המשך is ALWAYS active, but while some transitions were not
   opened it raises a recommendation instead of advancing - "רק רגע..." the first time, "עוד מאמץ קטן..." the second -
   and the third press advances anyway. The word "מודל" opens the definition box. */
const AM_HUB = { visited: {}, nags: 0, touched: false };
const AM_POPS = [5, 6, 7, 8, 9, 10];
function amHubOpen(n) { AM_HUB.touched = true; amHubNag(null); goTo(n); }
function amHubNag(k) {
  const sec = document.getElementById('s4'); if (!sec) return;
  sec.querySelectorAll('.am-nag').forEach(c => c.classList.toggle('is-open', c.dataset.nag === String(k)));
}
function amHubNext() {
  const all = AM_POPS.every(k => AM_HUB.visited[k]);
  if (all || AM_HUB.nags >= 2) { amHubNag(null); goTo(11); return; }
  AM_HUB.nags += 1; amHubNag(AM_HUB.nags);
}
function amHubEnter() {
  const sec = document.getElementById('s4'); if (!sec) return;
  sec.querySelectorAll('.am-tr').forEach(t => {
    const seen = !!AM_HUB.visited[t.dataset.target];
    t.classList.toggle('is-visited', seen);
    t.setAttribute('aria-label', t.dataset.name + (seen ? ' - تمّت مشاهدته' : ''));
  });
  sec.classList.toggle('is-touched', AM_HUB.touched);
  amHubNag(null);
}
/* QA 06.12: the popup closes back to the model by its X or Esc (the arrows stay put - the popup has no bar buttons) */
function amPopClose() { goTo(4); }
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || typeof currentScreen === 'undefined' || currentScreen < 5 || currentScreen > 10) return;
  e.preventDefault(); amPopClose();
});
function amPopEnter(n) { AM_HUB.visited[n] = true; AM_HUB.touched = true; if (document.getElementById(`s${n}-video`)) muVidEnter(n); }
document.addEventListener('pointerdown', e => {   /* a nag card goes on the next touch anywhere but המשך */
  if (typeof currentScreen === 'undefined' || currentScreen !== 4) return;
  if (!e.target.closest('#s4-continue')) amHubNag(null);
});

/* S11 · deck 16 · the closed jar: חימום crossfades the jar to its heated frame (lower water line) while vapour fills
   the jar and the volume readout runs 50 -> 48 מ"ל (mass stays 50 גרם); the "תוצאה" box rises when the run ends and
   המשך opens. קירור runs it back. The heating always stops at the heated frame (notes: never boil the jar dry).
   S12 · deck 17 · the same two buttons over the particle jar: a canvas of particles - the liquid ones jostle at the
   bottom, heating releases a few of them into the jar where they fly fast and bounce off the walls; cooling brings
   them back. */
const AM_SIM = { 11: { hot: false, busy: false, ran: false }, 12: { hot: false, busy: false, ran: false } };
const AM_SIM_MS = 3600;
function amSimPaint(n) {
  const sec = document.getElementById(`s${n}`), st = AM_SIM[n]; if (!sec) return;
  sec.classList.toggle('is-hot', st.hot);
  sec.classList.toggle('is-ran', st.ran);
  const h = document.getElementById(`s${n}-heat`), k = document.getElementById(`s${n}-cool`);
  if (h) h.disabled = st.busy || st.hot;
  if (k) k.disabled = st.busy || !st.hot;
  const c = document.getElementById(`s${n}-continue`); if (c) c.disabled = !st.ran;
}
/* QA 06.12 (Elad ds 11): the water LEVEL follows the number on the same clock - the cold photo's water is clipped under
   an elliptical surface (measured on the photo: centre x 400, rx 312, ry 19; 50 מ"ל = surface centre y 625, 48 מ"ל = 682)
   over the empty-jar photo, with a sheen at the surface and an arrow from the jar bottom (y 800) up to the water line. */
const AM_LVL = { cx: 400, rx: 312, ry: 19, y50: 625, y48: 682, bottom: 800 };
function amJarLevel(v) {
  const L = AM_LVL, y = L.y50 + (L.y48 - L.y50) * (50 - v) / 2, top = y - L.ry;
  const path = document.getElementById('s11-wpath'); if (!path) return;
  path.setAttribute('d', `M ${L.cx - L.rx} ${y} A ${L.rx} ${L.ry} 0 0 1 ${L.cx + L.rx} ${y} L ${L.cx + L.rx} 875 L ${L.cx - L.rx} 875 Z`);
  const sh = document.getElementById('s11-sheen'); if (sh) sh.setAttribute('cy', y);
  /* QA 06.12 (Elad: "on the side, not on the jar"): the arrow stands left of the glass (x 34, outside its outer edge at 72), from
     the jar's base (846) up to the water line where it meets the wall (= the ellipse centre line y); a dashed tick joins them */
  const ar = document.getElementById('s11-arrow-in'); if (ar) ar.setAttribute('y2', y);   /* marker refX = its tip: the tip lands ON the line */
  const tk = document.getElementById('s11-arrow-tick'); if (tk) { tk.setAttribute('y1', y); tk.setAttribute('y2', y); }
}
function amSimVolume(to) {
  const el = document.getElementById('s11-vol'); if (!el) return;
  const from = parseFloat(el.dataset.v || '50'), t0 = performance.now();
  const step = t => {
    const p = Math.min(1, (t - t0) / AM_SIM_MS), v = from + (to - from) * p;
    el.dataset.v = String(v); el.textContent = String(Math.round(v)); amJarLevel(v);
    if (p < 1) requestAnimationFrame(step);
    else { el.dataset.v = String(to); el.textContent = String(to); const b = el.closest('.am-sim-vol'); if (b) { b.classList.remove('is-pulse'); void b.offsetWidth; b.classList.add('is-pulse'); } }
  };
  requestAnimationFrame(step);
}
function amSimRun(n, hot) {
  const st = AM_SIM[n]; if (st.busy || st.hot === hot) return;
  muDropHint(`s${n}-hint-heat`);
  st.busy = true; st.hot = hot; amSimPaint(n);
  if (n === 11) amSimVolume(hot ? 48 : 50);
  if (n === 12) amPartHeat(hot);
  setTimeout(() => { st.busy = false; if (hot) st.ran = true; amSimPaint(n); }, AM_SIM_MS);
}
function amSimEnter(n) {
  const sec = document.getElementById(`s${n}`), st = AM_SIM[n];
  amSimPaint(n);
  if (n === 11) { const el = document.getElementById('s11-vol'); amJarLevel(parseFloat((el && el.dataset.v) || '50')); muReadEnter('11b'); }
  if (n === 12) amPartStart();
  if (!st.ran && !st.hot && sec) requestAnimationFrame(() => muTapHint(sec, document.getElementById(`s${n}-heat`), `s${n}-hint-heat`));
}

/* the particle jar (S12) - Elad 01.12 ("step this up, the balls clip the jar"): a small physics model inside the jar's own
   INTERIOR (a rounded box measured on the picture; coordinates in 400 x 437 units = the jar picture box), drawn on a 2x
   canvas between the jar picture and a faint copy of it, so the particles sit behind the glass. Liquid: gravity, the
   particles rest on one another (pair separation) and slide at a medium pace. Heating: the top layer breaks free and flies
   fast in straight lines, bouncing off the walls, the lid line and the liquid; cooling: they fall back and settle. */
const AM_PART = { ps: [], raf: 0, hot: false, built: false, last: 0 };
const AM_JAR = { l: 58, r: 344, t: 126, f: 384, rad: 36, R: 12 };
/* QA 06.12 (Elad ds 12, after the partical-01 states applet the content expert approved): the liquid lives in THREE depth
   layers (back smaller + paler, its floor a little higher = perspective); particles collide only inside their own layer,
   so the layers slide over one another (3D), and every liquid particle keeps jostling. Gas: fast, elastic off every wall.
   07.12 Elad: "I liked the animation from before better" - this version is back (the honeycomb rebuild is retired). */
const AM_LAYERS = [{ s: 0.8, lift: 14 }, { s: 0.9, lift: 7 }, { s: 1, lift: 0 }];
const AM_GAS_V = 7.4;
function amPartBuild() {
  if (AM_PART.built) return; AM_PART.built = true;
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;   /* seeded: the same picture every visit */
  const J = AM_JAR, R = J.R;
  for (let i = 0; i < 48; i++) {
    const z = i % 3;
    AM_PART.ps.push({ z, x: J.l + R + 14 + rnd() * (J.r - J.l - 2 * R - 28), y: J.f - R - 6 - rnd() * 70, vx: 0, vy: 0, gas: false, ph: rnd() * 6.28, ph2: rnd() * 6.28 });
  }
  for (let k = 0; k < 700; k++) amPartStep(16, true);   /* settle the pile before the first frame */
}
const amPartR = p => AM_JAR.R * (p.gas ? 1 : AM_LAYERS[p.z].s);
/* keep a particle inside the rounded interior; returns true when it touched a wall */
function amPartWall(p, bounce) {
  const J = AM_JAR, R = J.R, l = J.l + R, r = J.r - R, t = J.t + R, f = J.f - R, c = Math.max(0, J.rad - R);
  let hit = false;
  const cx = Math.min(Math.max(p.x, l + c), r - c), cy = Math.min(Math.max(p.y, t + c), f - c);
  let dx = p.x - cx, dy = p.y - cy;
  const inCorner = dx !== 0 && dy !== 0;
  if (inCorner) {
    const d = Math.hypot(dx, dy);
    if (d > c) { const nx = dx / d, ny = dy / d; p.x = cx + nx * c; p.y = cy + ny * c; const vn = p.vx * nx + p.vy * ny; if (vn > 0) { p.vx -= (1 + bounce) * vn * nx; p.vy -= (1 + bounce) * vn * ny; } hit = true; }
  } else {
    if (p.x < l) { p.x = l; if (p.vx < 0) p.vx = -p.vx * bounce; hit = true; } else if (p.x > r) { p.x = r; if (p.vx > 0) p.vx = -p.vx * bounce; hit = true; }
    if (p.y < t) { p.y = t; if (p.vy < 0) p.vy = -p.vy * bounce; hit = true; } else if (p.y > f) { p.y = f; if (p.vy > 0) p.vy = -p.vy * bounce; hit = true; }
  }
  return hit;
}
function amPartStep(ms, quiet) {
  const ps = AM_PART.ps, dt = Math.min(ms, 32) / 16.67;
  ps.forEach(p => {
    if (p.gas) {   /* a gas particle keeps a high, constant speed */
      const v = Math.hypot(p.vx, p.vy) || 1; p.vx = p.vx / v * AM_GAS_V; p.vy = p.vy / v * AM_GAS_V;
    } else {
      p.vy += 0.2 * dt;
      if (!quiet) {   /* liquid: a lively, uneven jostle - particles roll and climb over their neighbours */
        p.ph += 0.07 * dt; p.ph2 += 0.045 * dt;
        p.vx += (Math.cos(p.ph * 1.7) * 0.32 + Math.sin(p.ph2 * 2.9) * 0.18) * dt;
        p.vy += (Math.sin(p.ph * 2.3) * 0.26 - 0.08) * dt;
      }
      p.vx *= 0.93; p.vy *= 0.95;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
  });
  for (let it = 0; it < 7; it++) {
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      if (!a.gas && !b.gas && a.z !== b.z) continue;   /* different depth layers pass in front of / behind each other */
      let dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy, min = amPartR(a) + amPartR(b);
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = (min - d) / 2;
      if (a.gas !== b.gas) {   /* gas bounces off the liquid, the liquid barely moves */
        const g = a.gas ? a : b, sgn = a.gas ? -1 : 1;
        g.x += sgn * nx * push * 2; g.y += sgn * ny * push * 2;
        const vn = g.vx * nx * sgn + g.vy * ny * sgn; if (vn < 0) { g.vx -= 2 * vn * nx * sgn; g.vy -= 2 * vn * ny * sgn; }
      } else {
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const k = a.gas ? 1 : 0.6; a.vx += rv * nx * k; a.vy += rv * ny * k; b.vx -= rv * nx * k; b.vy -= rv * ny * k; }
      }
    }
    ps.forEach(p => amPartWall(p, p.gas ? 1 : 0.35));
  }
}
function amPartHeat(hot) {
  AM_PART.hot = hot;
  const ps = AM_PART.ps;
  if (!hot) { ps.forEach(p => { if (p.gas) { p.gas = false; p.vx *= 0.3; p.vy = Math.abs(p.vy) * 0.3; } }); return; }
  /* the top layer leaves the liquid, one after another over the heating time */
  const top = ps.slice().sort((a, b) => a.y - b.y).slice(0, 8);
  top.forEach((p, i) => setTimeout(() => {
    if (!AM_PART.hot) return;
    const a = -Math.PI / 2 + ((i % 2) ? 1 : -1) * (0.25 + (i * 0.13) % 0.6);
    p.gas = true; p.vx = Math.cos(a) * AM_GAS_V; p.vy = Math.sin(a) * AM_GAS_V;
  }, 250 + i * 380));
}
function amPartDraw() {
  const cv = document.getElementById('s12-canvas'); if (!cv) return;
  const g = cv.getContext('2d');
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 400, 437);
  const depth = p => (p.gas ? 3 : p.z);
  AM_PART.ps.slice().sort((a, b) => depth(a) - depth(b) || a.y - b.y).forEach(p => {
    const R = amPartR(p), back = !p.gas && p.z < 2, y = p.y - (p.gas ? 0 : AM_LAYERS[p.z].lift);
    g.fillStyle = 'rgba(12, 60, 110, .14)'; g.beginPath(); g.ellipse(p.x + 1.2, y + 2.2, R, R * 0.96, 0, 0, 6.2832); g.fill();
    const gr = g.createRadialGradient(p.x - R * 0.36, y - R * 0.42, R * 0.08, p.x, y, R);
    if (p.z === 0 && !p.gas) { gr.addColorStop(0, '#F5FCFF'); gr.addColorStop(0.3, '#B9E3FB'); gr.addColorStop(0.7, '#78BFEE'); gr.addColorStop(1, '#4E98D2'); }
    else if (back) { gr.addColorStop(0, '#F3FBFF'); gr.addColorStop(0.26, '#A3DBFA'); gr.addColorStop(0.66, '#4FAAE9'); gr.addColorStop(1, '#2C7DC4'); }
    else { gr.addColorStop(0, '#F2FBFF'); gr.addColorStop(0.22, '#8FD3FA'); gr.addColorStop(0.62, '#2F9BE6'); gr.addColorStop(1, '#1668B8'); }
    g.fillStyle = gr; g.beginPath(); g.arc(p.x, y, R, 0, 6.2832); g.fill();
    g.strokeStyle = back ? 'rgba(10, 70, 140, .35)' : 'rgba(10, 70, 140, .6)'; g.lineWidth = 0.8; g.stroke();
  });
}
function amPartStart() {
  amPartBuild(); cancelAnimationFrame(AM_PART.raf); AM_PART.last = 0;
  const loop = t => {
    if (typeof currentScreen !== 'undefined' && currentScreen !== 12) return;
    amPartStep(AM_PART.last ? t - AM_PART.last : 16); AM_PART.last = t; amPartDraw();
    AM_PART.raf = requestAnimationFrame(loop);
  };
  AM_PART.raf = requestAnimationFrame(loop);
}

/* ═══════════════════════════════════════════════════════════════════
   component 02 · the game "נמרוד והמדורה" (deck 22-34, screens 16-25)
   ONE heat level for the whole game (0 = warm, 7 = frozen; notes of deck 22): a right round warms Nimrod one level (or
   keeps him at the top), a wrong one cools him one level. The scene (Nimrod + fire) is the same DOM on every game
   screen and follows the level: the fire shrinks a step per level, and from level 4 Nimrod is the bundled-up picture
   (only the first and last of the eight level pictures were delivered - docs/OPEN-QUESTIONS-comp02). The rounds are
   engine `single` questions whose options are the model's six pills; s<N>Resolved (the engine's hook) scores them.
   ═══════════════════════════════════════════════════════════════════ */
const AM_GAME = { first: 17, last: 24, end: 25, results: {}, stage: {} };
/* AM_TRANS (the six pills) + amModelHTML live in questions.js - the round configs need them at load */
function amLevel() {
  let l = 0;
  for (let n = AM_GAME.first; n <= AM_GAME.last; n++) if (n in AM_GAME.results) l = AM_GAME.results[n] ? Math.max(0, l - 1) : Math.min(7, l + 1);
  return l;
}
function amScore() { return Object.values(AM_GAME.results).filter(Boolean).length; }
function amScenePaint() {
  const app = document.getElementById('app'), l = amLevel();
  app.style.setProperty('--am-level', l);
  app.dataset.amCold = l >= 4 ? '1' : '0';
  document.querySelectorAll('.am-scene').forEach(s => s.setAttribute('aria-label', l >= 4 ? 'نزار يجلس بجانب النار، مرتديًا قبّعة ووشاحًا وقفّازات، والنار صغيرة' : 'نزار يجلس بجانب نار مشتعلة ويمسك جهازًا لوحيًا'));
}
function amSceneHTML(n, tablet) {
  /* the tile goes on each strip as an INLINE background-image: a url() inside a CSS variable would resolve against the
     stylesheet's folder (unit-css/) and never load */
  const img = k => { const t = `style="background-image:url(assets/img/nim-${k}-tile.jpg?v=${AM_V})"`;
    return `<img loading="lazy" class="am-scene-fig" src="assets/img/nim-${k}.jpg?v=${AM_V}" alt="" data-no-zoom><div class="am-scene-ground" ${t}></div><div class="am-scene-edge" ${t}></div>`; };
  return `<div class="am-scene" role="img" data-no-zoom>
    <div class="am-scene-layer am-scene-cold">${img('cold')}</div>
    <div class="am-scene-layer am-scene-hot">${img('hot')}</div>
    <div class="am-scene-box"><div class="am-fire"><img loading="lazy" src="assets/img/nim-hot.jpg?v=${AM_V}" alt="" data-no-zoom></div>${tablet || ''}</div>
  </div>`;
}
const AM_TPLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M9.6 7.2v9.6l7.8-4.8z" fill="#007AC6"/></svg>';   /* the round tablet: white disc, subject-blue arrow, over the clip preview */
const AM_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#8C8C8C"/><path d="M9.5 7v10l8-5z" fill="#fff"/></svg>';
/* build once: the scene on every game screen, the model reminder, the phenomenon popups */
function amGameBuild() {
  document.querySelectorAll('[data-am-scene]').forEach(h => { h.outerHTML = amSceneHTML(null, ''); });
  /* Elad 06.12 ds 16: centred like the hint popup, a 'חזרה להנחיות' button; QA 13.12: the same card on the end screen (ds 25) */
  [[16, 'العودة إلى التعليمات'], [25, 'رجوع']].forEach(([k, label]) => { const rem = document.getElementById(`s${k}-model`);
    if (rem && !rem.firstElementChild) rem.insertAdjacentHTML('beforeend', `<div class="am-remind-card"><div class="am-modelbox">${amModelHTML(null)}</div><button type="button" class="am-remind-back" onclick="amRemind(false, ${k})">${label}</button></div>`); });
  QUESTIONS.filter(q => q.game).forEach(q => {
    const sec = document.getElementById(`q${q.screen}`); if (!sec || sec.querySelector('.am-scene')) return;
    const n = q.screen, ph = q.game.ph;
    const tablet = ph ? `<button type="button" class="am-tablet" id="s${n}-tablet" aria-label="الجهاز اللوحي لنزار: اضغطوا لمشاهدة الظاهرة" onclick="amPhOpen(${n})"><span class="am-tablet-screen" style="background-image:url(assets/img/${ph.file}-poster.jpg?v=${AM_V})"></span><span class="am-tablet-play">${AM_TPLAY}</span></button>` : '';
    /* QA 13.12 ds 21 (producer, every round): Nimrod SAYS something once the round is answered - amSayPaint */
    const say = `<div class="speech-bubble am-say" id="s${n}-say" role="status" data-mouth="17.6,15.4" data-tail-at="0.16" data-beak="30" hidden></div>`;
    sec.insertAdjacentHTML('afterbegin', amSceneHTML(n, tablet + say));
    if (n === 24) sec.querySelector('.am-scene').insertAdjacentHTML('afterbegin', `<div class="am-scene-layer am-scene-plain"><img loading="lazy" class="am-scene-plainimg" src="assets/img/end-win.jpg?v=${AM_V}" alt="" data-no-zoom><div class="am-scene-plainground" style="background-image:url(assets/img/end-win-tile.jpg?v=${AM_V})"></div></div>`);   /* Elad 06.12 ds 24: Nimrod smiling, no tablet */
    /* Elad 06.12 ds 17 (גורף, every round): an arrow bobs beside the tablet until the clip was opened */
    if (ph) sec.insertAdjacentHTML('afterbegin', `<span class="am-tablet-arrow" aria-hidden="true"><svg viewBox="0 0 64 32"><path d="M60 16H14" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M22 4 6 16l16 12" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 16H14" stroke="var(--subject-500)" stroke-width="5" stroke-linecap="round"/><path d="M22 4 6 16l16 12" fill="none" stroke="var(--subject-500)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`);
    if (n === 24) sec.insertAdjacentHTML('beforeend', `<div class="am-tablepop" id="s24-table" role="dialog" aria-modal="true" aria-label="نتائج التجربة" hidden>
      <div class="am-tablepop-panel">
        <button type="button" class="am-pop-x" aria-label="إغلاق" onclick="amTable(false)"><img src="../unit-assets/img/popup-close-x.svg" width="16" height="16" alt=""></button>
        <table class="car-table am-wax-table">
          <thead><tr><th scope="col" rowspan="2">المجموعة</th><th scope="colgroup" colspan="2">كتلة النظام</th><th scope="col">حجم الشمعة الصلبة</th><th scope="col">حجم الشمع السائل</th></tr>
            <tr><th scope="col">قبل<br>الانصهار<br>(غرام)</th><th scope="col">بعد<br>الانصهار<br>(غرام)</th><th scope="col">قبل<br>الانصهار<br>(مل)</th><th scope="col">بعد<br>الانصهار<br>(مل)</th></tr></thead>
          <tbody><tr><th scope="row">أ</th><td>100.2</td><td>99.8</td><td>80.1</td><td>72.3</td></tr>
            <tr><th scope="row">ب</th><td>99.7</td><td>100.1</td><td>79.8</td><td>71.8</td></tr>
            <tr><th scope="row">ج</th><td>100.1</td><td>100.0</td><td>80.3</td><td>72.0</td></tr></tbody>
        </table>
        
      </div></div>`);
    if (!ph) return;
    sec.insertAdjacentHTML('beforeend', `<div class="am-ph" id="s${n}-ph" role="dialog" aria-modal="true" aria-label="الظاهرة" hidden>
      <div class="am-ph-panel">
        <button type="button" class="am-pop-x" aria-label="إغلاق" onclick="amPhClose(${n})"><img src="../unit-assets/img/popup-close-x.svg" width="16" height="16" alt=""></button>
        <div class="am-ph-copy">${ph.copy}</div>
        <div class="mu-vid-box am-ph-vid">
          <video class="mu-vid" id="s${n}-video" data-src="assets/video/${ph.file}.mp4?v=${AM_V}" data-poster="assets/img/${ph.file}-poster.jpg?v=${AM_V}" preload="none" playsinline muted aria-label="${ph.aria}" onclick="muVidToggle(${n})" data-no-zoom></video>
          <button type="button" class="mu-vc" id="s${n}-vc" aria-label="تشغيل الفيديو" onclick="muVidToggle(${n})">
            <svg class="vc-ico-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>
            <svg class="vc-ico-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="2" fill="currentColor"/></svg>
            <svg class="vc-ico-restart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 18.6a6.6 6.6 0 1 0-6.4-8.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M2.6 9.6h6.6L5.9 14z" fill="currentColor" stroke="none"/></svg>
          </button>
        </div>
      </div></div>`);
  });
  for (let n = AM_GAME.first; n <= AM_GAME.last; n++) window[`s${n}Resolved`] = () => amRoundResolved(n);
  amScenePaint();
}
/* a round: stage 'watch' (the tablet line + the arrow) -> the phenomenon popup -> stage 'answer' (the model) */
function amRoundPaint(n) {
  const sec = document.getElementById(`q${n}`); if (!sec) return;
  const st = quizState[n] || {}, stage = st.done ? 'answer' : (AM_GAME.stage[n] || 'watch');
  sec.classList.toggle('am-st-watch', stage === 'watch');
  sec.classList.toggle('am-st-answer', stage === 'answer');
  sec.classList.toggle('am-seen', !!AM_GAME.stage[n]);
  amSayPaint(n, false);
}
/* QA 13.12 ds 21 (producer: "something has to happen to Nimrod - he should say something like ..."): after the answer a speech
   bubble beside his head, by the result and by how cold it is AFTER this round (the fire and his clothes already follow it).
   The wrong lines and the warm line are the producer's; the line for a right answer while he is still bundled up is ours. */
function amLevelAt(n) {
  let l = 0;
  for (let r = AM_GAME.first; r <= n; r++) if (r in AM_GAME.results) l = AM_GAME.results[r] ? Math.max(0, l - 1) : Math.min(7, l + 1);
  return l;
}
function amSayText(n) {
  const ok = AM_GAME.results[n], l = amLevelAt(n);
  if (ok) return l >= 4 ? 'رائع، بدأ الجو يدفأ!' : 'ما أجمل الدفء هنا!';
  return l >= 4 ? 'أنا أتجمّد!' : 'بدأ الجو هنا يبرد...';
}
function amSayPaint(n, fresh) {
  const b = document.getElementById(`s${n}-say`); if (!b) return;
  let later = false; for (let r = n + 1; r <= AM_GAME.last; r++) if (r in AM_GAME.results) later = true;
  /* only on the round answered LAST: the scene shows how cold it is NOW, an older round's line could contradict it */
  const on = n in AM_GAME.results && !later && !!(quizState[n] && quizState[n].done);
  if (!on) { b.hidden = true; return; }
  const t = amSayText(n);
  let tx = b.querySelector('.am-say-t'); if (!tx) { tx = document.createElement('span'); tx.className = 'am-say-t'; b.appendChild(tx); }
  tx.textContent = t;   /* its own span: decorateBubbles puts the drawn shape inside the bubble too */
  b.hidden = false;
  if (fresh) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
  requestAnimationFrame(() => decorateBubbles(b.parentElement));
}
function amPhOpen(n) {
  const ph = document.getElementById(`s${n}-ph`); if (!ph) return;
  muDropHint(`s${n}-hint-tablet`);
  ph.hidden = false; muVidEnter(n);
  const c = document.getElementById(`q${n}-check`), st = quizState[n];   /* muVidEnter looks for s<N>-continue only; the round's own button is untouched */
  const b = ph.querySelector('.am-pop-x'); if (b) b.focus({ preventScroll: true });
}
function amPhClose(n) {
  const ph = document.getElementById(`s${n}-ph`); if (!ph) return;
  muVidLeave(n); muDropHint(`s${n}-hint-play`); ph.hidden = true;
  if (!AM_GAME.stage[n]) AM_GAME.stage[n] = 'answer';
  amRoundPaint(n);
  const t = document.getElementById(`s${n}-tablet`); if (t) t.focus({ preventScroll: true });
}
function amRoundResolved(n) {
  AM_GAME.results[n] = !!(quizState[n] && quizState[n].wasCorrect);
  amScenePaint(); amRoundPaint(n);
  /* Elad 01.12: המשך is open at once after the answer - no delay (the deck notes asked for 1-2 seconds) */
}
function amRoundEnter(n) {
  const ph = document.getElementById(`s${n}-ph`); if (ph) ph.hidden = true;
  amScenePaint(); amRoundPaint(n);
  muDropHint(`s${n}-hint-tablet`);   /* Elad 01.12: no glove hint here - the tablet's own rings are the one cue */
}
/* S16 · deck 22 · the launch: the word "במודל" opens the reminder; the two blue bubbles show on hover / focus / tap */
function amRemind(open, k) {
  k = k || 16;
  const p = document.getElementById(`s${k}-model`), b = document.getElementById(`s${k}-model-word`); if (!p) return;
  p.hidden = !open; if (b) b.setAttribute('aria-expanded', String(open));
  if (open) { const x = p.querySelector('.am-remind-back'); if (x) x.focus({ preventScroll: true }); } else if (b) b.focus({ preventScroll: true });
}
function amLaunchEnter() {
  amScenePaint();
  const p = document.getElementById('s16-model'), sec = document.getElementById('s16'); if (p) p.hidden = true;
  requestAnimationFrame(() => decorateBubbles(sec));
  muDropHint('s16-hint-tablet');   /* Elad 01.12: no click hint on the launch */
}
/* Elad 01.12 (ds 16: "it isn't clickable"): a CLICK on the tablet or on the fire pins its bubble open (and closes the other);
   a second click, or a click anywhere else, closes it. Hover / keyboard focus still show it. */
document.addEventListener('click', e => {
  const z = e.target.closest && e.target.closest('#s16 .am-zone');
  document.querySelectorAll('#s16 .am-zone').forEach(o => { const on = o === z && !o.classList.contains('is-open'); o.classList.toggle('is-open', on); o.setAttribute('aria-expanded', String(on)); });
});
/* S24 · deck 32 · the last question: the table popup */
function amTable(open) {
  const p = document.getElementById('s24-table'); if (!p) return;
  p.hidden = !open;
  if (open) { const x = p.querySelector('.am-pop-x'); if (x) x.focus({ preventScroll: true }); }
}
/* S25 · deck 33 / 34 · the end screen: the count decides the variant (7 or more = the win screen) */
function amEndEnter() {
  const sec = document.getElementById('s25'); if (!sec) return;
  if (!AM_GAME.built) { AM_GAME.built = true; amGameBuild(); }
  const rp = document.getElementById('s25-model'); if (rp) rp.hidden = true;
  const score = amScore(), total = AM_GAME.last - AM_GAME.first + 1, win = score >= 7;
  sec.classList.toggle('is-win', win); sec.classList.toggle('is-lose', !win);
  sec.querySelectorAll('.am-end-count').forEach(e => { e.textContent = String(score); });
  sec.querySelectorAll('.am-end-total').forEach(e => { e.textContent = String(total); });
}
/* while a phenomenon popup is open nothing behind it reacts: the bar is covered, and the arrow keys do not change screen */
window.addEventListener('keydown', e => {
  if (typeof currentScreen === 'undefined') return;
  const ph = document.getElementById(`s${currentScreen}-ph`);
  if (ph && !ph.hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || typeof currentScreen === 'undefined') return;
  const ph = document.getElementById(`s${currentScreen}-ph`); if (ph && !ph.hidden) return;   /* the phenomenon popup closes ONLY with its own button (Elad 01.12) */
  if (currentScreen === 16) amRemind(false);
  if (currentScreen === 25) { const rp = document.getElementById('s25-model'); if (rp && !rp.hidden) amRemind(false, 25); }
  if (currentScreen === 24) amTable(false);
});

/* ═══ component 03 · S27 · deck 37 · the hotspots: a click on a dot opens its popup (the phenomenon + one drop slot) and it
   STAYS open, so every answer is on screen when the learner checks; the dots ripple (twice) until they were opened. ═══ */
const AM_HS_OPEN = {};
function amHsOpen(n, i) {
  (AM_HS_OPEN[n] = AM_HS_OPEN[n] || {})[i] = true; amHsEnter(n);
  const z = document.getElementById(`q${n}-zone-${i}`); if (z) z.focus({ preventScroll: true });
}
function amHsEnter(n) {
  const sec = document.getElementById(`q${n}`), open = AM_HS_OPEN[n] || {}; if (!sec) return;
  const done = !!(quizState[n] && quizState[n].done);
  sec.querySelectorAll('.am-hs-dot').forEach((d, i) => {
    const on = done || !!open[i];
    d.classList.toggle('is-open', on); d.setAttribute('aria-expanded', String(on));
    const p = document.getElementById(`q${n}-pop-${i}`); if (p) p.classList.toggle('is-open', on);
  });
  amHsDragHint(n);
}
/* Elad 01.12 (ds 27, "the drag hint is in China"): the engine aimed the demo at a drop slot inside a popup that was still
   CLOSED (no box to measure), so the hand was left unplaced at the stage corner. The demo now waits for the first open
   popup and travels from the first bank card to THAT popup's slot - never to the slot the card answers (standing rule). */
function amHsDragHint(n) {
  const q = QUESTIONS.find(x => x.screen === n), sec = document.getElementById(`q${n}`), st = quizState[n] || {};
  if (!q || !sec) return;
  const old = sec.querySelector('.drag-hint'), open = AM_HS_OPEN[n] || {};
  if (st.done || st.dndHintDone) { if (old) old.classList.add('hidden'); return; }
  q.hintZones = Object.keys(open).map(Number);   /* the engine aims only at slots whose popup is open */
  requestAnimationFrame(() => { if (typeof quizDndHintInit === 'function') quizDndHintInit(n); });
}

window.s27Resolved = () => amHsEnter(27);   /* on the final answer every popup shows with its right name */

/* ═══ component 04 · S36 · deck 47 · the "?" on a substance card opens that substance's transition temperature. One popup at
   a time; a second click, a click elsewhere or Escape closes it. The press never starts a drag (capture phase, before the
   engine's pointer-ghost handler). ═══ */
function amInfoClose(except) {
  document.querySelectorAll('.am-info[aria-expanded="true"]').forEach(b => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.closest('.am-sub').classList.remove('is-info'); } });
}
function amInfoToggle(b) {
  const open = b.getAttribute('aria-expanded') !== 'true'; amInfoClose(b);
  b.setAttribute('aria-expanded', String(open)); b.closest('.am-sub').classList.toggle('is-info', open);
}
window.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('.am-sub .am-info');
  if (b) { e.stopPropagation(); e.preventDefault(); amInfoToggle(b); } else amInfoClose();
}, true);
window.addEventListener('click', e => { if (e.target.closest && e.target.closest('.am-sub .am-info')) { e.stopPropagation(); e.preventDefault(); } }, true);
window.addEventListener('keydown', e => {
  const b = e.target.closest && e.target.closest('.am-sub .am-info');
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.stopPropagation(); e.preventDefault(); amInfoToggle(b); }
  if (e.key === 'Escape') amInfoClose();
}, true);

/* ═══ component 05 · the peak question A ═══
   S41 / S48: the האזנה button goes just under the story card, on its right edge (the deck's place) - measured, the card hugs its text.
   S42 (deck 54): step 1 shows first; a click on the newest step reveals the next one; המשך opens when all five are open. */
function amStoryEnter(n) {
  /* Elad 01.12 (ds 41, "in all the slides"): the האזנה button sits ABOVE the text it reads - on a story card, just above the
     card, on the card's right edge. Measured (the card hugs its text and the stage is fluid), re-placed on resize. */
  const sec = document.getElementById(`s${n}`); if (!sec) return;
  requestAnimationFrame(() => {
    const card = sec.querySelector('.am-pstory-card, .pm-story-card'), b = document.getElementById(`s${n}-audio`); if (!card || !b) return;
    const k = stageScale(), sr = sec.getBoundingClientRect(), cr = card.getBoundingClientRect();
    b.style.top = Math.round((cr.top - sr.top) / k - b.offsetHeight - 10) + 'px';
    b.style.right = Math.round((sr.right - cr.right) / k) + 'px'; b.style.left = 'auto'; b.style.bottom = 'auto';
  });
}
window.addEventListener('resize', () => { if (typeof currentScreen !== 'undefined' && [3, 41, 48, 50, 56].indexOf(currentScreen) > -1) amStoryEnter(currentScreen); });
const AM_STEPS = { open: 1 };
function amStepsPaint() {
  const sec = document.getElementById('s42'); if (!sec) return;
  sec.querySelectorAll('.am-step').forEach((c, i) => {
    const shown = i < AM_STEPS.open, next = i === AM_STEPS.open - 1 && AM_STEPS.open < 5;
    c.classList.toggle('is-shown', shown); c.classList.toggle('is-next', next);
    c.tabIndex = shown ? 0 : -1; c.setAttribute('aria-hidden', String(!shown));
    c.setAttribute('aria-label', `المرحلة ${i + 1}` + (next ? ' - اضغطوا لكشف المرحلة التالية' : ''));
  });
  const cont = document.getElementById('s42-continue'); if (cont) cont.disabled = AM_STEPS.open < 5;
  /* Elad 07.12: the narration reads all five steps, so האזנה opens only once all five are on screen */
  const au = document.getElementById('s42-audio'); if (au) { au.disabled = AM_STEPS.open < 5; au.setAttribute('aria-disabled', String(au.disabled)); }
  sec.querySelectorAll('.am-step').forEach((c, i) => c.classList.toggle('is-done', i < AM_STEPS.open - 1));
}
function amStepOpen(i) {
  if (i !== AM_STEPS.open - 1 || AM_STEPS.open >= 5) return;
  muDropHint('s42-hint-step'); AM_STEPS.open += 1; amStepsPaint();
  const n = document.querySelector(`#s42 .am-step[data-step="${AM_STEPS.open - 1}"]`); if (n) n.focus({ preventScroll: true });
}
function amStepsEnter() {
  amStepsPaint();
  const sec = document.getElementById('s42');
  if (sec && AM_STEPS.open === 1) requestAnimationFrame(() => muTapHint(sec, sec.querySelector('.am-step[data-step="0"]'), 's42-hint-step', 0, 24));
}

/* ═══ component 06 · S52 · deck 65 · the freezing experiment (MixedAnswerQuestion: drag + value input) ═══
   State: where the bottle is (start / scale / freezer), whether it is frozen, and the two table rows (0 = liquid, 1 = ice).
   - The bottle is dragged with the pointer (a click on the scale or the freezer moves it too - keyboard and touch boards).
   - On the scale the display reads 420 גרם and the matching row of the table unlocks.
   - In the freezer, הקפאה closes the door, freezes for a moment and opens on the frozen bottle.
   - A row is checked as the learner types (the deck draws no צדקתי? here): red until exactly 420, then ✓ and locked (QA 07.12).
     המשך opens when both rows are settled.
   - איפוס puts the experiment back to its start (a settled row keeps its value). The bottle stays closed throughout. */
const AM_LAB = { at: 'start', frozen: false, busy: false, rows: [{ open: false, tries: 0, done: false }, { open: false, tries: 0, done: false }], drag: null, hinted: false };
const amLabEl = id => document.getElementById('s52-' + id);
function amLabPaint() {
  const sec = document.getElementById('s52'); if (!sec) return;
  sec.dataset.at = AM_LAB.at; sec.classList.toggle('is-frozen', AM_LAB.frozen); sec.classList.toggle('is-busy', AM_LAB.busy);
  amLabEl('display').textContent = (AM_LAB.at === 'scale' ? '420' : '---') + ' غرام';
  amLabEl('freeze').disabled = AM_LAB.busy || AM_LAB.frozen || AM_LAB.at !== 'freezer';
  amLabEl('reset').disabled = AM_LAB.busy;
  AM_LAB.rows.forEach((r, i) => { const inp = amLabEl('in-' + i); inp.disabled = !r.open || r.done; });
  const b = amLabEl('bottle');
  b.setAttribute('aria-label', (AM_LAB.frozen ? 'قنينة ماء متجمّدة ومغلقة' : 'قنينة ماء مغلقة') + ({ start: '', scale: ' - على الميزان', freezer: ' - في المجمّد' })[AM_LAB.at] + ' - جرّوها إلى الميزان أو إلى المجمّد');
  amLabEl('continue').disabled = !AM_LAB.rows.every(r => r.done);
}
function amLabMove(to) {
  if (AM_LAB.busy) return;
  AM_LAB.at = to;
  if (to === 'scale') { const r = AM_LAB.rows[AM_LAB.frozen ? 1 : 0]; if (!r.done) r.open = true; }
  muDropHint('s52-hint-drag'); amLabPaint();
  if (to === 'scale') { const i = AM_LAB.frozen ? 1 : 0, inp = amLabEl('in-' + i); if (!inp.disabled) inp.focus({ preventScroll: true }); }
}
function amLabFreeze() {
  if (AM_LAB.busy || AM_LAB.frozen || AM_LAB.at !== 'freezer') return;
  AM_LAB.busy = true; amLabPaint();
  setTimeout(() => { AM_LAB.frozen = true; AM_LAB.busy = false; amLabPaint(); amLabHint('scale'); }, 2200);
}
function amLabReset() {
  if (AM_LAB.busy) return;
  AM_LAB.at = 'start'; AM_LAB.frozen = false;
  AM_LAB.rows.forEach((r, i) => { if (!r.done) { r.open = false; const inp = amLabEl('in-' + i); inp.value = ''; inp.classList.remove('mark-bad'); } });
  amLabMsg(''); amLabPaint();
  if (!AM_LAB.rows[1].done) amLabHint(AM_LAB.rows[0].done ? 'freezer' : 'scale');
}
function amLabMsg(t) { const m = amLabEl('msg'); m.textContent = t; m.classList.toggle('is-on', !!t); }
function amLabCheck(i, live) {
  /* QA 07.12 (ds 52): no tries limit - while the value is not exactly 420 the box is red and stays open; 420 = ✓ and the box
     locks. The wrong-value line is spoken only (visually hidden status), so nothing on the page moves. */
  const r = AM_LAB.rows[i], inp = amLabEl('in-' + i); if (r.done || !r.open) return;
  const raw = inp.value.trim(); if (!raw) { inp.classList.remove('mark-bad'); return; }
  const v = parseFloat(raw.replace(',', '.').replace(/[^\d.\-]/g, ''));
  if (Math.abs(v - 420) < 1e-9) {
    r.done = true; inp.value = '420'; inp.classList.remove('mark-bad'); inp.classList.add('mark-ok'); amLabMsg('');
    amLabPaint(); amLabHint(i === 0 ? 'freezer' : null); return;
  }
  inp.classList.add('mark-bad');
  if (!live) amLabMsg('الكتلة غير صحيحة. زِنوا القنينة واملؤوا الجدول مرة أخرى.');
}
/* QA 07.12 (ds 52): the glove drag gesture at every stage - to the scale at the start, to the freezer once the liquid row is
   right, back to the scale once the bottle is frozen. Plays twice, gone at the first touch of the bottle. */
function amLabHint(to) {
  const sec = document.getElementById('s52'); if (!sec) return;
  const old = document.getElementById('s52-hint-drag'); if (old) old.remove();
  if (!to) return;
  requestAnimationFrame(() => {
    const h = makeDragHint('s52-hint-drag'), k = stageScale(), sr = sec.getBoundingClientRect();
    const c = el => { const r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - sr.left) / k, (r.top + r.height / 2 - sr.top) / k]; };
    const [bx, by] = c(amLabEl('bottle')), [tx, ty] = c(amLabEl(to));
    h.style.left = (bx - 150) + 'px'; h.style.top = (by - 150) + 'px'; h.style.setProperty('--dx', (tx - bx) + 'px'); h.style.setProperty('--dy', (ty - by) + 'px');
    h.addEventListener('animationend', e => { if (e.target === h && e.animationName === 'dragHintFade') h.remove(); });
    sec.appendChild(h);
  });
}
function amLabEnter() {
  const sec = document.getElementById('s52'); if (!sec) return;
  if (!sec.dataset.wired) {
    sec.dataset.wired = '1';
    /* focus frames only for keyboard learners (QA 07.12): Tab turns them on, any pointer turns them off */
    document.addEventListener('keydown', e => { if (e.key === 'Tab') sec.classList.add('am-kbd'); }, true);
    document.addEventListener('pointerdown', () => sec.classList.remove('am-kbd'), true);
    [0, 1].forEach(i => { const inp = amLabEl('in-' + i);
      inp.addEventListener('change', () => amLabCheck(i));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); amLabCheck(i); } });
      inp.addEventListener('input', () => amLabCheck(i, true)); });
    const b = amLabEl('bottle');
    b.addEventListener('pointerdown', e => {
      if (AM_LAB.busy) return;
      e.preventDefault(); b.setPointerCapture(e.pointerId);
      const k = stageScale(), r = b.getBoundingClientRect();
      AM_LAB.drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, x0: e.clientX, y0: e.clientY };
      muDropHint('s52-hint-drag');
    });
    b.addEventListener('pointermove', e => {
      const d = AM_LAB.drag; if (!d || d.id !== e.pointerId) return;
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 4) return;
      d.moved = true; b.classList.add('is-dragging');
      const k = stageScale(), sr = sec.getBoundingClientRect();
      b.style.left = ((e.clientX - d.dx - sr.left) / k) + 'px'; b.style.top = ((e.clientY - d.dy - sr.top) / k) + 'px';
      /* QA 13.12 ds 52 (producer: "the drag to the scale only locked when I pressed right on the scale"): the target was hit only
         when the POINTER was inside it, and the hand holds the bottle by its middle - above the scale. Now the BOTTLE itself
         is tested: the target it overlaps most (with 24px of grace around the target) lights up and takes it. */
      const br = b.getBoundingClientRect(), g = 24 * k;
      const ov = ['scale', 'freezer'].map(t => { const zr = amLabEl(t).getBoundingClientRect();
        const w = Math.min(br.right, zr.right + g) - Math.max(br.left, zr.left - g), h = Math.min(br.bottom, zr.bottom + g) - Math.max(br.top, zr.top - g);
        const inside = e.clientX >= zr.left && e.clientX <= zr.right && e.clientY >= zr.top && e.clientY <= zr.bottom;   /* the pointer on a target always wins */
        return { t, a: inside ? Infinity : (w > 0 && h > 0 ? w * h : 0) }; }).sort((x, y) => y.a - x.a);
      ['scale', 'freezer'].forEach(t => amLabEl(t).classList.toggle('is-over', ov[0].a > 0 && ov[0].t === t));
    });
    const end = e => {
      const d = AM_LAB.drag; if (!d || d.id !== e.pointerId) return;
      AM_LAB.drag = null; b.classList.remove('is-dragging'); b.style.left = ''; b.style.top = '';
      const hit = ['scale', 'freezer'].find(t => amLabEl(t).classList.contains('is-over'));
      ['scale', 'freezer'].forEach(t => amLabEl(t).classList.remove('is-over'));
      if (d.moved && e.type === 'pointerup') amLabMove(hit || 'start');
    };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  }
  amLabPaint();
  /* the drag demo at the start: the bottle to the scale */
  if (AM_LAB.at === 'start' && !AM_LAB.rows[0].open) amLabHint('scale');
}

/* pictures on hidden screens decode on load, so a screen's pictures are ready before it opens (22.11) */
window.addEventListener('load', () => {
  document.querySelectorAll('img').forEach(img => { if (img.decode) img.decode().catch(() => {}); });
});

/* ═══ QA 06.12 (Elad + producer, ds 16-25): the game as a live experience ═══════════════
   - SOUND: background music, the fire crackle (louder the warmer Nimrod is), a storm that grows as he freezes, and a
     right / wrong cue on every round. One mute chip beside the flag; the music ducks under narration.
   - THE FIRE: a live canvas flame over the picture's own fire (the jerky photo "flicker" is gone): its size follows the
     level, it flares with sparks on a right answer and chokes into smoke on a wrong one; a warm glow lights the scene.
   - THE COLD: snow that thickens, frost creeping in from the edges and a cold tint, all driven by the level.
   - THE BAR: rounds 1-8 at the top of every round screen - a flame for a right round, a snowflake for a wrong one.
   - THE TABLET (ds 17 גורף): it glows and an arrow bobs beside it until the learner opens the clip.
   Sounds: producer-assets/sounds (06.12) -> assets/audio/sfx of component 02. */
const AM_SFX_DIR = 'assets/audio/sfx/';
const AM_SND = { on: localStorage.getItem('am-sound') !== '0', a: {}, started: false };
function amSnd(k) {
  if (!AM_SND.a[k]) {
    const a = new Audio(`${AM_SFX_DIR}${k}.mp3?v=${AM_V}`); a.preload = 'auto';
    if (k === 'game_background_music' || k === 'fire' || k === 'thunder_storm_sound') { a.loop = true; a.volume = 0; }
    AM_SND.a[k] = a;
  }
  return AM_SND.a[k];
}
function amGameScreen(n) { return n >= 16 && n <= 25; }
/* the target loudness of each loop, from the level and the screen */
function amAmbTargets() {
  const n = typeof currentScreen === 'number' ? currentScreen : -1, l = amLevel();
  if (!AM_SND.on || !amGameScreen(n)) return { game_background_music: 0, fire: 0, thunder_storm_sound: 0 };
  const duck = AM_SND.duck ? 0.3 : 1, end = n === 25, lose = end && amScore() < 7;
  return {
    /* Elad 15.12 (ds 25): the music belongs to the game itself (16-24) - it fades out when the game is finished; the end
       screen keeps only the scene's own fire / storm */
    game_background_music: end ? 0 : 0.14 * duck,
    fire: (lose ? 0.15 : Math.max(0.12, 1 - l / 7 * 0.85)) * duck,
    thunder_storm_sound: (end ? (lose ? 0.5 : 0) : Math.min(0.55, l / 7 * 0.6)) * duck,
  };
}
let amAmbRaf = 0;
function amAmbUpdate() {
  /* 20.12 (rollout phase 1): a loop is created only when it is to be heard. Every component runs this on each screen,
     and the sfx files exist only in component 02: creating them at volume 0 cost three 404s on 01 and 03-06. */
  const t = amAmbTargets();
  Object.keys(t).forEach(k => { if (t[k] <= 0 && !AM_SND.a[k]) delete t[k]; });
  Object.keys(t).forEach(k => {
    const a = amSnd(k);
    if (t[k] > 0 && a.paused) { a.play().catch(() => { AM_SND.blocked = true; }); }
  });
  cancelAnimationFrame(amAmbRaf);
  const step = () => {   /* a 1 s fade towards the targets */
    let moving = false;
    Object.keys(t).forEach(k => {
      const a = amSnd(k), d = t[k] - a.volume;
      if (Math.abs(d) > 0.01) { a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * Math.min(Math.abs(d), 0.02))); moving = true; }
      else { a.volume = t[k]; if (t[k] === 0 && !a.paused) a.pause(); }
    });
    if (moving) amAmbRaf = requestAnimationFrame(step);
  };
  amAmbRaf = requestAnimationFrame(step);
}
/* Elad 08.12: the game's sounds NEVER outlive the game. Leaving it (to another component, the browser back button,
   closing / hiding the tab) stops every game sound at once - no fade that could still be heard on the next page.
   Returning to a game screen (bfcache / tab shown again) brings the loops back through amAmbUpdate. */
function amSndStopAll() {
  cancelAnimationFrame(amAmbRaf);
  Object.values(AM_SND.a).forEach(a => { try { a.pause(); a.volume = 0; } catch (e) {} });
}
/* engine.js (partHop) loads AFTER this file - wrap it once every script has run */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof partHop === 'function' && !partHop.amWrapped) { const base = partHop; partHop = function (url) { amSndStopAll(); base(url); }; partHop.amWrapped = true; }
});
window.addEventListener('pagehide', amSndStopAll);
window.addEventListener('pageshow', e => { if (e.persisted && amGameScreen(currentScreen)) amAmbUpdate(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) amSndStopAll(); else if (amGameScreen(currentScreen)) amAmbUpdate(); });
function amCue(ok) {
  if (!AM_SND.on) return;
  const a = amSnd(ok ? 'correct-sound' : 'incorrect-sound'); a.volume = 0.8; a.currentTime = 0; a.play().catch(() => {});
}
/* a play() refused for lack of a gesture starts on the next one */
document.addEventListener('pointerdown', () => { if (AM_SND.blocked) { AM_SND.blocked = false; amAmbUpdate(); } }, true);
/* the music steps back while a narration or a clip plays */
['play', 'pause', 'ended'].forEach(ev => document.addEventListener(ev, e => {
  const m = e.target; if (!(m instanceof HTMLMediaElement) || Object.values(AM_SND.a).includes(m)) return;
  const busy = [...document.querySelectorAll('audio, video')].some(x => !x.paused && !x.muted && !Object.values(AM_SND.a).includes(x));
  if (busy !== !!AM_SND.duck) { AM_SND.duck = busy; if (amGameScreen(currentScreen)) amAmbUpdate(); }
}, true));
function amSoundToggle() {
  AM_SND.on = !AM_SND.on; localStorage.setItem('am-sound', AM_SND.on ? '1' : '0');
  const b = document.getElementById('am-sound-btn');
  if (b) { b.classList.toggle('is-off', !AM_SND.on); b.setAttribute('aria-pressed', String(!AM_SND.on)); b.setAttribute('aria-label', AM_SND.on ? 'كتم الأصوات' : 'تشغيل الأصوات'); }
  amAmbUpdate();
}

/* ── the scene FX layer: ONE set of nodes, moved into the active game screen ── */
const AM_FX = { el: null, fire: null, snow: null, parts: [], sparks: [], smoke: [], flakes: [], boost: 0, choke: 0, gust: 0, raf: 0, t: 0 };
function amFxBuild() {
  if (AM_FX.el) return AM_FX.el;
  const el = document.createElement('div'); el.className = 'am-fx'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="am-fx-tint"></div><div class="am-fx-glow"></div><canvas class="am-fx-fire" width="300" height="330"></canvas><canvas class="am-fx-snow" width="1280" height="646"></canvas><div class="am-fx-frost"></div><div class="am-fx-flash"></div>`;
  AM_FX.el = el; AM_FX.fire = el.querySelector('.am-fx-fire'); AM_FX.snow = el.querySelector('.am-fx-snow');
  return el;
}
function amFxAttach(n) {
  const sec = document.querySelector(`.screen[data-screen="${n}"]`), sc = sec && sec.querySelector('.am-scene');
  if (!sc) { amFxStop(); return; }
  const el = amFxBuild(); if (el.previousElementSibling !== sc) sc.after(el);
  amFxLevel(); if (!AM_FX.raf) AM_FX.raf = requestAnimationFrame(amFxTick);
}
function amFxStop() { cancelAnimationFrame(AM_FX.raf); AM_FX.raf = 0; }
function amFxLevel() {
  const l = amLevel(), app = document.getElementById('app');
  app.style.setProperty('--am-cold', (l / 7).toFixed(3));
}
function amFxTick() {
  AM_FX.raf = requestAnimationFrame(amFxTick);
  if (document.hidden) return;
  AM_FX.t++;
  const l = amLevel(), heat = Math.max(0.16, 1 - l / 7 * 0.8), cold = l / 7;
  AM_FX.boost *= 0.985; AM_FX.choke *= 0.975; AM_FX.gust *= 0.985;
  const power = Math.max(0.08, heat * (1 - AM_FX.choke * 0.75) + AM_FX.boost * 0.9);
  /* fire: soft additive tongues rising from the logs */
  const c = AM_FX.fire, g = c.getContext("2d"), bx = 150, by = 318;
  g.clearRect(0, 0, c.width, c.height);
  const spawn = 3 + power * 7;
  for (let i = 0; i < spawn; i++) {
    const w = 46 * (0.55 + power * 0.45);
    AM_FX.parts.push({ x: bx + (Math.random() - 0.5) * w * 1.6, y: by + Math.random() * 8, vx: (Math.random() - 0.5) * 0.5, vy: -(1.1 + Math.random() * 1.6) * (0.55 + power * 0.75), life: 0, max: 26 + Math.random() * 22 * (0.6 + power * 0.6), r: 7 + Math.random() * 9 * (0.6 + power * 0.5), ph: Math.random() * 6.28 });
  }
  if (Math.random() < 0.04 + power * 0.1) AM_FX.sparks.push({ x: bx + (Math.random() - 0.5) * 50, y: by - 10, vx: (Math.random() - 0.5) * 0.9, vy: -(1.6 + Math.random() * 2.2), life: 0, max: 50 + Math.random() * 50 });
  g.globalCompositeOperation = 'lighter';
  AM_FX.parts = AM_FX.parts.filter(p => {
    p.life++; if (p.life > p.max) return false;
    const k = p.life / p.max;
    p.x += p.vx + Math.sin(AM_FX.t * 0.12 + p.ph) * 0.45 + (bx - p.x) * 0.018;   /* sway, drawn in to a tongue */
    p.y += p.vy; p.vy *= 0.995;
    const r = p.r * (1 - k * 0.7), a = (1 - k) * (k < 0.2 ? k / 0.2 : 1) * 0.11;
    const col = k < 0.25 ? [255, 196, 90] : k < 0.55 ? [255, 130, 30] : [220, 60, 15];
    const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r, 0, 6.283); g.fill();
    return true;
  });
  AM_FX.sparks = AM_FX.sparks.filter(s => {
    s.life++; if (s.life > s.max || s.y < 0) return false;
    s.x += s.vx + Math.sin(s.life * 0.2) * 0.4; s.y += s.vy; s.vy *= 0.99;
    const a = 1 - s.life / s.max; g.fillStyle = `rgba(255,${190 + 50 * a | 0},90,${a})`; g.beginPath(); g.arc(s.x, s.y, 1.6, 0, 6.283); g.fill();
    return true;
  });
  g.globalCompositeOperation = 'source-over';
  AM_FX.smoke = AM_FX.smoke.filter(s => {
    s.life++; if (s.life > s.max) return false;
    s.x += s.vx; s.y += s.vy; s.r += 0.45;
    const a = Math.sin(Math.PI * s.life / s.max) * 0.32; g.fillStyle = `rgba(120,124,130,${a})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
    return true;
  });
  /* Elad 06.12: light RAIN, not snow - a few thin streaks that grow a little the colder he is; a short shower after a wrong answer */
  const sn = AM_FX.snow, h = sn.getContext('2d'), want = Math.round(cold * 38 + AM_FX.gust * 30);
  while (AM_FX.flakes.length < want) AM_FX.flakes.push({ x: Math.random() * 1400, y: AM_FX.t < 3 ? Math.random() * 646 : -30 - Math.random() * 200, len: 14 + Math.random() * 12, v: 9 + Math.random() * 5, a: 0.25 + Math.random() * 0.25 });
  h.clearRect(0, 0, sn.width, sn.height);
  h.lineCap = 'round'; h.lineWidth = 1.3;
  AM_FX.flakes = AM_FX.flakes.filter((f, i) => {
    f.y += f.v; f.x -= f.v * 0.18;
    if (f.y > 646) { if (i >= want) return false; f.y = -30 - Math.random() * 120; f.x = Math.random() * 1400; }
    h.strokeStyle = `rgba(150,175,205,${f.a})`; h.beginPath(); h.moveTo(f.x, f.y); h.lineTo(f.x + f.len * 0.18, f.y - f.len); h.stroke();
    return true;
  });
  AM_FX.el.style.setProperty('--am-power', power.toFixed(3));
}
/* the answer: a flare + sparks + the warm flash, or smoke + a gust + the frost flash */
function amFxReact(ok) {
  amFxLevel();
  const f = AM_FX.el && AM_FX.el.querySelector('.am-fx-flash');
  if (ok) {
    AM_FX.boost = 1;
    for (let i = 0; i < 46; i++) AM_FX.sparks.push({ x: 150 + (Math.random() - 0.5) * 60, y: 308, vx: (Math.random() - 0.5) * 3, vy: -(2.5 + Math.random() * 3.5), life: 0, max: 50 + Math.random() * 40 });
  } else {
    AM_FX.choke = 1; AM_FX.gust = 1;
    for (let i = 0; i < 14; i++) AM_FX.smoke.push({ x: 150 + (Math.random() - 0.5) * 40, y: 308 - Math.random() * 30, vx: (Math.random() - 0.5) * 0.5 + 0.2, vy: -(0.8 + Math.random() * 0.9), r: 8 + Math.random() * 8, life: -i * 4, max: 110 + Math.random() * 40 });
  }
  if (f) { f.className = 'am-fx-flash'; void f.offsetWidth; f.classList.add(ok ? 'is-warm' : 'is-cold'); }
}

/* ── the round bar (rounds 1-8, right to left) ── */
const AM_FLAME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 2.2c.5 3.1-1.3 4.6-2.8 6.3C8.3 10.2 7 12 7 14.6 7 18.2 9.3 21 12.3 21c3.2 0 5.3-2.6 5.3-6 0-2.4-1-4.1-2-5.2.1 1.4-.4 2.6-1.4 3.2.3-3.6-.6-7.3-1.6-10.8z" fill="#F57C1F"/><path d="M12.4 12.2c-1.6 1.5-2.6 2.8-2.6 4.6 0 1.7 1.1 2.9 2.5 2.9s2.5-1.2 2.5-2.9c0-1.5-.9-2.7-2.4-4.6z" fill="#FFD25A"/></svg>';
const AM_FLAKE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="#1C7FD0" stroke-width="2" stroke-linecap="round" fill="none"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.5 4.3 12 6.6l2.5-2.3M9.5 19.7 12 17.4l2.5 2.3M4.4 10.4l3.3-.9-.9-3.3M19.6 13.6l-3.3.9.9 3.3M6.8 17.1l.9-3.3-3.3-.9M17.2 6.9l-.9 3.3 3.3.9"/></g></svg>';
function amProgPaint(n) {
  let bar = document.getElementById('am-prog');
  if (!bar) {
    bar = document.createElement('ol'); bar.id = 'am-prog'; bar.className = 'am-prog'; bar.setAttribute('aria-label', 'التقدّم في اللعبة');
    for (let r = AM_GAME.first; r <= AM_GAME.last; r++) bar.insertAdjacentHTML('beforeend', `<li class="am-prog-i" data-r="${r}"><span class="am-prog-n">${r - AM_GAME.first + 1}</span><span class="am-prog-ok">${AM_FLAME_SVG}</span><span class="am-prog-no">${AM_FLAKE_SVG}</span></li>`);
    document.getElementById('app').appendChild(bar);
  }
  const on = n >= AM_GAME.first && n <= AM_GAME.last;
  bar.hidden = !on; if (!on) return;
  bar.querySelectorAll('.am-prog-i').forEach(li => {
    const r = +li.dataset.r, res = AM_GAME.results[r], k = r - AM_GAME.first + 1;
    li.classList.toggle('is-ok', res === true); li.classList.toggle('is-no', res === false); li.classList.toggle('is-now', r === n && !(r in AM_GAME.results));
    li.setAttribute('aria-label', `الجولة ${k}: ${res === true ? 'صحيح' : res === false ? 'غير صحيح' : r === n ? 'الجولة الحالية' : 'لم تُلعب بعد'}`);
  });
}

/* ── the mute chip ── */
function amSoundBtn(n) {
  let b = document.getElementById('am-sound-btn');
  if (!b) {
    document.getElementById('app').insertAdjacentHTML('beforeend', `<button type="button" class="am-sound-btn" id="am-sound-btn" onclick="amSoundToggle()" aria-pressed="false" aria-label="كتم الأصوات">
      <svg class="am-snd-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.6L12 5.6v12.8l-4.4-3.9H4z" fill="currentColor"/><path d="M15.2 9a4.2 4.2 0 0 1 0 6M17.6 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <svg class="am-snd-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.6L12 5.6v12.8l-4.4-3.9H4z" fill="currentColor"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`);
    b = document.getElementById('am-sound-btn');
    b.classList.toggle('is-off', !AM_SND.on); b.setAttribute('aria-pressed', String(!AM_SND.on)); b.setAttribute('aria-label', AM_SND.on ? 'كتم الأصوات' : 'تشغيل الأصوات');
  }
  b.hidden = !amGameScreen(n);
}

/* ── wiring: every screen entry / every resolved round ── */
function amGameFx(n) {
  amSoundBtn(n); amProgPaint(n); amAmbUpdate();
  if (amGameScreen(n) && n !== 25) amFxAttach(n); else amFxStop();
  document.getElementById('app').classList.toggle('am-in-game', amGameScreen(n));
}
const amRoundResolvedBase = amRoundResolved;
amRoundResolved = function (n) {
  const fresh = !(n in AM_GAME.results);
  amRoundResolvedBase(n);
  if (!fresh) return;
  const ok = AM_GAME.results[n];
  amCue(ok); amFxReact(ok); amProgPaint(n); amAmbUpdate();
  amSayPaint(n, true);
  const li = document.querySelector(`#am-prog .am-prog-i[data-r="${n}"]`); if (li) { li.classList.remove('is-pop'); void li.offsetWidth; li.classList.add('is-pop'); }
};
const resetScreenStateBase = resetScreenState;
resetScreenState = function (n) { resetScreenStateBase(n); amGameFx(n); if (n === 16) amZonesNew(); };

/* ds 16 (G8): the tablet and the fire send out rings until the learner has looked at each of them */
function amZonesNew() {
  document.querySelectorAll('#s16 .am-zone').forEach(z => {
    if (z.dataset.seen) return;
    z.classList.add('is-new');
    const seen = () => { z.dataset.seen = '1'; z.classList.remove('is-new'); };
    z.addEventListener('mouseenter', seen, { once: true }); z.addEventListener('focus', seen, { once: true }); z.addEventListener('click', seen, { once: true });
  });
}

/* Elad 07.12 ds 36: a BUCKET column (q.bucket = slots per column) = one drop area. A card dropped anywhere in the column
   joins the stack (never knocks out a card already there); after every render the column is packed from the top, so the
   filled slots are contiguous and only the first empty slot shows (it is the drop target). The column scrolls past four. */
function amBucketCol(q, z) { return Math.floor(z / q.bucket); }
const quizDndDropBase = quizDndDrop;
quizDndDrop = function (screen, zone) {
  const q = QUESTIONS.find(x => x.screen === screen), st = quizState[screen];
  if (q && q.bucket && st && st.heldToken != null && st.drops && st.drops[zone] !== undefined) {
    const c = amBucketCol(q, zone), first = [...Array(q.bucket).keys()].map(k => c * q.bucket + k).find(i => st.drops[i] === undefined || st.drops[i] === st.heldToken);
    if (first !== undefined) zone = first;
  }
  return quizDndDropBase(screen, zone);
};
const quizDndRenderBase = quizDndRender;
quizDndRender = function (screen, q) {
  const st = quizState[screen];
  if (q && q.bucket && st && st.drops && !st.done) {
    const cols = Math.ceil(q.zones.length / q.bucket);
    /* QA 13.12 ds 31 ("the green mark stays in place although the answer jumps one up"): the engine keeps the retry ✓ / ✗ as
       classes on the SLOT; packing moves the cards between slots, so each mark is carried along with its card */
    const marks = {};
    q.zones.forEach((_, i) => { const box = document.getElementById(`q${screen}-zone-${i}`);
      if (box && box.dataset.tok) marks[box.dataset.tok] = { col: amBucketCol(q, i), ok: box.classList.contains('mark-ok'), bad: box.classList.contains('mark-bad') }; });
    for (let c = 0; c < cols; c++) {
      const ids = [...Array(q.bucket).keys()].map(k => c * q.bucket + k), toks = ids.map(i => st.drops[i]).filter(t => t !== undefined);
      ids.forEach((i, k) => { if (k < toks.length) st.drops[i] = toks[k]; else delete st.drops[i]; });
      ids.forEach(i => { const box = document.getElementById(`q${screen}-zone-${i}`); if (!box || box.dataset.tok === undefined) return;
        const now = st.drops[i] === undefined ? '' : String(st.drops[i]); if (now === box.dataset.tok) return;
        const m = (marks[now] && marks[now].col === c) ? marks[now] : {};   /* a card moved to ANOTHER column is a new answer: no old mark */
        box.classList.toggle('mark-ok', !!m.ok); box.classList.toggle('mark-bad', !!m.bad); box.dataset.tok = now; });
    }
  }
  const r = quizDndRenderBase(screen, q);
  if (q && q.bucket) document.querySelectorAll(`#q${screen} .am-bucket`).forEach(b => {
    if (b.scrollHeight <= b.clientHeight) return;
    /* 13.12 ds 36: a column that scrolls shows its ✗ card first (it was scrolled out of sight at the top); otherwise the newest card */
    const bad = b.querySelector('.dnd-zone.mark-bad');
    if (bad) b.scrollTop += bad.getBoundingClientRect().top - b.getBoundingClientRect().top - 8; else b.scrollTop = b.scrollHeight;
  });
  return r;
};

/* QA 07.12 ds 36/31/45: a tap anywhere in a column box places the held card in that column's first free slot */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.dnd-bucket'); if (!b || e.target.closest('.dnd-zone')) return;
  const sec = b.closest('.quiz-screen'), screen = sec && Number(sec.dataset.screen);
  const st = quizState[screen]; if (!st || st.done || st.heldToken === null || st.heldToken === undefined) return;
  const zs = [...b.querySelectorAll('.dnd-zone')], z = zs.find(x => !x.classList.contains('is-filled')) || zs[zs.length - 1];
  if (z) quizDndDrop(screen, Number(z.dataset.zone));
});

/* ═══ QA 13.12 ds 36 ONLY (producer: "the feedback hides the answers - is there no way to close just the feedback?") ═══
   The feedback panel of this screen carries a close X. Closed, a small "הצגת המשוב" button stays at the panel's corner, so the
   explanation and the my-answer toggle are never lost. A new feedback (retry -> final) opens the panel again. */
const AM_FB_X = [36];
const amQuizShowFeedbackBase = quizShowFeedback;
quizShowFeedback = function (screen, kind, fb) {
  amQuizShowFeedbackBase(screen, kind, fb);
  if (!fb || !AM_FB_X.includes(screen)) return;
  const box = document.getElementById(`q${screen}-feedbox`); if (!box) return;
  box.classList.remove('am-fb-closed'); box.classList.add('am-fb-closable');
  if (!box.querySelector('.am-fb-x')) box.insertAdjacentHTML('afterbegin', `<button type="button" class="am-fb-x" aria-label="إغلاق التغذية الراجعة" onclick="amFbClose(${screen}, true)"><img src="../unit-assets/img/popup-close-x.svg" width="14" height="14" alt=""></button>`);
  let open = document.getElementById(`q${screen}-fbopen`);
  if (!open) { box.insertAdjacentHTML('afterend', `<button type="button" class="am-fb-open" id="q${screen}-fbopen" onclick="amFbClose(${screen}, false)" hidden>عرض التغذية الراجعة</button>`); open = document.getElementById(`q${screen}-fbopen`); }
  open.hidden = true;
};
function amFbClose(screen, close) {
  const box = document.getElementById(`q${screen}-feedbox`), open = document.getElementById(`q${screen}-fbopen`); if (!box) return;
  box.classList.toggle('am-fb-closed', close);
  if (open) { open.hidden = !close; (close ? open : box.querySelector('.am-fb-x') || box).focus({ preventScroll: true }); }
}
const amQuizHideFeedbackBase = quizHideFeedback;
quizHideFeedback = function (screen) {
  amQuizHideFeedbackBase(screen);
  const open = document.getElementById(`q${screen}-fbopen`); if (open) open.hidden = true;
};

