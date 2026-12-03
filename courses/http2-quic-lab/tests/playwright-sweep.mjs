// tests/playwright-sweep.mjs — click every control in every lesson at
// 390px and 1280px. Fails on any pageerror, console error or
// horizontal overflow. Usage: node tests/playwright-sweep.mjs <url> [playwright-path]
const url = process.argv[2] || 'http://localhost:8787/';
const pw = await import(process.argv[3] || 'playwright');
const browser = await pw.chromium.launch();
const problems = [];
let clicks = 0;
for (const width of [390, 1280]) {
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  page.on('pageerror', e => problems.push(`${width}: pageerror ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`${width}: console ${m.text()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  const overflow = async (where) => {
    const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (o > 0) problems.push(`${width}: ${where} overflow ${o}px`);
  };
  const count = await page.locator('#lesson-list button').count();
  for (let i = 0; i < count; i++) {
    await page.locator('#lesson-list button').nth(i).click();
    await page.waitForFunction(n => document.querySelector('#pager-label')?.textContent.includes(`Lesson ${n} of`), i + 1);
    await overflow(`lesson ${i + 1} load`);
    const buttons = page.locator('#lesson button, #lesson [role="button"]');
    const n = await buttons.count();
    for (let j = 0; j < n; j++) {
      const b = buttons.nth(j);
      if (!(await b.isVisible()) || (await b.isDisabled().catch(() => false))) continue;
      await b.click();
      clicks++;
    }
    const selects = page.locator('#lesson select');
    for (let j = 0; j < await selects.count(); j++) {
      const s = selects.nth(j);
      const values = await s.locator('option').evaluateAll(os => os.map(o => o.value));
      for (const v of values) { await s.selectOption(v); clicks++; }
    }
    await overflow(`lesson ${i + 1} after clicks`);
  }
  await page.locator('#prev').click(); await page.locator('#next').click(); clicks += 2;
  await page.screenshot({ path: `${process.env.SHOT_DIR || '/tmp'}/lab-${width}.png`, fullPage: false });
  await page.close();
}
await browser.close();
console.log(`sweep: ${clicks} interactions, ${problems.length} problems`);
for (const p of problems) console.log('  ' + p);
process.exit(problems.length ? 1 : 0);
