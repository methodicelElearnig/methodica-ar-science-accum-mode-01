/* ═══════════════════ reporting, pass / fail — methodica-science-accum-mode-01 ═══════════════════
   NOT DEPLOYED. Real Chrome (puppeteer-core), the stand-in library, each component on the CDN-like subpath and launched
   as Kata would. Every expected value below is WRITTEN BY HAND (docs-and-tools/CATALOGUE-MAP.md), never read from the page.

     r  every component walked right: each right answer = Kata's pattern (_test/kata-patterns.json), the component
        'initialized' first, each item opened before its answers and closed in order, the component 'completed'
        last with the expected result, nothing else after it
     g  a failing round at every gate: where it ends (END / STOPPED at the stop screen) and the component result
     h  a hint opened twice reports one 'requested'
     v  S37: boxes judged right within 0.1 send the key's text; a wrong box sends what was typed
     y  video: a YouTube state change (S1) and a clip played / paused by the learner (S5, a game round) report
        'played' / 'paused' on their item, once each
   Written 2026-12-20 (the regression form of _test/trace-walk.js).

   Run:  NODE_PATH=%LOCALAPPDATA%/lomda-test-tf/node_modules node _test/verify-report.js [component]   (e.g. 03: only what
         touches 03 - its walks, and h / v / y when they run on it)
*/
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.join(__dirname, '..'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SUB = '/720/science/accum-mode/01/';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith(SUB) ? path.join(ROOT, u.slice(SUB.length)) : null;
  if (!f || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': T[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  r.end(fs.readFileSync(f));
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ONLY = process.argv[2] || '';
const want = (c) => !ONLY || ONLY === c;
let pass = 0; const fails = [];
const ok = (g, m, c, d) => { if (c) pass++; else fails.push('[' + g + '] ' + m + (d !== undefined ? '  —  ' + d : '')); };
const eq = (g, m, a, b) => ok(g, m, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) + ' vs ' + JSON.stringify(b));

/* EXPECTED (by hand) */
const ITEMS = { '01': ['001', '002', '003', '004', '005'], '02': ['001', '002', '003', '004', '005', '006', '007', '008', '009'],
  '03': ['001', '002', '003', '004', '005'], '04': ['001', '002'], '05': ['001'], '06': ['001'] };
const RIGHT_END = { '01': 'END@15', '02': 'END@25', '03': 'END@33', '04': 'END@39', '05': 'END@48', '06': 'END@56' };
const ANSWERS = { '01': 2, '02': 8, '03': 6, '04': 4, '05': 4, '06': 4 };
const FAILING = {
  '01': [{ 14: 'WW', 15: 'WW' }, 'END@15', { s: true, sc: 0 }],
  '02': [{ 17: 'W', 20: 'W' }, 'END@25', { s: false, sc: 0.75 }],
  '03': [{ 27: 'WW', 28: 'WW' }, 'STOPPED@29', { s: false, sc: 1 / 3 }],
  '04': [{ 36: 'WW', 37: 'WW' }, 'END@39', { s: false, sc: 0.5 }],
  '05': [{ 43: 'WW', 45: 'W' }, 'STOPPED@47', { s: false, sc: 0.5 }],
  '06': [{ 51: 'WW', 53: 'WW' }, 'STOPPED@55', { s: false, sc: 0.5 }],
};
/* 03: a learner at exactly the gate (2 of 3) goes on, and S31-S33 wrong do not lower the score */
const AT_GATE = ['03', { 27: 'WW', 31: 'WW', 32: 'WW', 33: 'WW' }, 'END@33', { s: true, sc: 2 / 3 }];

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + SUB;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  const pats = JSON.parse(fs.readFileSync(path.join(__dirname, 'kata-patterns.json'), 'utf8'));
  const open = async (c, reg) => {
    const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
    await page.setViewport({ width: 1280, height: 710 });
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); if (m.type() === 'warning' && /\[xAPI\]/.test(m.text())) errs.push(m.text()); });
    await page.goto(base + 'methodica-science-accum-mode-01-' + c + '/index.html?slxapi=1&registration=' + reg + '&xapiLib=../_test/xapi-720-l.js', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof __stmts === 'function' && __stmts().length > 0, { timeout: 20000 });
    await page.addScriptTag({ url: base + '_test/smoke.js' });
    return { ctx, page, errs };
  };
  const stmts = (page) => page.evaluate(() => __stmts().map((s) => ({ verb: s.verb,
    obj: String((s.opts && (s.opts.objectId || s.opts.questionId)) || '').replace(/\/$/, ''),
    r: s.result ? { s: s.result.success, sc: s.result.score && s.result.score.scaled, resp: s.result.response } : null })));
  const short = (o) => o.split('/').slice(-1)[0].replace('methodica-science-accum-mode-01-', '');
  const endOf = (list) => { const e = list.filter((s) => s.verb === 'completed' && !/-\d\d-\d{3}$/.test(s.obj)); return e.length ? e[e.length - 1].r : null; };
  const near = (a, b) => !!a && a.s === b.s && Math.abs((a.sc || 0) - b.sc) < 1e-9;

  try {
    /* r */
    for (const c of Object.keys(ITEMS).filter(want)) {
      const { ctx, page, errs } = await open(c, 'vr-' + c);
      eq('r', c + ': walk ends', await page.evaluate(() => __run({})), RIGHT_END[c]);
      await sleep(500);
      const L = await stmts(page);
      /* a component-level statement names no object of its own: the library sends it on the launch's component */
      eq('r', c + ': first statement is the component initialized', [L[0].verb, L[0].obj], ['initialized', '']);
      const order = L.filter((s) => /^(initialized|completed)$/.test(s.verb) && /-\d{3}$/.test(s.obj)).map((s) => s.verb[0] + short(s.obj).slice(-3));
      eq('r', c + ': items open and close in order', order, ITEMS[c].reduce((a, i) => a.concat(['i' + i, 'c' + i]), []));
      const ans = L.filter((s) => /^answered/.test(s.verb));
      eq('r', c + ': answered statements (all right, first try)', ans.map((s) => s.verb + ':' + s.r.s), Array(ANSWERS[c]).fill('answered.last:true'));
      ans.forEach((s) => {
        const p = s.obj.split('/'), key = c + '-' + p[p.length - 2].slice(-3) + '/' + p[p.length - 1];
        ok('r', key + ': response = Kata pattern', (pats[key] || []).includes(s.r.resp), s.r.resp + ' vs ' + (pats[key] || [])[0]);
      });
      const last = L[L.length - 1];
      eq('r', c + ': the component completed is last, right', [last.verb, last.obj, last.r && last.r.s, last.r && last.r.sc], ['completed', '', true, 1]);
      ok('r', c + ': no console error / xAPI warning', errs.length === 0, errs.slice(0, 2).join(' | '));
      await ctx.close();
    }
    /* g */
    for (const [c, plans, end, res] of [...Object.entries(FAILING).map(([c, v]) => [c, ...v]), AT_GATE].filter((x) => want(x[0]))) {
      const { ctx, page, errs } = await open(c, 'vg-' + c + '-' + end);
      eq('g', c + ' ' + JSON.stringify(plans) + ': ends', await page.evaluate((p) => __run(p), plans), end);
      await sleep(500);
      const r = endOf(await stmts(page));
      ok('g', c + ' ' + JSON.stringify(plans) + ': component result ' + JSON.stringify(res), near(r, res), JSON.stringify(r));
      ok('g', c + ': no console error', errs.length === 0, errs.slice(0, 2).join(' | '));
      await ctx.close();
    }
    /* h */
    if (want('01')) {
      const { ctx, page } = await open('01', 'vh');
      const n = await page.evaluate(async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms));
        goTo(14); await sl(300); __ans(14, false); await sl(400); quizOpenHint(14); await sl(150); quizOpenHint(14); await sl(300);
        return __stmts().filter((s) => /^requested/.test(s.verb)).map((s) => String(s.opts.questionId).replace(/\/$/, '').split('/').slice(-2).join('/')); });
      eq('h', '01 S14: two hint openings = one requested on 004/q1', n, ['methodica-science-accum-mode-01-01-004/q1']);
      await ctx.close();
    }
    /* v */
    if (want('04')) {
      const { ctx, page } = await open('04', 'vv');
      const r = await page.evaluate(async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms));
        goTo(37); await sl(300);
        const put = (v) => { document.querySelectorAll('#q37 .vi-input').forEach((i, k) => { i.value = v[k]; }); quizInputChange(37); quizCheck(37); };
        put(['99.9', '98.8', '100.1', '99']); await sl(400); put(['100', '98.75', '100.15', '95']); await sl(400);
        return __stmts().filter((s) => /^answered/.test(s.verb)).map((s) => [s.verb, s.result.success, s.result.response.split('[,]').map((x) => x.split('[.]')[1])]); });
      eq('v', 'S37 first try: three right boxes send the key, the wrong one what was typed', r[0], ['answered', false, ['100.0', '98.8', '100.1', '99']]);
      eq('v', 'S37 second try: all within 0.1, all send the key', r[1], ['answered.last', true, ['100.0', '98.8', '100.1', '95.0']]);
      await ctx.close();
    }
    /* y */
    if (want('01')) {
      const { ctx, page } = await open('01', 'vy');
      const y = await page.evaluate(async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms));
        goTo(1); await sl(300); ytOnState(1, 1, 0); ytOnState(1, 1, 1); ytOnState(1, 2, 4); ytOnState(1, 2, 4);
        goTo(5); await sl(400); const v = document.getElementById('s5-video'); v.muted = true;
        await v.play().catch(() => {}); await sl(900); v.pause(); await sl(300);
        return __stmts().filter((s) => /^(played|paused)$/.test(s.verb)).map((s) => s.verb + ' ' + String(s.opts.objectId).replace(/\/$/, '').split('-').pop()); });
      eq('y', '01: S1 YouTube played / paused once on 001, the S5 clip on 002', y, ['played 001', 'paused 001', 'played 002', 'paused 002']);
      await ctx.close();
    }
    if (want('02')) {
      const g = await open('02', 'vy2');
      const y2 = await g.page.evaluate(async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms));
        goTo(18); await sl(500); amPhOpen(18); await sl(200); const v = document.getElementById('s18-video'); v.muted = true;
        await v.play().catch(() => {}); await sl(900); v.pause(); await sl(300);
        return __stmts().filter((s) => /^(played|paused)$/.test(s.verb)).map((s) => s.verb + ' ' + String(s.opts.objectId).replace(/\/$/, '').split('-').pop()); });
      eq('y', '02: the round-2 clip (S18) played / paused on item 003', y2, ['played 003', 'paused 003']);
      await g.ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log('\nverify-report: ' + pass + ' passed, ' + fails.length + ' failed');
  if (fails.length) { console.log('\nFAILURES:'); fails.forEach((f) => console.log('  ' + f)); }
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
