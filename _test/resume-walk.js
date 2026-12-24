/* Resume in real Chrome with the stand-in library (state and statements live in sessionStorage, so a reload in the
 * same tab is a returning learner on the same registration) - a TOOL with pass / fail checks, one scenario per
 * component: do something, reload, check what came back and that no `completed` / `requested` went out twice.
 *
 *   node _test/resume-walk.js            all scenarios
 *   node _test/resume-walk.js 01 06      some
 *
 * methodica-science-accum-mode-01, 2026-12-20. Needs puppeteer-core (NODE_PATH).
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
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };

/* each: [component, before reload (in page), checks after reload (in page, returns [[bool, label], ...])] */
const S = {
  '01': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    goTo(1); await sl(200); amVidOpen();
    goTo(2); await sl(200); amMenuPick(document.querySelectorAll('#s2 .am-menu-opt')[1]);
    goTo(4); await sl(200); amHubOpen(5); await sl(200); muVidDone(5); goTo(4); await sl(200); amHubOpen(8); await sl(200);
    goTo(11); await sl(200); amSimRun(11, true); await sl(4000);
    goTo(14); await sl(300); __ans(14, false); await sl(600);
  }, () => [
    [currentScreen === 14, 'lands on S14 (got ' + currentScreen + ')'],
    [amVidDone === true, 'S1 clip watched'],
    [AM_MENU.pick === document.querySelectorAll('#s2 .am-menu-opt')[1].dataset.id, 'S2 menu pick'],
    [!!AM_HUB.visited[5] && !!AM_HUB.visited[8] && !AM_HUB.visited[6], 'S4 visited 5 and 8 only'],
    [MU_VID[5] === true, 'S5 clip ended'],
    [AM_SIM[11].ran === true && AM_SIM[11].hot === false, 'S11 heated once, back cold'],
    [quizState[14].attempts === 1 && !quizState[14].done, 'S14 one wrong attempt, pending'],
    [!!document.querySelector('#q14 .dd-select.wrong, #q14 .dd-select.correct') || document.getElementById('q14-check').disabled, 'S14 retry look'],
  ]],
  '02': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    goTo(17); await sl(400); amPhOpen(17); await sl(200); amPhClose(17); __ans(17, true); await sl(500);
    goTo(18); await sl(400); __ans(18, false); await sl(500);
    goTo(19); await sl(400);
  }, () => [
    [currentScreen === 19, 'lands on S19 (got ' + currentScreen + ')'],
    [AM_GAME.results[17] === true && AM_GAME.results[18] === false, 'round verdicts 17 right, 18 wrong'],
    [AM_GAME.stage[17] === 'answer', 'round 17 tablet opened'],
    [quizState[17].done && quizState[18].done, 'rounds 17, 18 done'],
    [document.getElementById('app').style.getPropertyValue('--am-level').trim() === '1', 'fire level 1 (got ' + document.getElementById('app').style.getPropertyValue('--am-level') + ')'],
  ]],
  '03': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    goTo(27); await sl(400); amHsOpen(27, 0); amHsOpen(27, 2); __ans(27, true); await sl(500);
    goTo(28); await sl(400);
    const sel = document.querySelectorAll('#q28 .dd-select')[0]; sel.value = QUESTIONS.find((q) => q.screen === 28).blanks[0].correct; quizDropdownChange(28); await sl(900);
  }, () => [
    [currentScreen === 28, 'lands on S28 (got ' + currentScreen + ')'],
    [AM_HS_OPEN[27] && AM_HS_OPEN[27][0] && AM_HS_OPEN[27][2], 'S27 popups 0 and 2 opened'],
    [quizState[27].done && quizState[27].wasCorrect, 'S27 done right'],
    [document.querySelectorAll('#q28 .dd-select')[0].value === QUESTIONS.find((q) => q.screen === 28).blanks[0].correct, 'S28 pending pick on menu 1'],
  ]],
  '03-stop': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    await __run({ 27: 'WW', 28: 'WW' }); await sl(600);
  }, () => [
    [currentScreen === 29, 'a learner stopped below the gate lands on S29 (got ' + currentScreen + ')'],
    [document.getElementById('q29-check').disabled === true, 'the stop button stays shut'],
    [quizState[27].done && !quizState[27].wasCorrect && quizState[29].done, 'verdicts kept'],
  ]],
  '04': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    await __run({}); await sl(600);
  }, () => [
    [currentScreen === 39, 'an ended component lands on its last screen (got ' + currentScreen + ')'],
    [document.getElementById('q39-check').disabled === true, 'the end button stays shut'],
  ]],
  '05': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    goTo(42); await sl(300); amStepOpen(0); await sl(150); amStepOpen(1); await sl(600);
  }, () => [
    [currentScreen === 42, 'lands on S42 (got ' + currentScreen + ')'],
    [AM_STEPS.open === 3, 'three steps shown (got ' + AM_STEPS.open + ')'],
    [document.getElementById('s42-continue').disabled === true, 'המשך still shut'],
  ]],
  '06': [async () => {
    const sl = (ms) => new Promise((r) => setTimeout(r, ms));
    goTo(52); await sl(400); amLabMove('scale'); await sl(200);
    const i0 = document.getElementById('s52-in-0'); i0.value = '420'; amLabCheck(0); await sl(200);
    amLabMove('freezer'); await sl(600);
  }, () => [
    [currentScreen === 52, 'lands on S52 (got ' + currentScreen + ')'],
    [AM_LAB.at === 'freezer' && AM_LAB.rows[0].done && !AM_LAB.rows[1].done, 'bottle in the freezer, row 1 settled'],
    [document.getElementById('s52-in-0').value === '420' && document.getElementById('s52-in-0').disabled, 'row 1 reads 420, locked'],
    [document.getElementById('s52-continue').disabled === true, 'המשך still shut'],
  ]],
};

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + SUB;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const want = process.argv.slice(2).filter(Boolean);
  try {
    for (const c of Object.keys(S).filter((k) => !want.length || want.includes(k) || want.includes(k.slice(0, 2)))) {
      const [before, after] = S[c];
      const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 710 });
      const errs = [];
      page.on('pageerror', (e) => errs.push(e.message));
      const url = base + 'methodica-science-accum-mode-01-' + c.slice(0, 2) + '/index.html?slxapi=1&registration=resume-' + c + '&xapiLib=../_test/xapi-720-l.js';
      const boot = async () => {
        await page.goto(url, { waitUntil: 'load' });
        await page.waitForFunction(() => typeof _resumeReady !== 'undefined' && _resumeReady === true, { timeout: 20000 });
        await page.addScriptTag({ url: base + '_test/smoke.js' });
        await sleep(600);
      };
      await boot();
      await page.evaluate(before);
      await sleep(1200);   /* the debounced save */
      const n1 = await page.evaluate(() => __stmts().length);
      await boot();
      await sleep(800);
      console.log('== ' + c);
      for (const [cond, label] of await page.evaluate(after)) ok(cond, c + ': ' + label);
      const dup = await page.evaluate(() => {
        const seen = {}, d = [];
        __stmts().filter((s) => /^(completed|requested)/.test(s.verb)).forEach((s) => {
          const k = s.verb + ' ' + ((s.opts && (s.opts.objectId || s.opts.questionId)) || 'component');
          if (seen[k]) d.push(k); seen[k] = 1;
        });
        return d;
      });
      ok(dup.length === 0, c + ': no completed / requested twice ' + JSON.stringify(dup));
      const n2 = await page.evaluate(() => __stmts().filter((s) => /^answered/.test(s.verb)).length);
      const n1a = n1;   /* answered statements must not be re-sent by the restore */
      ok(errs.length === 0, c + ': page errors ' + JSON.stringify(errs));
      console.log('   statements before reload ' + n1a + ', answered after ' + n2);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log(`\nresume-walk: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
