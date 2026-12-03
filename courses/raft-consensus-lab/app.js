import { lessons } from './lessons.js';
import { createScenario } from './scenarios.js';
import { topology, escapeText as esc } from './topology.js';
import { commands, runExperiment } from './experiment.js';
import { rules, checkRule } from './rules.js';
import { mountRaft3dStage } from './3d-stage.js';

const $=id=>document.getElementById(id);
const put=(id,value)=>{ $(id).textContent=value; };
const num=n=>String(n).padStart(2,'0');
const storageKey='free-to-learn.raft-lab.v1';
let book=[], storageIssue='';
try {
  const raw=localStorage.getItem(storageKey);
  if(raw!==null) {book=JSON.parse(raw);if(!Array.isArray(book)) throw Error('Invalid notebook');}
} catch {book=[];storageIssue='Previous browser storage is unavailable. This session can still be exported.';}
let lesson, scenario, engine, index=0, selected=null, manual=false, playing=0, activeNode='A', traceDone=false, loaded=0, alternate=false;
let tab='state', busy=false;
const stageHost=document.createElement('div');
document.querySelector('.panel.topology .canvas-wrap').before(stageHost);
const stage3d=mountRaft3dStage(stageHost,{demoMode:true,demoPartition:true});

function keep(kind,data) {
  book.push({lesson:lesson.id,kind,when:new Date().toISOString(),...data});
  if(!storageIssue) {
    try{localStorage.setItem(storageKey,JSON.stringify(book));}
    catch {storageIssue='Storage is full or unavailable. Export this session before closing.';}
  }
  notebook();
}
function notebook(){
  const done=new Set(book.filter(x=>x.kind==='verified').map(x=>x.lesson));
  $('progress').value=done.size;put('progress-count',done.size+' / 9');
  $('entries').innerHTML=book.slice().reverse().map(x=>'<li>Lesson '+esc(x.lesson)+' · '+esc(x.kind)+' — '+esc(x.summary??x.choice??x.result??'saved')+'</li>').join('')||'<li>Your first prediction will appear here.</li>';
  $('storage-note').textContent=storageIssue;
}
function download(name,blob){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function choices(target,options,picked,callback){
  const container=$(target);container.replaceChildren();
  options.forEach((text,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='choice';
    btn.setAttribute('aria-pressed',String(i===picked));
    btn.innerHTML='<span aria-hidden="true">'+String.fromCharCode(65+i)+'</span><span>'+esc(text)+'</span>';
    btn.onclick=()=>callback(i);container.append(btn);
  });
}
function route(){
  const match=location.hash.match(/^#lesson-([1-9])$/);
  if(match && +match[1]!==lesson?.id) loadLesson(+match[1]);
  else if(!lesson) loadLesson(1);
}
function loadLesson(id){
  pause();loaded++;busy=false;lesson=lessons[id-1];scenario=createScenario(id);engine=scenario.engine;
  index=0;selected=null;manual=false;traceDone=false;alternate=false;activeNode='A';
  put('chapter','Lesson '+num(id)+' of 09');put('topic',id===1?'Five machines':lesson.topic);
  put('title',lesson.title);put('opening',lesson.opening);put('question',lesson.question);
  $('lessons').innerHTML=lessons.map(l=>'<a class="nav-link" href="#lesson-'+l.id+'" '+(id===l.id?'aria-current="page"':'')+'><span class="course-no">'+num(l.id)+'</span>'+esc(l.shortTitle)+'</a>').join('');
  put('step-message','Choose a prediction, then step through the trace one event at a time.');
  put('prediction-status','Choose one answer to unlock the trace.');put('build-status','');put('code-status','');put('rule-result','');
  $('next').hidden=true;$('practice').hidden=true;
  $('bench').open=false;$('workshop').open=false;$('node-details').open=false;
  const rule=rules[id-1];put('rule-prompt',rule.prompt);put('rule-label','function '+rule.name+'('+rule.signature+')');
  const savedRule=book.findLast(x=>x.lesson===id&&x.kind==='rule');
  $('rule-code').value=savedRule?.code??rule.starter;
  const savedProgram=book.findLast(x=>x.lesson===id&&x.kind==='program');
  $('program').value=savedProgram?.code??(id===9?'// Recover the booking desk. Inspect C, then add your repair.\nconst c = lab.node("C");\n':'// Change the groups, run the clock, then inspect the machines.\nlab.split(["AB", "CDE"]);\nlab.ticks(12);');
  $('node-select').innerHTML=engine.ids.map(n=>'<option>'+n+'</option>').join('');
  $('sidebar').classList.remove('open');$('map-toggle').setAttribute('aria-expanded','false');
  stage3d.update({demoMode:id===1,demoPartition:true,nodes:engine.nodes,groups:engine.groups,queue:engine.queue});
  paintChoices();selectTab('state');render(undefined,true);notebook();
}
function paintChoices(){
  choices('choices',lesson.choices,selected,i=>{
    selected=i;keep('prediction',{question:lesson.question,choice:lesson.choices[i],afterTrace:traceDone,step:index});
    paintChoices();put('prediction-status',traceDone?lesson.feedback[i]:'Prediction recorded. Step or play to see what happens.');
    if(!traceDone&&!index) put('step-message',lesson.id===9?'Step through the outage. Inspect which machines still have the confirmed booking.':lesson.inspect);
    controls();$('choices').children[i].focus({preventScroll:true});
  });
}
function controls(){
  $('play').disabled=$('step').disabled=selected===null||busy||(!manual&&index===scenario.steps.length);
  $('play').innerHTML=playing?'Ⅱ Pause':'<span aria-hidden="true">▶</span> Play';
  put('mode',manual?'Free play':alternate?'Alternative history':index===0?'Trace start · before step 1':'Guided trace');
  put('position',manual?'Tick '+engine.time:'Step '+index+' / '+scenario.steps.length);
}
function pause(){if(playing) clearInterval(playing);playing=0;if(lesson) controls();}
function runStep(){
  if(selected===null||busy) return;
  const start=engine.events.length;
  if(manual){engine.auto=true;engine.step();put('step-message','Tick '+engine.time+' · '+(engine.events.slice(start).at(-1)?.text??'The election timers advanced.'));}
  else {
    if(index>=scenario.steps.length)return;
    const frame=scenario.steps[index++];const note=frame.run(engine);
    put('step-message',typeof note==='string'?frame.label+' '+note:frame.label);
    if(index===scenario.steps.length){pause();traceDone=true;reveal();}
  }
  render(engine.events.slice(start).filter(e=>e.kind==='deliver'||e.kind==='send'));
}
function reveal(){
  $('practice').hidden=false;put('prediction-status',lesson.feedback[selected]);
  put('inspect-prompt',lesson.inspect);put('explain',lesson.explain);
  put('build-question',lesson.build.prompt);put('build-task',lesson.task);
  $('alternate').hidden=!scenario.alternate;if(scenario.alternate) put('alternate',scenario.alternateLabel);
  const exam=lesson.id===9;
  $('exam-hint').hidden=!exam;$('build-options').replaceChildren();
  if(exam){
    put('explain','Use the logs and votes to work out a recovery. Test your program against the live machines.');
    put('build-question','Restore the booking desk');
    $('bench').open=true;
  } else choices('build-options',lesson.build.choices,null,build);
}
$('exam-hint').onclick=()=>{
  keep('hint',{summary:'Viewed recovery plans',step:index});
  $('exam-hint').hidden=true;
  put('explain',lesson.explain);
  choices('build-options',lesson.build.choices,null,build);
};
function build(i){
  choices('build-options',lesson.build.choices,i,build);
  const b=lesson.build;keep('repair plan',{question:b.prompt,choice:b.choices[i]});
  if(i!==b.answer){put('build-status',b.feedback[i]+' Choose another plan.');return;}
  if(lesson.id===9){put('build-status','Plan recorded. Implement it in the fault program below, then check the lesson goal.');$('bench').open=true;$('program').focus();return;}
  if(!manual&&!alternate){const start=engine.events.length;scenario.repair(engine);render(engine.events.slice(start).filter(e=>e.kind==='send'));}
  else if(!scenario.verify(engine)){put('build-status','Your cluster has diverged from the guided trace. Implement your plan in the fault program, or reset to replay.');return;}
  goal('build-status',b.feedback[i]);
}
function goal(target,prefix=''){
  const passed=traceDone&&scenario.verify(engine);
  put(target,(prefix?prefix+' ':'')+(passed?'Verified against the cluster.':traceDone?'Goal still open. '+lesson.task:'Finish the guided trace first, then test your repair.'));
  if(passed&&lesson.id===9) put('explain',lesson.explain);
  if(passed){keep('verified',{summary:lesson.task});$('next').hidden=false;put('next',lesson.id===9?'Open my notebook':'Next lesson →');}
}
function free(){pause();manual=true;controls();}
function recordAction(message,fn){
  if(selected===null){put('step-message','Record a prediction first.');$('choices').firstChild.focus();return;}
  if(busy)return;const before=engine.events.length;free();
  try{const result=fn();put('step-message',result===false||result===null?'The machine could not perform that action in its current state.':message);}
  catch(e){put('step-message',e.message);}
  render(engine.events.slice(before).filter(e=>e.kind==='send'));
}
function describe(entry){const c=entry.command;return entry.index+'/'+entry.term+' '+(c.type==='set'?c.key+'='+JSON.stringify(c.value):'voters '+c.config.old.join('')+(c.config.new?' + '+c.config.new.join(''):''));}
function render(activity=[],keepDemo=false){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!keepDemo&&(index>0||manual||alternate)) stage3d.update({demoMode:false,nodes:engine.nodes,groups:engine.groups,queue:engine.queue});
  else stage3d.update({nodes:engine.nodes,groups:engine.groups,queue:engine.queue});
  $('diagram').innerHTML=topology(engine,activity.length?activity:engine.queue,!activity.length||reduced,lesson.id);
  $('diagram').setAttribute('aria-label',engine.ids.map(i=>i+' '+(engine.nodes[i].alive?engine.nodes[i].role:'stopped')).join(', '));
  put('top-status',engine.groups?engine.groups.map(g=>g.join('')).join(' | '):'Links up');
  put('other-key',engine.queue.length?engine.queue.length+' in flight':'');
  const packet=activity.findLast(p=>p.type==='RequestVote'||p.type==='AppendEntries'||p.type==='InstallSnapshot')??activity.at(-1)??engine.queue.at(0);
  $('traffic').hidden=!packet;
  put('traffic',packet?'Message · '+packet.type+' · '+packet.from+' → '+packet.to:'');
  if(lesson.id===5&&index>0&&engine.nodes.A.role==='leader'){
    const a=engine.nodes.A;
    const names=engine.ids.filter(id=>id!=='A'&&a.matchIndex[id]>=2).join(', ')||'none yet';
    $('traffic').hidden=false;
    put('traffic','A leads in term '+a.term+' · slot 2 was written in term '+engine.termAt('A',2)+' · followers acknowledging slot 2: '+names);
  }
  if(lesson.id===8&&engine.nodes.C.config.new){
    const c=engine.nodes.C;
    const slot=c.log.findLast(e=>e.command.type==='config'&&e.command.config.new)?.index;
    if(slot!==undefined){
      const holders=engine.ids.filter(id=>engine.nodes[id].log.some(e=>e.index===slot&&e.command.type==='config'&&e.command.config.new));
      const count=ids=>ids.filter(id=>holders.includes(id)).length+'/'+ids.length;
      $('traffic').hidden=false;
      put('traffic','Joint entry stored · old '+count(c.config.old)+' · new '+count(c.config.new)+' · needs 2 from each');
    }
  }
  put('clock','Tick '+engine.time);
  $('state-rows').innerHTML=engine.ids.map(id=>{
    const n=engine.nodes[id];return '<tr><td><button aria-label="Inspect machine '+id+'" data-id="'+id+'">'+id+'</button></td><td class="role">'+(n.alive?n.role:'stopped')+'</td><td>'+n.term+'</td><td>'+n.commitIndex+'</td><td>'+n.lastApplied+'</td><td>'+esc(n.log.map(describe).join(' · ')||'—')+'</td></tr>';
  }).join('');
  showNode();const n=engine.nodes[$('node-select').value||'A'];put('alive',n.alive?'Stop node':'Restart node');put('partition',engine.groups?'Heal links':'Cut network');
  $('loss').value=String(engine.faults.dropRate);$('latency').value=String(engine.faults.delay);
  $('packets').innerHTML=engine.queue.slice(0,50).map(p=>'<div class="packet"><span>'+esc(p.from+' → '+p.to+' '+p.type+' · due '+p.due)+'</span><button data-drop="'+p.id+'">Drop</button><button data-delay="'+p.id+'">Delay</button></div>').join('')||'<p class="hint">No packets in flight.</p>';
  $('event-list').innerHTML=engine.events.slice(-100).reverse().map(e=>'<li><b>'+e.tick+'</b> · '+esc(e.text)+'</li>').join('')||'<li>No events yet.</li>';
  controls();
}
function showNode(){
  const n=engine.nodes[activeNode];put('node-title','Machine '+activeNode+' · applied values '+JSON.stringify(n.state));
  const votes=n.votes.join(', ')||'none';
  $('node-info').innerHTML='<p>Term is the election round. The commit index marks the last instruction known to be safe. Last applied marks the last instruction this machine has used.</p><pre>'+esc([
    'Local values    '+JSON.stringify(n.state),'Saved vote      '+(n.votedFor??'none'),'Votes received  '+votes,'Election timer  '+Math.max(0,n.deadline-engine.time)+' ticks remaining','Voting roster   '+n.config.old.join('')+(n.config.new?' + '+n.config.new.join(''):''),
    'Snapshot        slot '+n.snapshot.index+' / term '+n.snapshot.term+' · '+JSON.stringify(n.snapshot.state),'Log (slot/term command)','  '+(n.log.map(describe).join('\n  ')||'empty')
  ].join('\n'))+'</pre>';
}
function selectTab(name){
  tab=name;
  for(const button of $('tabs').children){const active=button.dataset.tab===tab;button.setAttribute('aria-pressed',String(active));$(button.dataset.tab+'-view').hidden=!active;}
}
$('tabs').onclick=e=>{if(e.target.dataset.tab)selectTab(e.target.dataset.tab);};
$('state-rows').onclick=e=>{if(e.target.dataset.id){activeNode=e.target.dataset.id;$('node-details').open=true;showNode();$('node-title').focus();}};
$('packets').onclick=e=>{const {drop,delay}=e.target.dataset;if(drop) recordAction('Packet dropped.',()=>engine.drop(+drop));if(delay)recordAction('Packet delayed two ticks.',()=>engine.delay(+delay,2));};
$('step').onclick=runStep;
$('play').onclick=()=>{if(playing){pause();return;}playing=setInterval(runStep,1000);runStep();controls();};
$('reset').onclick=()=>{loadLesson(lesson.id);put('step-message','Trace reset. Your earlier attempts are in the notebook.');};
$('map-toggle').onclick=()=>{const open=$('sidebar').classList.toggle('open');$('map-toggle').setAttribute('aria-expanded',String(open));};
$('notes-link').onclick=e=>{e.preventDefault();$('notebook').open=true;$('notebook').scrollIntoView();$('notebook').querySelector('summary').focus();};
$('next').onclick=()=>{if(lesson.id===9)$('notes-link').click();else location.hash='lesson-'+(lesson.id+1);};
$('node-select').onchange=()=>render();
const target=()=>$('node-select').value;
$('alive').onclick=()=>recordAction('Machine power changed.',()=>engine.setAlive(target(),!engine.nodes[target()].alive));
$('elect').onclick=()=>recordAction('Election started on '+target()+'.',()=>engine.campaign(target()));
$('write').onclick=()=>recordAction('Write proposed to '+target()+'.',()=>engine.write(target(),'X',9));
$('compact').onclick=()=>recordAction('Applied history saved.',()=>engine.compact(target()));
$('partition').onclick=()=>recordAction('Network links changed.',()=>{const cut=engine.ids.indexOf($('split-at').value)+1;engine.setPartition(engine.groups?null:[engine.ids.slice(0,cut),engine.ids.slice(cut)]);});
$('loss').onchange=$('latency').onchange=()=>recordAction('Network fault settings updated.',()=>engine.setFaults({dropRate:+$('loss').value,delay:+$('latency').value}));
$('alternate').onclick=()=>{pause();scenario=createScenario(5);engine=scenario.engine;scenario.steps.forEach(f=>f.run(engine));alternate=!alternate;if(alternate)scenario.alternate(engine);manual=false;put('alternate',alternate?'Return to the three-copy checkpoint':scenario.alternateLabel);put('step-message',alternate?'Inspect slot 2 on C after E wins the next election.':'Returned to the earlier-term entry on three machines.');render();};
$('run-code').onclick=async()=>{
  if(selected===null){put('code-status','Record a prediction first.');return;}
  if(busy)return;pause();busy=true;controls();const generation=loaded;
  const code=$('program').value;
  let message;
  try{const {result,count}=await runExperiment(engine,code);if(loaded!==generation)return;
    engine=result;if(count)free();message=count+' command'+(count===1?'':'s')+' executed. Inspect the node state or check the lesson goal.';
  }catch(e){message=e.message;}
  finally{if(loaded===generation){busy=false;controls();}}
  if(loaded!==generation)return;
  put('code-status',message);keep('program',{code,result:message});render();
};
$('verify-state').onclick=()=>goal('code-status');
$('check-rule').onclick=async()=>{
  const generation=loaded,rule=rules[lesson.id-1],code=$('rule-code').value;
  let res;try{res=await checkRule(rule,code);}catch(e){res={passed:false,report:e.message};}
  if(generation!==loaded)return;
  put('rule-result',res.report);keep('rule',{code,question:rule.prompt,name:rule.name,passed:res.passed,result:res.report});
};
$('export').onclick=()=>download('raft-notebook.json',new Blob([JSON.stringify(book,null,2)],{type:'application/json'}));
$('export-rules').onclick=()=>{
  const source=rules.map((rule,i)=>{const saved=book.findLast(x=>x.kind==='rule'&&x.lesson===i+1);return '// '+rule.prompt+'\nexport function '+rule.name+'('+rule.signature+') {\n'+(i===lesson.id-1?$('rule-code').value:saved?.code??rule.starter)+'\n}';}).join('\n\n');
  download('my-raft-rules.mjs',new Blob([source],{type:'text/javascript'}));
};
put('commands',commands);
window.addEventListener('hashchange',()=>{route();scrollTo(0,0);$('main').focus({preventScroll:true});});
route();
