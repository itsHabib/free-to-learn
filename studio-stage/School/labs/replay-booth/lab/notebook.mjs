import {$,modal,download} from "./ui.mjs";
import {exportRules} from "./builders.mjs";

const prefix="ftl.replay-booth.v1.";
const kinds=["prediction","build","hint","apply","project"];

function valid(e) {
  if(!e || e.edition!==1 || !kinds.includes(e.kind)) return false;
  if(!Number.isInteger(e.lesson) || e.lesson<1 || e.lesson>6) return false;
  if(typeof e.id!=="string" || typeof e.prompt?.ask!=="string" || typeof e.result!=="string" ||
    !Number.isInteger(e.sequence) || !Array.isArray(e.hints)) return false;
  if(e.kind==="hint") return [1,2,3].includes(e.level);
  if(typeof e.ok!=="boolean" || typeof e.answer!=="string" || !Number.isInteger(e.attempt)) return false;
  if(e.kind==="build") {
    if(!Array.isArray(e.setting) || typeof e.code!=="string") return false;
    try {exportRules({[e.lesson-1]:e.setting});} catch {return false;}
  }
  return true;
}

function read(store) {
  const events=[],unreadable=[];
  for(let i=0;i<store.length;i++) {
    const key=store.key(i);
    if(!key?.startsWith(prefix)) continue;
    const bytes=store.getItem(key);
    try {
      const row=JSON.parse(bytes);
      if(!valid(row)) throw Error("Incomplete entry.");
      events.push(row);
    } catch {
      unreadable.push({key,bytes});
    }
  }
  events.sort((a,b)=>a.sequence-b.sequence || a.id.localeCompare(b.id));
  return {events,unreadable};
}

export function ledger(openStore) {
  let saved={events:[],unreadable:[]},temporary=false;
  function snapshot() {
    if(temporary) return {...saved,temporary};
    try {
      saved=read(openStore());
      return {...saved,temporary};
    } catch {
      return {...saved,temporary,blocked:true};
    }
  }

  function submit(data) {
    const {events,blocked}=snapshot();
    if(blocked) throw Error("No access to local storage.");
    const previous=events.filter(e=>e.lesson===data.lesson);
    const samePrompt=previous.filter(e=>e.kind===data.kind && e.prompt.ask===data.prompt.ask);
    const date=new Date().toISOString();
    const id=date+"-"+Math.random().toString(36).slice(2);
    const entry={
      ...data,date,id,edition:1,temporary,sequence:(events.at(-1)?.sequence??0)+1,
      attempt:data.kind==="hint"?null:samePrompt.length+1,
      hints:previous.filter(e=>e.kind==="hint").map(e=>({id:e.id,level:e.level})),
      earlier:samePrompt.map(e=>e.id),sawFeedback:samePrompt.length>0
    };
    if(!valid(entry)) throw Error("Incomplete record.");
    const bytes=JSON.stringify(entry);
    if(!temporary) {
      const store=openStore(),key=prefix+id;
      if(store.getItem(key)!==null) throw Error("Save conflict.");
      store.setItem(key,bytes);
      if(store.getItem(key)!==bytes) throw Error("Unverified write.");
    }
    const result=JSON.parse(bytes);
    events.push(result);
    return result;
  }

  function tabOnly() {
    snapshot();
    temporary=true;
  }
  return {snapshot,submit,tabOnly};
}

export const book=ledger(()=>localStorage);

export function settings(events) {
  const choices=[];
  for(const e of events) if(e.kind==="build") choices[e.lesson-1]=[...e.setting];
  return choices;
}

function describe(entry) {
  const row=document.createElement("article");
  const title=document.createElement("strong");
  const head="Lesson "+entry.lesson+" · "+entry.kind;
  title.textContent=entry.kind==="hint"?head+" "+entry.level:head+" · try "+entry.attempt+" · "+(entry.ok?"correct":"review");
  row.append(title);
  const pieces=[entry.prompt.ask,entry.answer,entry.result];
  if(entry.hints.length && entry.kind!=="hint") pieces.push("Earlier hints in this lesson · "+entry.hints.map(h=>h.level).join(", "));
  if(entry.help) pieces.push("Used outside help.");
  if(entry.sawFeedback && entry.kind!=="hint") pieces.push("After earlier feedback on this question.");
  for(const text of pieces.filter(Boolean)) {
    const p=document.createElement("p");
    p.textContent=text; row.append(p);
  }
  if(entry.code) {
    const pre=document.createElement("pre");
    pre.textContent=entry.code; row.append(pre);
  }
  return row;
}

export function notebook() {
  const data=book.snapshot();
  const node=modal("Race notebook",`<p>This browser keeps each submission, any hints and earlier tries for this address. Download a copy before changing addresses or clearing site data.</p>
    <p id="book-warning"></p>
    <div class="options">
      <button class="primary" id="export-book">Save notebook</button>
      <button id="export-code">Save my rules</button>
    </div>
    <p id="progress"></p>
    <div id="records"></div>`);
  const warnings=[];
  if(data.blocked) warnings.push("Storage is blocked. Only entries already open in this tab are available.");
  if(data.temporary) warnings.push("New attempts are temporary. Save before leaving this tab.");
  if(data.unreadable.length) warnings.push("Some entries cannot be read. They are preserved in the download.");
  $("book-warning").textContent=warnings.join(" ");
  $("export-book").disabled=!(data.events.length || data.unreadable.length);
  $("export-book").onclick=()=>download("replay-notebook.json",JSON.stringify({edition:1,...data},null,2));
  $("export-code").onclick=()=>download("rules.mjs",exportRules(settings(data.events)),"text/javascript");
  const count=settings(data.events).filter(Boolean).length;
  $("progress").textContent=count+" of 6 rules tried. Your rules file uses the last submitted edit for each task, with starter code for the rest.";
  if(!data.events.length) $("records").textContent="Choose Lessons to try your first rule.";
  for(const item of data.events.slice().reverse()) $("records").append(describe(item));
  return node;
}
