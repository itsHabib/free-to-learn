const data = checkerData;
const isFilePage=globalThis.location?.protocol==='file:';
const $=id=>document.getElementById(id),key='ivy-original-course-browser-'+data.course.id;
let state;try{state=JSON.parse(localStorage.getItem(key))??{drafts:[],attempts:[],selected:null};}catch{state={drafts:[],attempts:[],selected:null};}
function save(){localStorage.setItem(key,JSON.stringify(state));}
function draft(){return state.drafts.find(d=>d.id===state.selected);}
function fresh(source,assistance){const d={id:crypto.randomUUID(),source,assistance};state.drafts.push(d);state.selected=d.id;save();show();}
function show(){const d=draft();$('draft-select').replaceChildren(...state.drafts.map(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=item.id;return option;}));$('draft-select').value=state.selected;$('source').value=d?.source??'';$('identity').textContent=d?`Draft ${d.id}; ${d.assistance?.notice??'learner draft; no supplied earlier layers'}`:'No draft';$('history').textContent=state.attempts.map(a=>`${a.started_at} stage${a.stage} ${a.verdict}; ${a.contract===data.contract&&a.source===d?.source&&a.draft_id===d?.id?'current source/contract':'historical source or contract'}`).join('\n')||'No runs yet.';}
function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$('draft-select').onchange=()=>{state.selected=$('draft-select').value;try{save();show();}catch(e){$('result').textContent='Selection could not be saved: '+e.message;}};
$('source').addEventListener('input',()=>{try{draft().source=$('source').value;save();$('result').textContent='Draft saved locally. No check ran; earlier results apply only to their saved source.';$('history').textContent=state.attempts.map(a=>`${a.stage} ${a.verdict}; ${a.source===draft().source&&a.contract===data.contract&&a.draft_id===draft().id?'current source/contract':'historical source or contract'}`).join('\n')||'No runs yet.';}catch(e){$('result').textContent='Could not save draft. Your text remains here; download it before closing. '+e.message;}});
$('new').onclick=()=>{try{fresh(data.starter,null);}catch(e){$('result').textContent='New draft could not be saved: '+e.message;}};
$('prior').onclick=()=>{try{const s=data.support[$('stage').value];fresh(s.source,{provided_layers:s.provided_layers,notice:s.notice,target:s.target});}catch(e){$('result').textContent='Assisted draft could not be saved: '+e.message;}};
$('code-download').onclick=()=>download('solution.mjs',$('source').value,'text/javascript');
$('export').onclick=()=>download(data.course.id+'-browser-work.json',JSON.stringify({...state,exported_at:new Date().toISOString(),contract:data.contract},null,2),'application/json');
$('run').onclick=async()=>{
 if(isFilePage){$('result').textContent='No check executed. Run node serve.mjs in the extracted course folder, then open '+data.browserURL+'. Export this page’s source/history before moving to a different origin.';return;}
 if($('run').disabled)return;
 $('run').disabled=true;
 let attempt,worker;
 try{
  const selected=draft();
  selected.source=$('source').value;
  const submission=Object.freeze({draft_id:selected.id,started_at:new Date().toISOString(),stage:$('stage').value,source:selected.source,contract:data.contract,question:data.course.outcomes[Number($('stage').value)-1],help_used:$('help').value,assistance:JSON.parse(JSON.stringify(selected.assistance??null))});
  $('result').textContent='Capturing this submission and hashing its source…';
  const bytes=new TextEncoder().encode(submission.source),digest=await crypto.subtle.digest('SHA-256',bytes),hash=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
  attempt={id:crypto.randomUUID(),...submission,source_sha256:hash,verdict:'pending'};
  state.attempts.push(attempt);save(); // refusal here precedes worker creation/execution
  $('run').disabled=true;$('result').textContent='Saved first; running in a disposable worker…';
  worker = new Worker('browser/worker.mjs', { type: 'module' });
  const result=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{worker.terminate();reject(Error('Execution timed out after 8 seconds. Your saved attempt remains available.'));},8000);worker.onmessage=e=>{clearTimeout(timer);e.data.ok?resolve(e.data.value):reject(Error(e.data.error));};worker.onerror=e=>{clearTimeout(timer);reject(Error(e.message||'Worker/module execution failed; use the Node route if this browser does not support module workers.'));};worker.postMessage({source:attempt.source,stage:attempt.stage,runtime:data.runtime,runtimeName:data.course.runtime[0],checks:data.checks,expectedCount:data.course.caseCounts[Number(attempt.stage)-1]});});
  attempt.verdict=result.verdict;attempt.results=result.results;attempt.finished_at=new Date().toISOString();save();
  $('result').textContent=result.results.map(r=>(r.pass?'PASS ':'FAIL ')+r.id+(r.pass?'':'\nInput '+JSON.stringify(r.input)+'\nExpected '+JSON.stringify(r.expected)+'\nObserved '+JSON.stringify(r.actual)+'\nFirst counterexample '+JSON.stringify(r.counterexample??null)+'\nRead '+r.lesson+', Worked procedure')).join('\n\n')+'\n\n'+result.verdict+(attempt.source===draft().source&&attempt.draft_id===draft().id?'':' (historical: draft changed during this run)')+'. Finite cases only; read each counterexample before editing your code.';show();
 }catch(e){if(attempt){attempt.verdict='execution_error';attempt.error=e.message;try{save();}catch{}}$('result').textContent='No pass recorded. '+e.message;}
 finally{worker?.terminate();$('run').disabled=isFilePage;}
};
try{if(!state.drafts.length)fresh(data.starter,null);else show();}catch(e){$('result').textContent='Storage unavailable: checks refuse until attempts can be saved. Download any code you type and use the Node route. '+e.message;}

if(isFilePage){$('file-notice').hidden=false;$('run').disabled=true;$('result').textContent='No check executed. Direct-file worker checks are unavailable in the tested browser. Use the printed loopback command/URL above; source and history exports remain available.';}
