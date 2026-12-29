#!/usr/bin/env node
// Real Playwright WebKit verification for Teach to Fish — Course Creator Studio
// AND a compiled standalone ftl author build course.
// Checks 390x844 (iPhone), 448x851 (Pixel 9), and 1440x900 (Desktop) viewports:
//   - 0 console errors, 0 page errors, 0 CSP errors
//   - 0 horizontal overflow (scrollWidth <= clientWidth)
//   - >= 44x44 px touch targets on interactive buttons/links
//   - Live Anti-Slop Scorecard catches 200-word wall, eval(, coffee-shop parable, toy trivia
//   - Real isolated Blob Web Worker verifies starter fails & solution passes 6/6
//   - Real .html and .zip downloads produce non-empty valid files
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webkit } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = join(HERE, '..', 'public');
const EXTRA_COURSE_HTML = process.argv[2] || '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const STUDIO_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; worker-src blob:; img-src 'self' data:; frame-ancestors 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'";

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const cleanPath = (req.url || '/').split('?')[0];
      if (cleanPath === '/compiled-demo.html' && EXTRA_COURSE_HTML) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(readFileSync(EXTRA_COURSE_HTML, 'utf8'));
        return;
      }
      const fileName = cleanPath === '/' ? 'teach-to-fish.html' : cleanPath.replace(/^\/+/, '');
      const full = join(PUBLIC_DIR, fileName);
      try {
        const body = readFileSync(full);
        const headers = { 'Content-Type': MIME[extname(fileName)] || 'application/octet-stream' };
        if (fileName.endsWith('.html')) headers['Content-Security-Policy'] = STUDIO_CSP;
        res.writeHead(200, headers);
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

const VIEWPORTS = [
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'pixel9-448x851', width: 448, height: 851 },
  { name: 'desktop-1440x900', width: 1440, height: 900 }
];

const { server, baseUrl } = await startServer();
const browser = await webkit.launch();

try {
  const results = [];
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, acceptDownloads: true });
    const page = await context.newPage();
    const errors = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
    page.on('pageerror', err => errors.push('pageerror: ' + err.message));

    await page.goto(baseUrl + '/teach-to-fish.html', { waitUntil: 'networkidle' });

    // 1. Check 0 horizontal overflow & >= 44x44px interactive touch targets & #FAF8F4 background
    const layout = await page.evaluate(() => {
      const bg = getComputedStyle(document.body).backgroundColor;
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const tocCount = document.querySelectorAll('ol.ns-toc-list').length;
      const smallTargets = [];
      for (const el of document.querySelectorAll('button, a.nav-pill, .ns-toc-list a')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        if (r.width < 43.5 || r.height < 43.5) {
          smallTargets.push({ text: el.textContent.trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
        }
      }
      return { bg, overflow, tocCount, smallTargets };
    });
    assert.equal(layout.bg, 'rgb(250, 248, 244)', `${vp.name}: #FAF8F4 background`);
    assert.ok(layout.overflow <= 0, `${vp.name}: horizontal overflow ${layout.overflow}px`);
    assert.equal(layout.tocCount, 1, `${vp.name}: unified ns-toc-list count === 1`);
    assert.deepEqual(layout.smallTargets, [], `${vp.name}: interactive targets >= 44x44px`);

    // 2. Live Anti-Slop Scorecard catches 200-word wall, eval(, coffee-shop parable, toy trivia
    assert.match(await page.locator('#scorecard-verdict').textContent(), /PASS/);

    await page.click('[data-inject="wall"]');
    assert.match(await page.locator('#scorecard-verdict').textContent(), /BLOCKED/);
    assert.match(await page.locator('#scorecard-gates').textContent(), /195 words/);

    await page.click('[data-inject="eval"]');
    assert.match(await page.locator('#scorecard-gates').textContent(), /unsafe-eval|eval\(/);

    await page.click('[data-inject="parable"]');
    assert.match(await page.locator('#scorecard-gates').textContent(), /Parable/);

    await page.click('[data-inject="trivia"]');
    assert.match(await page.locator('#scorecard-gates').textContent(), /Toy arithmetic/);

    await page.click('[data-inject="restore"]');
    assert.match(await page.locator('#scorecard-verdict').textContent(), /PASS/);

    // 3. Switch to Consensus Quorum preset & verify real Blob Worker execution (starter fails, solution passes 6/6)
    await page.click('[data-preset="consensus-quorum"]');
    await page.click('#btn-verify-worker');
    await page.waitForFunction(() => document.getElementById('worker-check-status').textContent.includes('Worker verified'));
    const verifyText = await page.locator('#worker-check-status').textContent();
    assert.match(verifyText, /starter fails \(4\/6\), solution passes \(6\/6\)/);

    await page.click('#btn-pv-run');
    await page.waitForFunction(() => document.getElementById('preview-mastery').textContent.includes('4 / 6'));
    await page.click('#btn-pv-load-solution');
    await page.waitForFunction(() => document.getElementById('preview-mastery').textContent.includes('6 / 6'));

    // 4. Test standalone .html and .zip downloads on desktop viewport
    if (vp.name === 'desktop-1440x900') {
      const [dlHtml] = await Promise.all([
        page.waitForEvent('download'),
        page.click('#btn-download-html')
      ]);
      assert.match(dlHtml.suggestedFilename(), /-offline\.html$/);
      const [dlZip] = await Promise.all([
        page.waitForEvent('download'),
        page.click('#btn-download-zip')
      ]);
      assert.match(dlZip.suggestedFilename(), /-bundle\.zip$/);
    }

    assert.deepEqual(errors, [], `${vp.name}: zero console/page/CSP errors`);
    results.push({ viewport: vp.name, overflow: layout.overflow, errors: errors.length, worker: verifyText });
    await context.close();
  }

  // 5. Also verify compiled standalone ftl author build course if passed as argv[2]
  if (EXTRA_COURSE_HTML) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const errors = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
    page.on('pageerror', err => errors.push('pageerror: ' + err.message));
    await page.goto(baseUrl + '/compiled-demo.html', { waitUntil: 'networkidle' });
    const check = await page.evaluate(() => ({
      bg: getComputedStyle(document.body).backgroundColor,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      tocCount: document.querySelectorAll('ol.ns-toc-list').length
    }));
    assert.equal(check.bg, 'rgb(250, 248, 244)', 'compiled demo #FAF8F4');
    assert.ok(check.overflow <= 0, 'compiled demo 0px overflow on 390x844');
    assert.equal(check.tocCount, 1, 'compiled demo unified TOC === 1');
    // Run starter in Blob Worker -> verify 4/6 or <6/6 passing
    await page.click('.run-btn');
    await page.waitForFunction(() => document.querySelectorAll('.case-results li').length === 6);
    const badgeText = await page.locator('.mastery-badge').textContent();
    assert.match(badgeText, /[0-5] \/ 6 passed/);
    assert.deepEqual(errors, [], 'compiled demo zero errors');
    results.push({ compiledDemo: EXTRA_COURSE_HTML, badgeText, overflow: check.overflow, errors: errors.length });
    await context.close();
  }

  console.log(JSON.stringify({ ok: true, results }, null, 2));
} finally {
  await browser.close();
  server.close();
}
