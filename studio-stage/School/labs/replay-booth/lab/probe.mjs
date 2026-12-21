import {bells,waiting,shownAt} from "./core.mjs";
import {firstAcross} from "./tape.mjs";

// Run the learner's last checked rule on the same evidence as the current picture.
export function probe(i,tape,rule) {
  const ranks = new Map();
  if (i===2) for (const w of ["A","B","ref"]) ranks.set(w,firstAcross(tape,w));
  const saves=tape.states.filter(s=>s.tick%30===0).map(s=>s.tick);
  return (who,t)=>{
    const screen=who==="ref"?"A":who;
    const rows=tape.body.views[screen];
    const step=Math.min(tape.states.length-1,Math.max(1,t));
    const before=tape.states[step-1].B;
    const after=tape.states[step].B;
    const update=rows.find(row=>row.tick===step);
    const fired=tape.body.events.filter(event=>event.at<=t);
    let args, expected, label;
    switch(i) {
      case 0: {
        label="B at step "+step+" · cm";
        args=[before.x,Math.max(0,after.ready-step-2)];
        expected=after.x;
        break;
      }
      case 1:
        label="Wait on "+screen+" for update "+step;
        args=[update,t];
        expected=waiting(update,t);
        break;
      case 2: {
        const rank=ranks.get(who);
        label=(who==="ref"?"Official order":"First shown on "+who)+" · "+rank.a+" / "+rank.b;
        args=[rank.a,rank.b];
        expected=rank.rank;
        break;
      }
      case 3:
        label="If the error starts at "+t;
        args=[saves,t];
        expected=saves.filter(n=>n<t).at(-1)??null;
        break;
      case 4:
        label="Sounds through "+t;
        args=[fired];
        expected=bells(fired);
        break;
      case 5:
        label="Tick on "+screen+" at "+t;
        args=[rows,t];
        expected=shownAt(rows,t);
        break;
    }
    const result=rule(...args);
    if(i===4) {
      // Ring at the instant the rule emits a new ID. Two rules can both
      // finish with one sound when one of them acted on a prediction.
      const played=fn=>{
        let count=0;
        const ticks=[];
        for (const [index,event] of fired.entries()) {
          const total=fn(fired.slice(0,index+1)).length;
          if (total>count) ticks.push(event.at);
          count=total;
        }
        return ticks.length?count+(count===1?" bell":" bells")+" at "+ticks.join(", "):"0 bells";
      };
      return label+" · Your rule "+played(rule)+" · Expected "+played(bells);
    }
    return label+" · Your rule "+result+" · Expected "+expected;
  };
}
