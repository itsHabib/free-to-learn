import {HZ, FINISH, MAX_TICK, LANES, run, rewind, makeInputs, winner, shownAt} from "./core.mjs";

export const FORMAT = "ftl-replay-v1";
export const CAP_BYTES = 128 * 1024;
const origins = ["lesson","challenge","solo","local","windows","lan"];
const invalid = message => { throw Error(message); };
const clock = n => Number.isInteger(n) && n >= 0 && n < 3600;
const exact = (row,names) => row && typeof row==="object" && !Array.isArray(row) &&
  Object.keys(row).length===names.length && names.every(n=>Object.hasOwn(row,n));

// Checks accidental changes in a teaching file. This is not a signature.
function checksum(data) {
  let hash = 2166136261;
  for (const c of JSON.stringify(data)) hash = Math.imul(hash ^ c.charCodeAt(0),16777619);
  return (hash>>>0).toString(16).padStart(8,"0");
}

function checkLog(inputs) {
  if (!Array.isArray(inputs) || inputs.length>MAX_TICK) invalid("The press log is too large or missing.");
  for (const pair of inputs) {
    if (!Array.isArray(pair) || pair.length!==2 || !clock(pair[0]) || ![1,2,3].includes(pair[1])) {
      invalid("Every press needs a tick and a rider.");
    }
  }
  return run(inputs);
}

export function checkView(rows,until) {
  if (!Array.isArray(rows) || rows.length>until) invalid("This screen has too many updates or no recording.");
  let previous = 0;
  for (const row of rows) {
    if (!exact(row,["tick","received","drawn"])) invalid("A screen update has unknown or missing fields.");
    const {tick,received,drawn} = row;
    if (![tick,received,drawn].every(clock) || tick<=previous || tick>until || tick>received || received>drawn) {
      invalid("An update has an impossible time or repeats a tick.");
    }
    previous = tick;
  }
}

function checkEvents(events,raceTick) {
  if (!Array.isArray(events) || events.length>12) invalid("Check the list of bell messages.");
  let previous = 0;
  for (const event of events) {
    if (!exact(event,["at","id","confirmed"]) || event.id!=="finish:1" || typeof event.confirmed!=="boolean") {
      invalid("Unrecognized finish message.");
    }
    if (!clock(event.at) || event.at<previous || (event.confirmed && event.at<raceTick)) {
      invalid("A finish message has an impossible time.");
    }
    previous = event.at;
  }
  if (!events.some(e=>e.confirmed)) invalid("The recording is missing the confirmed finish.");
}

function preview({inputs,guess},states) {
  if (guess===null) return null;
  if (!exact(guess,["at","corrected"]) || !clock(guess.at) || !clock(guess.corrected)
      || guess.at<1 || guess.at>=states.length || guess.at>=guess.corrected) {
    invalid("Check the predicted press and its correction.");
  }
  const presses = new Map(inputs);
  // The screen guessed one extra press from A. Rebuild only this alternative path.
  const next = makeInputs(t=>(presses.get(t) ?? 0) | Number(t===guess.at));
  const predicted = run(next);
  if (predicted[guess.at]?.A.x===states[guess.at].A.x) invalid("The extra press has no effect.");
  return predicted;
}

function compile(body) {
  if (!exact(body,["format","hz","origin","inputs","views","events","guess"]) ||
      body.format!==FORMAT || body.hz!==HZ || !origins.includes(body.origin)) {
    invalid("Choose a Replay Booth recording made at 30 ticks per second.");
  }
  const states = checkLog(body.inputs);
  const finish = states.at(-1);
  const a = finish.A.crossed, b = finish.B.crossed;
  if (!exact(body.views,LANES)) invalid("The recording needs two screen logs.");
  for (const who of LANES) checkView(body.views[who],finish.tick);
  checkEvents(body.events,Math.min(a,b));
  const predicted = preview(body,states);
  const end = Math.max(finish.tick,body.events.at(-1).at,body.guess?.corrected ?? 0,
    ...LANES.flatMap(who=>body.views[who].map(row=>row.drawn)));
  return {body,states,predicted,end,a,b,rank:winner(a,b),stateHash:checksum(states)};
}

export function encode(tape) {
  const payload = {race:tape.body,stateHash:tape.stateHash};
  return JSON.stringify({...payload,check:checksum(payload)});
}

export function decode(text) {
  if (typeof text!=="string" || text.length>CAP_BYTES) invalid("Choose a JSON recording under 128 KB.");
  let saved;
  try { saved = JSON.parse(text); } catch { invalid("This file is not valid JSON. Keep the original recording intact."); }
  if (!exact(saved,["race","stateHash","check"]) || typeof saved.stateHash!=="string") {
    if (saved?.format==="ftl-riders-v1") invalid("Open a full replay. A Coast path alone cannot restore the screens.");
    if (saved?.edition===1 && Array.isArray(saved.events)) invalid("This notebook records your answers. Choose the race saved in the replay booth.");
    invalid("Choose a full replay saved in the replay booth.");
  }
  const tape = compile(saved.race);
  if (tape.stateHash!==saved.stateHash) invalid("Replaying the presses changed the race. The saved state check failed.");
  if (checksum({race:saved.race,stateHash:saved.stateHash})!==saved.check) {
    invalid("The saved recording has changed. Open the original file.");
  }
  if (tape.body.origin==="lesson" && encode(tape)!==encode(example())) invalid("This practice race differs from the supplied version.");
  return tape;
}

export function capture(inputs,origin,views) {
  const finish = checkLog(inputs).at(-1);
  const at = Math.min(finish.A.crossed,finish.B.crossed);
  const events = [{at,id:"finish:1",confirmed:true}];
  return compile({format:FORMAT,hz:HZ,origin,inputs,views,events,guess:null});
}

export function example() {
  const inputs = makeInputs(t=>Number((t-5)%23===0)+2*Number((t-1)%23===0));
  const freeze = tick => tick>=40 && tick<44 ? 44 : tick;
  const ticks = run(inputs).slice(1);
  const views = {
    A:ticks.map(({tick})=>({tick,received:freeze(tick),drawn:freeze(tick)})),
    B:ticks.map(({tick})=>({tick,received:tick,drawn:freeze(tick)}))
  };
  const events = [236,238,244].map((at,i)=>({at,id:"finish:1",confirmed:i>0}));
  return compile({format:FORMAT,hz:HZ,origin:"lesson",inputs,views,events,guess:{at:226,corrected:240}});
}

// Build a separate comparison. Neither a repair nor a rewind edits the original tape.
export function repair(tape,{update=false,frame=false,rollback=false}={}) {
  function change({tick,received,drawn}) {
    const arrival = update?tick:received;
    return {tick,received:arrival,drawn:arrival+(frame?0:drawn-received)};
  }
  const {views,guess} = tape.body;
  const result = compile({
    ...tape.body, views:{A:views.A.map(change),B:views.B.map(change)}, guess:rollback?null:guess
  });
  if (rollback && guess) {
    const checkpoint = tape.states[Math.floor((guess.at-1)/30)*30];
    const state = rewind(checkpoint,tape.body.inputs,tape.states.length-1);
    if (checksum(state)!==checksum(tape.states.at(-1))) invalid("Rewind diverged from the referee.");
  }
  return result;
}

export function frameAt(tape,who,now) {
  const {body,states,predicted} = tape;
  const t = Math.max(0,Math.min(tape.end,Math.floor(now)));
  const source = who==="ref" ? Math.min(t,states.length-1) : shownAt(body.views[who],t);
  const row = states[source];
  const predictedA = who==="A" && predicted && source>=body.guess.at && source<body.guess.corrected;
  const A = predictedA ? predicted[Math.min(source,predicted.length-1)].A : row.A;
  return {tick:source,A,B:row.B,guess:Boolean(predictedA)};
}

export function divergence(tape,left,right) {
  for (let t=0;t<=tape.end;t++) {
    const a = frameAt(tape,left,t), b = frameAt(tape,right,t);
    if (a.A.x!==b.A.x || a.B.x!==b.B.x) return t;
  }
  return null;
}

export function firstAcross(tape,who) {
  let a = null, b = null;
  for (let t=0;t<=tape.end;t++) {
    const row = frameAt(tape,who,t);
    if (a===null && row.A.x===FINISH) a=t;
    if (b===null && row.B.x===FINISH) b=t;
    if (a!==null && b!==null) break;
  }
  return {a,b,rank:a===null || b===null ? "unknown" : winner(a,b)};
}

// Independent investigation. Its first divergence and its winner come from the recording.
export function challenge() {
  const inputs=makeInputs(t=>Number((t-6)%21===0)+2*Number((t-2)%26===0));
  const states=run(inputs), rows=states.slice(1);
  const views={
    A:rows.map(({tick})=>{
      const received=tick>=71 && tick<76 ? 76 : tick;
      return {tick,received,drawn:received};
    }),
    B:rows.map(({tick})=>({tick,received:tick,drawn:tick>=37 && tick<44?44:tick}))
  };
  return capture(inputs,"challenge",views);
}
