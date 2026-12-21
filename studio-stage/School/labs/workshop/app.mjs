import { practice, checker } from "./practice.mjs";
import { lessons } from "./prompts.mjs";
import { icon, notesDiagram, letterDiagram, jobsDiagram, pricesDiagram, oldAndNew } from "./diagrams.mjs";
import { observeNotes, fields, letters, quote, replay } from "./model.mjs";
import { openNotebook, describe } from "./notebook.mjs";

const el = id => document.getElementById(id);
const chapterIds = Object.keys(lessons);
const isTerminal = new URLSearchParams(location.search).has("ftl");
const chapter = el("chapter");
const bench = el("bench");
const notebook = el("notebook");
const book = openNotebook(()=>localStorage);
let unit;

function currentUnit() {
  const id = location.hash.slice(1);
  return Object.hasOwn(lessons, id) ? id : "facts";
}

function announce(message) {
  el("notice").textContent = message;
}

function sendMeasure({solved,total,questions}) {
  if (!isTerminal) return;
  const step = chapterIds.indexOf(unit) + 1;
  fetch("/__ftl/measure", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({step,solved,total,questions})
  }).catch(()=>{}); // Local terminal feedback is optional.
}

function readBook() {
  const data = book.snapshot();
  const messages = [];
  if (data.temporary) messages.push("Storage unavailable. New attempts stay in this tab. Download your notebook before leaving.");
  if (data.unreadable.length) messages.push("Some entries cannot be read. The export includes them. Try numbers cover readable entries.");
  const warning = messages.join(" ");
  for (const id of ["save-warning","book-warning"]) {
    el(id).textContent = warning;
    el(id).hidden = !warning;
  }
  return data;
}

function record(entry) {
  const saved = book.save(entry);
  readBook();
  return saved;
}

function showBook() {
  const {rows,unreadable} = readBook();
  const list = el("entries");
  list.textContent = rows.length ? "" : "Check an answer or open a hint to add it here.";
  el("download").disabled = !(rows.length || unreadable.length);
  for (const entry of rows.slice().reverse()) {
    const note = document.createElement("article");
    const tag = document.createElement("strong");
    tag.textContent = describe(entry);
    const question = document.createElement("p");
    question.textContent = [entry.prompt.intro, entry.prompt.question].filter(Boolean).join(" ");
    const detail = document.createElement("p");
    detail.textContent = entry.comment;
    note.append(tag,question);
    if (entry.type === "attempt") {
      const response = document.createElement("b");
      response.textContent = "You chose “" + entry.label + "”";
      note.append(response);
    }
    note.append(detail);
    list.append(note);
  }
  notebook.showModal();
  notebook.scrollTop = 0;
}

function downloadBook() {
  const content = JSON.stringify({version:1, ...readBook()}, null, 2);
  const url = URL.createObjectURL(new Blob([content], {type:"application/json"}));
  const a = document.createElement("a");
  a.href = url;
  a.download = "workshop-notebook.json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function goTo(id) {
  announce("");
  const target = el(id);
  target.focus({preventScroll:true});
  target.scrollIntoView({block:"start"});
}

function promptFor(key, lesson) {
  return {key, edition:1, title:lesson.title, intro:lesson.intro, data:lesson.data,
    question:lesson.question, options:lesson.options};
}

function prediction(area, key, lesson, done, preview) {
  const prompt = promptFor(key, lesson);
  const radios = lesson.options.map((option,i) =>
    `<label><input type="radio" name="pick" value="${i}"><span>${option}</span></label>`).join("");
  const help = lesson.hints
    ? `<button class="quiet" type="button" data-hint>${icon("bulb")}Hint</button>`
    : '<label class="outside"><input type="checkbox" name="outside">I used outside help</label>';
  area.innerHTML = `<form>
    <p class="eyebrow"><span class="dot"></span>${lesson.hints?"Your prediction":"Your answer"}</p>
    <fieldset>
      <legend>${lesson.question}</legend>
      <div class="choices">${radios}</div>
    </fieldset>
    <div class="actions">
      <button class="primary" disabled>Check ${lesson.hints?"prediction":"answer"} ${icon("arrow")}</button>
      ${help}
    </div>
    <div class="hint" hidden></div>
  </form>
  ${preview?'<button class="text-link" data-preview type="button">Explore without answering</button>':""}`;
  const open = area.querySelector("[data-preview]");
  if (open) open.onclick = () => {
    if (!open.dataset.opened) {
      record({type:"resource", prompt, label:"Viewed experiment", showsAnswer:true,
        comment:"Opened the worked experiment before checking an answer."});
      open.dataset.opened = "true";
      open.textContent = "Return to the experiment";
    }
    preview();
  };
  const form = area.querySelector("form");
  const hint = form.querySelector(".hint");
  const hintButton = form.querySelector("[data-hint]");
  const pick = form.elements.pick;
  form.addEventListener("change", () => form.querySelector(".primary").disabled = !pick.value);
  let shown = 0;
  if (hintButton) hintButton.onclick = () => {
    if (shown < 2) {
      const comment = lesson.hints[shown++];
      record({type:"hint", prompt, label:"Hint " + shown, level:shown, comment});
      const paragraph = document.createElement("p");
      paragraph.textContent = comment;
      hint.append(paragraph);
      hint.hidden = false;
      announce(comment);
    } else {
      hint.hidden = !hint.hidden;
    }
    hintButton.textContent = shown < 2 ? "Next hint" : (hint.hidden ? "Show hints" : "Hide hints");
    if (!hint.hidden) hint.scrollIntoView({block:"nearest"});
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!pick.value) return;
    announce("");
    const choice = Number(pick.value);
    const right = choice === lesson.correct;
    const comment = lesson.answer + " " + lesson.feedback[choice] + " " + lesson.why;
    const outsideHelp = form.elements.outside?.checked;
    done(record({type:"attempt", prompt, choice, label:lesson.options[choice], right, comment, outsideHelp}));
  });
}

function feedback(area, lesson, entry, retry, explore) {
  const {right,choice,prompt} = entry;
  const extra = lesson.hints ? '<button class="text-link" data-example>Try a worked example</button>' :
    (!right ? '<button class="text-link" data-review>Review the rule</button>' : "");
  area.innerHTML = `<div class="response" tabindex="-1">
    <p class="eyebrow ${right?"":"revise"}">${icon(right?"check":"cross")}${right?"Correct":"Review your choice"} · ${lesson.options[choice]}</p>
    <h2>${lesson.answer}</h2>
    <p>${lesson.feedback[choice]} ${lesson.why}</p>
    <div class="actions">
      <button class="primary">${lesson.action} ${icon("down")}</button>
      <button class="quiet">${icon("retry")}Retry</button>
    </div>
    ${extra}
    <div class="hint" hidden></div>
  </div>`;
  area.querySelector(".quiet").onclick = () => {
    retry();
    area.querySelector("input")?.focus();
  };
  area.querySelector(".primary").onclick = explore;
  const example = area.querySelector("[data-example]");
  if (example) example.onclick = () => {
    const hint = area.querySelector(".hint");
    if (!hint.textContent) {
      const comment = lesson.hints[2];
      record({type:"hint", prompt, label:"Worked example", level:3, comment});
      hint.textContent = comment;
      announce(comment);
    }
    hint.hidden = !hint.hidden;
    example.textContent = hint.hidden ? "Try a worked example" : "Hide worked example";
  };
  const review = area.querySelector("[data-review]");
  if (review) review.onclick = () => goTo("principle");
  area.querySelector(".response").focus({preventScroll:true});
  const rect = area.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight) area.scrollIntoView({block:"start"});
}

function opening() {
  announce("");
  const lesson = lessons[unit];
  el("practice").replaceChildren();
  el("tools").replaceChildren();
  const diagram = { facts:()=>notesDiagram(observeNotes("counts"), false), cost:letterDiagram, replay:()=>jobsDiagram(null) };
  bench.innerHTML = `<div class="hero-figure">${diagram[unit]()}</div><div class="question"></div>`;
  const question = bench.querySelector(".question");
  prediction(question,unit,lesson,entry => {
    if (unit === "facts") bench.querySelector(".hero-figure").innerHTML = notesDiagram(observeNotes("counts"),true);
    if (unit === "replay") bench.querySelector(".hero-figure").innerHTML = jobsDiagram(replay("A"),3);
    feedback(question,lesson,entry,()=>{ opening(); bench.querySelector("input").focus(); },()=>goTo("experiment"));
    if (!el("experiment")) experiment();
  },()=>{
    if (!el("experiment")) experiment();
    goTo("experiment");
  });
}

const notes = {
  history:"Three different orders give three separate records. The last letter identifies the recipient for each one.",
  last:"Notes 1 and 2 now look identical. That is harmless. A edited both of them last.",
  counts:"All three now look identical. The same totals go with two different recipients. A is the better guess on these three notes.",
  first:"The first editor separates note 2, but notes 1 and 3 both begin with A and end differently. On this tie the sender chooses A.",
  ask:"Count the edits as before. Ask the app who edited last on each alert. That adds one question per note.",
  action:"The app can notify the last editor itself. The sender gives it the same instruction three times. The app still has the full history."
};

function notesExperiment(area) {
  const choices = Object.entries(fields).map(([key,label])=>
    `<button data-stage="${key}" aria-pressed="false">${label}</button>`).join("");
  area.innerHTML = `<h2>Which change loses a reply?</h2>
    <p>Start with Edit order. Then choose Totals + last and Totals only. Watch which notes merge. The app still has the full order. Delegate lets it send the reply. Which changes recover the missing reply?</p>
    <div class="toggles summaries" role="group" aria-label="Summary and repairs">${choices}</div>
    <div class="demo"><div class="figure"></div>
      <div class="story" aria-live="polite"></div>
    </div>`;
  const buttons = [...area.querySelectorAll("button")];
  function show(stage) {
    const result = observeNotes(stage);
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.stage===stage)));
    area.querySelector(".figure").innerHTML = notesDiagram(result,true);
    area.querySelector(".story").innerHTML = `<p class="eyebrow">${fields[stage]}</p>
      <h3>${result.groups.length} distinct ${result.groups.length===1?"input":"inputs"}</h3>
      <p>${notes[stage]}</p>
      <p class="stat">${result.solved}/3 delivered · ${result.questions} ${result.questions===1?"question":"questions"} per note</p>`;
    sendMeasure(result);
  }
  buttons.forEach(b=>b.onclick=()=>show(b.dataset.stage));
  show("counts");
}

function experiment() {
  el("practice").innerHTML = '<div id="experiment" tabindex="-1"></div>';
  const area = el("experiment");
  const lab = {facts: notesExperiment, cost: costExperiment, replay: replayExperiment};
  lab[unit](area);
  const lesson = lessons[unit];
  const takeaway = document.createElement("div");
  takeaway.id = "principle";
  takeaway.tabIndex = -1;
  takeaway.innerHTML = `<p>${lesson.principle}</p>
    <details><summary>What does this prove?</summary><p>${lesson.detail}</p><p>${lesson.limit}</p></details>`;
  area.append(takeaway);
  practice(unit,el("tools"),{prediction, feedback, goTo, sendMeasure, openChecker});
}

function openChecker() {
  const scratch = el("checker");
  scratch.hidden = false;
  if (!scratch.firstChild) checker(scratch);
  goTo("own");
}

function materials(lesson) {
  const descriptions = {
    facts:"Which edit do you need to remember? Try the same question with a rider instead of a note. Can two readings tell you whether the board will touch the water?",
    cost:"Price an extra question. Find the two ties, then try the same mail rule on a batch with different seals.",
    replay:"Trace the available slots after each choice. Find a case where the first job finishes early and changes the last decision."
  };
  const guide = el("guide");
  guide.href = "guides/"+unit+".html";
  guide.onclick = () => record({type:"resource", prompt:promptFor(unit,lesson),
    label:"Opened the illustrated guide", showsAnswer:false,
    comment:"The guide includes optional worked examples. Opening it does not record an answer."});
  el("guide-description").textContent = descriptions[unit];
  el("checker").hidden = true;
}

function enter(move = true) {
  announce("");
  unit = currentUnit();
  const lesson = lessons[unit];
  const i = chapterIds.indexOf(unit);
  document.querySelectorAll("nav a").forEach((link,n) => {
    if (i===n) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });
  document.title = lesson.title + " · Specialist Workshop";
  chapter.innerHTML = `<div class="intro">
    <div class="counter">Lesson 0${i+1} / 03</div>
    <h1>${lesson.title}</h1>
    <p>${lesson.intro}</p>
  </div>`;
  const next = chapterIds[(i+1)%chapterIds.length];
  el("next").href = "#" + next;
  el("next").innerHTML = (i===2?"Start again":"Next") + " · " + lessons[next].title + " " + icon("arrow");
  materials(lesson);
  opening();
  if (move) { scrollTo(0,0); chapter.focus({preventScroll:true}); }
}
document.querySelector(".skip").onclick = event => {
  event.preventDefault();
  goTo("chapter");
};
const params = new URLSearchParams(location.search);
const source = params.get("lesson");
const fromLesson = /^(?:[1-9]|1[0-7])$/.test(source);
if ((fromLesson || params.get("from")==="reader") && /\/inspector\/(?:index\.html)?$/.test(location.pathname)) {
  const back = el("reader");
  back.href = "../public/index.html#" + (fromLesson ? "lesson-"+source : "field-guides");
  back.textContent = fromLesson ? "← Return to lesson "+source : "← Return to the course reader";
  back.hidden = false;
}
el("own-rule").onclick = openChecker;
el("book").onclick = showBook;
el("close").onclick = ()=>notebook.close();
el("download").onclick = downloadBook;
window.addEventListener("hashchange",()=>enter());
enter(false);
readBook();

function costExperiment(area) {
  area.innerHTML = `<h2>When does the extra check pay?</h2>
    <p>Keep the same eight letters. Move the price of a wrong delivery. Look for two points where different checks tie.</p>
    <div class="demo">
      <div class="figure"></div>
      <div class="control">
        <label for="cost-control">Credits per mistake</label>
        <div class="range">
          <input id="cost-control" type="range" min="1" max="12" value="5">
          <output for="cost-control">5</output>
        </div>
        <div class="story" aria-live="polite"></div>
      </div>
    </div>`;
  const slider = el("cost-control");
  function update() {
    const cost = Number(slider.value);
    const offers = quote(letters,cost);
    const lowest = Math.min(...offers.map(o=>o.cost));
    const winners = offers.filter(o=>o.cost===lowest);
    area.querySelector("output").value = cost;
    area.querySelector(".figure").innerHTML = pricesDiagram(offers,cost);
    let explanation = "Skipping the check leaves three mistakes. Reducing that to one saves less than eight seals cost.";
    if (cost === 4) explanation = "Two fewer mistakes cover the price of eight seal readings exactly. Either plan costs 12 credits.";
    if (cost > 4) explanation = "Reading seals cuts the number of mistakes from three to one. Districts would catch the last miss, but cost another 8 credits.";
    if (cost === 8) explanation = "The final mistake costs exactly as much as upgrading all eight checks. The seal and district tie at 16 credits.";
    if (cost > 8) explanation = "The one remaining mistake with a seal costs more than upgrading all eight checks. Reading each district now pays.";
    const result = winners.length>1 ? "A tie at "+lowest : winners[0].name+" costs least";
    area.querySelector(".story").innerHTML = `<h3>${result}</h3><p>${explanation}</p>
      <p class="stat">Cheapest total · ${lowest} credits</p>`;
    sendMeasure(winners[0]);
  }
  slider.oninput = update;
  update();
}

function replayExperiment(area) {
  area.innerHTML = `<h2>When does the record go stale?</h2>
    <p>The replay opens after job 3. Choose Start and step through both days. How many slots does A have left before job 3? Change the first desk back to B.</p>
    <div class="split-controls">
      <div class="toggles" role="group" aria-label="Today’s first desk">
        <button data-desk="A" aria-pressed="true">Start at A</button>
        <button data-desk="B" aria-pressed="false">Start at B</button>
      </div>
      <div class="toggles" role="group" aria-label="Replay through job">
        <button data-tick="0">Start</button><button data-tick="1">Job 1</button><button data-tick="2">Job 2</button><button data-tick="3">Job 3</button>
      </div>
    </div>
    <p class="story" aria-live="polite"></p>
    <div class="figure"></div>`;
  let first = "A";
  let tick = 3;
  const original = replay("B");
  const picks = [...area.querySelectorAll("[data-desk]")];
  const ticks = [...area.querySelectorAll("[data-tick]")];
  function update() {
    const current = replay(first);
    picks.forEach(b=>b.setAttribute("aria-pressed",String(first===b.dataset.desk)));
    ticks.forEach(b=>b.setAttribute("aria-pressed",String(tick===Number(b.dataset.tick))));
    area.querySelector(".figure").innerHTML = oldAndNew(original,current,tick);
    const captions = [
      "Both days start with two A slots and one B slot.",
      "The records already differ. Reusing yesterday’s count would give A two open slots today. It only has one.",
      "Both days give job 2 to A. Yesterday A still had one slot. Today it has none.",
      "Job 3 needs A. It starts yesterday and waits today. Only a fresh count catches the difference."
    ];
    const same = "Both days follow the same choices. A can take both jobs that need it.";
    area.querySelector(".story").textContent = first==="B" && tick ? same : captions[tick];
    sendMeasure(current);
  }
  picks.forEach(b=>b.onclick=()=>{first=b.dataset.desk;update();});
  ticks.forEach(b=>b.onclick=()=>{tick=Number(b.dataset.tick);update();});
  update();
}
