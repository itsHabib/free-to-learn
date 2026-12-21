// The four decisions used by the booth. All times here are integer game ticks.
export function waiting({tick,received,drawn}, now) {
  if (now < tick) return "early";
  if (now < received) return "update";
  return now < drawn ? "frame" : "shown";
}

export function winner(a,b) {
  if (a === b) return "tie";
  return a < b ? "A" : "B";
}

export function shownAt(rows, now) {
  let source = 0;
  for (const row of rows) {
    if (row.drawn <= now && row.tick > source) source = row.tick;
  }
  return source;
}

export function bells(events) {
  const played = new Set();
  for (const event of events) {
    if (event.confirmed) played.add(event.id);
  }
  return [...played];
}

// A replay survives a missing screen, but a missing screen cannot prove a finish.
export const HZ = 30;
export const FINISH = 1800;
export const READY = 14;
export const MAX_TICK = FINISH / 4;
export const LANES = ["A","B"];

const rider = () => ({x:0,ready:1,crossed:null});
export const start = () => ({tick:0,A:rider(),B:rider()});

function ride(previous,tick,pressed) {
  if (previous.crossed) return previous;
  const ready = pressed ? tick+READY : previous.ready;
  const burst = Math.max(0,ready-tick-2);
  const x = Math.min(FINISH,previous.x+4+burst);
  return {x,ready,crossed:x===FINISH?tick:null};
}

export function advance(state, requested) {
  const tick = state.tick+1;
  const accepted = (who,mask) => !state[who].crossed && tick>=state[who].ready ? requested&mask : 0;
  const mask = accepted("A",1) | accepted("B",2);
  const next = {tick,A:ride(state.A,tick,mask&1),B:ride(state.B,tick,mask&2)};
  return {state:next,mask};
}

export const complete = state => Boolean(state.A.crossed && state.B.crossed);

export function run(inputs) {
  const states = [start()];
  let index = 0;
  while (!complete(states.at(-1))) {
    const [tick,requested] = inputs[index] ?? [];
    const active = tick === states.length;
    const result = advance(states.at(-1), active ? requested : 0);
    if (active && (!requested || requested!==result.mask)) throw Error("A press in this recording could not have been accepted.");
    if (active) index++;
    states.push(result.state);
  }
  if (index!==inputs.length) throw Error("The press log is out of order or continues past the finish.");
  return states;
}

// Restore a state strictly before the suspect press, then replay the accepted inputs.
export function rewind(checkpoint,inputs,until) {
  if (checkpoint.tick>until || until>MAX_TICK) throw Error("Pick a checkpoint before the target.");
  const log = new Map(inputs);
  let state = checkpoint;
  while (state.tick < until && !complete(state)) {
    state = advance(state, log.get(state.tick+1) ?? 0).state;
  }
  return state;
}

// A fixed view of the course, in fractions of the drawing from the top left.
export function point(who,rider,tick) {
  const x = 0.13 + 0.73*rider.x/FINISH;
  const y = (who==="A"?0.51:0.752) + 0.011*Math.sin(tick*0.17 + (who==="A"?0:2));
  return [x,y].map(n=>Math.round(n*100000)/100000);
}

export function coast(states) {
  return {
    format:"ftl-riders-v1",hz:HZ,
    frames:states.map(s=>[...point("A",s.A,s.tick), ...point("B",s.B,s.tick)])
  };
}

export function makeInputs(press) {
  const inputs = [];
  let current = start();
  while (!complete(current)) {
    const {state,mask} = advance(current,press(current.tick+1,current));
    if (mask) inputs.push([state.tick,mask]);
    current = state;
  }
  return inputs;
}
