/* Walk every screen of every component in Chrome and prove the media still arrive after the lazy /
 * data-src change: every visible <img> is loaded and drawn (complete, naturalWidth > 0), every visible
 * <video> has a src, no request 404s, no page error. Both companions. Served from a SUBPATH.
 * A TOOL, never shipped. Needs puppeteer-core (NODE_PATH).   node _test/walk-media.js
 * Copied to methodica-science-accum-mode-01 20.12.26 (two companions: wheel, grey). Written for methodica-math-intro-func-03 (2026-12-01); retargeted to methodica-math-func-algebric-03 13.12.26 (one companion, no pick); copied to methodica-math-central-tendency-01 14.12.26 (two companions again: yellow, pink).
 */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.join(__dirname, '..'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SUB = '/720/science/accum-mode/01/';
const KEY = 'accummode01_selectedCharacter';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith(SUB) ? path.join(ROOT, u.slice(SUB.length)) : null;
  if (!f || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': T[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  r.end(fs.readFileSync(f));
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CHECK = () => {
  const bad = [];
  document.querySelectorAll('.screen.active img, #app > :not(.screen) img').forEach((el) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden]') || r.width < 1) return;
    if (!el.getAttribute('src')) return;
    if (!el.complete || !el.naturalWidth) bad.push('img not drawn: ' + el.getAttribute('src'));
  });
  document.querySelectorAll('.screen.active video').forEach((v) => {
    if (v.hidden || getComputedStyle(v).display === 'none') return;
    if (!v.getAttribute('src')) bad.push('visible video without src: ' + (v.dataset.charClip || v.outerHTML.slice(0, 60)));
  });
  return bad;
};

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + SUB;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const comps = fs.readdirSync(ROOT).filter((d) => /^methodica-.*-\d\d$/.test(d)).sort();
  let problems = 0, screens = 0;
  try {
    for (const who of ['character-wheel', 'character-grey']) {
      for (const comp of comps) {
        const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
        await page.setViewport({ width: 1280, height: 710 });
        await page.evaluateOnNewDocument((k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, KEY, who);
        const errs = [];
        page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        page.on('response', (res) => { if (res.status() === 404 && res.url().startsWith(base)) errs.push('404: ' + res.url().slice(base.length)); });
        await page.goto(base + comp + '/index.html', { waitUntil: 'load' });
        await sleep(800);
        const [a, b] = await page.evaluate(() => [PART_CONFIG.start, PART_CONFIG.end]);
        for (let n = a; n <= b; n++) {
          await page.evaluate((n) => goTo(n), n);
          await sleep(1500);
          screens++;
          for (const x of await page.evaluate(CHECK)) { problems++; console.log(`  ${who.slice(10)} ${comp.slice(-2)} S${n}: ${x}`); }
        }
        errs.forEach((e) => { problems++; console.log(`  ${who.slice(10)} ${comp.slice(-2)}: ${e}`); });
        await ctx.close();
      }
    }
  } finally { await browser.close(); server.close(); }
  console.log(`${screens} screen entries walked, ${problems} problems`);
  process.exit(problems ? 1 : 0);
})();
