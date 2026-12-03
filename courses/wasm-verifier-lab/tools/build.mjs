import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { lessons } from '../lessons.js';
import { analyze } from '../wasm-verifier.js';
import { bench, escapeHTML as e, pad } from '../view.js';
import './figures.mjs';
import { goals } from './lesson-source.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const title = 'Free to Learn: Build a WebAssembly Stack-Machine Verifier & Linear-Memory Sandbox Lab';
const file = i => i === 0 ? 'index.html' : 'lesson-'+pad(i+1)+'.html';
const parts = ['Stack & control','Memory & calls','Verification'];
const partsAt = [0,4,6];
const group = i => parts[i<4?0:i<6?1:2];
const figuresAlt = ['The four target bytes, with address 65536 beyond the page edge.',
  'Two decimal inputs for the first addition. A single whole number for the last addition.',
  'Three nested regions, with depths 0, 1 and 2 counted from the inside.',
  'A stack with a saved value below the entry height and a temporary value above it.',
  'Adding one to 4,294,967,295 produces 4,294,967,296.',
  'Two host functions in slots 0 and 1 with different input and result types.',
  'Two arms diverge at a condition and meet at the result check.',
  'Select a slot, call its host function, then write its result.'];
const workshopRules = [
  ['fits', 'Check that every byte of a write fits.'],
  ['take', 'Remove a value of the expected type. Report an empty stack or a mismatched type.'],
  ['labelArgs', 'Find the branch destination and return its required types. A loop uses its inputs. An exit uses its results.'],
  ['takeAtFloor', 'Keep every value below the saved height. Only a missing input at an unreachable floor can match any type.'],
  ['fits32', 'Read the base as unsigned, then add the offset without wrapping and call your range check.'],
  ['requireSlot', 'Check the selected table slot and its signature before allowing the call.'],
  ['agrees', 'Compare every incoming type list with the list promised at the join.'],
  ['audit', 'Use your requireSlot and fits32 functions in execution order. Return the status and the number of completed calls and writes.']
];
function nav(i){
  return '<nav aria-label="Course lessons">'+lessons.map((l,j)=>{
    const groupTitle=partsAt.includes(j)?'<h3>'+parts[partsAt.indexOf(j)]+'</h3>':'';
    return groupTitle+'<a href="'+file(j)+'"'+(j===i?' aria-current="page"':'')+'><span>'+pad(j+1)+'</span>'+e(l.shortTitle)+(i===j?'<b aria-hidden="true">→</b>':'')+'</a>';
  }).join('')+'</nav>';
}
function cfg(prog){
  const [condition,branch,upper,,lower]=prog.code;
  const expected=branch.results[0];
  const type=ins=>ins.op.split('.')[0];
  return '<details class="cfg"><summary>Compare the two-pass graph check</summary><p>Pass 1 builds the arrows. From the condition, one arrow reaches instruction 02 and the other reaches 04. Both paths then join before instruction 06.</p><p>Pass 2 compares what each arrow carries with the promised '+e(expected)+'. The test value '+e(condition.value)+' selects a path only when the program runs.</p><table><thead><tr><th>Incoming path</th><th>Stack at join</th><th>Match</th></tr></thead><tbody>'+
    [upper,lower].map((ins,n)=>'<tr><td>'+['Then','Else'][n]+'</td><td>['+type(ins)+']</td><td>'+(type(ins)===expected?'yes':'no')+'</td></tr>').join('')+'</tbody></table></details>';
}
function machine(id,program,no){
  const result=analyze(program);
  const count=result.runtime.trace.length;
  if(count>24) result.runtime={...result.runtime,trace:result.runtime.trace.slice(0,24),truncated:true};
  return bench(id,program,result)+(count>24?'<p class="notice">The loop repeated. Showing the first 24 of '+count+' executed steps. The lab paused the run at its step limit.</p>':'')+
    (no===7?cfg(program):'');
}
function answers(options,id) {
  return options.map((a,n)=>'<div class="option"><input type="radio" name="'+id+'" id="'+id+n+'" value="'+n+'"><label for="'+id+n+'">'+e(a.text)+'</label>'+
    '<p class="reply" aria-live="polite"><b>'+(a.correct?'Prediction confirmed.':'Compare your prediction.')+'</b> '+e(a.feedback)+'</p></div>').join('');
}
function repair(l,n){
  return '<section class="card repair"><div class="section-name"><span class="shape repair-shape" aria-hidden="true">↗</span><h2>Repair the program</h2></div><fieldset><legend>'+e(l.repairPrompt)+'</legend>'+
    l.repairs.map((a,j)=>{
      const r=analyze(a.program);
      return '<div class="option"><input type="radio" id="patch'+j+'" name="patch" value="'+j+'"><label for="patch'+j+'">'+e(a.text)+'</label><div class="reply"><b>'+(a.correct?'Repair confirmed.':'Inspect this edit.')+'</b> '+e(a.feedback)+
      '<div class="result-strip"><span>Types <b>'+(r.validation.ok?'accepted':'rejected')+'</b></span><span>Run <b>'+e(({done:'finished',trap:'trapped',invalid:'blocked',limit:'paused'})[r.runtime.status])+'</b></span><span>Calls <b>'+r.runtime.calls+'</b></span><span>Writes <b>'+r.runtime.writes+'</b></span></div><details><summary>Step through this edit</summary>'+machine('patch-'+j,a.program,n)+'</details></div></div>';
    }).join('')+'</fieldset></section>';
}
function source(l,i){
  const no=i+1;
  const chips = Array.from({length:8},(_,j)=>'<a href="'+file(j)+'" aria-label="Lesson '+(j+1)+'" class="'+(j===i?'active':'')+'"></a>').join('');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src '+ "'none'; script-src 'self'; style-src 'self' file:; img-src 'self' file:; font-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'" +'"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="description" content="Predict, step through and repair eight small WebAssembly programs."><title>'+e(i?l.shortTitle+' | '+title:title)+'</title><link rel="icon" href="figures/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="styles.css"><script type="module" src="app.js"></script></head><body data-lesson="'+no+'">'+
    '<a class="skip" href="#main">Skip to lesson</a><header class="mast"><div class="mast-inner"><a class="wordmark" href="index.html"><img src="figures/mark.svg" alt="" width="32" height="32">Free to Learn</a><span class="mast-divider"></span><span class="mast-sub">Systems fieldbooks</span><a class="mast-link" href="#build">Code workshop <span aria-hidden="true">↘</span></a></div></header>'+
    '<div class="layout"><aside class="rail"><p class="eyebrow">Course fieldbook</p><p class="course-name">WebAssembly<br>Verifier Lab</p><div class="rail-rule"></div><p class="rail-caption">Lesson index</p>'+nav(i)+'<div class="rail-foot"><p>Lesson '+pad(no)+' of 08</p><div class="rail-progress">'+chips+'</div></div></aside>'+
    '<main id="main"><div class="crumb"><span>Fieldbooks</span><i>/</i><span>WebAssembly</span><i>/</i><strong>Lesson '+pad(no)+'</strong></div><details class="mobile-nav"><summary>Lesson '+pad(no)+' of 08 · Course index</summary>'+nav(i)+'</details>'+
    '<section class="hero"><div class="hero-text"><p class="eyebrow orange"><span class="line"></span>Lesson '+pad(no)+' <span class="slash">/</span> '+group(i)+'</p><h1>'+e(l.title)+'</h1><p class="intro">'+e([l.intro,goals[i]].filter(Boolean).join(' '))+'</p></div>'+
    '<figure class="drawing"><div class="drawing-label"><span class="cross">+</span> Figure '+pad(no)+'</div><img src="figures/lesson-'+no+'.svg" alt="'+e(figuresAlt[i])+'"><figcaption>'+e(l.figure.title)+'</figcaption></figure></section>'+
    '<div class="read-path"><div class="spec"><h2>'+ (i===0?'Instruction path':'Read the case')+'</h2>'+l.figure.lines.map(s=>'<p>'+e(s)+'</p>').join('')+'</div>'+
    '<section class="card predict"><div class="section-name"><span class="shape" aria-hidden="true">?</span><h2>Make a prediction</h2></div><fieldset><legend>'+e(l.question)+'</legend>'+answers(l.choices,'predict')+'</fieldset></section>'+
    '<div class="after-prediction"><section class="trace"><div class="section-name"><span class="shape trace-shape" aria-hidden="true">≡</span><h2>Bytecode stepper</h2></div><p>'+e(l.rule)+'</p><p class="helper">Bytecode is the list of machine instructions below. Choose a step to see its effect. A rejected instruction shows the stack it received. Switch to Run values to follow the path the machine takes.</p>'+machine('original',l.program,no)+'</section>'+repair(l,no)+'</div></div>'+
    '<section id="build" class="workshop"><div class="section-name"><span class="shape trace-shape" aria-hidden="true">{ }</span><h2>Code workshop</h2></div><p>Implement <code>'+workshopRules[i][0]+'</code> in <code>my-rules.mjs</code>. '+workshopRules[i][1]+' The first command makes your own copy of <a href="workshop/starter.mjs">the starter</a> if needed. Edit the named function, then run the second command.</p><pre><code>'+ 'cp -n workshop/starter.mjs my-rules.mjs\n'+'node workshop/check.mjs '+no+' ./my-rules.mjs</code></pre><details><summary>Optional worked example in a separate file</summary><p>'+e(l.build.task)+'</p><pre><code>'+e(l.build.code)+'</code></pre><p>'+e(l.build.explain)+'</p></details></section>'+
    '<details id="editor" hidden class="workshop"><summary>Edit the bytecode</summary><p>Change the numbered inputs or instructions and run the checker again. Each run starts with a fresh page. This editor accepts a JSON object containing the decoded instructions.</p><label for="program">Program</label><textarea id="program" spellcheck="false"></textarea><button type="button">Check and run</button><p role="status"></p><div class="experiment-output"></div></details>'+
    '<div class="turn-page">'+(i?'<a href="'+file(i-1)+'">← Previous lesson</a>':'<span></span>')+(i<7?'<a class="next" href="'+file(i+1)+'">Next · '+e(lessons[i+1].shortTitle)+' →</a>':'<a class="next" href="index.html">Return to lesson 01 →</a>')+'</div><footer>'+e(title)+'</footer></main></div></body></html>\n';
}
mkdirSync(root+'figures',{recursive:true});
writeFileSync(root+'figures/mark.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><desc>Three pages of an open fieldbook</desc><rect width="36" height="36" rx="7" fill="#a74324"/><path d="M7 13l11-5 11 5-11 5zM7 18l11 5 11-5M7 23l11 5 11-5" fill="none" stroke="#fff9ef" stroke-width="2.1" stroke-linejoin="round"/></svg>');
lessons.forEach((lesson,i)=>writeFileSync(root+file(i),source(lesson,i)));
