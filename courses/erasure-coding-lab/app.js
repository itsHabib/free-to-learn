import { startHere, lessons } from './lessons.js';
import { mountExperiment } from './experiments.js';
import { mountSimulator, mountExam } from './simulator.js';

const main = document.querySelector('main');
const nav = document.querySelector('#lesson-list');
const toggle = document.querySelector('#outline-toggle');
const key = 'ftl.storage-repair.attempts.v1';
const svgNS = 'http://www.w3.org/2000/svg';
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
function elHtml(tag,html,cls) {
  const item=document.createElement(tag);
  if(cls) item.className=cls;
  if(html !== undefined) item.innerHTML=html;
  return item;
}
function svgEl(tag,attrs={},text) {
  const node=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  if(text !== undefined) node.textContent=text;
  return node;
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
  const startLink=link('', '#start-here', 'lesson-link');
  if(current===-1) startLink.setAttribute('aria-current','step');
  startLink.append(el('span','00','lesson-number'),el('span',startHere.navLabel));
  nav.append(startLink);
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
function workedDiagram(n) {
  const pic=svgEl('svg',{viewBox:'0 0 640 150',role:'img','aria-label':'Worked example diagram for lesson '+n});
  if(n===1){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'RAID-5 Stripe: A=??, B=??, C=63, P=00 -> A XOR B = 63'),
      svgEl('rect',{x:18,y:40,width:136,height:54,rx:5,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:86,y:72,'text-anchor':'middle',class:'svg-lbl bad'},'A = ?? (dead)'),
      svgEl('rect',{x:172,y:40,width:136,height:54,rx:5,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:240,y:72,'text-anchor':'middle',class:'svg-lbl bad'},'B = ?? (URE)'),
      svgEl('rect',{x:326,y:40,width:136,height:54,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:394,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'C = 0x63'),
      svgEl('rect',{x:480,y:40,width:142,height:54,rx:5,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:551,y:72,'text-anchor':'middle',class:'svg-lbl cobalt'},'P = 0x00'),
      svgEl('text',{x:18,y:126,class:'svg-lbl muted'},'Both (31, 52) and (00, 63) give A XOR B = 63 -> 1 check cannot solve 2 unknowns.')
    );
  }else if(n===2){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'Identical P\' Sees a Tie (03 == 03); Weighted Q Breaks It (05 != 06)'),
      svgEl('rect',{x:18,y:40,width:290,height:64,rx:5,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:32,y:64,class:'svg-lbl mono'},'Pair (01, 02): P = 03, P\' = 03'),
      svgEl('text',{x:32,y:88,class:'svg-lbl ok'},'Weighted Q = 01 XOR (2x02) = 05'),
      svgEl('rect',{x:332,y:40,width:290,height:64,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:346,y:64,class:'svg-lbl mono'},'Pair (00, 03): P = 03, P\' = 03'),
      svgEl('text',{x:346,y:88,class:'svg-lbl cobalt'},'Weighted Q = 00 XOR (2x03) = 06'),
      svgEl('text',{x:18,y:132,class:'svg-lbl muted'},'Giving B a weight of 2 in Q turns 1 equation into 2 independent equations.')
    );
  }else if(n===3){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'GF(256) Overflow Fold: Shift 0x80 Left 1 Bit -> 0x100 XOR 0x11D = 0x1D'),
      svgEl('rect',{x:18,y:42,width:186,height:52,rx:5,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:111,y:73,'text-anchor':'middle',class:'svg-lbl mono'},'0x80 shift << 1 = 0x100'),
      svgEl('rect',{x:220,y:42,width:196,height:52,rx:5,fill:'#fef3c7',stroke:'#b45309'}),
      svgEl('text',{x:318,y:73,'text-anchor':'middle',class:'svg-lbl mono'},'XOR 0x11D (9-bit rule)'),
      svgEl('rect',{x:432,y:42,width:190,height:52,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:527,y:73,'text-anchor':'middle',class:'svg-lbl ok'},'= 0x1D (8 bits!)'),
      svgEl('text',{x:18,y:126,class:'svg-lbl muted'},'All 255 nonzero bytes form 1 loop: log(0x80)=7, +1 mod 255 = 8 -> exp(8)=0x1D.')
    );
  }else if(n===4){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'4+2 Systematic Code: Any 4 Surviving Rows Invert to Rebuild D0..D3'),
      svgEl('rect',{x:18,y:40,width:280,height:66,rx:5,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:32,y:65,class:'svg-lbl bad'},'Lost: D0 and D2'),
      svgEl('text',{x:32,y:89,class:'svg-lbl muted'},'Survivors: [D1, D3, C0, C1] (4 rows)'),
      svgEl('rect',{x:324,y:40,width:298,height:66,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:338,y:65,class:'svg-lbl ok'},'Invert 4x4 sub-matrix in GF(256)'),
      svgEl('text',{x:338,y:89,class:'svg-lbl mono'},'Inverse x [D1, D3, C0, C1] = D0..D3'),
      svgEl('text',{x:18,y:132,class:'svg-lbl muted'},'Vandermonde and Cauchy guarantee every k x k survivor square is invertible.')
    );
  }else if(n===5){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'Bit-Rot GPS: dP = 0x03, dQ = 0x06 -> dQ / dP = 0x02 (Drive B)'),
      svgEl('rect',{x:18,y:40,width:190,height:56,rx:5,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:113,y:73,'text-anchor':'middle',class:'svg-lbl mono'},'dP = 0x03 (delta)'),
      svgEl('rect',{x:226,y:40,width:190,height:56,rx:5,fill:'#fef3c7',stroke:'#b45309'}),
      svgEl('text',{x:321,y:73,'text-anchor':'middle',class:'svg-lbl mono'},'dQ = 2 x 03 = 06'),
      svgEl('rect',{x:434,y:40,width:188,height:56,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:528,y:73,'text-anchor':'middle',class:'svg-lbl ok'},'06 / 03 = 2 (Drive B)'),
      svgEl('text',{x:18,y:126,class:'svg-lbl muted'},'Drive weights [1, 2, 4] let Q / P pinpoint the exact modified drive.')
    );
  }else if(n===6){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'Gaussian Elimination: Reduce Left [1 1; 1 2] -> Identity, Read Inverse on Right'),
      svgEl('rect',{x:18,y:40,width:180,height:64,rx:5,fill:'#fff',stroke:'#d5d6c9'}),
      svgEl('text',{x:108,y:65,'text-anchor':'middle',class:'svg-lbl mono'},'1 1 | 1 0'),
      svgEl('text',{x:108,y:89,'text-anchor':'middle',class:'svg-lbl mono'},'1 2 | 0 1'),
      svgEl('rect',{x:220,y:40,width:190,height:64,rx:5,fill:'#fef3c7',stroke:'#b45309'}),
      svgEl('text',{x:315,y:65,'text-anchor':'middle',class:'svg-lbl mono'},'R2 <- R2 XOR R1'),
      svgEl('text',{x:315,y:89,'text-anchor':'middle',class:'svg-lbl mono'},'0 3 | 1 1'),
      svgEl('rect',{x:432,y:40,width:190,height:64,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:527,y:65,'text-anchor':'middle',class:'svg-lbl ok'},'1 0 | F7 F6'),
      svgEl('text',{x:527,y:89,'text-anchor':'middle',class:'svg-lbl ok'},'0 1 | F6 F6'),
      svgEl('text',{x:18,y:132,class:'svg-lbl muted'},'Multiply [F7 F6; F6 F6] by [P, Q] to reconstruct A and B byte-for-byte.')
    );
  }else if(n===7){
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'Parity Blind Spot vs. CRC-32 Per-Shard Fingerprint'),
      svgEl('rect',{x:18,y:40,width:290,height:64,rx:5,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:32,y:64,class:'svg-lbl bad'},'Two +0x01 flips cancel in XOR P'),
      svgEl('text',{x:32,y:88,class:'svg-lbl muted'},'Parity scrub says: "OK" (WRONG!)'),
      svgEl('rect',{x:332,y:40,width:290,height:64,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:346,y:64,class:'svg-lbl ok'},'CRC-32 catches BOTH bad shards'),
      svgEl('text',{x:346,y:88,class:'svg-lbl ok'},'Quarantine both -> rebuild cleanly'),
      svgEl('text',{x:18,y:132,class:'svg-lbl muted'},'Verify every shard with CRC-32 before feeding it into a matrix rebuild.')
    );
  }else{
    pic.append(
      svgEl('text',{x:18,y:24,class:'svg-lbl'},'Sign-Off Triage Rule for (k=6, m=3): Need >= 6 Verified Shards'),
      svgEl('rect',{x:18,y:40,width:290,height:64,rx:5,fill:'#eef6ef',stroke:'#215749'}),
      svgEl('text',{x:32,y:64,class:'svg-lbl ok'},'Case A: 2 offline + 1 bad CRC = 6 ok'),
      svgEl('text',{x:32,y:88,class:'svg-lbl ok'},'Quarantine 1 -> Rebuild & Verify!'),
      svgEl('rect',{x:332,y:40,width:290,height:64,rx:5,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:346,y:64,class:'svg-lbl bad'},'Case B: 3 offline + 1 bad CRC = 5 ok'),
      svgEl('text',{x:346,y:88,class:'svg-lbl bad'},'5 < 6 -> Hold Release!'),
      svgEl('text',{x:18,y:132,class:'svg-lbl muted'},'Never release bytes that fail their saved CRC-32 fingerprints.')
    );
  }
  return pic;
}
function feedback(l,n,entry,region) {
  const correct=entry.answer===l.choices[l.correct];
  region.replaceChildren();
  const summary=el('div',undefined,correct?'feedback':'feedback revisit');
  summary.append(el('p',correct?'Prediction confirmed':'Compare your prediction','eyebrow'),el('h3',l.finding),el('p',l.detail));
  if(!correct)summary.append(el('p','Use the interactive lab above to test this case, then update your prediction.'));
  const method=el('section',undefined,'method');method.append(el('h2','How the repair works'),el('p',l.principle));
  const details=el('details',undefined,'code-detail');details.append(el('summary','See the JavaScript'),el('pre',sourceLines[n-1][1]),link('Read the complete engine ↗','rs-engine.js'));
  const history=el('details',undefined,'code-detail');history.append(el('summary','Prediction history'));
  const list=el('ol');for(const a of attempts.filter(x=>x.lesson===n && x.question===l.prompt)) list.append(el('li',a.answer));
  history.append(list);region.append(summary,method,details,history);
  if(saveIssue)region.append(el('p',saveIssue));
}
function quiz(l,n){
  const box=el('section',undefined,'quiz');
  box.append(el('p','4 · Make a prediction','eyebrow'));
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
function renderStartHere() {
  outline(-1);openMenu(false);main.replaceChildren();
  let modeId='rs';
  const compareSvg=svgEl('svg',{viewBox:'0 0 640 165',role:'img','aria-label':'Comparison of 3x replication, RAID-5 XOR, and Reed-Solomon RAID-6'});
  const modeVerdict=el('div',undefined,'primer-verdict');
  const toggleGroup=el('div',undefined,'primer-toggles');
  toggleGroup.setAttribute('role','group');
  toggleGroup.setAttribute('aria-label','Storage strategy');

  const buttons=startHere.modes.map(m=>{
    const b=el('button',m.label,'minor');
    b.type='button';
    b.addEventListener('click',()=>{modeId=m.id;drawCompare();});
    return [m.id,b];
  });
  toggleGroup.append(...buttons.map(([,b])=>b));

  function drawCompare(){
    for(const [id,b] of buttons) b.setAttribute('aria-pressed',String(id===modeId));
    const m=startHere.modes.find(x=>x.id===modeId);
    compareSvg.replaceChildren();
    if(modeId==='3x'){
      compareSvg.append(
        svgEl('text',{x:18,y:24,class:'svg-lbl'},'Store 10 TB with 3x Replication -> Uses 30 TB of Drives (200% Overhead)'),
        svgEl('rect',{x:18,y:40,width:186,height:54,rx:5,fill:'#eef6ef',stroke:'#215749'}),
        svgEl('text',{x:111,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'Copy 1 (10 TB)'),
        svgEl('rect',{x:226,y:40,width:186,height:54,rx:5,fill:'#eef6ef',stroke:'#215749'}),
        svgEl('text',{x:319,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'Copy 2 (10 TB)'),
        svgEl('rect',{x:434,y:40,width:186,height:54,rx:5,fill:'#eef6ef',stroke:'#215749'}),
        svgEl('text',{x:527,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'Copy 3 (10 TB)'),
        svgEl('text',{x:18,y:126,class:'svg-lbl bad'},'Two-thirds of your hardware budget buys duplicate copies!')
      );
    }else if(modeId==='raid5'){
      compareSvg.append(
        svgEl('text',{x:18,y:24,class:'svg-lbl'},'Single Parity RAID-5 (4 Data Drives D0-D3 + 1 XOR Check) -> 12.5 TB Total (25% Overhead)'),
        ...[0,1,2,3].map(i=>svgEl('rect',{x:18+i*116,y:40,width:102,height:54,rx:5,fill:i<2?'#fdf2f2':'#eef6ef',stroke:i<2?'#8a1c1c':'#215749'})),
        svgEl('text',{x:69,y:72,'text-anchor':'middle',class:'svg-lbl bad'},'D0 (Dead)'),
        svgEl('text',{x:185,y:72,'text-anchor':'middle',class:'svg-lbl bad'},'D1 (Read Err)'),
        svgEl('text',{x:301,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'D2 (OK)'),
        svgEl('text',{x:417,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'D3 (OK)'),
        svgEl('rect',{x:482,y:40,width:140,height:54,rx:5,fill:'#eef4ff',stroke:'#1d4ed8'}),
        svgEl('text',{x:552,y:72,'text-anchor':'middle',class:'svg-lbl cobalt'},'Check P (XOR)'),
        svgEl('text',{x:18,y:126,class:'svg-lbl bad'},'1 dead drive + 1 Unrecoverable Read Error (URE) = LOST DATA (1 equation, 2 unknowns).')
      );
    }else{
      compareSvg.append(
        svgEl('text',{x:18,y:24,class:'svg-lbl'},'Reed-Solomon RAID-6 (4 Data Drives D0-D3 + 2 Math Shards) -> 15 TB Total (50% Overhead)'),
        ...[0,1,2,3].map(i=>svgEl('rect',{x:18+i*96,y:40,width:84,height:54,rx:5,fill:i===0||i===2?'#fdf2f2':'#eef6ef',stroke:i===0||i===2?'#8a1c1c':'#215749'})),
        svgEl('text',{x:60,y:72,'text-anchor':'middle',class:'svg-lbl bad'},'D0 (Dead)'),
        svgEl('text',{x:156,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'D1 (OK)'),
        svgEl('text',{x:252,y:72,'text-anchor':'middle',class:'svg-lbl bad'},'D2 (Dead)'),
        svgEl('text',{x:348,y:72,'text-anchor':'middle',class:'svg-lbl ok'},'D3 (OK)'),
        svgEl('rect',{x:402,y:40,width:102,height:54,rx:5,fill:'#eef4ff',stroke:'#1d4ed8'}),
        svgEl('text',{x:453,y:72,'text-anchor':'middle',class:'svg-lbl cobalt'},'Check P'),
        svgEl('rect',{x:516,y:40,width:106,height:54,rx:5,fill:'#eef4ff',stroke:'#1d4ed8'}),
        svgEl('text',{x:569,y:72,'text-anchor':'middle',class:'svg-lbl cobalt'},'Check Q'),
        svgEl('text',{x:18,y:126,class:'svg-lbl ok'},'Any 4 surviving shards reconstruct Data D0..D3 byte-for-byte (4x cheaper than 3x!).')
      );
    }
    modeVerdict.replaceChildren(
      el('p','Overhead: '+m.overhead+' · Survives: '+m.survives,'primer-stats'),
      el('p',m.verdict)
    );
  }
  drawCompare();

  const part1=el('section',undefined,'primer-section');
  part1.append(
    el('p','Part 1 · Storage Economics vs. Safety','eyebrow'),
    el('h2','Compare 3x Copies vs. Single Parity vs. Reed-Solomon'),
    toggleGroup,compareSvg,modeVerdict
  );

  const part2=el('section',undefined,'primer-section');
  const ureSvg=svgEl('svg',{viewBox:'0 0 640 110',role:'img','aria-label':'20 TB drive rebuild hitting an unreadable sector mid-copy'});
  ureSvg.append(
    svgEl('text',{x:18,y:24,class:'svg-lbl'},'Rebuilding a Dead 20 TB Drive: 1 Unreadable Sector Breaks Single Parity'),
    svgEl('rect',{x:18,y:40,width:604,height:26,rx:4,fill:'#eef6ef',stroke:'#215749'}),
    svgEl('rect',{x:396,y:40,width:28,height:26,fill:'#8a1c1c'}),
    svgEl('text',{x:410,y:86,'text-anchor':'middle',class:'svg-lbl bad'},'Unreadable sector (URE) @ 12 TB'),
    svgEl('text',{x:18,y:86,class:'svg-lbl muted'},'0 TB read'),
    svgEl('text',{x:622,y:86,'text-anchor':'end',class:'svg-lbl muted'},'20 TB')
  );
  part2.append(
    el('p','Part 2 · Why Big Drives Need Second Math Checks','eyebrow'),
    el('h2','Why 20 TB Drives Hit Silent Read Errors During Rebuilds'),
    el('p',startHere.ureNote),
    ureSvg
  );

  const part3=el('section',undefined,'primer-section');
  const glossary=el('div',undefined,'primer-grid');
  for(const g of startHere.glossary){
    const card=el('div',undefined,'primer-card');
    card.append(el('strong',g.term),el('p',g.desc));
    glossary.append(card);
  }
  const cta=link('Start Lesson 1: Can this file be rebuilt? →','#lesson-1','primary cta-link');
  part3.append(
    el('p','Part 3 · Plain-English Glossary','eyebrow'),
    el('h2','Four Words You Will See in Lesson 1'),
    glossary,
    el('div',undefined,'cta-row')
  );
  part3.lastChild.append(cta);

  main.append(
    el('p','Start Here · 3-Minute Visual Primer','eyebrow location'),
    el('h1',startHere.title),
    el('p',startHere.subtitle,'lede'),
    part1,part2,part3
  );
}
function render(focus=false) {
  const match=/^#lesson-([1-8])$/.exec(location.hash);
  const sim=location.hash==='#simulator';
  const start=location.hash===''||location.hash==='#start-here';
  if(sim){
    outline(0);openMenu(false);main.replaceChildren();
    main.append(el('p','Open workbench','eyebrow'),el('h1','Shard-drop simulator'),el('p','A shard is one drive’s piece of a file. Take a drive offline, make one block unreadable or flip a switch in a readable byte. See which parts you can recover.','lede'));
    const holder=el('div');main.append(holder);mountSimulator(holder);
    main.append(link('← Return to lessons','#lesson-'+lastLesson,'backlink'));
  } else if(start || !match) {
    renderStartHere();
  } else {
    const n=Number(match[1]), l=lessons[n-1];
    lastLesson=n;
    outline(n);openMenu(false);main.replaceChildren();
    main.append(el('p','Lesson '+num(n)+' / 08','eyebrow location'),el('h1',l.title),el('p',l.intro,'lede'));

    const teachBox=el('section',undefined,'teach-card');
    teachBox.append(el('p','1 · The Big Idea (Zero Undefined Terms)','eyebrow'));
    for(const p of l.teach) teachBox.append(elHtml('p',p));
    main.append(teachBox);

    const workedBox=el('section',undefined,'worked-card');
    workedBox.append(el('p','2 · Worked Step-by-Step Example','eyebrow'),workedDiagram(n),el('h2',l.workedExample.title));
    const wList=el('ol',undefined,'worked-steps');
    for(const s of l.workedExample.steps) wList.append(elHtml('li',s));
    workedBox.append(wList,elHtml('p','<strong>Result:</strong> '+l.workedExample.result,'worked-result'));
    main.append(workedBox);

    if(n<8){
      main.append(figure(l,n));
      const explore=el('section',undefined,'experiment');
      explore.append(el('p','3 · Explore Live Before Predicting','eyebrow'),el('h2',sourceLines[n-1][0]),el('p',l.task));
      if(l.worked)explore.append(el('pre',l.worked,'readout'));
      mountExperiment(explore,n);
      main.append(explore);
      main.append(...quiz(l,n));
    } else {
      main.append(figure(l,n));
      const holder=el('div');main.append(holder);mountExam(holder,()=>{
        if(!successful(8))record({lesson:8,examPassed:true});outline(8);
      });
    }
    const foot=el('div',undefined,'steps-nav');
    if(n===1)foot.append(link('← Back to Start Here','#start-here'));
    else foot.append(link('← Previous lesson','#lesson-'+(n-1)));
    if(n<8)foot.append(link('Next lesson →','#lesson-'+(n+1),'next'));
    else foot.append(link('Open simulator →','#simulator','next'));
    main.append(foot);
  }
  if(focus){main.focus({preventScroll:true});window.scrollTo(0,0);}
}
let lastLesson=1;
window.addEventListener('hashchange',()=>{if(location.hash!=='#workspace')render(true);});
render();
