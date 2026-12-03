// Click through every lesson control at phone and desktop widths under the
// strict content policy. Exits non-zero on any page error, console error,
// policy violation, horizontal overflow or missing state change.
// Usage: PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs node tools/browser-sweep.mjs
import { serve } from './serve.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port + '/';
const failures = [];
const log = [];
const expect = (ok, what) => {
  log.push((ok ? 'ok   ' : 'FAIL ') + what);
  if (!ok) failures.push(what);
};

async function sweep(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push('console: ' + m.text()));
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      window.__csp.push(e.violatedDirective + ' ' + (e.blockedURI || 'inline')),
    );
  });
  const tag = (what) => width + 'px · ' + what;
  const noOverflow = async (where) => {
    const [sw, cw] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(sw <= cw, tag(where + ' no horizontal overflow (' + sw + ' <= ' + cw + ')'));
  };
  const text = (sel) => page.locator(sel).first().innerText();
  const trips = async () => Number(await page.locator('.metric strong').nth(2).innerText());
  const go = async (n) => {
    if (width < 700) await page.selectOption('#jump', String(n));
    else await page.click('#nav a[href="#lesson-' + n + '"]');
    const label = 'Lesson ' + String(n).padStart(2, '0');
    const opened = await page
      .waitForFunction((l) => document.getElementById('lesson-num').textContent.startsWith(l), label, {
        timeout: 5000,
      })
      .then(() => true, () => false);
    expect(opened, tag('lesson ' + n + ' opens'));
  };
  const predict = async (n, choice) => {
    await page.check('#answer-' + (n - 1) + '-prediction-' + choice);
    await page.click('#activity .activity-form .activity-submit');
    await page.locator('.prediction-result').waitFor();
  };
  const clickTabs = async (n) => {
    for (const view of ['graph', 'live', 'source', 'traffic']) {
      await page.click('#tab-' + view);
      expect(
        (await page.getAttribute('#tab-' + view, 'aria-selected')) === 'true',
        tag('lesson ' + n + ' tab ' + view + ' selected'),
      );
      await noOverflow('lesson ' + n + ' tab ' + view);
    }
  };
  const stepThrough = async (n) => {
    await page.click('#tab-graph');
    await page.click('#restart');
    const total = Number((await text('.trace-buttons span')).split('/')[1]);
    expect((await text('.trace-buttons span')).startsWith('0 /'), tag('lesson ' + n + ' Start resets steps'));
    for (let i = 0; i < total; i++) await page.click('#forward');
    expect(
      (await text('.trace-buttons span')) === total + ' / ' + total,
      tag('lesson ' + n + ' stepped to ' + total),
    );
    expect(await page.locator('#forward').isDisabled(), tag('lesson ' + n + ' forward disables at end'));
    await page.click('#back');
    expect(
      (await text('.trace-buttons span')) === total - 1 + ' / ' + total,
      tag('lesson ' + n + ' back steps once'),
    );
    const dot = page.locator('[data-node]').first();
    const name = await dot.getAttribute('data-node');
    await dot.click();
    expect((await text('#graph-detail')).startsWith(name), tag('lesson ' + n + ' dot shows neighbors'));
    await page.locator('[data-node="' + name + '"]').click();
    expect((await text('#graph-detail')).startsWith('Choose'), tag('lesson ' + n + ' dot deselects'));
    await noOverflow('lesson ' + n + ' graph');
  };
  const runEditor = async (n) => {
    await page.click('#tab-source');
    if (!(await page.locator('#compile').count())) return;
    const original = await page.inputValue('#editor');
    await page.fill('#editor', original + '\n  bogus line here');
    await page.click('#compile');
    expect(await page.locator('#lab-panel .error').isVisible(), tag('lesson ' + n + ' bad program shows error'));
    await page.fill('#editor', original);
    await page.click('#compile');
    expect((await text('#edit-state')).includes('Program ran'), tag('lesson ' + n + ' Run program updates'));
    await page.click('#restore');
    expect((await page.inputValue('#editor')) === original, tag('lesson ' + n + ' Restore example'));
  };
  const cycleSelect = async (n, id, values) => {
    for (const v of values) {
      await page.selectOption('#' + id, v);
      expect((await page.inputValue('#' + id)) === v, tag('lesson ' + n + ' ' + id + ' = ' + (v || 'as written')));
    }
  };

  await page.goto(base + '#lesson-1');
  await noOverflow('home');

  // Lesson 1: predict, then the debug value triples the counter.
  await predict(1, 'double');
  expect(await page.locator('#debug').isEnabled(), tag('lesson 1 debug toggle unlocks'));
  expect((await trips()) === 20, tag('lesson 1 baseline 20 trips'));
  await page.check('#debug');
  expect((await trips()) === 60, tag('lesson 1 debug on = 60 trips'));
  expect((await text('.run-compare')).includes('Original 20 → now 60'), tag('lesson 1 compare line'));
  await page.uncheck('#debug');
  expect((await trips()) === 20, tag('lesson 1 debug off = 20 trips'));
  await page.check('#debug');
  await predict(1, 'triple');
  expect((await text('.prediction-result')).includes('matches'), tag('lesson 1 correct prediction'));
  await cycleSelect(1, 'depth', ['2', '0', '']);
  await clickTabs(1);
  await stepThrough(1);
  await runEditor(1);
  await noOverflow('lesson 1');

  // Lesson 2: a wrong rule fails, the right rule passes the fork and the loop.
  await go(2);
  await predict(2, 'count');
  expect((await text('.prediction-result')).includes('Follow the trace'), tag('lesson 2 wrong answer coached'));
  await predict(2, 'both');
  await page.click('.rule-builder > summary');
  await page.selectOption('select[name=join]', 'common');
  await page.selectOption('select[name=carry]', 'subtract');
  await page.click('text=Test on the fork');
  expect((await text('.rule-result')).includes('disagree'), tag('lesson 2 bad rule disagrees'));
  await page.selectOption('select[name=join]', 'all');
  await page.click('text=Test on the fork');
  expect((await text('.rule-result')).includes('match on every block'), tag('lesson 2 fork passes'));
  await page.click('text=Test this rule on the loop');
  expect((await text('.rule-result')).includes('settled in'), tag('lesson 2 loop passes'));
  await cycleSelect(2, 'depth', ['3', '']);
  await clickTabs(2);
  await stepThrough(2);
  await runEditor(2);

  // Lesson 3: build the till graph.
  await go(3);
  await predict(3, 'inputs');
  await page.click('.rule-builder > summary');
  await page.check('input[name=edge][value="due/fee"]');
  await page.click('text=Test my edges');
  expect((await text('.graph-check-result')).includes('Remove the edge'), tag('lesson 3 extra edge flagged'));
  await page.uncheck('input[name=edge][value="due/fee"]');
  await page.check('input[name=edge][value="price/rate"]');
  await page.check('input[name=edge][value="fee/price"]');
  await page.click('text=Test my edges');
  expect((await text('.graph-check-result')).includes('Both edges match'), tag('lesson 3 graph passes'));
  await clickTabs(3);
  await stepThrough(3);
  await runEditor(3);

  // Lesson 4: the stepper starts at zero and marks a as a possible spill first.
  await go(4);
  await predict(4, 'maybe');
  await page.click('#tab-graph');
  expect((await text('.trace-buttons span')).startsWith('0 /'), tag('lesson 4 stepper starts at 0'));
  await page.click('#forward');
  expect((await text('.trace-detail')).startsWith('Possible spill · a'), tag('lesson 4 first step marks a'));
  await stepThrough(4);
  expect((await text('.spill-list')).endsWith('none'), tag('lesson 4 no spills'));
  await clickTabs(4);
  await runEditor(4);

  // Lesson 5: weighting decides between receipt and a.
  await go(5);
  await predict(5, 'outer');
  expect((await trips()) === 4, tag('lesson 5 weighted spill = 4 trips'));
  await page.uncheck('#weighted');
  expect((await trips()) === 20, tag('lesson 5 unweighted spill = 20 trips'));
  await page.check('#weighted');
  await cycleSelect(5, 'depth', ['2', '0', '']);
  await clickTabs(5);
  await stepThrough(5);
  await runEditor(5);

  // Lesson 6: guarded keeps one copy, force removes both and spills a.
  await go(6);
  await predict(6, 'wait');
  await page.selectOption('#coalesce', 'safe');
  expect((await text('#lab-panel caption')).includes('left: 1'), tag('lesson 6 guarded leaves one copy'));
  await page.selectOption('#coalesce', 'force');
  expect((await trips()) === 4, tag('lesson 6 forced join = 4 trips'));
  await page.selectOption('#coalesce', 'off');
  await clickTabs(6);
  await stepThrough(6);
  await runEditor(6);

  // Lesson 7: the single-interval scan pays for tag.
  await go(7);
  await predict(7, 'color');
  expect((await trips()) === 0, tag('lesson 7 coloring = 0 trips'));
  await page.selectOption('#method', 'scan');
  expect((await trips()) === 4, tag('lesson 7 scan = 4 trips'));
  await stepThrough(7);
  await page.selectOption('#method', 'color');
  await clickTabs(7);
  await runEditor(7);

  // Lesson 8: transfer exam with each repair.
  await go(8);
  await predict(8, 'twenty');
  for (const [repair, cost] of [
    ['keep', 20],
    ['scan', 103],
    ['split', 2],
  ]) {
    await page.check('#answer-7-repair-' + repair);
    await page.click('.activity-repair .activity-submit');
    expect((await trips()) === cost, tag('lesson 8 repair ' + repair + ' = ' + cost + ' trips'));
  }
  expect((await text('.repair-result')).includes('saves 18 trips'), tag('lesson 8 exam passes'));
  await page.uncheck('#split');
  expect((await trips()) === 20, tag('lesson 8 split off = 20'));
  await page.check('#split');
  await cycleSelect(8, 'method', ['scan', 'color']);
  await cycleSelect(8, 'depth', ['1', '']);
  await clickTabs(8);
  await stepThrough(8);
  await runEditor(8);
  expect((await text('#progress-label')) === '8 of 8', tag('progress shows 8 of 8'));

  // Navigation and dialog.
  await page.click('#next');
  expect(await page.locator('#guide').isVisible(), tag('Course guide opens from lesson 8'));
  await page.click('#close-guide');
  expect(!(await page.locator('#guide').isVisible()), tag('Course guide closes'));
  await page.click('#prev');
  const back = await page
    .waitForFunction(() => document.getElementById('lesson-num').textContent.startsWith('Lesson 07'), null, {
      timeout: 5000,
    })
    .then(() => true, () => false);
  expect(back, tag('Previous lesson button'));
  await page.click('#next');
  await page.waitForFunction(() => location.hash === '#lesson-8');
  await page.click('#open-guide');
  await page.click('#close-guide');
  await noOverflow('end of sweep');

  const notes = await context.newPage();
  notes.on('pageerror', (e) => problems.push('notes pageerror: ' + e.message));
  notes.on('console', (m) => m.type() === 'error' && problems.push('notes console: ' + m.text()));
  await notes.goto(base + 'lesson-notes.html');
  const [nsw, ncw] = await notes.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(nsw <= ncw, tag('lesson notes no horizontal overflow (' + nsw + ' <= ' + ncw + ')'));

  const csp = [...(await page.evaluate(() => window.__csp)), ...(await notes.evaluate(() => window.__csp ?? []))];
  expect(csp.length === 0, tag('0 policy violations ' + JSON.stringify(csp)));
  expect(problems.length === 0, tag('0 page errors / console errors ' + JSON.stringify(problems)));
  await context.close();
}

const browser = await chromium.launch();
try {
  for (const width of [390, 1280]) await sweep(browser, width);
} catch (e) {
  failures.push('sweep crashed: ' + e.message.split('\n')[0]);
} finally {
  await browser.close();
  server.close();
}
console.log(log.join('\n'));
console.log('\n' + (log.length - failures.length) + ' passed, ' + failures.length + ' failed');
if (failures.length) {
  console.log(failures.join('\n'));
  process.exitCode = 1;
}
