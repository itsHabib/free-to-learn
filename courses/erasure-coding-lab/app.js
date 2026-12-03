import { lessons } from './lessons.js';
import { mountExperiment } from './experiments.js';
import { mountSimulator, mountExam } from './simulator.js';

const main = document.querySelector('main');
const nav = document.querySelector('#lesson-list');
const toggle = document.querySelector('#outline-toggle');
const key = 'ftl.storage-repair.attempts.v1';
let attempts = [], saveIssue = '';
try {
  const saved=JSON.parse(localStorage.getItem(key) ?? '[]');
  if (Array.isArray(saved)) attempts=saved.filter(a=>a && Number.isInteger(a.lesson) && a.lesson>=1 && a.lesson<=8);
} catch {saveIssue='Progress is available for this visit only.';}
function el(tag,content,cls) {
  const item=document.createElement(tag);
  if(cls) item.className=cls;
  if(content !== undefined) item.textContent=content;
  return item;
}
function link(label,href,cls) {
  const a=el('a',label,cls); a.href=href;return a;
}
const num=n=>String(n).padStart(2,'0');
function successful(i){
  const l=lessons[i-1];
  return attempts.some(a=>a.lesson===i && (i===8?a.examPassed:a.question===l.prompt && a.answer===l.choices[l.correct]));
}
function record(entry){
  attempts.push(entry);
  try {localStorage.setItem(key,JSON.stringify(attempts));}
  catch {saveIssue='Your browser could not save this attempt. It is still available for this visit.';}
}
function outline(current) {
  nav.replaceChildren();const segments=document.querySelector('#segments');segments.replaceChildren();
  let completed=0;
  lessons.forEach((l,i)=>{
    const done=successful(i+1),a=link('', '#lesson-'+(i+1),'lesson-link');
    if(done) completed++;
    if(i+1===current)a.setAttribute('aria-current','step');
    a.append(el('span',done?'✓':num(i+1),'lesson-number'),el('span',l.short));
    if(done)a.setAttribute('aria-label','Lesson '+(i+1)+', '+l.short+', passed');
    nav.append(a);segments.append(el('i',undefined,done?'filled':''));
  });
  document.querySelector('#progress-label').textContent=completed+' / 8';
}
function openMenu(open) {
  nav.classList.toggle('expanded',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.firstChild.textContent=(open?'Hide lessons ':'Show lessons ');
}
toggle.addEventListener('click',()=>openMenu(toggle.getAttribute('aria-expanded')==='false'));
nav.addEventListener('click',()=>openMenu(false));

const sourceLines=[
  ['Build the stripe','const data = [0x31, 0x52, 0x63].map(n => Uint8Array.of(n));\nconst stripe = encode(data, 1, "xor");\nstripe[0] = null;\nconst repaired = recover(stripe, 3, 1, "xor");'],
  ['Compare two check recipes','const p = add(a, b);\nconst copy = p;\nconst q = add(a, mul(2, b));'],
  ['Multiply two nonzero bytes','const step = (log(a) + log(b)) % 255;\nconst product = exp(step);'],
  ['Build an encoding matrix','const rows = generator(4, 2, "cauchy");\nconst survivorRows = [0, 2, 4, 5].map(i => rows[i]);\nconst decoder = invert(survivorRows);'],
  ['Locate one changed data byte','const { p, q } = syndromes(read, 3);\nconst weight = mul(q[0], inv(p[0]));\nconst drive = [1, 2, 4].indexOf(weight);\nconst restoredByte = add(read[drive][0], p[0]);'],
  ['Inspect the inverse','const repair = recover([null, null, p, q], 2, 2, "raid6", true);\nconst moves = repair.steps;\nconst restored = repair.shards.slice(0, 2);'],
  ['Rebuild from verified inputs','const bad = verify(read, savedChecks);\nconst safe = read.map((s, i) => bad.includes(i) ? null : s);\nconst { shards } = recover(safe, 2, 2, "raid6");\nconst matches = verify(shards, savedChecks).length === 0;']
];
function figure(l,n) {
  const fig=el('figure',undefined,'plate'), bar=el('div',undefined,'plate-head');
  bar.append(el('strong',l.plate),el('span','FIG. '+num(n)));
  const img=el('img');img.src='figures/'+n+'.svg';img.alt=l.caption;img.width=660;img.height=210;
  fig.append(bar,img,el('figcaption',l.caption));return fig;
}
function feedback(l,n,entry,region) {
  const correct=entry.answer===l.choices[l.correct];
  region.replaceChildren();
  const summary=el('div',undefined,correct?'feedback':'feedback revisit');
  summary.append(el('p',correct?'Prediction confirmed':'Compare your prediction','eyebrow'),el('h3',l.finding),el('p',l.detail));
  if(!correct)summary.append(el('p','Try the experiment below, then change your answer and check it again.'));
  const exp=el('section',undefined,'experiment');
  exp.append(el('p','Experiment '+num(n),'eyebrow'),el('h2',sourceLines[n-1][0]),el('p',l.task));
  if(l.worked)exp.append(el('pre',l.worked,'readout'));
  mountExperiment(exp,n);
  const method=el('section',undefined,'method');method.append(el('h2','How the repair works'),el('p',l.principle));
  const details=el('details',undefined,'code-detail');details.append(el('summary','See the JavaScript'),el('pre',sourceLines[n-1][1]),link('Read the complete engine ↗','rs-engine.js'));
  const history=el('details',undefined,'code-detail');history.append(el('summary','Prediction history'));
  const list=el('ol');for(const a of attempts.filter(x=>x.lesson===n && x.question===l.prompt)) list.append(el('li',a.answer));
  history.append(list);region.append(summary,exp,method,details,history);
  if(saveIssue)region.append(el('p',saveIssue));
}
function quiz(l,n){
  const box=el('section',undefined,'quiz');
  box.append(el('p','Make a prediction','eyebrow'));
  const form=el('form'),fieldset=el('fieldset'),legend=el('legend',l.prompt);
  const send=el('button','Check prediction →','primary');send.type='submit';send.disabled=true;
  const log=attempts.filter(a=>a.lesson===n && a.question===l.prompt),prior=log.at(-1);
  fieldset.append(legend);
  let picked=prior?.answer;
  for(const [i,answer] of l.choices.entries()){
    const label=el('label',undefined,'option'),radio=el('input');radio.type='radio';radio.name='prediction';radio.value=String(i);radio.checked=picked===answer;
    radio.addEventListener('change',()=>{picked=answer;send.disabled=false;});
    label.append(radio,el('span',answer));fieldset.append(label);
  }
  form.append(fieldset,send);box.append(form);
  const region=el('div');region.tabIndex=-1;
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!l.choices.includes(picked))return;
    const entry={lesson:n,question:l.prompt,answer:picked};record(entry);outline(n);
    feedback(l,n,entry,region);send.disabled=true;region.focus();
  });
  if(prior)feedback(l,n,prior,region);
  return [box,region];
}
function render(focus=false) {
  const match=/^#lesson-([1-8])$/.exec(location.hash);
  const sim=location.hash==='#simulator', n=match?Number(match[1]):1, l=lessons[n-1];
  outline(sim?0:n);openMenu(false);main.replaceChildren();
  if(sim){
    main.append(el('p','Open workbench','eyebrow'),el('h1','Shard-drop simulator'),el('p','A shard is one drive’s piece of a file. Take a drive offline, make one block unreadable or flip a switch in a readable byte. See which parts you can recover.','lede'));
    const holder=el('div');main.append(holder);mountSimulator(holder);
    main.append(link('← Return to lessons','#lesson-'+lastLesson,'backlink'));
  } else {
    lastLesson=n;
    main.append(el('p','Lesson '+num(n)+' / 08','eyebrow location'),el('h1',l.title),el('p',l.intro,'lede'));
    if(n<8)main.append(figure(l,n));
    if(n<8)main.append(...quiz(l,n));
    else {
      const holder=el('div');main.append(holder);mountExam(holder,()=>{
        if(!successful(8))record({lesson:8,examPassed:true});outline(8);
      });
      main.append(figure(l,n));
    }
    const foot=el('div',undefined,'steps-nav');
    if(n>1)foot.append(link('← Previous lesson','#lesson-'+(n-1)));
    if(n<8)foot.append(link('Next lesson →','#lesson-'+(n+1),'next'));
    else foot.append(link('Open simulator →','#simulator','next'));
    main.append(foot);
  }
  if(focus){main.focus({preventScroll:true});window.scrollTo(0,0);}
}
let lastLesson=1;
window.addEventListener('hashchange',()=>{if(location.hash!=='#workspace')render(true);});
render();
