import {tasks} from "../starter/cases.mjs";

// A small set of editable code fragments. Only these functions run in the browser.
// Exported source can be edited freely in the local starter.
export const controls=[
  [["Position before the cap","previous + burst","4 + burst","previous + 4 + burst"],
   ["Return value","next","Math.min(1800, next)"]],
  [["Update wait ends at","row.drawn","row.received","row.tick"],
   ["Frame wait ends at","row.received","row.drawn + 1","row.drawn"]],
  [["Give A the win if","a > b","a < b"],
   ["If the ticks match, return",'"A"','"B"','"tie"']],
  [["Keep a saved tick when","t <= bad","t < bad","t >= bad"],
   ["Use which eligible save?","First","Last"]],
  [["Before recording an ID","Accept every message","Require confirmation"],
   ["Keep confirmed IDs in","Array","Set"]],
  [["Use a row when","row.received <= now","row.drawn <= now","row.drawn < now"],
   ["Update the visible tick","row.tick","Math.max(source, row.tick)"]]
];

export function build(i,settings) {
  const [a,b]=settings;
  const [one,two]=controls[i];
  if(![a,b].every(n=>Number.isInteger(n)&&n>=0) || a>=one.length-1 || b>=two.length-1) throw Error("Choose one option in each field.");
  const x=one[a+1], y=two[b+1];
  const task=tasks[i];
  const program=(lines,run)=>({
    code:"export function "+task.name+"("+task.args+") {\n  "+lines.join("\n  ")+"\n}",run
  });
  if (i===0) return program([
    "const next = "+x+";","return "+y+";"
  ],(previous,burst)=>{
    const next=[previous+burst,4+burst,previous+4+burst][a];
    return b?Math.min(1800,next):next;
  });
  if (i===1) return program([
    'if (now < row.tick) return "early";',
    'if (now < '+x+') return "update";',
    'if (now < '+y+') return "frame";',
    'return "shown";'
  ],(row,now)=>{
    if (now<row.tick) return "early";
    if (now<[row.drawn,row.received,row.tick][a]) return "update";
    return now<[row.received,row.drawn+1,row.drawn][b]?"frame":"shown";
  });
  if (i===2) return program([
    "if (a === b) return "+y+";",'return '+x+' ? "A" : "B";'
  ],(left,right)=>{
    if(left===right)return ["A","B","tie"][b];
    const win=a?left<right:left>right;
    return win?"A":"B";
  });
  if (i===3) return program([
    "const clean = ticks.filter(t => "+x+");","return clean.at("+(b?-1:0)+") ?? null;"
  ],(ticks,bad)=>{
    const clean=ticks.filter(t=>[t<=bad,t<bad,t>=bad][a]);
    return clean.at(b?-1:0)??null;
  });
  if (i===4) return program([
    b?"const ids = new Set();":"const ids = [];","for (const event of events) {",
    ...(a?["  if (!event.confirmed) continue;"]:[]),
    b?"  ids.add(event.id);":"  ids.push(event.id);","}","return [...ids];"
  ],events=>{
    const ids=events.filter(e=>!a||e.confirmed).map(e=>e.id);
    return b?[...new Set(ids)]:ids;
  });
  return program([
    "let source = 0;","for (const row of rows) {","  if ("+x+") {",
    "    source = "+y+";","  }","}","return source;"
  ],(rows,now)=>{
    let source=0;
    for (const row of rows) {
      if ([row.received<=now,row.drawn<=now,row.drawn<now][a]) source=b?Math.max(source,row.tick):row.tick;
    }
    return source;
  });
}

export function exportRules(settings) {
  const intro="// Replay Booth · edit these six rules, then run node starter/check.mjs 1\n";
  return intro + tasks.map((_,i)=>build(i,settings[i] ?? [0,0]).code).join("\n\n")+"\n";
}
