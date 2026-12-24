/* Statement trace in real Chrome with the stand-in library - a TOOL (the regression suites are verify-*.js).
 * Each component on the CDN-like subpath /720/science/accum-mode/01/, launched as Kata would
 * (?slxapi=1&registration=…, library _test/xapi-720-l.js), then walked by _test/smoke.js __run(plans): every
 * screen entered with goTo, every question answered per its plan (R / W per attempt, default R), the end click.
 * Prints the trace, every right `answered` against Kata's pattern (_test/kata-patterns.json) and page errors.
 *
 *   node _test/trace-walk.js                       all six components, all right
 *   PLANS='{"03":{"27":"WW","28":"WW"}}' node _test/trace-walk.js 03      a failing round for 03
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
const PLANS = JSON.parse(process.env.PLANS || '{}');
const ONLY = process.argv.slice(2);

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + SUB;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  const comps = fs.readdirSync(ROOT).filter((d) => /^methodica-.*-\d\d$/.test(d) && (!ONLY.length || ONLY.includes(d.slice(-2)))).sort();
  let bad = 0;
  try {
    for (const comp of comps) {
      const c2 = comp.slice(-2);
      const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 710 });
      const errs = [];
      page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      page.on('console', (m) => { if (/Failed to load resource/.test(m.text())) return; if (m.type() === 'error' || (m.type() === 'warning' && /xAPI/.test(m.text()))) errs.push(m.type() + ': ' + m.text()); });
      page.on('response', (res) => { if (res.status() >= 400 && !/favicon\.ico$/.test(res.url())) errs.push(res.status() + ': ' + (res.url().startsWith(base) ? res.url().slice(base.length) : res.url())); });
      /* the CDN library is replaced by the stand-in; block the real wrapper/library fetches only if offline */
      await page.goto(base + comp + '/index.html?slxapi=1&registration=trace-' + c2 + '&xapiLib=../_test/xapi-720-l.js', { waitUntil: 'load' });
      await page.waitForFunction(() => window.XAPI_USING_G !== undefined && typeof window.__stmts === 'function' && __stmts().length > 0, { timeout: 20000 }).catch(() => errs.push('no statements after 20 s'));
      await page.addScriptTag({ url: base + '_test/smoke.js' });
      const end = await page.evaluate((p) => __run(p), PLANS[c2] || {});
      await sleep(800);
      const trace = await page.evaluate(() => __trace());
      const cmp = await page.evaluate(() => __compare());
      const diffs = cmp.filter((x) => x[1] !== 'MATCH');
      console.log(`\n== ${comp}: ${end}; statements ${trace.length}; right answers vs Kata ${cmp.length - diffs.length}/${cmp.length}`);
      trace.forEach((t) => console.log('   ' + t));
      diffs.forEach((d) => { bad++; console.log('   DIFF ' + d[0] + '\n      sent: ' + d[2] + '\n      kata: ' + d[3]); });
      errs.forEach((e) => { bad++; console.log('   ' + e); });
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  process.exit(bad ? 1 : 0);
})();
