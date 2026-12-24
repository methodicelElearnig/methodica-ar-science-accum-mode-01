#!/usr/bin/env node
/* =====================================================================
   methodica-science-accum-mode-01 — asset contract (guide §15.2 / §15.4 step 6,
   BOOT-AND-RESUME-HARDENING §6 rules 4-5)
   Copied from methodica-science-materials-climate-02/_test/verify-assets.js (2026-12-20). Local changes:
   six components, part-local assets/ folders; this unit's runtime-built names (the game scene nim-${k},
   the round clips / posters ${ph.file}, amPhoto(file)) in check 7.
   --- the donor's own history: ---
   Ported from methodica-science-materials-climate-01/_test/verify-assets.js (2026-12-03; the
   temp-volume-01 / character-materials-02 / percent-07 line). Local changes (2026-12-12):
   every asset lives in unit-assets/ (no component has an assets/ folder); two runtime-built
   name families in questions.js (gauge-${file}.jpg, sign-${n}.jpg), each call checked;
   template images are named ../unit-assets/img/…

   Static, no dependencies:   node _test/verify-assets.js
   Exit code 1 on any failure.

   1. every src/href/data-src in every component's index.html resolves,
      CASE-EXACT (fs.existsSync is case-insensitive on Windows; the CDN is not)
   2. every CSS url() resolves from the STYLESHEET's own folder
   3. every asset path written in unit-js resolves from the page that uses
      it: questions.js per question (its screen decides the component),
      everything else from every component (../unit-assets/…) or from at
      least one (a part-local path)
   4. ?v= on every code reference, one value across all components
   5. nothing shared lives inside a component (styles.css, assets/fonts), and no
      two shipped media files are byte-identical (one copy, in unit-assets/)
   6. the shared tail of index.html (hint overlay + report modals + script
      tags) is byte-identical across components
   7. every file shipped under assets/ or unit-assets/ is named by something
      that can load it — the reverse of 1-3, so dead files cannot creep back
   8. boot media: every <img> off the landing screen is loading="lazy" (markup
      and script templates), no <video> off the landing screen has an inline
      src, and each component's landing screen carries at most ~1 MB of media.
      The landing screen is the component's first (PART_CONFIG.start): engine.js
      makes it active, the markup does not.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT = 'methodica-science-accum-mode-01';
const PARTS = [1, 2, 3, 4, 5, 6].map(n => `${UNIT}-0${n}`);
const TAIL_MARK = '<div id="quiz-hint-overlay"';   // from here to </html> is shared (01 and 02 carry no comment line above it)
const LANDING_BUDGET = 1024 * 1024;

let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log('  FAIL ' + msg); } }
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));

/* case-exact: every segment must appear verbatim in its parent's listing */
function resolveExact(rel) {
  const segs = path.normalize(rel).split(path.sep).filter(Boolean);
  if (segs[0] === '..') return false;             // escaped the unit root
  let dir = ROOT;
  for (const s of segs) {
    let names;
    try { names = fs.readdirSync(dir); } catch (e) { return false; }
    if (!names.includes(s)) return false;
    dir = path.join(dir, s);
  }
  return true;
}
const local = u => !/^(https?:|data:|#|mailto:|javascript:|about:)/.test(u) && u.trim() !== '';
const strip = u => u.split('#')[0].split('?')[0];
const fromPart = (part, u) => path.posix.normalize(`${part}/${strip(u)}`);

/* PART_CONFIG of every component (script.js is configuration only) */
const partRange = {}, partOfScreen = {};
for (const part of PARTS) {
  const sb = { window: {}, XAPI_ID_PREFIX: '' };
  vm.runInNewContext(read(`${part}/script.js`).replace(/^\s*const\s/gm, 'var '), sb);
  const P = sb.window.PART_CONFIG;
  ok(P && typeof P.start === 'number' && typeof P.end === 'number', `${part}/script.js defines PART_CONFIG {start,end}`);
  partRange[part] = P;
  for (let n = P.start; n <= P.end; n++) partOfScreen[n] = part;
}

/* 1 + 4 + 6 + 8 — index.html references, versions, shared tail, boot media */
console.log('index.html references and boot media');
const versions = new Set();
const tails = [];
for (const part of PARTS) {
  const html = read(`${part}/index.html`);
  for (const m of html.matchAll(/\b(?:src|href|poster|data-src)\s*=\s*"([^"]+)"/g)) {
    const u = m[1];
    if (!local(u) || u.includes('${')) continue;
    ok(resolveExact(fromPart(part, u)), `${part}/index.html → ${u}`);
    if (/\.(js|css)(\?|$)/.test(u)) {
      const v = (u.match(/[?&]v=([^&#]+)/) || [])[1];
      ok(!!v, `${part}/index.html: no ?v= on ${u}`);
      if (v) versions.add(v);
    }
  }
  const t = html.indexOf(TAIL_MARK);
  ok(t > 0, `${part}/index.html: tail marker "${TAIL_MARK}" found`);
  tails.push(t > 0 ? html.slice(t) : '');

  /* 8 — the landing screen is the part's first; engine.js activates it (`goTo(firstScreen())`) */
  const sections = [...html.matchAll(/<section class="screen[^"]*" data-screen="(\d+)"[\s\S]*?<\/section>/g)]
    .map(s => [s[0], Number(s[1]) === partRange[part].start, s[1]]);
  const landing = sections.filter(s => s[1]);
  ok(landing.length === 1, `${part}/index.html: the part's first screen (${partRange[part].start}) is written in the markup`);
  let bytes = 0;
  for (const s of sections) {
    const isLanding = !!s[1];
    /* an embed off the landing screen carries data-src too (the YouTube player is not part of the boot) */
    if (!s[1]) for (const m of s[0].matchAll(/<iframe\b[^>]*>/g)) {
      ok(!/\ssrc="/.test(m[0]) && /\sdata-src="/.test(m[0]), `${part}/index.html screen ${s[2]}: <iframe> off the landing screen carries data-src, not src`);
    }
    for (const m of s[0].matchAll(/<(img|video)\b[^>]*>/g)) {
      const tag = m[0], kind = m[1];
      const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
      if (isLanding) {
        const poster = (tag.match(/\sposter="([^"]+)"/) || [])[1];
        for (const u of [src, poster]) {
          if (u && local(u) && resolveExact(fromPart(part, u))) bytes += fs.statSync(path.join(ROOT, fromPart(part, u))).size;
        }
        continue;
      }
      /* raster images only: an SVG icon (the narration button's glyphs) stays eager - write-guard p */
      /* a companion slot (<img data-char-pose>) has no src in the markup: unit.js paints it with the
         shared still, and swaps in a clip only on a visible screen (mcSwapMedia) */
      if (kind === 'img' && !src) ok(/\sdata-char-pose=/.test(tag), `${part}/index.html screen ${s[2]}: an <img> without src is a companion slot`);
      else if (kind === 'img' && /\.svg(\?|$)/.test(src || '')) ok(!/\sloading="lazy"/.test(tag), `${part}/index.html screen ${s[2]}: SVG icon is not lazy (${src})`);
      else if (kind === 'img') ok(/\sloading="lazy"/.test(tag), `${part}/index.html screen ${s[2]}: <img> off the landing screen is loading="lazy" (${src})`);
      else ok(!src, `${part}/index.html screen ${s[2]}: <video> off the landing screen carries data-src, not src (${src})`);
    }
  }
  ok(bytes <= LANDING_BUDGET, `${part}: landing-screen media ${bytes} bytes ≤ ${LANDING_BUDGET}`);
}
ok(versions.size === 1, `one ?v= across all components (found: ${[...versions].join(', ')})`);
ok(tails.every(t => t === tails[0]), 'shared index.html tail (hint overlay + modals + script tags) is identical in all components');

/* 2 — CSS url() from the stylesheet's own folder */
console.log('CSS url()');
const cssFiles = [];
(function walk(d) {
  for (const n of fs.readdirSync(path.join(ROOT, d))) {
    if (n === '.git' || n === 'node_modules' || n === '_test' || n === 'dist') continue;
    const p = d ? `${d}/${n}` : n;
    if (fs.statSync(path.join(ROOT, p)).isDirectory()) walk(p);
    else if (n.endsWith('.css')) cssFiles.push(p);
  }
})('');
for (const css of cssFiles) {
  const src = read(css);
  for (const m of src.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
    if (!local(m[2])) continue;
    ok(resolveExact(path.posix.normalize(`${path.posix.dirname(css)}/${strip(m[2])}`)), `${css} → ${m[2]}`);
  }
}

/* 3 + 8 — asset paths written in JS */
console.log('unit-js asset paths');
const ASSET_RE = /(?:\.\.\/)?(?:unit-assets|assets)\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|gif|svg|mp4|webm|mp3|woff2?|css|html)/g;
/* questions.js: a path belongs to the question it is written in — the nearest `screen:` above it
   (`embedIn:` wins: an embedded question is built into its host screen's component) */
{
  const lines = read('unit-js/questions.js').split('\n');
  let screen = null, inQuestions = false;
  lines.forEach((line, i) => {
    if (/^const QUESTIONS\b/.test(line)) inQuestions = true;
    const sc = line.match(/\bscreen:\s*(\d+)/), em = line.match(/\bembedIn:\s*(\d+)/);
    if (sc) screen = Number(sc[1]);
    if (em) screen = Number(em[1]);
    for (const u of line.match(ASSET_RE) || []) {
      if (u.startsWith('../unit-assets/')) {
        ok(PARTS.every(p => resolveExact(fromPart(p, u))), `questions.js:${i + 1} → ${u} (from every component)`);
      } else if (inQuestions && screen != null) {
        const part = partOfScreen[screen];
        ok(!!part, `questions.js:${i + 1}: screen ${screen} belongs to a component`);
        if (part) ok(resolveExact(fromPart(part, u)), `questions.js:${i + 1} screen ${screen} (${part}) → ${u}`);
      } else {
        ok(PARTS.some(p => resolveExact(fromPart(p, u))), `questions.js:${i + 1} → ${u} (from its component)`);
      }
    }
  });
}
for (const f of fs.readdirSync(path.join(ROOT, 'unit-js')).filter(n => n.endsWith('.js') && n !== 'questions.js')) {
  const src = read(`unit-js/${f}`).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const u of src.match(ASSET_RE) || []) {
    const hits = PARTS.filter(p => resolveExact(fromPart(p, u)));
    if (u.startsWith('../unit-assets/')) ok(hits.length === PARTS.length, `unit-js/${f} → ${u} (from every component)`);
    else ok(hits.length > 0, `unit-js/${f} → ${u} (from its component)`);
  }
}
/* every assets/ image a script template writes is lazy, and no template clip carries an inline
   src: script-built screens are hidden at boot (no question screen is a landing screen) */
for (const f of ['questions.js', 'unit.js']) {
  /* accum-mode-01 20.12: a name built from a variable (amPhoto's assets/img/${file}) is a raster too - the extension is
     not in the template, so anything under img/ that is not an .svg counts (write-guard found the miss) */
  for (const m of read(`unit-js/${f}`).matchAll(/<img\b[^>]*\ssrc="(?:(?:\.\.\/unit-assets|assets)\/img\/(?![^"]*\.svg)[^"]+|\$\{pose\})"[^>]*>/g)) {
    ok(/\sloading="lazy"/.test(m[0]), `unit-js/${f}: template image is loading="lazy" (${m[0].slice(0, 90)})`);
  }
  for (const m of read(`unit-js/${f}`).matchAll(/<video\b[^>]*\ssrc="(?:\.\.\/unit-assets|assets)\/video\/[^"]+"[^>]*>/g)) {
    ok(false, `unit-js/${f}: template clip carries data-src, not src (${m[0].slice(0, 90)})`);
  }
}

/* 5 — nothing shared inside a component, no byte-identical media */
console.log('no stale copies');
for (const part of PARTS) {
  ok(!exists(`${part}/styles.css`), `${part}/styles.css must not exist (shared: unit-css/styles.css)`);
  ok(!exists(`${part}/assets/fonts`), `${part}/assets/fonts must not exist (shared: unit-assets/fonts)`);
}
{
  const byHash = {};
  const hashWalk = d => {
    for (const n of fs.readdirSync(path.join(ROOT, d))) {
      const p = `${d}/${n}`;
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) { hashWalk(p); continue; }
      const h = crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
      (byHash[h] = byHash[h] || []).push(p);
    }
  };
  for (const part of PARTS) if (exists(`${part}/assets`)) hashWalk(`${part}/assets`);
  hashWalk('unit-assets');
  for (const group of Object.values(byHash)) {
    ok(group.length < 2, `byte-identical media: ${group.join(' = ')} (one copy, in unit-assets/)`);
  }
}

/* 7 — every shipped asset is named by something that can load it */
console.log('no unreferenced assets');
const haystack = [
  ...PARTS.map(p => read(`${p}/index.html`)),
  ...fs.readdirSync(path.join(ROOT, 'unit-js')).filter(n => n.endsWith('.js')).map(n => read(`unit-js/${n}`)),
  ...cssFiles.map(read),
].join('\n');
/* names built at runtime: [file-name pattern, the template text that builds it] */
const DYNAMIC = [
  /* unit.js amSceneHTML: img('cold') / img('hot') build the game scene's figure and ground tile */
  [/^nim-(?:hot|cold)\.jpg$/, 'assets/img/nim-${k}.jpg'],
  [/^nim-(?:hot|cold)-tile\.jpg$/, 'assets/img/nim-${k}-tile.jpg'],
  /* unit.js amSnd(k): `${AM_SFX_DIR}${k}.mp3`, k = a loop of amAmbTargets or the right / wrong cue */
  [/^(?:game_background_music|fire|thunder_storm_sound|correct-sound|incorrect-sound)\.mp3$/, '${AM_SFX_DIR}${k}.mp3'],
];
/* the game rounds: questions.js AM_ROUNDS { file } -> unit.js builds assets/video/${ph.file}.mp4 and its
   assets/img/${ph.file}-poster.jpg in component 02. Every round names both files, and every clip in
   component 02 is a round's. */
{
  const q = read('unit-js/questions.js'), u = read('unit-js/unit.js');
  ok(u.includes('assets/video/${ph.file}.mp4') && u.includes('assets/img/${ph.file}-poster.jpg'), 'unit.js builds the round clip + poster from ph.file');
  const block = (q.match(/const AM_ROUNDS = \[[\s\S]*?\n\];/) || [''])[0];
  const files = [...block.matchAll(/\bfile:\s*'([^']+)'/g)].map(m => m[1]);
  ok(files.length === 7, `questions.js AM_ROUNDS: 7 round files (found ${files.length})`);
  const C2 = `${UNIT}-02/assets`;
  for (const f of files) {
    ok(resolveExact(`${C2}/video/${f}.mp4`), `round clip ${C2}/video/${f}.mp4`);
    ok(resolveExact(`${C2}/img/${f}-poster.jpg`), `round poster ${C2}/img/${f}-poster.jpg`);
    DYNAMIC.push([new RegExp(`^${f}(?:\\.mp4|-poster\\.jpg)$`), '${ph.file}']);
  }
  for (const n of fs.readdirSync(path.join(ROOT, C2, 'video'))) ok(files.includes(n.replace(/\.mp4$/, '')), `${C2}/video/${n} is a round's clip`);
  for (const m of q.matchAll(/\bamPhoto\('([^']+)'/g)) ok(PARTS.some(p => resolveExact(`${p}/assets/img/${m[1]}`)), `questions.js amPhoto('${m[1]}') names a file`);
}
function walkAssets(d) {
  for (const n of fs.readdirSync(path.join(ROOT, d))) {
    const p = `${d}/${n}`;
    if (fs.statSync(path.join(ROOT, p)).isDirectory()) { walkAssets(p); continue; }
    ok(haystack.includes(n) || DYNAMIC.some(([re, tpl]) => re.test(n) && haystack.includes(tpl)),
       `${p} is referenced by nothing`);
  }
}
for (const part of PARTS) if (exists(`${part}/assets`)) walkAssets(`${part}/assets`);
walkAssets('unit-assets');

console.log(`\n${checks - fails}/${checks} checks passed` + (fails ? ` — ${fails} FAILED` : ''));
process.exit(fails ? 1 : 0);
