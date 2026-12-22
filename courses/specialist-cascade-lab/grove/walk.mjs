// Exercise only the local serving root. Never contact an external service during this check.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium, webkit } from 'playwright';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:8937').origin;
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) throw Error('Supply a loopback origin');
const folder = '/courses/specialist-cascade-lab/grove/';
const url = origin + folder + 'index.html';
const output = process.env.GROVE_CAPTURE && resolve(process.env.GROVE_CAPTURE);
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const config = read('../../../sites/free-to-learn/live-output-config.json');
const csp = config.routes.find(r=>r.headers?.['Content-Security-Policy'] && new RegExp(r.src).test(folder+'index.html')).headers['Content-Security-Policy'];
assert.match(csp, /script-src 'self'/);
for (const [name, sha] of Object.entries(read('./upstream.json').hashes)) {
  const response = await fetch(origin + folder + name);
  assert.equal(response.status, 200, name);
  assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'), sha, name);
}
const engine = process.env.GROVE_ENGINE === 'webkit' ? webkit : chromium;
const browser = await engine.launch(engine===webkit ? {} : {channel:process.env.GROVE_CHROME_CHANNEL || undefined});
async function walk(width,height) {
  const dir = output && join(output,String(width));
  if (dir && engine===webkit) throw Error('Use Chromium for stills. WebKit screenshots inject an inline style under CSP.');
  if (dir) mkdirSync(dir,{recursive:true});
  const context = await browser.newContext({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce'});
  const errors = [];
  await context.route('**/*', async route => {
    const target = new URL(route.request().url());
    if (target.origin !== origin) return route.abort();
    if (!target.pathname.startsWith(folder)) return route.continue();
    const response = await route.fetch();
    if (response.status() !== 200) errors.push(target.pathname);
    await route.fulfill({response,headers:{...response.headers(),'content-security-policy':csp,'x-content-type-options':'nosniff'}});
  });
  const p = await context.newPage();
  p.setDefaultTimeout(4800);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if (m.type()==='error' && p.url().startsWith(origin+folder)) errors.push(m.text());});
  const el = selector => p.locator(selector);
  const hit = selector => width<600 ? el(selector).tap() : el(selector).click();
  const wind = (action,id) => hit('[data-wind="'+action+'"]'+(id!==undefined?(typeof id === 'number'?'[data-id="'+id+'"]':'[data-key="'+id+'"]'):''));
  const task = (step,value) => hit('[data-task="'+step+'"]'+(value?'[data-value="'+value+'"]':''));
  const shown = async (selector,re) => assert.match(await el(selector).innerText(),re);
  const text = [];
  async function capture(label, selector = 'body') {
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),'overflow '+label+' at '+width);
    if (dir) {
      await p.screenshot({path:join(dir,label+'.png'),fullPage:true});
      text.push('![]('+label+'.png)\n\n'+await el(selector).innerText());
    }
  }
  for (const page of ['rule-lab-masterclass','specialist-cascade-lab']) {
    await p.goto(origin+'/'+page+'.html#inside-specialist-workshop');
    await hit('#inside-specialist-workshop a[href="'+folder+'index.html"]');
    await p.waitForURL(url);
    await el('#windTitle').waitFor();
  }
  await capture('01-open');
  assert.equal(await el('input:checked').count(),0);
  await wind('send',0);
  await capture('02-choose');
  async function pick(up,down) {
    await hit('input[name="up"][value="'+up+'"]');
    await hit('input[name="down"][value="'+down+'"]');
    await hit('#windLab form button');
  }
  await pick(1,1);
  await capture('03-single');
  await wind('edit');
  await pick(1,2);
  await shown('#windTitle',/Both deliveries made it/);
  await capture('04-rule');
  await wind('predict',2);
  await shown('#windTitle',/16 of 16/);
  await capture('05-light');
  await wind('visit',8);
  await wind('predict',2);
  await shown('#windTitle',/6 of 16/);
  await capture('06-strong');
  await wind('train','down');
  assert.deepEqual(await el('.windTag').allTextContents(),['Missed','Landed']);
  await wind('home','light');
  assert.deepEqual(await el('.windTag').allTextContents(),['Landed','Missed']);
  await wind('home','strong');
  await capture('07-practice');
  await wind('deploy','always');
  await shown('#windTitle',/23 of 32/);
  await capture('08-always');
  await wind('revise');
  await wind('deploy','strong');
  await shown('#windTitle',/27 of 32/);
  await wind('visit',12);
  await wind('conditions','light');
  await wind('visit',12);
  await capture('09-switch');
  await wind('next');
  await capture('10-shop');
  await task('signal','late');
  await shown('.feedback',/only after/);
  await shown('#caseQuestion',/shifts apart/);
  await shown('[data-task="signal"][data-value="ready"]',/before staff are assigned/);
  assert.equal(await el('[data-task="signal"][data-value="late"]').count(),0);
  await hit('a[href="#guidance"]');
  await shown('#guidance',/before the decision/);
  await hit('a[href="#caseQuestion"]');
  await capture('11-late','.task');
  await task('signal','ready');
  assert.deepEqual(await el('.radios small').allTextContents(),
    ['0 left','190 left','420 left','0 left','860 left','240 left']);
  await capture('12-readings','.task');
  async function decide(values,ids='ABC') {
    for (const [i,k] of values.entries()) await hit('#desk [name="'+ids[i]+'"][value="'+k+'"]');
    await hit('#desk [type=submit]');
  }
  await decide(['copies','copies','copies']);
  await shown('.feedback',/1 of 3/);
  await shown('.feedback',/Warm cache.*zero orders/);
  await shown('#caseQuestion',/second store/);
  assert.equal(await el('#desk :checked').count(),0);
  assert.deepEqual(await el('#desk legend').allTextContents(),['8 misses','36 misses','72 misses']);
  assert.deepEqual(await el('.radios small').allTextContents(),
    ['60 left','0 left','50 left','10 left','0 left','100 left']);
  await capture('13-feedback','.task');
  await decide(['warm','call','copies'],'XYZ');
  await shown('.feedback',/3 of 3/);
  await shown('.feedback',/X · 8 misses · Warm cache/);
  await shown('.feedback',/Y · 36 misses · Call engineer/);
  await shown('.feedback',/Z · 72 misses · Eight copies/);
  await capture('14-missing','.task');
  await task('unknown','warm');
  await shown('.feedback',/You chose Warm cache for D.*different rush/);
  await shown('#caseQuestion',/rush E/);
  await capture('14b-backup','.task');
  await task('unknown','copies');
  await capture('15-result','.task');
  await shown('pre',/Call engineer/);
  assert.ok(await el('#ruleCode').evaluate(n=>getComputedStyle(n).color==='rgb(255, 244, 206)'));
  await shown('#example',/64, false.*Call engineer/);
  await task('inspect','b');
  await shown('#example',/64, true.*Warm cache/);
  await task('inspect','new');
  await shown('#example',/40, true.*Call engineer/);
  await task('inspect','missing');
  await shown('#example',/null, false.*Call engineer/);
  await capture('15b-test','.probeResult');
  await task('inspect','d');
  assert.equal(await el('.task a[href$="#flight-189"]').count(),1);
  await hit('#notes');
  await el('#entries summary').first().click();
  await capture('16-notes','#notebook');
  const [download] = await Promise.all([p.waitForEvent('download'),hit('#export')]);
  const notes = JSON.parse(readFileSync(await download.path(),'utf8')).entries;
  assert.equal(notes.length,14);
  assert.equal(notes[0].question,'Who can deliver twice?');
  assert.match(notes[0].prompt,/fixed list of 24 moves/);
  assert.match(notes[0].prompt,/Pick one and watch both trips/);
  assert.match(notes[1].question,/The repaired windsock now shows direction/);
  assert.match(notes[1].evidence,/Flight log/);
  assert.equal(notes[2].question,'Revise your rule.');
  assert.match(notes.find(n=>n.step==='deploy').question,/Which plan will deliver the most pollen/);
  assert.ok(notes.every(n=>n.prompt.includes(n.question)));
  assert.match(notes.at(-1).evidence,/64 misses from B/);
  assert.deepEqual(notes.filter(n=>n.step==='rule').map(n=>[n.earlier,n.result.landed]),[[0,1],[1,2]]);
  assert.deepEqual(notes.filter(n=>n.step==='deploy').at(-1).result.counts.strong,[16,11]);
  for (const step of ['signal','dispatch','unknown']) {
    const pair = notes.filter(n=>n.step===step);
    assert.deepEqual(pair.map(n=>[n.variant,n.result.correct]),[['original',false],['repair',true]]);
    assert.deepEqual(pair.map(n=>n.earlier),[0,0]);
    assert.notEqual(pair[0].question,pair[1].question);
    assert.ok(pair[1].revealed.includes(step));
  }
  const plans = notes.filter(n=>n.step==='dispatch');
  assert.deepEqual(plans.map(n=>n.result.queue),[190,120]);
  assert.deepEqual(plans.map(n=>n.choice),[['copies','copies','copies'],['warm','call','copies']]);
  await hit('#close');
  await hit('.continue');
  await el('#autoscaler-studio h3').first().waitFor();
  await shown('#autoscaler-studio',/Cloud Auto-Scaling Studio/);
  await shown('#autoscaler-studio [role="tab"][aria-selected="true"]',/Signals/);
  await p.goto(url);
  await shown('#count',/^14$/);
  await hit('footer a[href="./garden.html"]');
  await el('[data-do="sample"]').first().waitFor();
  await hit('footer a[href="./index.html"]');
  await el('#windTitle').waitFor();
  await shown('#count',/^14$/);
  await hit('footer a[href$="#flight-274"]');
  await el('#below [data-do=story]').waitFor();
  await shown('#below',/23 earlier landings/);
  await hit('#below [data-do=story]');
  await shown('#below',/Ember’s first landing/);
  // Checkout is also an entry point. Keep the chosen code example while
  // updating a completed recap for a first flight and a subsequent repair.
  await p.goto(url);
  await hit('#checkout');
  await task('signal','misses');
  await decide(['copies','warm','call']);
  await task('unknown','call');
  await task('inspect','b');
  assert.equal(await el('#flightSummary').isHidden(),true);
  await hit('#flight');
  await wind('send',0);
  await pick(0,0);
  await hit('#checkout');
  await shown('#flightSummary',/delivered 0 of 2/);
  await shown('#example',/64, true.*Warm cache/);
  await hit('#flight');
  await wind('edit');
  await pick(1,2);
  await hit('#checkout');
  await shown('#flightSummary',/Moss.*Lumi.*delivered 2 of 2/);
  await shown('#example',/64, true.*Warm cache/);
  // Missing a second case still gives a correction and a way forward.
  await task('repeat');
  await task('signal','queue');
  await shown('.feedback',/190/);
  await task('signal','served');
  await shown('.feedback',/too late/);
  await decide(['call','call','call']);
  await decide(['copies','copies','copies'],'XYZ');
  await shown('.feedback',/orders still waiting/);
  await task('unknown','copies');
  await task('unknown','call');
  await shown('.feedback',/backup is current/);
  await shown('.task aside',/assistance requests/);
  await shown('.task aside',/third store/);
  await shown('.task aside',/yesterday/);
  assert.ok(await el('a.continue').isVisible());
  await capture('17-later','.task');
  if (dir) {
    writeFileSync(join(dir,'walk.md'),text.join('\n\n')+'\n');
    writeFileSync(join(dir,'notes.json'),JSON.stringify(notes,null,2));
  }
  assert.deepEqual(errors,[]);
  await context.unrouteAll({behavior:'wait'});
  console.log(engine.name(),width,'flight, replays, transfer, retries, notes and return links passed');
  await context.close();
}

async function storage() {
  const context = await browser.newContext({viewport:{width:390,height:680}});
  const a = await context.newPage(), b = await context.newPage();
  for (const p of [a,b]) { p.setDefaultTimeout(4000); await p.goto(url); }
  await Promise.all([a,b].map(p=>p.locator('[data-wind="send"]').first().click()));
  await a.locator('#notes').click();
  assert.equal(await a.locator('#entries summary').count(),2);
  await a.locator('#close').click();
  await a.evaluate(()=>{
    localStorage.setItem('ftl.grove.1.broken','{');
    Storage.prototype.setItem = () => { throw new DOMException('full','QuotaExceededError'); };
  });
  await a.locator('#checkout').click();
  await a.locator('[data-value="misses"]').click();
  assert.equal(await a.locator('#desk form').count(),0);
  assert.equal(await a.locator('#saveError').isVisible(),true);
  const recovery = page => page.locator('#temporary').evaluate(button=>{
    const rect = button.getBoundingClientRect();
    return button===document.activeElement && rect.top>=0 && rect.bottom<=innerHeight;
  });
  assert.ok(await recovery(a),'Checkout recovery must be in reach');
  await b.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('Full');};});
  await b.locator('input[name=up]').first().click();
  await b.locator('input[name=down]').first().click();
  await b.locator('#windLab form button').click();
  assert.ok(await recovery(b),'Flight recovery must be in reach');
  assert.equal(await b.locator('#windLab form').count(),1);
  await a.locator('#temporary').click();
  await a.locator('[data-value="misses"]').click();
  await a.locator('#desk form').waitFor();
  await a.locator('#notes').click();
  assert.equal(await a.locator('#entries summary').count(),3);
  assert.match(await a.locator('#warning').innerText(),/couldn’t be read/);
  await a.reload();
  assert.equal(await a.locator('#count').innerText(),'2');
  assert.equal(await a.evaluate(()=>localStorage.getItem('ftl.grove.1.broken')),'{');
  await context.close();
  console.log('Independent tabs, unreadable entry, quota failure and temporary notes passed');
}
try {
  for (const [width,height] of [[1366,820],[390,844],[320,660]]) await walk(width,height);
  await storage();
} finally {
  await browser.close();
}
