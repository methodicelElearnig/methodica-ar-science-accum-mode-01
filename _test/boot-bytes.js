/* What each component fetches at boot, cold — the BOOT-AND-RESUME-HARDENING §5 "screen 0 ≤ ~1 MB"
 * check, by request instead of by markup. A TOOL, never shipped. Needs puppeteer-core (NODE_PATH).
 *
 *   node _test/boot-bytes.js            → per component: media requests and bytes in the first 4 s
 *
 * Each component in a fresh browser context (empty cache), viewport 1280x710, served from a
 * SUBPATH (/720/math/…/) so a wrong ../ depth 404s here as it would on the CDN (guide §15.3).
 * Copied to methodica-science-accum-mode-01 20.12.26 (two companions: wheel, grey). Written for methodica-math-intro-func-03 (2026-12-01); retargeted to methodica-math-func-algebric-03 13.12.26 (one companion, no pick); copied to methodica-math-central-tendency-01 14.12.26 (two companions again: yellow, pink).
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
  if (!u.startsWith(SUB)) { r.writeHead(404); return r.end(); }
  const f = path.join(ROOT, u.slice(SUB.length));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const buf = fs.readFileSync(f);
  r.writeHead(200, { 'Content-Type': T[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': buf.length });
  r.end(buf);
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + SUB;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const comps = fs.readdirSync(ROOT).filter((d) => /^methodica-.*-\d\d$/.test(d)).sort();
  let fail = 0;
  try {
    for (const comp of comps) {
      const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 710 });
      const got = [], missing = [];
      page.on('response', async (res) => {
        const u = res.url();
        if (!u.startsWith(base)) return;
        if (res.status() === 404) { missing.push(u.slice(base.length)); return; }
        if (!/\.(png|jpe?g|svg|mp4|mp3|webm|gif)(\?|$)/i.test(u)) return;
        const len = Number(res.headers()['content-length'] || 0);
        got.push([u.slice(base.length).split('?')[0], len]);
      });
      await page.goto(base + comp + '/index.html', { waitUntil: 'load' });
      await sleep(4000);
      const bytes = got.reduce((s, g) => s + g[1], 0);
      console.log(`${comp}: ${got.length} media, ${bytes.toLocaleString('en')} bytes` + (missing.length ? `, 404: ${missing.join(' ')}` : ''));
      if (process.env.LIST) got.sort((a, b) => b[1] - a[1]).forEach((g) => console.log(`   ${g[1].toLocaleString('en').padStart(10)}  ${g[0]}`));
      if (missing.length) fail++;
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  process.exit(fail ? 1 : 0);
})();
