import {HZ,FINISH,LANES,coast,bells,waiting,rewind} from "./core.mjs";
import {frameAt,firstAcross,divergence,repair,encode} from "./tape.mjs";
import {$,icon,toggle,download,say,setTitle} from "./ui.mjs";

const names = {A:"Screen A",B:"Screen B",ref:"Referee"};
const labels = {lesson:"Practice race",challenge:"New race",solo:"Your solo race",local:"Your shared race",windows:"Two windows",lan:"Local network"};
const word = n => n===null ? "—" : String(n);
const results = {A:"A first",B:"B first",tie:"Tie",unknown:"Incomplete"};
const delay = {update:"Waiting for the update",frame:"Waiting for the next frame",shown:"Ready to show",early:"Before the update"};

function story(tape,t) {
  if (tape.body.origin!=="lesson") return "Move the slider or step one tick at a time. Compare the two screen records with the referee.";
  if (t<40) return "Look for the ring under each rider. That point has to reach the checked line.";
  if (t<44) return "The riders have stopped on both screens. Switch to the referee. Did the race stop too?";
  if (t<226) return "The white ring under each board decides when it crosses. Jump to the finish and compare the three views.";
  if (t<236) return "A’s screen predicts an extra paddle stroke. Check the referee at the same tick. How far apart are the positions?";
  if (t<240) return "Which ring has reached the line? Switch between A, B and the referee without moving the clock.";
  return "Compare each screen’s first crossing below. Rewind to the first moment the riders disagree.";
}

function measured(row) {
  return LANES.map(rider=>{
    const x = row[rider].x;
    const distance = x===FINISH?"At line": ((FINISH-x)/100).toFixed(2)+" m left";
    const pct = Math.round(x*1000/FINISH)/10;
    return `<div class="measured">
      <span class="tag ${rider}">${rider}</span>
      <div class="progress"><svg width="100%" height="12" aria-hidden="true">
        <rect width="100%" height="12" rx="6" fill="#e2e4d7"/>
        <rect width="${pct}%" height="12" rx="6" fill="${rider==="A"?"#fb693d":"#198479"}"/>
      </svg></div>
      <span>${distance}</span></div>`;
  }).join("");
}

function stats(tape) {
  const rows = ["A","B","ref"].map(who=>{
    const {a,b,rank}=firstAcross(tape,who);
    return `<tr><th scope="row">${names[who]}</th><td>${word(a)}</td><td>${word(b)}</td><td>${results[rank]}</td></tr>`;
  }).join("");
  return `<table><caption>First tick across the line</caption><thead>
    <tr><th scope="col">View</th><th scope="col">A</th><th scope="col">B</th><th scope="col">Call</th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

// Compare both runs at A's apparent finish in the practice race.
function paddleCheck(tape,checkpoint) {
  const tick=firstAcross(tape,"A").a;
  const rebuilt=rewind(checkpoint,tape.body.inputs,tick);
  const row=(from,{A,B})=>`<tr><th scope="row">From ${from}</th><td>${A.ready}</td><td>${B.ready}</td></tr>`;
  return `<table class="report"><caption>Paddle timers at tick ${tick}</caption>
    <thead><tr><th scope="col">Run</th><th scope="col">A ready</th><th scope="col">B ready</th></tr></thead>
    <tbody>${row(0,tape.states[tick])}${row(checkpoint.tick,rebuilt)}</tbody></table>`;
}

function receipt(tape,who,t) {
  const rows = tape.body.views[who];
  const next = rows.find(r=>r.tick===t);
  const status = next ? delay[waiting(next,t)] : "No sample for this tick";
  const visible = frameAt(tape,who,t);
  return `<article class="receipt">
    <h3>${names[who]}</h3>
    <strong>${status}</strong>
    <dl>
      <dt>Update for tick ${t}</dt><dd>${next?"":"—"}</dd>
      <dt>Received</dt><dd>${word(next?.received ?? null)}</dd>
      <dt>Frame available</dt><dd>${word(next?.drawn ?? null)}</dd>
      <dt>Tick on screen</dt><dd>${visible.tick}</dd>
      <dt>A’s position (cm)</dt><dd>${visible.A.x}${visible.guess?" *":""}</dd>
      <dt>B’s position (cm)</dt><dd>${visible.B.x}</dd>
    </dl>
    ${visible.guess?"<p>* Includes A’s predicted stroke.</p>":""}
  </article>`;
}

function transportTrack(tape) {
  let path = "";
  for (const [t,mask] of tape.body.inputs) {
    const x = 100*t/tape.end;
    if (mask&1) path+='<rect x="'+x+'%" y="3" width="2" height="9" rx="1" fill="#fc9368"/>';
    if (mask&2) path+='<rect x="'+x+'%" y="26" width="2" height="9" rx="1" fill="#bbec79"/>';
  }
  $("track").innerHTML=path;
}

export function createViewer(draw,initial) {
  let tape=initial, active=initial, now=119, who="A";
  let handle=0, previous=null;
  let flags = {};
  let audio=null;
  let summary=null, lessonFrame=null, bookmark=null;
  const cursor = $("cursor");

  function pause() {
    cancelAnimationFrame(handle);
    handle=0;
    $("toggle").innerHTML=icon("play");
    $("toggle").title="Play";
    $("toggle").setAttribute("aria-label","Play");
  }

  function render() {
    const row = frameAt(active,who,now);
    draw(row,row.tick>0);
    $("summary").textContent = names[who]+", tick "+now+". Showing tick "+row.tick+". A at "+row.A.x+", B at "+row.B.x+" of "+FINISH+".";
    $("time").textContent = now+" / "+active.end;
    cursor.value=now;
    cursor.setAttribute("aria-valuetext","Tick "+now+" of "+active.end);
    $("before").disabled=now===0;
    $("after").disabled=now===active.end;
    if (lessonFrame) lessonFrame({row,who,now});
    if (!summary) return;
    $("meter").innerHTML=measured(row);
    const old=frameAt(tape,who,now);
    const changed=old.A.x!==row.A.x || old.B.x!==row.B.x;
    const difference=changed ?
      "This change moves the picture. The original had A at "+old.A.x+" cm and B at "+old.B.x+" cm." :
      "The selected change leaves this view the same at tick "+now+". Try the other screen.";
    $("explain").textContent=Object.values(flags).some(Boolean)?difference:story(tape,now);
    $("clock").textContent=names[who]+" · Tick "+row.tick;
    $("receipts").innerHTML=receipt(active,"A",now)+receipt(active,"B",now);
    $("receipt-title").textContent="Update "+now;
    const written = active.body.events.filter(e=>e.at<=now);
    const confirmations = written.filter(e=>e.confirmed).length;
    const finishes = bells(written).length;
    $("bell-count").textContent="By tick "+now+" · "+written.length+
      (written.length===1?" message":" messages")+", "+confirmations+" confirmed · "+
      finishes+(finishes===1?" distinct finish":" distinct finishes");
    $("toast").hidden=!row.guess;
    $("toast").textContent="A’s prediction";
    document.querySelectorAll("[data-jump]").forEach(b=>toggle(b,+b.dataset.jump===now));
  }

  function seek(t) {
    pause();
    now=Math.max(0,Math.min(active.end,Math.floor(t)));
    render();
    say($("summary").textContent);
  }
  function play() {
    if (handle) return pause();
    if (now===active.end) seek(0);
    $("toggle").innerHTML=icon("pause");
    $("toggle").title="Pause";
    $("toggle").setAttribute("aria-label","Pause");
    const from=now, start=performance.now();
    function step(ms) {
      const t=Math.min(active.end,from+Math.max(0,Math.floor((ms-start)*HZ/1000)));
      if (t!==now) {now=t;render();}
      if (t===active.end) return pause();
      handle=requestAnimationFrame(step);
    }
    handle=requestAnimationFrame(step);
  }

  function view(next) {
    who=next;
    document.querySelectorAll("[data-view]").forEach(b=>toggle(b,b.dataset.view===who));
    render();
    say($("summary").textContent);
  }
  function apply() {
    active=repair(tape,flags);
    cursor.max=active.end;
    $("comparison").innerHTML=stats(active);
    const changes = Object.keys(flags).filter(k=>flags[k]);
    $("effect").textContent=changes.length?"Showing a repaired copy. Saving keeps both original screens.":"Showing the original screens.";
    document.querySelectorAll("[data-fix]").forEach(b=>toggle(b,Boolean(flags[b.dataset.fix])));
    const at = tape.body.guess?.at ?? 0;
    const target = tape.states.at(-1);
    const checkpoint = tape.states[Math.floor(Math.max(0,at-1)/30)*30];
    const rebuilt = rewind(checkpoint,tape.body.inputs,target.tick);
    $("checkpoint").textContent="Rebuilt from tick "+checkpoint.tick+". A crosses at "+rebuilt.A.crossed+", B at "+rebuilt.B.crossed+". Race check "+tape.stateHash+".";
    $("paddle-check").innerHTML=flags.rollback && tape.body.origin==="lesson" ? paddleCheck(tape,checkpoint) : "";
    seek(now);
  }
  function readBells(clean) {
    const events=tape.body.events;
    const list=clean?bells(events):events.map(e=>e.id);
    $("sounds").textContent="Full race · "+(clean?"Confirm once":"Every message")+" · "+list.length+
      (list.length===1?" bell":" bells");
    if (!window.AudioContext) return;
    audio??=new AudioContext();
    audio.resume().catch(()=>{});
    for (let i=0;i<list.length;i++) {
      const tone=audio.createOscillator(), volume=audio.createGain();
      tone.frequency.value=900;
      const t=audio.currentTime+i*.32;
      volume.gain.setValueAtTime(.095,t);
      volume.gain.exponentialRampToValueAtTime(.001,t+.23);
      tone.connect(volume).connect(audio.destination);
      tone.start(t);
      tone.stop(t+.25);
    }
  }
  function details() {
    const sample = tape.body.origin==="lesson";
    const diff = divergence(tape,"A","B");
    const clips = tape.body.events.map(e=>`<span>Tick ${e.at} · ${e.confirmed?"confirmed":"predicted"}</span>`).join("");
    $("lower").innerHTML=`<div class="lower-title"><h2 id="receipt-title"></h2>
        <a class="button" href="#learn">Build the replay booth ${icon("arrow")}</a></div>
      <p>${sample?"A tick is one step of this race. There are 30 each second. Step through ticks 39 to 44 and compare when each screen received the update with when a frame could show it.":
        "These times record when the game accepted updates and drew frames. Skipped ticks have no sample. For two screens the clocks are estimates from each screen’s start."}</p>
      <div class="calcs"><div id="receipts"></div>
        <article class="repair">
          <h3>Test a repair</h3><p>Choose one change. Watch the times above the table and the first crossings below.</p>
          <div class="options"><button data-fix="update">Deliver on time</button>
            <button data-fix="frame">Draw on receipt</button>
            ${tape.body.guess?'<button data-fix="rollback">Undo predicted stroke</button>':""}</div>
          <p id="effect" role="status"></p>
        </article>
      </div>
      <div class="calcs report">
        <div>
          <div id="comparison"></div>
          ${diff===null?"<p>Both original screens show the same positions at every tick.</p>":'<button id="find" class="link">First difference in original · tick '+diff+'</button>'}
          <p id="checkpoint"></p>
          <div id="paddle-check"></div>
        </div>
        <article class="repair">
          <h3>Listen for repeats</h3><p>The finish bell uses one event ID, <code>finish:1</code>. How many sounds should a listener hear?</p>
          <p id="bell-count"></p><h4>Hear the full race</h4>
          <div class="clips">${clips}</div>
          <div class="options"><button id="all-sounds">Every message</button><button id="once">Confirm once</button></div>
          <p id="sounds" role="status"></p>
        </article>
      </div>`;
    if (diff!==null) $("find").onclick=()=>{
      flags={}; now=diff; apply(); view("A");
      $("stage").scrollIntoView({block:"nearest"});
    };
    document.querySelectorAll("[data-fix]").forEach(b=>b.onclick=()=>{
      const key=b.dataset.fix;
      flags[key]=!flags[key];
      now=key==="rollback"?(tape.body.guess?.at ?? now)+10:(sample?42:now);
      apply();
    });
    $("all-sounds").onclick=()=>readBells(false);
    $("once").onclick=()=>readBells(true);
  }

  function attach() {
    const sample=tape.body.origin==="lesson";
    setTitle(sample?"Who crossed first?":"Replay your race",sample?
      "Two friends raced across the bay. Each saw their own board finish first. Switch screens, then check what the referee recorded.":
      "Compare the riders’ screens with the referee’s decision. Save the replay to share the same race.");
    $("transport").hidden=false; $("pads").hidden=true;
    $("count").hidden=true;
    cursor.max=tape.end;
    transportTrack(tape);
    const jumps = sample ? [[42,"Freeze"],[226,"First split"],[236,"Finish"],[244,"Bell"]] :
      [[0,"Start"],[Math.round(tape.end/2),"Middle"],[Math.min(tape.a,tape.b),"Finish"]];
    const jumpButtons=jumps.map(([tick,label])=>`<button data-jump="${tick}">${label}</button>`).join("");
    $("rail").innerHTML=`<div class="overline">${labels[tape.body.origin]} · 30 ticks/s</div>
      <h2>Choose a view</h2>
      <div class="switch" role="group" aria-label="Perspective">
        <button data-view="A">Screen A</button><button data-view="B">Screen B</button><button data-view="ref">Referee</button>
      </div>
      <div class="instrument"><div id="clock" class="overline"></div><div id="meter"></div></div>
      <p id="explain"></p>
      <div class="options jumps" role="group" aria-label="Jump to moment">${jumpButtons}</div>
      <div class="export"><button class="primary" id="save">${icon("download")}Save replay</button>
        <button id="coast" class="subtle" title="Export just the path for Living Coast">Coast path</button></div>
      ${previous || !sample?'<button id="swap-file" class="link">'+(sample?"Return to your race":"Load practice race")+'</button>':""}`;
    document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>view(b.dataset.view));
    document.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>seek(+b.dataset.jump));
    $("save").onclick=()=>download("replay-"+tape.stateHash+".json",encode(tape));
    $("coast").onclick=()=>download("riders-"+tape.stateHash+".json",JSON.stringify(coast(tape.states)));
    if ($("swap-file")) $("swap-file").onclick=()=>{
      detach();
      if(sample) {tape=active=previous;previous=null;now=Math.min(tape.a,tape.b);}
      else {previous=tape;tape=active=initial;now=119;}
      who="A";attach();
    };
    summary=true;
    details();
    apply();
    view(who);
  }

  function study(sample,from,reveal,frame) {
    if(!bookmark) bookmark={who,now};
    pause();active=sample;
    lessonFrame=frame;
    $("transport").hidden=!reveal;
    $("pads").hidden=true;
    $("count").hidden=true;
    $("toast").hidden=true;
    cursor.max=sample.end;
    transportTrack(sample);
    now=from[0];
    view(from[1]);
  }

  function detach() {
    pause();
    summary=false;
    lessonFrame=null;
    if(bookmark){who=bookmark.who;now=bookmark.now;bookmark=null;}
    $("toast").hidden=true;
    active=tape;
    flags={};
  }
  function load(next) {
    detach();
    if (tape.body.origin!=="lesson") previous=tape;
    tape=active=next;
    who="A"; now=Math.min(tape.a,tape.b);
  }
  cursor.oninput=()=>seek(+cursor.value);
  $("before").onclick=()=>seek(now-1);
  $("after").onclick=()=>seek(now+1);
  $("toggle").onclick=play;
  return {attach,detach,load,pause,seek,view,study, get tape(){return tape;}};
}
