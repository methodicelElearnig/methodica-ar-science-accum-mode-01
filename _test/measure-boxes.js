/* Drawn boxes of every image and clip, every screen, both companions — the input of
 * docs-and-tools/reencode-media.py (media-display-boxes.json) and of the clip budget.
 * A TOOL, never shipped. Needs puppeteer-core (NODE_PATH, as jsdom).
 *
 *   node _test/measure-boxes.js <out.json>
 *
 * Viewports 1280x710 and 1024x768 (4:3); rects are divided by the stage scale, so every box is in design px.
 * Per component, per companion (wheel, grey: localStorage accummode01_selectedCharacter), every
 * screen PART_CONFIG.start..end is entered with goTo(n); every visible <img>/<video> in the active
 * screen (and the #app chrome) is recorded by file name with its rendered box. An image inside an
 * .img-zoom-wrap is a zoom target: recorded under "zoom" and left at its natural size.
 * accum-mode-01 (20.12.26): each screen is measured a second time with its hidden dialogs shown (the game's
 * phenomenon popups, the model reminders, the S24 table, "?" popups) and, on the game's end screen, in both the
 * win and the lose state - pictures and clips that only a popup or one outcome draws get a box too.
 * Written for methodica-math-intro-func-03 (2026-12-01); retargeted to methodica-math-func-algebric-03 13.12.26 (one companion, no pick); copied to methodica-math-central-tendency-01 14.12.26 (two companions again: yellow, pink); the server and the walk follow css-snapshot.js.
 */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const puppeteer = require('puppeteer-core');
const OUT = process.argv[2], ROOT = path.resolve(path.join(__dirname, '..'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const KEY = 'accummode01_selectedCharacter';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': T[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const COLLECT = () => {
  const out = [];
  const sel = '.screen.active img, .screen.active video, #app > :not(.screen) img';
  document.querySelectorAll(sel).forEach((el) => {
    const src = el.currentSrc || el.getAttribute('src') || '';
    if (!src || src.startsWith('data:')) return;
    const r0 = el.getBoundingClientRect();
    /* design px: divide by the stage scale (the 4:3 pass runs at scale 0.8) */
    const sc = document.getElementById('app').getBoundingClientRect().width / 1280 || 1;
    const r = { width: r0.width / sc, height: r0.height / sc };
    const cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || cs.display === 'none' || cs.visibility === 'hidden') return;
    const name = decodeURIComponent(src.split('?')[0].split('/').pop());
    out.push({ name, w: Math.round(r.width), h: Math.round(r.height), zoom: !!el.closest('.img-zoom-wrap'),
      nat: el.tagName === 'IMG' ? [el.naturalWidth, el.naturalHeight] : [el.videoWidth, el.videoHeight] });
  });
  return out;
};

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const boxes = {};          // name -> { boxes: {"wxh": [screens]}, zoom: bool, nat }
  const errors = [];
  const comps = fs.readdirSync(ROOT).filter((d) => /^methodica-.*-\d\d$/.test(d)).sort();
  try {
    /* two window shapes: the layout is aspect-dependent (func-algebric-03 S40: the companion is 298x336 at
       16:9 and 520x586 at 4:3, design px) - keep the largest box of both */
    for (const VIEW of [{ width: 1280, height: 710 }, { width: 1024, height: 768 }])
    for (const who of ['character-wheel', 'character-grey']) {
      for (const comp of comps) {
        const ctx = await browser.createBrowserContext(); const page = await ctx.newPage();
        page.on('pageerror', (e) => errors.push(comp + ': ' + e.message));
        await page.setViewport(VIEW);
        await page.evaluateOnNewDocument((k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, KEY, who);
        await page.goto(base + comp + '/index.html', { waitUntil: 'networkidle0' });
        await sleep(800);
        const range = await page.evaluate(() => [PART_CONFIG.start, PART_CONFIG.end]);
        for (let n = range[0]; n <= range[1]; n++) {
          await page.evaluate((n) => goTo(n), n);
          await sleep(1500);
          const found = await page.evaluate(COLLECT);
          /* second look: hidden dialogs of the active screen shown, and the other end-screen outcome */
          const undo = await page.evaluate(() => {
            const sec = document.querySelector('.screen.active'); if (!sec) return 0;
            const els = [...sec.querySelectorAll('[hidden]')].filter(e => e.matches('[role="dialog"], .am-ph, .am-remind, .am-tablepop'));
            els.forEach(e => { e.hidden = false; e.dataset.mbShown = '1'; });
            if (sec.classList.contains('is-win') || sec.classList.contains('is-lose')) { sec.classList.toggle('is-win'); sec.classList.toggle('is-lose'); sec.dataset.mbFlip = '1'; }
            return els.length;
          });
          if (undo || await page.evaluate(() => !!document.querySelector('.screen.active[data-mb-flip]'))) {
            await sleep(600);
            found.push(...await page.evaluate(COLLECT));
            await page.evaluate(() => {
              document.querySelectorAll('[data-mb-shown]').forEach(e => { e.hidden = true; delete e.dataset.mbShown; });
              const f = document.querySelector('[data-mb-flip]'); if (f) { f.classList.toggle('is-win'); f.classList.toggle('is-lose'); delete f.dataset.mbFlip; }
            });
          }
          for (const m of found) {
            const b = boxes[m.name] = boxes[m.name] || { boxes: {}, zoom: false, nat: m.nat };
            const k = m.w + 'x' + m.h;
            (b.boxes[k] = b.boxes[k] || []).includes(n) || b.boxes[k].push(n);
            if (m.zoom) b.zoom = true;
            if (m.nat && m.nat[0]) b.nat = m.nat;
          }
        }
        await ctx.close();
        process.stdout.write(VIEW.width + ':' + comp.slice(-2) + ' ');
      }
    }
  } finally { await browser.close(); server.close(); }
  fs.writeFileSync(OUT, JSON.stringify(boxes, null, 1));
  console.log('\nfiles', Object.keys(boxes).length, 'pageerrors', errors.length);
  errors.slice(0, 10).forEach((e) => console.log('  ' + e));
})();
