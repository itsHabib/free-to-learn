import { startHere, lessons } from './lessons.js';
import { createScenario } from './scenarios.js';
import { topology, escapeText as esc } from './topology.js';
import { commands, runExperiment } from './experiment.js';
import { rules, checkRule } from './rules.js';
import { mountRaft3dStage } from './3d-stage.js';

const $=id=>document.getElementById(id);
const put=(id,value)=>{ $(id).textContent=value; };
const num=n=>String(n).padStart(2,'0');
const svgNS='http://www.w3.org/2000/svg';
function el(tag,attrs={},children=[]){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k==='html')n.innerHTML=v;
    else if(k==='text')n.textContent=v;
    else n.setAttribute(k,v);
  }
  for(const c of children)n.append(c);
  return n;
}
function svgEl(tag,attrs={},text){
  const n=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(text!==undefined)n.textContent=text;
  return n;
}
const storageKey='free-to-learn.raft-lab.v1';
let book=[], storageIssue='';
try {
  const raw=localStorage.getItem(storageKey);
  if(raw!==null) {book=JSON.parse(raw);if(!Array.isArray(book)) throw Error('Invalid notebook');}
} catch {book=[];storageIssue='Previous browser storage is unavailable. This session can still be exported.';}
let lesson=null, scenario, engine, index=0, selected=null, manual=false, playing=0, activeNode='A', traceDone=false, loaded=0, alternate=false;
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
function renderNav(active){
  const startLink='<a class="nav-link" href="#start-here" '+(active===0?'aria-current="page"':'')+'><span class="course-no">00</span>'+esc(startHere.navLabel)+'</a>';
  const lessonLinks=lessons.map(l=>'<a class="nav-link" href="#lesson-'+l.id+'" '+(active===l.id?'aria-current="page"':'')+'><span class="course-no">'+num(l.id)+'</span>'+esc(l.shortTitle)+'</a>').join('');
  $('lessons').innerHTML=startLink+lessonLinks;
}
function paintWorkedDiagram(id){
  const pic=$('worked-svg');
  pic.replaceChildren();
  if(id===1){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Partition [A, B] vs [C, D, E]'),
      svgEl('rect',{x:18,y:40,width:240,height:74,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c','stroke-width':1.5}),
      svgEl('text',{x:138,y:65,'text-anchor':'middle',class:'lbl bad'},'A, B (2 of 5) · X=9'),
      svgEl('text',{x:138,y:92,'text-anchor':'middle',class:'lbl muted'},'No quorum · Uncommitted'),
      svgEl('line',{x1:286,y1:34,x2:286,y2:122,stroke:'#8a1c1c','stroke-width':2.5,'stroke-dasharray':'5 4'}),
      svgEl('rect',{x:314,y:40,width:308,height:74,rx:6,fill:'#eef6ef',stroke:'#165c43','stroke-width':1.5}),
      svgEl('text',{x:468,y:65,'text-anchor':'middle',class:'lbl ok'},'C, D, E (3 of 5) · Term 2 · X=6'),
      svgEl('text',{x:468,y:92,'text-anchor':'middle',class:'lbl ok'},'Quorum reached · Committed!'),
      svgEl('text',{x:18,y:142,class:'lbl muted'},'When links heal, A sees Term 2 > Term 1 and overwrites X=9 with X=6.')
    );
  }else if(id===2){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Randomized Election Timers Break a 2–2 Tie'),
      svgEl('rect',{x:18,y:40,width:250,height:66,rx:6,fill:'#fef3c7',stroke:'#b45309'}),
      svgEl('text',{x:143,y:65,'text-anchor':'middle',class:'lbl'},'Term 1: A (2 votes) vs B (2 votes)'),
      svgEl('text',{x:143,y:89,'text-anchor':'middle',class:'lbl muted'},'Stuck — neither has 3 votes'),
      svgEl('line',{x1:268,y1:73,x2:312,y2:73,stroke:'#165c43','stroke-width':2}),
      svgEl('rect',{x:314,y:40,width:308,height:66,rx:6,fill:'#eef6ef',stroke:'#165c43'}),
      svgEl('text',{x:468,y:65,'text-anchor':'middle',class:'lbl ok'},'A timer fires first (+4 ticks) -> Term 2'),
      svgEl('text',{x:468,y:89,'text-anchor':'middle',class:'lbl ok'},'Wins A, C, D (3 votes) before B wakes'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'Heartbeats from A reset everyone else’s timer.')
    );
  }else if(id===3){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Any Two Majorities (3 of 5) Must Share at Least One Voter'),
      svgEl('rect',{x:24,y:42,width:270,height:64,rx:6,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:159,y:68,'text-anchor':'middle',class:'lbl cobalt'},'Quorum 1: { A, B, C }'),
      svgEl('text',{x:159,y:92,'text-anchor':'middle',class:'lbl muted'},'3 servers'),
      svgEl('rect',{x:346,y:42,width:270,height:64,rx:6,fill:'#eef6ef',stroke:'#165c43'}),
      svgEl('text',{x:481,y:68,'text-anchor':'middle',class:'lbl ok'},'Quorum 2: { C, D, E }'),
      svgEl('text',{x:481,y:92,'text-anchor':'middle',class:'lbl muted'},'3 servers'),
      svgEl('rect',{x:268,y:48,width:104,height:52,rx:6,fill:'#fef3c7',stroke:'#b45309','stroke-width':2}),
      svgEl('text',{x:320,y:79,'text-anchor':'middle',class:'lbl'},'Shared: C'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'C votes at most once per term, so two candidates can never both reach 3.')
    );
  }else if(id===4){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Leader D Backtracks Until prevLogIndex & prevLogTerm Match'),
      svgEl('rect',{x:18,y:42,width:180,height:60,rx:6,fill:'#eef6ef',stroke:'#165c43'}),
      svgEl('text',{x:108,y:68,'text-anchor':'middle',class:'lbl mono'},'Slot 1 / Term 1'),
      svgEl('text',{x:108,y:90,'text-anchor':'middle',class:'lbl ok'},'X=1 (MATCH!)'),
      svgEl('rect',{x:214,y:42,width:196,height:60,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:312,y:68,'text-anchor':'middle',class:'lbl mono'},'Slot 2: A=T1 vs D=T2'),
      svgEl('text',{x:312,y:90,'text-anchor':'middle',class:'lbl bad'},'Term mismatch -> drop'),
      svgEl('rect',{x:426,y:42,width:196,height:60,rx:6,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:524,y:68,'text-anchor':'middle',class:'lbl mono'},'Slot 3 / Term 2'),
      svgEl('text',{x:524,y:90,'text-anchor':'middle',class:'lbl cobalt'},'Copied from D -> Y=3'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'D backs up 3 -> 2 -> 1, matches at slot 1, then repairs slots 2 and 3.')
    );
  }else if(id===5){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Figure 8: Old Term-2 Copies vs. New Term-4 Anchor'),
      svgEl('rect',{x:18,y:40,width:290,height:68,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:163,y:65,'text-anchor':'middle',class:'lbl bad'},'A, B, C hold 2/2 X=2 (Term 2)'),
      svgEl('text',{x:163,y:89,'text-anchor':'middle',class:'lbl muted'},'E holds 2/3 X=8 (Term 3 > 2!)'),
      svgEl('rect',{x:332,y:40,width:290,height:68,rx:6,fill:'#eef6ef',stroke:'#165c43'}),
      svgEl('text',{x:477,y:65,'text-anchor':'middle',class:'lbl ok'},'A writes 3/4 Y=4 (Term 4)'),
      svgEl('text',{x:477,y:89,'text-anchor':'middle',class:'lbl ok'},'Term 4 > 3 -> E can never win'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'Only committing a Term-4 entry anchors the older Term-2 entry safely.')
    );
  }else if(id===6){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Delayed Packet vs. Dropped Packet'),
      svgEl('rect',{x:18,y:42,width:290,height:64,rx:6,fill:'#fef3c7',stroke:'#b45309'}),
      svgEl('text',{x:163,y:67,'text-anchor':'middle',class:'lbl'},'A -> B: Delayed (+4 ticks)'),
      svgEl('text',{x:163,y:90,'text-anchor':'middle',class:'lbl muted'},'Eventually arrives (2 copies: A, B)'),
      svgEl('rect',{x:332,y:42,width:290,height:64,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:477,y:67,'text-anchor':'middle',class:'lbl bad'},'A -> C: Dropped (deleted)'),
      svgEl('text',{x:477,y:90,'text-anchor':'middle',class:'lbl bad'},'Needs retry for 3rd copy!'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'A quorum counts acknowledgments received—never packets sent.')
    );
  }else if(id===7){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'InstallSnapshot Bridges Deleted Prefix Slots 1–3'),
      svgEl('rect',{x:18,y:42,width:240,height:64,rx:6,fill:'#eef6ef',stroke:'#165c43'}),
      svgEl('text',{x:138,y:67,'text-anchor':'middle',class:'lbl ok'},'Snapshot @ idx=3, term=1'),
      svgEl('text',{x:138,y:90,'text-anchor':'middle',class:'lbl mono'},'State: { X: 3 }'),
      svgEl('line',{x1:258,y1:74,x2:304,y2:74,stroke:'#165c43','stroke-width':2}),
      svgEl('rect',{x:306,y:42,width:316,height:64,rx:6,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:464,y:67,'text-anchor':'middle',class:'lbl cobalt'},'AppendEntries(prevIdx=3, slot 4)'),
      svgEl('text',{x:464,y:90,'text-anchor':'middle',class:'lbl mono'},'E applies slot 4 -> { X: 3, Y: 7 }'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'Original slot numbers never reset; slot 4 chains onto snapshot idx=3.')
    );
  }else if(id===8){
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Joint Consensus C_old,new Needs BOTH Majorities'),
      svgEl('rect',{x:18,y:42,width:280,height:64,rx:6,fill:'#eef4ff',stroke:'#1d4ed8'}),
      svgEl('text',{x:158,y:67,'text-anchor':'middle',class:'lbl cobalt'},'Old Roster { A, B, C }'),
      svgEl('text',{x:158,y:90,'text-anchor':'middle',class:'lbl ok'},'Needs 2 of 3 (A, B, C = OK)'),
      svgEl('rect',{x:342,y:42,width:280,height:64,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:482,y:67,'text-anchor':'middle',class:'lbl'},'New Roster { C, D, E }'),
      svgEl('text',{x:482,y:90,'text-anchor':'middle',class:'lbl bad'},'C alone = 1/3 (Needs D or E!)'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'Connect D so C+D hits 2/3 New, commit C_old,new, then commit C_new.')
    );
  }else{
    pic.append(
      svgEl('text',{x:18,y:24,class:'lbl'},'Incident Map: Preserve Confirmed X=4, Drop Uncommitted X=7'),
      svgEl('rect',{x:18,y:42,width:220,height:66,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c'}),
      svgEl('text',{x:128,y:66,'text-anchor':'middle',class:'lbl bad'},'A, B: X=4 + pending X=7'),
      svgEl('text',{x:128,y:90,'text-anchor':'middle',class:'lbl muted'},'Only 2 nodes (minority)'),
      svgEl('line',{x1:264,y1:36,x2:264,y2:114,stroke:'#8a1c1c','stroke-width':2.5,'stroke-dasharray':'5 4'}),
      svgEl('rect',{x:290,y:42,width:332,height:66,rx:6,fill:'#eef6ef',stroke:'#165c43'}),
      svgEl('text',{x:456,y:66,'text-anchor':'middle',class:'lbl ok'},'Restart C -> { C, D, E } elects C'),
      svgEl('text',{x:456,y:90,'text-anchor':'middle',class:'lbl ok'},'Confirm Y=1 FIRST, then heal!'),
      svgEl('text',{x:18,y:138,class:'lbl muted'},'Healing after Y=1 commits forces A & B to discard X=7 and apply Y=1.')
    );
  }
}
function loadStartHere(){
  pause();loaded++;busy=false;lesson=null;
  $('start-here-view').hidden=false;$('lesson-view').hidden=true;
  renderNav(0);notebook();
  $('sidebar').classList.remove('open');$('map-toggle').setAttribute('aria-expanded','false');

  let splitMode=false;
  const host=$('start-here-view');
  host.replaceChildren();

  const header=el('div',{},[
    el('div',{class:'kicker'},[el('span',{class:'accent-line'}),el('span',{text:'Start Here'}),el('span',{class:'dot',text:'/'}),el('span',{text:'3-Minute Visual Primer'})]),
    el('h1',{text:startHere.title}),
    el('p',{class:'opening',text:startHere.subtitle})
  ]);

  const part1Svg=svgEl('svg',{viewBox:'0 0 640 155',role:'img','aria-label':'Why 2 servers suffer split-brain while 5 servers with majority quorum stay consistent'});
  part1Svg.append(
    svgEl('rect',{x:16,y:16,width:292,height:122,rx:6,fill:'#fdf2f2',stroke:'#8a1c1c','stroke-width':1.5}),
    svgEl('text',{x:30,y:40,class:'lbl bad'},'2 Servers (No Majority Tiebreaker)'),
    svgEl('text',{x:30,y:66,class:'lbl mono'},'Cable breaks: [A]   |   [B]'),
    svgEl('text',{x:30,y:90,class:'lbl muted'},'A books Seat 1 -> Ali'),
    svgEl('text',{x:30,y:112,class:'lbl muted'},'B books Seat 1 -> Sam'),
    svgEl('text',{x:30,y:130,class:'lbl bad'},'SPLIT-BRAIN: Double-booked!'),
    svgEl('rect',{x:332,y:16,width:292,height:122,rx:6,fill:'#eef6ef',stroke:'#165c43','stroke-width':1.5}),
    svgEl('text',{x:346,y:40,class:'lbl ok'},'Raft: 5 Servers (3-of-5 Majority)'),
    svgEl('text',{x:346,y:66,class:'lbl mono'},'Cable breaks: [A,B] | [C,D,E]'),
    svgEl('text',{x:346,y:90,class:'lbl muted'},'A,B = 2 < 3 -> Blocked (safe!)'),
    svgEl('text',{x:346,y:112,class:'lbl muted'},'C,D,E = 3 >= 3 -> One leader commits'),
    svgEl('text',{x:346,y:130,class:'lbl ok'},'ZERO CONFLICT: Always one truth!')
  );
  const part1=el('section',{class:'panel primer-section'},[
    el('span',{class:'primer-kicker',text:'Part 1 · The Problem'}),
    el('h2',{text:startHere.whyTitle}),
    el('div',{class:'primer-grid'},startHere.whyCards.map(c=>
      el('div',{class:'primer-card '+c.kind},[el('strong',{text:c.title}),el('p',{text:c.body})])
    )),
    part1Svg
  ]);

  const ruleSvg=svgEl('svg',{viewBox:'0 0 640 190',role:'img','aria-label':'Interactive 5-server cluster showing healthy quorum vs 2 vs 3 network split'});
  const ruleCaption=el('p',{class:'stage-caption'});
  const btnHealthy=el('button',{type:'button',class:'toggle-btn',text:startHere.modes.healthy.label,'aria-pressed':'true'});
  const btnSplit=el('button',{type:'button',class:'toggle-btn',text:startHere.modes.split.label,'aria-pressed':'false'});

  const drawPrimerCluster=()=>{
    btnHealthy.setAttribute('aria-pressed',String(!splitMode));
    btnSplit.setAttribute('aria-pressed',String(splitMode));
    ruleSvg.replaceChildren();
    const xs=[70,190,340,460,570];
    const names=['A','B','C','D','E'];
    if(!splitMode){
      for(let i=0;i<4;i++)ruleSvg.append(svgEl('line',{x1:xs[i],y1:72,x2:xs[i+1],y2:72,stroke:'#809584','stroke-width':2.5}));
      names.forEach((n,i)=>{
        const isLeader=i===0;
        ruleSvg.append(
          svgEl('circle',{cx:xs[i],cy:72,r:26,fill:isLeader?'#165c43':'#fffefa',stroke:'#165c43','stroke-width':2.5}),
          svgEl('text',{x:xs[i],y:77,'text-anchor':'middle',class:'lbl',fill:isLeader?'#fff':'#1C1917'},n),
          svgEl('text',{x:xs[i],y:116,'text-anchor':'middle',class:'lbl muted'},isLeader?'Leader (Term 1)':'Follower'),
          svgEl('text',{x:xs[i],y:134,'text-anchor':'middle',class:'lbl ok'},'X=9 safe')
        );
      });
      ruleSvg.append(svgEl('text',{x:320,y:172,'text-anchor':'middle',class:'lbl ok'},'5 of 5 connected -> Leader A gets 5 copies (>= 3 quorum) -> Committed!'));
      ruleCaption.textContent=startHere.modes.healthy.caption;
    }else{
      ruleSvg.append(
        svgEl('line',{x1:xs[0],y1:72,x2:xs[1],y2:72,stroke:'#8a1c1c','stroke-width':2.5}),
        svgEl('line',{x1:xs[2],y1:72,x2:xs[3],y2:72,stroke:'#165c43','stroke-width':2.5}),
        svgEl('line',{x1:xs[3],y1:72,x2:xs[4],y2:72,stroke:'#165c43','stroke-width':2.5}),
        svgEl('line',{x1:265,y1:20,x2:265,y2:148,stroke:'#8a1c1c','stroke-width':3,'stroke-dasharray':'6 4'}),
        svgEl('text',{x:265,y:16,'text-anchor':'middle',class:'lbl bad'},'NETWORK CUT')
      );
      names.forEach((n,i)=>{
        const left=i<2, isLeader=(i===0||i===2);
        const stroke=left?'#8a1c1c':'#165c43';
        const fill=isLeader?stroke:'#fffefa';
        ruleSvg.append(
          svgEl('circle',{cx:xs[i],cy:72,r:26,fill,stroke,'stroke-width':2.5}),
          svgEl('text',{x:xs[i],y:77,'text-anchor':'middle',class:'lbl',fill:isLeader?'#fff':'#1C1917'},n),
          svgEl('text',{x:xs[i],y:116,'text-anchor':'middle',class:'lbl muted'},left?(i===0?'Old Leader (Term 1)':'Follower'):(i===2?'New Leader (Term 2)':'Follower')),
          svgEl('text',{x:xs[i],y:134,'text-anchor':'middle',class:left?'lbl bad':'lbl ok'},left?'X=9 (uncommitted)':'X=6 (committed)')
        );
      });
      ruleSvg.append(
        svgEl('text',{x:130,y:172,'text-anchor':'middle',class:'lbl bad'},'2 of 5: No quorum'),
        svgEl('text',{x:455,y:172,'text-anchor':'middle',class:'lbl ok'},'3 of 5: Quorum commits X=6!')
      );
      ruleCaption.textContent=startHere.modes.split.caption;
    }
  };
  btnHealthy.onclick=()=>{splitMode=false;drawPrimerCluster();};
  btnSplit.onclick=()=>{splitMode=true;drawPrimerCluster();};

  const part2=el('section',{class:'panel primer-section'},[
    el('span',{class:'primer-kicker',text:'Part 2 · How Raft Solves Split-Brain'}),
    el('h2',{text:'Toggle a Network Cut to See Raft’s 3 Rules in Action'}),
    el('div',{class:'toggle-bar',role:'group','aria-label':'Cluster network state'},[btnHealthy,btnSplit]),
    ruleSvg,
    ruleCaption,
    el('div',{class:'primer-grid three'},startHere.rules.map(r=>
      el('div',{class:'primer-card info'},[el('strong',{text:r.title}),el('p',{text:r.body})])
    ))
  ]);
  drawPrimerCluster();

  const cta=el('a',{href:'#lesson-1',class:'cta-btn',text:'Start Lesson 1: Can the client count on nine? →'});
  const part3=el('section',{class:'panel primer-section'},[
    el('span',{class:'primer-kicker',text:'Part 3 · Lab Screen Guide'}),
    el('h2',{text:'What Every Label on the Lab Screen Means'}),
    el('div',{class:'primer-grid three'},startHere.glossary.map(g=>
      el('div',{class:'primer-card'},[el('strong',{text:g.term}),el('p',{text:g.desc})])
    )),
    el('div',{class:'cta-row'},[cta])
  ]);

  host.append(header,part1,part2,part3);
}
function route(){
  const match=location.hash.match(/^#lesson-([1-9])$/);
  if(match){
    if(+match[1]!==lesson?.id||$('lesson-view').hidden) loadLesson(+match[1]);
  } else if(location.hash===''||location.hash==='#start-here'||!lesson){
    loadStartHere();
  }
}
function loadLesson(id){
  pause();loaded++;busy=false;lesson=lessons[id-1];scenario=createScenario(id);engine=scenario.engine;
  $('start-here-view').hidden=true;$('lesson-view').hidden=false;
  index=0;selected=null;manual=false;traceDone=false;alternate=false;activeNode='A';
  put('chapter','Lesson '+num(id)+' of 09');put('topic',id===1?'Five machines':lesson.topic);
  put('title',lesson.title);put('opening',lesson.opening);put('question',lesson.question);
  $('teach-prose').innerHTML=lesson.teach.map(p=>'<p>'+p+'</p>').join('');
  paintWorkedDiagram(id);
  put('worked-title',lesson.worked.title);
  $('worked-steps').innerHTML=lesson.worked.steps.map(s=>'<li>'+s+'</li>').join('');
  $('worked-result').innerHTML='<strong>Result:</strong> '+lesson.worked.result;
  renderNav(id);
  put('step-message','Inspect the starting cluster table or 3D view above, choose a prediction, then step through the trace.');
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
$('notes-link').onclick=e=>{e.preventDefault();if(!lesson){location.hash='#lesson-1';loadLesson(1);}$('notebook').open=true;$('notebook').scrollIntoView();$('notebook').querySelector('summary').focus();};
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
