import {probe} from "./probe.mjs";
import {lessons} from "../practice.mjs";
import {tasks,check} from "../starter/cases.mjs";
import {build,controls} from "./builders.mjs";
import {book,settings} from "./notebook.mjs";
import {guide} from "./reader.mjs";
import {challenge,divergence,encode,example,frameAt} from "./tape.mjs";
import {waiting} from "./core.mjs";
import {$,download,go,icon,say,setTitle,toggle} from "./ui.mjs";

const author="I used outside help";
const independent='<label class="outside"><input type="checkbox" name="outside">'+author+'</label>';
const space='<div id="save-error" role="alert" tabindex="-1"></div>';
const phases=["Predict","Build","Apply"];

function commit(data) {
  try {
    const row=book.submit(data);
    $("save-error").textContent="";
    return row;
  } catch {
    $("save-error").innerHTML=`<p>The browser could not save this entry. Your selection is still here. Retry or keep new entries only until this tab closes.</p>
      <button class="link" id="tab-only">Use this tab only</button>`;
    $("tab-only").onclick=()=>{
      book.tabOnly();
      $("save-error").textContent="Check your selection again. Download your notebook before you leave this tab.";
      $("storage").hidden=false;
    };
    go("save-error");
    return null;
  }
}

function response(data,title,detail,action,callback,retry) {
  const area=$("question");
  area.innerHTML=`<div class="feedback" tabindex="-1">
    <div class="overline ${data.ok?"":"revise"}">${data.ok?"Correct":"Review"} · Try ${data.attempt}</div>
    <p class="you"></p>
    <h2></h2><p class="detail"></p>
    <div class="options"><button class="primary" id="continue">${action} ${icon("arrow")}</button></div>
  </div>`;
  area.querySelector(".you").textContent="Your answer · "+data.answer;
  area.querySelector("h2").textContent=title;
  area.querySelector(".detail").textContent=detail;
  $("continue").onclick=callback;
  if(!data.ok) {
    const jump=document.createElement("button");
    jump.className="link";jump.textContent="View the example";
    jump.onclick=()=>go($("part-1")?"part-1":"guide");
    area.querySelector(".feedback").append(jump);
  }
  if(retry) {
    const again=document.createElement("button");
    again.textContent="Try another";
    again.onclick=retry;
    const options=area.querySelector(".options");
    if(data.ok) options.append(again);
    else {
      $("continue").classList.remove("primary");
      again.className="primary";
      options.prepend(again);
    }
  }
  area.querySelector(".feedback").focus({preventScroll:true});
  area.scrollIntoView({block:"nearest"});
}

function ask(lesson,kind,prompt,onDone) {
  const area=$("question");
  const choices=prompt.options.map((choice,i)=>`<label><input type="radio" value="${i}" name="pick"><span>${choice}</span></label>`).join("");
  area.innerHTML=`<form><div class="overline">${kind==="prediction"?"Before you run it":"New case"}</div>
    <fieldset><legend>${prompt.ask}</legend><div class="answers">${choices}</div></fieldset>
    <div class="options"><button class="primary" disabled>Check answer ${icon("arrow")}</button>${independent}</div>
    ${space}</form>`;
  const form=area.querySelector("form");
  const pick=form.elements.pick;
  form.onchange=()=>form.querySelector(".primary").disabled=!pick.value;
  form.onsubmit=e=>{
    e.preventDefault();
    if(!pick.value)return;
    const choice=Number(pick.value);
    const detail=prompt.feedback[choice]+" "+prompt.why;
    const data=commit({lesson,kind,prompt:{ask:prompt.ask,options:prompt.options},choice,
      answer:prompt.options[choice],ok:choice===prompt.right,help:form.elements.outside.checked,
      result:prompt.answer+" "+detail});
    if(data)onDone(data,detail);
  };
}

function workshop(number,continueTo,inspect) {
  const i=number-1;
  const task=tasks[i],lesson=lessons[i];
  const prompt={ask:lesson.build,options:controls[i]};
  const saved=book.snapshot().events.filter(e=>e.lesson===number);
  const setting=settings(saved)[i]??[0,0];
  let attempted=saved.some(e=>e.kind==="build");
  const area=$("question");
  area.innerHTML=`<div class="overline">Your rule · ${task.name}</div><h2>Edit the rule</h2>
    <p>${lesson.build}</p>
    <form id="fields"><div class="choices"></div>
      <div class="options"><button class="primary">Check rule ${icon("arrow")}</button>
      <button id="hint" type="button">${icon("hint")}Hint</button><button id="see-code" type="button">View code</button></div>
      ${independent}${space}
    </form>
    <div id="hints" aria-live="polite"></div>
    <div id="outcome" tabindex="-1"></div>`;
  $("listing").hidden=false;
  $("see-code").onclick=()=>go("listing");
  let edit;
  function refresh() {
    edit=build(i,setting);
    $("source").textContent=edit.code;
    $("outcome").replaceChildren();
    inspect(null);
  }
  controls[i].forEach(([caption,...values],j)=>{
    const label=document.createElement("label");
    label.textContent=caption;
    const menu=document.createElement("select");
    for(const value of values)menu.add(new Option(value));
    menu.selectedIndex=setting[j];
    menu.onchange=()=>{setting[j]=menu.selectedIndex;refresh();};
    label.append(menu);
    area.querySelector(".choices").append(label);
  });
  refresh();
  let level=0;
  function hintButton() {
    $("hint").disabled=(level===2 && !attempted)||level===3;
    $("hint").textContent=["Hint","Next hint",attempted?"Worked example":"Try first","Example open"][level];
  }
  $("hint").onclick=()=>{
    if(level>=lesson.hints.length || (level===2&&!attempted))return;
    const result=lesson.hints[level];
    if(!commit({lesson:number,kind:"hint",prompt,level:level+1,result}))return;
    const p=document.createElement("p");
    p.textContent=result;
    $("hints").append(p);level++;hintButton();
  };
  $("fields").onsubmit=e=>{
    e.preventDefault();
    const checked=check(task,edit.run);
    const outcome=checked.ok?lesson.success:
      checked.call+" gave "+JSON.stringify(checked.actual)+". Expected "+JSON.stringify(checked.expected)+". "+checked.why;
    const row=commit({lesson:number,kind:"build",prompt,setting:[...setting],answer:"Edited "+task.name,
      code:edit.code,ok:checked.ok,result:outcome,report:checked,help:$("fields").elements.outside.checked});
    if(!row)return;
    attempted=true;
    inspect(edit.run);
    hintButton();
    const result=$("outcome");
    result.innerHTML=`<div class="overline ${row.ok?"":"revise"}">${row.ok?"Verified":"Review"} · Try ${row.attempt}</div>
      <p></p><div class="options"><button id="continue">${row.ok?"Try a new case":"Apply to a new case"}</button>
      <button id="review">View the example</button></div>`;
    result.querySelector("p").textContent=outcome;
    const trace=document.createElement("button");trace.className="link";trace.textContent="Watch this rule on the replay";trace.onclick=()=>go("frame-info");result.append(trace);
    $("continue").onclick=continueTo;
    $("review").onclick=()=>go($("part-1")?"part-1":"guide");
    result.focus({preventScroll:true});
    result.scrollIntoView({block:"nearest"});
  };
}

function challengeForm(tape) {
  const ask="Find the first tick where the screens differ, the cause of that first split and the official winner.";
  const reasons=["A waiting for delivery","A waiting for a frame","B waiting for delivery","B waiting for a frame"];
  const area=$("question");
  area.innerHTML=`<div class="overline">Final investigation</div><h2>A stranger’s race</h2>
    <p>${ask}</p><form id="investigation" class="choices">
      <label>First different tick<input type="number" name="first" min="1" max="${tape.end}" required></label>
      <label>First wait<select name="wait" required><option value="">Choose a wait</option>
        ${reasons.map(text=>"<option>"+text+"</option>").join("")}</select></label>
      <label>Winner<select name="winner" required><option value="">Choose a result</option><option>A</option><option>B</option><option>tie</option></select></label>
      <button class="primary">Check investigation</button>${independent}${space}
    </form><div id="outcome" tabindex="-1"></div>`;
  const form=$("investigation");
  const first=divergence(tape,"A","B");
  const late=frameAt(tape,"A",first).tick<first?"A":"B";
  const cause=waiting(tape.body.views[late].find(row=>row.tick===first),first);
  const reason=reasons[(late==="A"?0:2)+(cause==="frame"?1:0)];
  form.onchange=()=>$("outcome").replaceChildren();
  form.onsubmit=e=>{
    e.preventDefault();
    const values=new FormData(form);
    const issues=[];
    if(Number(values.get("first"))!==first)issues.push("Compare both positions at "+(first-1)+" and "+first+". The first mismatch is "+first+".");
    if(values.get("wait")!==reason)issues.push(reason+". Compare the receipt with the first possible draw for that tick.");
    if(values.get("winner")!==tape.rank)issues.push("The accepted times were A at "+tape.a+" and B at "+tape.b+". "+tape.rank+" arrived first.");
    const result=issues.join(" ")||"The screens first split at "+first+". "+reason+". "+tape.rank+" crossed first. Save the file and reopen it in Replay to check all three observations.";
    const answer=[values.get("first"),values.get("wait"),values.get("winner")].join(" · ");
    if(!commit({lesson:6,kind:"project",prompt:{ask,options:reasons,recording:tape.stateHash},answer,
      result,ok:!issues.length,help:form.elements.outside.checked}))return;
    $("outcome").innerHTML=`<p></p><div class="options"><button id="fresh-file">Save this replay</button>
      <button id="to-example">Review the rule</button></div>`;
    $("outcome").querySelector("p").textContent=result;
    $("fresh-file").onclick=()=>download("new-race.json",encode(tape));
    $("to-example").onclick=()=>go($("part-1")?"part-1":"guide");
    go("outcome");
  };
}

function scene(booth,tape,at,reveal,onFrame=()=>{}) {
  const info=$("frame-info");
  info.innerHTML=`<p id="metrics"></p>
    <div id="switch-view" role="group" aria-label="Perspective" ${reveal?"":"hidden"}>
      <button data-view="A">Screen A</button><button data-view="B">Screen B</button><button data-view="ref">Referee</button>
    </div><p id="timing"></p><p id="probe" hidden></p>`;
  info.querySelectorAll("button").forEach(b=>b.onclick=()=>booth.view(b.dataset.view));
  booth.study(tape,at,reveal,({row,who,now})=>{
    const name=who==="ref"?"Referee":"Screen "+who;
    $("metrics").textContent=name+" · Tick "+row.tick+" · A "+row.A.x+" cm · B "+row.B.x+" cm";
    let status="";
    if(reveal && who!=="ref") {
      const receipt=tape.body.views[who].find(r=>r.tick===now);
      if (receipt) status="Update "+now+" · Received "+receipt.received+" · Draw "+receipt.drawn;
      if (row.guess) status+=" · Prediction";
    }
    if(reveal && who==="ref") {
      status="Accepted finish · A "+(row.A.crossed??"—")+" · B "+(row.B.crossed??"—");
    }
    $("timing").textContent=status;
    $("timing").hidden=!status;
    onFrame(who,now);
  });
}

export function study(booth,n) {
  const number=Number.isInteger(n)&&n>=1&&n<=lessons.length?n:1;
  const i=number-1,lesson=lessons[i],sample=example();
  const past=book.snapshot();
  const attempts=past.events.filter(e=>e.lesson===number);
  let choice=attempts.filter(e=>e.kind==="apply").length%2;
  let opened=attempts.some(e=>e.kind==="prediction");
  let guided=false;
  setTitle(lesson.title,lesson.intro);
  $("learning").innerHTML=`<div class="learn-bar">
      <select id="lesson" aria-label="Lesson">${lessons.map((l,j)=>'<option value="'+(j+1)+'">0'+(j+1)+' · '+l.name+'</option>').join("")}</select>
      <div class="switch" role="group" aria-label="Steps">${phases.map((s,j)=>'<button data-part="'+j+'">'+s+'</button>').join("")}</div>
    </div><p id="storage" ${past.temporary?"":"hidden"}>This notebook is temporary. Download it before leaving the page.</p>`;
  $("lesson").value=String(number);
  $("lesson").onchange=()=>{location.hash="learn/"+$("lesson").value;};
  $("rail").innerHTML='<div id="question" tabindex="-1"></div>';
  $("lower").innerHTML=`<div id="listing" tabindex="-1" hidden>
    <div class="lower-title"><h2>Your JavaScript</h2><button class="link" id="save-code">Save my rules</button></div>
    <p>The menu edits this function. Check the rule to keep that version. The notebook exports your last submitted edit for each lesson.</p>
    <pre id="source"></pre>
    <p>Prefer to type? Edit <code>starter/rules.mjs</code> in the course folder. Run <code>node starter/check.mjs ${number}</code> there.</p>
  </div>
  <section id="guide" tabindex="-1">
    <div class="lower-title"><h2>Illustrated guide</h2><a href="lessons/0${number}.md" download>Text copy</a></div>
    <article id="reading"></article>
    <div class="options"><button id="to-build">Edit the rule</button><button id="to-apply">Try a new case</button></div>
  </section>`;
  $("save-code").onclick=()=>$("notebook").click();
  const tabs=[...document.querySelectorAll("[data-part]")];
  function phase(k) {
    if(k>0 && !opened)return;
    setTitle(lesson.title,lesson.intro);
    tabs.forEach((el,j)=>{
      toggle(el,j===k);
      el.disabled=j>0&&!opened;
    });
    $("listing").hidden=true;
    $("lower").hidden=!opened;
    if(opened&&!guided) {
      guided=true;
      guide($("reading"),number);
    }
  }

  function after() {
    if(number<lessons.length)location.hash="learn/"+(number+1);
    else final();
  }

  function apply() {
    phase(2);
    scene(booth,sample,lesson.after,true);
    const question=lesson.apply[choice];
    ask(number,"apply",question,(data,detail)=>{
      const label=number===lessons.length?"Open final investigation":"Next lesson";
      response(data,question.answer,detail,label,after,()=>{choice=1-choice;apply();go("question");});
    });
  }

  function buildRule() {
    phase(1);
    let live=null, at=lesson.after;
    function show(who,now) {
      at=[now,who];
      $("probe").hidden=!live;
      $("probe").textContent=live?live(who,now):"";
    }
    scene(booth,sample,lesson.after,true,show);
    workshop(number,()=>{apply();go("question");},rule=>{
      live=rule?probe(i,sample,rule):null;
      show(at[1],at[0]);
    });
  }

  function predict() {
    phase(0);
    scene(booth,sample,lesson.before,false);
    ask(number,"prediction",lesson.prompt,(data,detail)=>{
      opened=true;phase(0);
      scene(booth,sample,lesson.after,true);
      response(data,lesson.prompt.answer,detail,"Edit the rule",()=>{buildRule();go("question");});
    });
  }

  function final() {
    phase(2);
    const tape=challenge();
    setTitle("Investigate a new race","Start with the two screens at tick 40. Step back to find when their positions first differed. Check the referee at the end.");
    scene(booth,tape,[40,"B"],true);
    challengeForm(tape);
    go("main");
  }

  const choices=[predict,buildRule,apply];
  tabs.forEach((el,j)=>el.onclick=()=>{
    setTitle(lesson.title,lesson.intro);
    choices[j]();
  });
  $("to-build").onclick=()=>{buildRule();go("main");};
  $("to-apply").onclick=()=>{apply();go("main");};
  if(opened) buildRule(); else predict();
  return ()=>$("frame-info").replaceChildren();
}
