// Exercise an already-open Playwright page served with the site's response policy.
// Set a screenshot directory to keep exactly what the learner saw.
export async function verifyStudio(page, url, output) {
  const requireCheck = (condition, message) => { if (!condition) throw new Error(message); };
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    window.policyViolations = [];
    document.addEventListener('securitypolicyviolation', event =>
      window.policyViolations.push([event.effectiveDirective, event.blockedURI].join(' ')));
  });
  const viewports = [{ width: 390, height: 844 }, { width: 1440, height: 900 }];
  const observations = [];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const response = await page.goto(url);
    const policy = await response.headerValue('content-security-policy');
    requireCheck(policy?.includes("script-src 'self';") && policy.includes("style-src 'self';"), 'Missing strict response policy');
    await page.locator('.desk-run').waitFor();
    requireCheck(await page.getByRole('link', { name: 'Download the coding project', exact: true }).count() === 1,
      'Missing coding project download');
    const before = await page.locator('.desk-receipts li').count();
    for (let part = 1; part <= 5; part++) {
      await page.locator('[data-rung="' + part + '"]').click();
      const tabs = await page.locator('.desk-nav button').evaluateAll(buttons => buttons.map(button => {
        const text = document.createRange();
        text.selectNodeContents(button);
        const box = button.getBoundingClientRect();
        const lines = [...text.getClientRects()];
        return { label: button.textContent, top: box.top, fits: lines.length === 1 &&
          lines[0].left >= box.left && lines[0].right <= box.right && box.left >= 0 && box.right <= innerWidth };
      }));
      const labels = ['1 Lanes', '2 Unseen', '3 Budget', '4 Fair Test', '5 Belt Run'];
      requireCheck(tabs.length === labels.length && tabs.every((tab, i) =>
        tab.label === labels[i] && tab.top === tabs[0].top && tab.fits), JSON.stringify(tabs));
      if (output && viewport.width === 390) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: output + '/studio-step-' + part + '-390.png' });
      }
      const run = page.locator('.desk-run');
      requireCheck(await run.isDisabled() && await page.locator('.desk-feedback').isHidden(), 'Prediction leaked before input');
      const editor = page.locator('.edit-rule summary');
      const [checkBox, editBox] = await Promise.all([run.boundingBox(), editor.boundingBox()]);
      requireCheck(checkBox && editBox && editBox.y >= checkBox.y + checkBox.height, 'Edit rule precedes Check prediction');
      if (part === 1) {
        requireCheck(await editor.innerText() === 'Try other counts', 'Missing batch editor label');
        const diagram = await page.locator('.desk-chart svg').getAttribute('aria-label');
        requireCheck(diagram.includes('Fast sorter · 1 s each') && diagram.includes('Senior planner · 3 s each'), 'Desk rates missing');
        for (const name of ['Fast sorter', 'Senior planner']) {
          requireCheck(await page.getByRole('radio', { name, exact: true }).isVisible(), 'Missing prediction choice ' + name);
        }
        if (output) await page.screenshot({ path: output + '/studio-final-' + viewport.width + '.png' });
      }
      if (part === 3) {
        requireCheck(await page.locator('.desk-rule output').innerText() === '4 coins', 'Starting wallet has the wrong unit');
      }
      if (part === 5) {
        const layout = await page.locator('.desk-replay').evaluate(replay => {
          const center = element => {
            const { left, width } = element.getBoundingClientRect();
            return left + width / 2;
          };
          const rollers = [...replay.querySelectorAll('svg circle')];
          const parcels = [...replay.querySelectorAll('thead th')];
          const rules = [...replay.querySelectorAll('tbody')];
          const textBounds = element => {
            const range = document.createRange();
            range.selectNodeContents(element);
            return range.getBoundingClientRect();
          };
          const gap = textBounds(rules[0].querySelector('th')).top -
            Math.max(...[...replay.querySelectorAll('thead span')].map(label => textBounds(label).bottom));
          return {
            gap,
            aligned: rollers.length === 6 && parcels.length === 6 && rules.length === 3 && rules.every(rule => {
              const heading = rule.querySelector('th');
              const marks = [...rule.querySelectorAll('td span')];
              return marks.length === 6 && marks.every((mark, i) =>
                mark.textContent === String(i + 1) && Math.abs(center(mark) - center(rollers[i])) < 1 &&
                Math.abs(center(mark) - center(parcels[i])) < 1 && textBounds(heading).bottom <= mark.getBoundingClientRect().top);
            }),
            minFont: Math.min(...[...replay.querySelectorAll('th, td span')].map(el => parseFloat(getComputedStyle(el).fontSize))),
          };
        });
        requireCheck(layout.gap >= 14 && layout.aligned && layout.minFont >= 13.5, 'Replay layout: ' + JSON.stringify(layout));
      }
      await page.locator('.desk-options input').first().check();
      await run.click();
      const feedback = await page.locator('.desk-feedback').innerText();
      requireCheck(feedback.length > 12, 'Missing prediction feedback');
      if (part === 5) {
        requireCheck(feedback.includes('By zone: 1 delivered. By size: 3 delivered.') &&
          feedback.includes('all 6 delivered'), 'Unexpected default belt totals');
      }
      const stats = await page.evaluate(() => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
        inline: document.querySelectorAll('[style],style').length,
        background: getComputedStyle(document.body).backgroundColor,
        policyErrors: window.policyViolations
      }));
      requireCheck(stats.overflow === 0 && stats.inline === 0 && !stats.policyErrors.length &&
        stats.background === 'rgb(250, 248, 244)', JSON.stringify({ part, viewport, stats }));
      observations.push({ part, width: viewport.width, height: viewport.height, feedback, ...stats });
    }
    await page.locator('.edit-rule summary').click();
    const code = page.locator('#desk-rule-code');
    await code.fill('glass = 40');
    requireCheck(await page.locator('.desk-run').isDisabled() && await code.getAttribute('aria-invalid') === 'true', 'Invalid edit accepted');
    await code.fill('glass = 6');
    await page.getByRole('radio', { name: '5 parcels', exact: true }).check();
    await page.locator('.desk-run').click();
    requireCheck((await page.locator('.desk-feedback').innerText()).startsWith('Correct. By zone: 1 delivered. By size: 5 delivered.'), 'Revised belt count is wrong');
    await page.reload();
    await page.locator('.desk-nav button').first().waitFor();
    requireCheck(await page.locator('.desk-receipts li').count() === before + 6, 'First or revised attempt lost on reload');
    if (output) await page.screenshot({ path: output + '/studio-replay-' + viewport.width + '.png' });
  }
  requireCheck(!errors.length, errors.join('\n'));
  return observations;
}

// Mount the actual files at a private test origin so a network server is optional.
import { mkdir, readFile, rename } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';

async function run() {
  const { chromium } = await import('playwright');
  const site = fileURLToPath(new URL('../../../sites/free-to-learn/', import.meta.url));
  const config = JSON.parse(await readFile(join(site, 'live-output-config.json'), 'utf8'));
  const publicFiles = new Set((await readFile(join(site, 'live/.vercelignore'), 'utf8')).split('\n').slice(1).map(line => '/' + line.slice(1)));
  const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.zip': 'application/zip' };
  const lock = '/Volumes/CLAUDE-WORK/.locks/headless-chrome';
  const deadline = Date.now() + 600000;
  while (true) {
    try { await mkdir(lock); break; }
    catch (error) {
      if (error.code !== 'EEXIST' || Date.now() >= deadline) throw error;
      await sleep(2000);
    }
  }
  let browser;
  try {
    browser = await chromium.launch({ headless: true, executablePath: process.env.HEADLESS_SHELL });
    const page = await browser.newPage();
    await page.route('https://slot10.test/**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (!publicFiles.has(path)) return route.fulfill({ status: 404, body: 'Missing fixture' });
      const headers = {};
      for (const rule of config.routes) {
        if (!rule.has && rule.headers && new RegExp(rule.src).test(path)) Object.assign(headers, rule.headers);
      }
      headers['Content-Type'] = types[extname(path)] ?? 'application/octet-stream';
      await route.fulfill({ headers, body: await readFile(join(site, 'live', path)) });
    });
    const result = await verifyStudio(page, 'https://slot10.test/specialist-cascade-lab.html', process.env.STUDIO_SCREENSHOTS);
    console.log(JSON.stringify(result, null, 2));
  } finally {
    try { if (browser) await browser.close(); }
    finally { await rename(lock, join(dirname(lock), 'c6-studio-finished-' + randomUUID())); }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await run();
