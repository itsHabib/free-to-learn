// Run with Playwright installed. Optional argument: screenshot directory.
import assert from 'node:assert/strict';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const live = new URL('../../../sites/free-to-learn/live/', import.meta.url);
const output = resolve(process.argv[2] || '/Volumes/SANDISK-APFS/door-scratch/c15-quic-renders/review');
const lock = process.env.HEADLESS_CHROME_LOCK || '/Volumes/CLAUDE-WORK/.locks/headless-chrome';
const origin = 'https://studio.test';
const coursePath = '/courses/http2-quic-lab/';
const studioUrl = origin + coursePath + 'studio/index.html';
const landingUrl = origin + '/http2-quic-lab.html';
const config = JSON.parse(await readFile(new URL('../../../sites/free-to-learn/live-output-config.json', import.meta.url)));
const types = {html: 'text/html', css: 'text/css', js: 'text/javascript', zip: 'application/zip', svg: 'image/svg+xml'};

async function inspect(browser, width, height) {
  const context = await browser.newContext({ viewport: {width, height} });
  try {
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin ||
          !(url.pathname === '/http2-quic-lab.html' || url.pathname === '/favicon.svg' ||
            url.pathname.startsWith(coursePath) || url.pathname.startsWith('/analytics/'))) return route.abort();
      const mime = types[url.pathname.split('.').pop()];
      if (!mime) return route.abort();
      const policy = config.routes.find(rule => rule.headers?.['Content-Security-Policy'] &&
        new RegExp(rule.src).test(url.pathname))?.headers['Content-Security-Policy'];
      if (url.pathname === '/http2-quic-lab.html' || url.pathname === coursePath + 'studio/index.html') {
        assert.match(policy, /script-src 'self';/);
        assert.match(policy, /style-src 'self';/);
      }
      return route.fulfill({
        path: fileURLToPath(new URL(url.pathname.slice(1), live)),
        headers: { 'content-type': mime, ...(policy && {'content-security-policy': policy}) }
      });
    });
    const issues = [];
    const page = await context.newPage();
    page.on('pageerror', error => issues.push(error.message));
    await page.addInitScript(() => {
      window.cspViolations = [];
      document.addEventListener('securitypolicyviolation', e => window.cspViolations.push(e.effectiveDirective));
    });
    const samples = [];
    async function capture(part, stage) {
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        inlineStyles: document.querySelectorAll('[style],style').length,
        clippedTitles: [...document.querySelectorAll('header, nav a, h1, .title-bar')].filter(el =>
          el.clientWidth && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        ).map(el => el.textContent.trim()),
        violations: window.cspViolations,
        background: getComputedStyle(document.body).backgroundColor
      }));
      assert.deepEqual(result, {overflow:0, inlineStyles:0, clippedTitles:[], violations:[], background:'rgb(250, 248, 244)'});
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({path:join(output, `studio-${width}-part-${part}-${stage}.png`)});
      samples.push({width, height, part, stage, ...result});
    }
    await page.goto(landingUrl);
    await page.locator('#choices button').first().waitFor();
    assert.equal(await page.locator('#parts a').count(), 5);
    assert.ok(await page.locator('#parts').evaluate(nav =>
      nav.getBoundingClientRect().bottom <= document.querySelector('#heading').getBoundingClientRect().top));
    await capture(1, 'landing');
    for (let part = 1; part <= 5; part++) {
      await page.goto(studioUrl + '#part-' + part);
      await page.waitForFunction(n => document.querySelector('#part-label')?.textContent.includes('Part ' + n + ' of 5'), part);
      const choices = page.locator('#choices button');
      assert.equal(await page.locator('#controls').isVisible(), false);
      assert.equal(await page.locator('#feedback').innerText(), '');
      await capture(part, 'predict');
      await choices.first().click();
      await page.locator('#controls').waitFor();
      assert.ok((await page.locator('#feedback').innerText()).trim());
      await page.locator('#rule').selectOption({index:1});
      const time = page.locator('#time');
      await time.focus();
      await time.press('Home');
      const start = await page.locator('#rows').innerText();
      await time.press('End');
      assert.notEqual(await page.locator('#rows').innerText(), start);
      await capture(part, 'changed');
      await page.locator('#again').click();
      await choices.nth(1).click();
      const history = page.locator('#record li');
      assert.equal(await history.count(), 2);
      await page.reload();
      await page.waitForFunction(() => document.querySelectorAll('#record li').length === 2);
      assert.match(await history.first().textContent(), /First prediction/);
    }
    assert.deepEqual(issues, []);
    return samples;
  } finally {
    await context.close();
  }
}

await mkdir(output, {recursive:true});
const until = Date.now() + 120_000;
while (true) {
  try { await mkdir(lock); break; }
  catch (error) {
    if (error.code !== 'EEXIST' || Date.now() >= until) throw error;
    await delay(500);
  }
}
try {
  await writeFile(join(lock,'owner.txt'),'c15 studio layout check\n');
  const browser = await chromium.launch(process.env.BROWSER_EXE ? {executablePath:process.env.BROWSER_EXE} : {});
  try {
    const checks = [];
    for (const [width,height] of [[390,844],[1440,900]]) checks.push(...await inspect(browser,width,height));
    await writeFile(join(output,'studio-browser.json'),JSON.stringify(checks,null,2)+'\n');
    console.log(`${checks.length} studio screenshots; zero overflow, inline styles, or CSP violations.`);
  } finally { await browser.close(); }
} finally {
  await rename(lock, lock + '-c15-finished-' + randomUUID());
}
