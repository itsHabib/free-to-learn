import {HZ, FINISH, MAX_TICK, LANES, start, advance, complete} from "./core.mjs";
import {capture,encode,decode,checkView} from "./tape.mjs";
import {link,ticket,relay,roomPattern} from "./link.mjs";
import {$,icon,toggle,setTitle,say,note} from "./ui.mjs";

const countdown = 2400;
const wait = n=>Math.ceil(n*1000/HZ);
const pad = name=>document.querySelector('[data-pad="'+name+'"]');
const message = text=>{$("room-state").textContent=text;say(text);};
const modes = ["Solo","Shared device","Two screens"];

function validState(state) {
  if (!Number.isInteger(state?.tick) || state.tick<1 || state.tick>MAX_TICK) return false;
  return LANES.every(who=>{
    const r=state[who];
    return Number.isInteger(r?.x) && r.x>=0 && r.x<=FINISH && Number.isInteger(r.ready)
      && r.ready>0 && r.ready<500 && (r.crossed===null || Number.isInteger(r.crossed));
  });
}

export function race(draw,keep,room) {
  let mode=0, seat=null, bus=null, other=null, round=null, connected=false;
  let frame=0, hello=0, watchdog=0, pending=0, active=false, delivered=false;
  let startMs, sent=0, received=0, state, inputs=[], screens, packet;
  const me=ticket();
  const local=()=>!bus;
  const elapsed=()=>Math.max(0,Math.min(3599,Math.floor((performance.now()-startMs)*HZ/1000)));
  const clock=()=>Math.max(elapsed(),state.tick);
  const send = (kind,fields={})=>bus?.send({kind,from:me,to:other,round,...fields});

  function resetRun() {
    cancelAnimationFrame(frame);clearTimeout(watchdog);
    active=false;
    state=start();inputs=[];screens={A:[],B:[]};
    packet=null;pending=0;received=0;sent=0;
    delivered=false;
    $("count").hidden=true;
    $("toast").hidden=true;
  }
  function stop() {
    resetRun();
    clearInterval(hello);
    send("bye");
    bus?.close();bus=null;seat=null;other=null;round=null;connected=false;
  }
  function leave() {
    stop();
    document.removeEventListener("keydown",key);
    for(const who of LANES) {pad(who).onclick=null;pad(who).onpointerdown=null;}
    $("pads").hidden=true;
  }
  function startButton() {
    $("start").disabled=active || (mode===2 && (!connected || seat==="B"));
    $("start").hidden=seat==="B";
    $("start").textContent=active?"Racing…":(delivered?"Race again":"Start race");
    for(const b of document.querySelectorAll("[data-mode]")) b.disabled=active;
    $("quit").hidden=!active && !bus;
    $("quit").textContent=active?"Stop race":"Leave room";
  }
  function available(who) {
    return mode===1 || (mode===0 && who==="A") || seat===who;
  }
  function syncPads() {
    for(const who of LANES) {
      const b=pad(who);
      const r=state[who];
      const can=available(who);
      b.disabled=!can;
      const waiting=Math.max(0,r.ready-state.tick-1);
      const ready=can && active && !r.crossed && !waiting && performance.now()>=startMs;
      b.dataset.ready=String(ready);
      const text = r.crossed?"Finished":(!can?(mode===0?"Rival":"Friend"):(ready?"Paddle":waiting?"Rest":"Get ready"));
      b.querySelector("span").textContent=text;
      b.setAttribute("aria-label",who+" · "+text);
    }
  }
  function show() {
    draw(state,state.tick>0);
    $("live").textContent="Tick "+state.tick+" · A "+state.A.x+" cm · B "+state.B.x+" cm";
    $("summary").textContent=$("live").textContent;
    syncPads();
  }
  function switchMode(value) {
    stop();mode=value;
    document.querySelectorAll("[data-mode]").forEach(b=>toggle(b,+b.dataset.mode===mode));
    $("pair").hidden=mode!==2;
    $("join-controls").hidden=false;
    $("ticket").hidden=true;
    $("inspect").hidden=true;
    const help=[
      "You ride A. Press A or tap the orange paddle. Press again when it lights up. The other rider paddles every 24 ticks.",
      "One rider presses A. The other presses L. You can also tap the two paddles together. Press again each time your color returns.",
      relay?"Use this local page on both devices. A creates a room. B joins with the six characters on A’s device.":"Open two windows side by side in the same browser. A creates a room. B joins with the code, or opens the second window from here."
    ];
    message(help[mode]);
    startButton();show();
  }
  function fail(reason) {
    if (!bus) return;
    switchMode(2);
    message(reason);
  }
  function stroke(who) {
    if (!active || !available(who) || performance.now()<startMs || state[who].crossed) return;
    if (state.tick+1<state[who].ready) return;
    if (seat==="B") send("stroke",{seq:++sent});
    else pending|=who==="A"?1:2;
  }
  function key(e) {
    if(e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.matches("input,textarea,select") || $("sheet").open) return;
    if(e.code==="KeyA") stroke("A");
    if(e.code==="KeyL") stroke("B");
  }
  function finish(tape) {
    clearTimeout(watchdog);cancelAnimationFrame(frame);
    active=false;delivered=true;
    keep(tape);
    $("count").hidden=true;
    $("toast").hidden=false;
    $("toast").textContent=tape.rank==="tie"?"Tie":tape.rank+" wins";
    const partial=bus && tape.body.views.B.at(-1)?.tick!==tape.states.at(-1).tick;
    const call=tape.rank==="tie"?"Both riders crossed together.":"Rider "+tape.rank+" crossed first.";
    message(call+" A finished at "+tape.a+", B at "+tape.b+"."+(partial?" Screen B’s recording is incomplete.":""));
    $("inspect").hidden=false;
    startButton();syncPads();
  }
  function seal() {
    const origin=bus?(relay?"lan":"windows"):(mode===0?"solo":"local");
    if (!bus) screens.B=screens.A.map(row=>({...row}));
    const tape=capture(inputs,origin,screens);
    send("recording",{file:encode(tape)});
    finish(tape);
  }
  function hostFrame() {
    const target=Math.min(elapsed(),MAX_TICK);
    if(target===state.tick) return;
    while (state.tick<target && !complete(state)) {
      const rival = mode===0 && state.tick%24===2 ? 2 : 0;
      const result=advance(state,pending|rival);
      pending=0;
      state=result.state;
      if(result.mask) inputs.push([state.tick,result.mask]);
    }
    const tick=state.tick;
    show();
    screens.A.push({tick,received:tick,drawn:tick});
    send("frame",{state});
    if (!complete(state)) return;
    if (!bus) return seal();
    message("Race finished. Waiting for screen B’s last frame…");
    watchdog=setTimeout(()=>{if(active)seal();},3000);
  }
  function guestFrame() {
    if(!packet) return;
    const fresh=packet; packet=null;
    state=fresh.state;
    show();
    const row={tick:state.tick,received:fresh.received,drawn:Math.max(fresh.received,clock())};
    screens.B.push(row);
    if (screens.B.length%12===0 || complete(state)) send("seen",{rows:screens.B});
    if (complete(state)) message("Your last frame is saved. Waiting for the referee…");
  }
  function paint() {
    if (!active) return;
    const left=startMs-performance.now();
    if(left>0) {
      $("count").hidden=false;
      const number=String(Math.ceil(left*3/countdown));
      if ($("count").textContent!==number) {$("count").textContent=number;say(number);}
    } else {
      $("count").hidden=true;
      if(seat==="B") guestFrame();
      else hostFrame();
    }
    if (active && !complete(state)) frame=requestAnimationFrame(paint);
  }
  function begin(id) {
    resetRun();round=id;
    startMs=performance.now()+countdown;
    active=true;
    $("inspect").hidden=true;
    $("start").blur();
    if ($("pads").getBoundingClientRect().bottom>innerHeight || $("pads").getBoundingClientRect().top<0) $("pads").scrollIntoView({block:"end"});
    message(seat==="B"?"Ride B with L or tap your paddle.":mode===1?"A and L paddle. Wait for each bright color to return.":"Ride A with A or tap your paddle.");
    startButton();show();
    frame=requestAnimationFrame(paint);
    if (seat==="B") watchdog=setTimeout(()=>fail("The other rider stopped responding. Create a new room."),countdown+wait(MAX_TICK)+9000);
  }

  function receive(data) {
    if(!bus || !data || data.from===me || !roomPattern.test(data.from) || (data.to && data.to!==me)) return;
    if(data.kind==="hello" && seat==="A") {
      if (other && other!==data.from) return;
      other=data.from;
      send("welcome");
      if(!connected)message("Rider B is connecting…");
      return;
    }
    if(data.kind==="welcome" && seat==="B" && !other) {
      other=data.from;clearInterval(hello);send("ready");
      message("Connected. Rider A starts the race. Your paddle is B. Use L or tap.");
      startButton();return;
    }
    if(data.from!==other) return;
    if(data.kind==="ready" && seat==="A" && !connected){
      connected=true;
      message("Rider B has joined. Press Start race to begin on both screens.");
      startButton();return;
    }
    if(data.kind==="bye") {
      if (delivered) {
        clearInterval(hello);bus.close();bus=null;other=null;connected=false;
        message("The other rider left. You can still inspect this recording.");
        startButton();
        $("join-controls").hidden=false;$("ticket").hidden=true;
        return;
      }
      return fail("The other rider left. Create or join a room to race again.");
    }
    if(data.kind==="begin" && seat==="B" && roomPattern.test(data.round) && round!==data.round) return begin(data.round);
    if(!active || data.round!==round) return;
    if(seat==="A") {
      if(data.kind==="stroke" && Number.isInteger(data.seq) && data.seq>received) {
        received=data.seq;pending|=2;
      }
      if(data.kind==="seen" && Array.isArray(data.rows) && data.rows.length>screens.B.length && data.rows.length<=state.tick) {
        const last=data.rows.at(-1);
        if (!last || last.tick>state.tick) return;
        try { checkView(data.rows,state.tick); } catch { return; }
        screens.B=data.rows;
        if(complete(state) && last.tick===state.tick) seal();
      }
    } else if(data.kind==="frame" && validState(data.state) && data.state.tick>(packet?.state.tick??state.tick)) {
      packet={state:data.state,received:Math.max(elapsed(),data.state.tick)};
    } else if(data.kind==="recording") {
      try {finish(decode(data.file));} catch {fail("The replay could not be checked. Race again to make a new recording.");}
    }
  }

  function pair(who,code) {
    if(!roomPattern.test(code)) return message("Enter the six letters and numbers shown by rider A.");
    stop();seat=who;
    try {bus=link(code,receive,fail);} catch(e){seat=null;message(e.message);return;}
    $("join-controls").hidden=true;
    $("ticket").hidden=false;
    $("code").textContent=code;
    $("window").hidden=who!=="A" || relay;
    $("seat").textContent="Rider "+who;
    $("window").onclick=()=>window.open(location.pathname+location.search+"#race/"+code,"_blank","popup,width=700,height=850,noopener");
    if(who==="B") {
      send("hello");
      hello=setInterval(()=>send("hello"),850);
      message("Looking for rider A. Check that the room code matches.");
    } else message(relay?"Open this address on device B and join the room.":"Open B in another window or enter this code there.");
    startButton();show();
  }

  setTitle("Race across the bay","Paddle 18 metres to the checked line. Each stroke adds a burst of speed. After 14 ticks your paddle lights up again.");
  $("transport").hidden=true; $("pads").hidden=false;
  $("rail").innerHTML=`<div class="overline">Breakwater Bay · 30 ticks/s</div>
    <h2>Choose your crew</h2>
    <div class="switch" role="group" aria-label="Race mode">${modes.map((s,i)=>'<button data-mode="'+i+'">'+s+'</button>').join("")}</div>
    <p id="room-state" role="status"></p>
    <div id="pair" hidden>
      <div id="join-controls">
        <button class="primary" id="host">Create room</button>
        <form id="join"><label for="room">Join a room</label><div>
          <input id="room" maxlength="6" placeholder="ABC234" autocomplete="off" autocapitalize="characters">
          <button class="button">Join</button></div></form>
      </div>
      <div id="ticket" hidden><span id="seat"></span><b id="code"></b><button id="window" class="link">Open B window</button></div>
    </div>
    <p id="live"></p>
    <div class="options"><a href="#replay" class="button" id="inspect" hidden>Review race ${icon("arrow")}</a>
      <button class="primary" id="start">Start race</button><button id="quit" hidden>Leave room</button></div>`;
  $("lower").innerHTML=`<h2>What gets recorded?</h2><p>The referee accepts a stroke on the first available tick after it arrives. A stroke during rest has no effect. We keep accepted strokes and a record of the frames each window drew. On one device both riders share the same screen.</p>
    <details><summary>Race on two devices</summary><p>${relay?"This page is using the local relay. Use its address on both devices.":"With Node.js installed, start the optional local relay from the course folder. The offline guide gives the command and explains which address to open."} The built-in two-window mode needs only this browser.</p></details>`;
  for(const b of document.querySelectorAll("[data-mode]")) b.onclick=()=>switchMode(+b.dataset.mode);
  for(const who of LANES) {
    pad(who).onpointerdown=e=>{if(e.button===0)stroke(who);};
    pad(who).onclick=e=>{if(e.detail===0)stroke(who);};
  }
  document.addEventListener("keydown",key);
  $("start").onclick=()=>{begin(ticket());send("begin");};
  $("quit").onclick=()=>switchMode(mode);
  $("host").onclick=()=>pair("A",ticket());
  $("join").onsubmit=e=>{e.preventDefault();pair("B",$("room").value.trim().toUpperCase());};
  switchMode(room?2:0);
  if(room)pair("B",room);
  return leave;
}
