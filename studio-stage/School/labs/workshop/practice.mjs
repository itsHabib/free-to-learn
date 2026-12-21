import { forecast, replay, train, changedMotion, letters, swappedSeals, scoreBatch } from "./model.mjs";
import { inspect, parseCases } from "./decision.mjs";
import { forecastTable, transferDrawing, seal } from "./diagrams.mjs";
import { transfer, freshChecks, mailTrial } from "./prompts.mjs";

const branches = [
  ["current","Height","All six training runs showed 10 cm. Four stayed clear. This model predicts clear for every fresh run."],
  ["direction","Direction","Two of the three falling boards in training touched water. The table predicts a splash for every falling board. See the slow drop in run 3."],
  ["rule","Calculate","Start with 10 cm. Add twice the change per step. A result of zero or less means the board touched the water in time."]
];

function showModel(target,sendMeasure) {
  const buttons = branches.map(([key,label])=>`<button data-predict="${key}">${label}</button>`).join("");
  target.innerHTML = `<h3>A model you can inspect</h3>
    <p>Train two small lookup tables on six practice runs. Height remembers the most common outcome for each height. Direction remembers it for falling and rising boards separately. Freeze those choices before testing four different runs. Compare them with a calculation that assumes steady motion.</p>
    <div class="toggles" role="group" aria-label="Forecast method">${buttons}</div>
    <div class="comparison" aria-live="polite"></div>
    <details><summary>Where did the votes come from?</summary>
      <p>The six practice runs started at ${train.slice(0,-1).map(row=>row.before).join(", ")} and ${train.at(-1).before} cm. All reached 10 cm at the next reading. We used the exact change per step to label each practice run.</p>
      <p>Only the boards starting at 17 and 16 cm touched the water in time. The four runs in the table start at different heights. This tiny sample only tests the rules on these runs.</p>
    </details>`;
  const switches = [...target.querySelectorAll("button")];
  function select([key,,description]) {
    const result = forecast(key);
    sendMeasure(result);
    switches.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.predict===key)));
    target.querySelector(".comparison").innerHTML = `<div>${forecastTable(result)}</div>
      <div class="reason"><strong>${result.solved} of 4 forecasts match.</strong><p>${description}</p></div>`;
  }
  switches.forEach((b,i)=>b.onclick=()=>select(branches[i]));
  select(branches[0]);
}

function runChecker(area) {
  const result = area.querySelector(".check-result");
  try {
    const rows = parseCases(area.querySelector("textarea").value);
    const report = inspect(rows);
    const body = report.groups.map(g => {
      const misses = g.misses.map(i=>i+1);
      const action = g.winners.join(" or ");
      const message = misses.length
        ? "Picking “" + g.action + "” misses " + (misses.length>1?"lines ":"line ") + misses.join(", ") + "."
        : "Every line in this group accepts that choice.";
      return g.view + " → " + action + ". " + message;
    });
    result.textContent = report.solved + " of " + report.total + " possible with these inputs.\n\n" + body.join("\n");
  } catch (error) {
    result.textContent = error.message;
  }
}

let draft;

export function checker(area) {
  area.innerHTML = `<div tabindex="-1" id="own">
    <h2>Check your own rule</h2>
    <p>Try a letter first. For a moon seal that needed desk A, type <code>moon | A</code>. Each line gives what a rule can see, a vertical bar, then the actions that work. Use commas for several acceptable actions. Two identical descriptions must get the same action.</p>
    <p id="scope"><strong>Use independent cases that count equally.</strong> This checker counts matches. Three jobs that accept A can score 3 of 3 even if A has only two slots. Use Replay for shared slots and One question for prices.</p>
    <div class="comparison scratch">
      <div>
        <label for="rows">Visible description | acceptable actions</label>
        <textarea id="rows" rows="5" spellcheck="false" aria-describedby="scope scratch-limit">red | A, B
red | B
blue | B
blue | A</textarea>
        <button class="primary">Check these lines</button>
      </div>
      <div class="reason">
        <p id="scratch-limit"><span id="starter-idea">On the four starter lines, try adding a fact to one blue line. Can a rule now solve all four? </span>The scratchpad is temporary. It stays in this tab.</p>
        <p class="check-result" role="status"></p>
      </div>
    </div>
    <details><summary>Can every pair agree while the group fails?</summary>
      <p>Try these three lines. For each pair, find one shared action. Then check all three lines together. What gets lost if you only inspect pairs?</p>
      <pre>amber | A, B
amber | B, C
amber | A, C</pre>
    </details>
    <details><summary>How the checker works</summary>
      <p>For each visible description, count how many lines accept each action. Keep the action that covers the most lines. If two actions tie, this checker lists both and shows the misses for the first in sorted order.</p>
      <p>Add the best count from every group. No fixed rule using only these descriptions can do better on these lines. New lines may change which action wins. This calculation assumes every line counts equally and one choice cannot change another.</p>
      <p><a href="decision.mjs" download>Download the JavaScript checker</a> or open the <a href="README.md" download>text guide</a>. Both work offline.</p>
    </details>
  </div>`;
  const field = area.querySelector("textarea");
  const starter=field.value;
  if (draft !== undefined) field.value = draft;
  const starterIdea = area.querySelector("#starter-idea");
  starterIdea.hidden = field.value !== starter;
  field.oninput = () => {
    draft = field.value;
    starterIdea.hidden = field.value !== starter;
    area.querySelector(".check-result").textContent = "";
  };
  area.querySelector("button").onclick=()=>runChecker(area);
}

export function practice(unit, area, controls) {
  const {prediction, feedback, goTo, sendMeasure, openChecker} = controls;
  const exercise = transfer[unit];
  area.innerHTML = `<section class="case" tabindex="-1" id="transfer">
    <p class="eyebrow">Try a new case</p>
    <h2>${exercise.title}</h2>
    <p>${exercise.intro}</p>
    <div class="demo">
      <div class="figure">${transferDrawing(unit,exercise.data)}</div>
      <div class="question"></div>
    </div>
    <div id="comparison" tabindex="-1" hidden></div>
    <div id="variant" tabindex="-1"></div>
    <div id="motion-change" tabindex="-1" hidden></div>
    <div id="new-batch" tabindex="-1" hidden></div>
  </section>`;
  const panel = area.querySelector(".question");
  const variant = area.querySelector("#variant");
  const comparison = area.querySelector("#comparison");
  const motion = area.querySelector("#motion-change");
  const batch = area.querySelector("#new-batch");

  function next() {
    const fresh = freshChecks[unit];
    variant.innerHTML = `<div><p class="eyebrow">One more change</p><h3>${fresh.title}</h3>
      <p>${fresh.intro}</p></div><div class="question"></div>`;
    const slot = variant.querySelector(".question");
    const more = unit==="facts";
    const reveal = ()=>{
      motion.hidden = false;
      speedExperiment(motion,openChecker);
    };
    prediction(slot,unit+"-variant",fresh,entry=>{
      const action = more ? {...fresh,action:"Change the speed"} : fresh;
      const mail = unit==="cost";
      const follow = more ? ()=>goTo("motion-change") : mail ? ()=>goTo("new-batch") : openChecker;
      feedback(slot,action,entry,()=>{
        motion.hidden=batch.hidden=true;
        next();
        variant.querySelector("input").focus();
      },follow);
      if (mail) {
        batch.hidden=false;
        if(!batch.firstChild) tryBatch(batch,{prediction,feedback,goTo,openChecker});
      }
      if (more) {
        reveal();
        const link=document.createElement("button");
        link.className="text-link";
        link.textContent="Open the checker";
        link.onclick=openChecker;
        slot.querySelector(".response").append(link);
      }
    },more?()=>{reveal();goTo("motion-change");}:null);
  }
  const target=unit==="cost"?"variant":"comparison";
  function investigate() {
    if (unit === "facts") {
      comparison.hidden = false;
      showModel(comparison,sendMeasure);
    }
    if (unit === "replay") {
      comparison.hidden = false;
      comparison.innerHTML = `<h3>Change one choice at a time</h3>
        <p>Compare your choice with this starting run. We send job 2 to A. Switch to B and check which slot remains for job 3.</p>
        <div class="toggles" role="group" aria-label="Assign job 2"><button>Send to A</button><button>Send to B</button></div>
        <p class="story" aria-live="polite"></p>`;
      const buttons = [...comparison.querySelectorAll("button")];
      function show(pick) {
        buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===pick)));
        const {first, jobs, initial} = exercise.data;
        const run = replay(first + (pick===buttons[0]?"A":"B"), jobs, initial);
        const path = run.steps.map(s=>s.desk ?? "waiting").join(" → ");
        const open = run.steps[2].before;
        comparison.querySelector(".story").textContent =
          path + ". Before job 3, A has " + open.A + " open and B has " + open.B + " open. " +
          (open.A ? "That last job gets the A slot it needs." : "The spare slot at B cannot take job 3.");
        sendMeasure(run);
      }
      buttons.forEach(b=>b.onclick=()=>show(b));
      show(buttons[0]);
    }
    if (!variant.firstChild) next();
  }

  function trial() {
    comparison.hidden = true;
    prediction(panel,unit+"-transfer",exercise,entry=>{
      feedback(panel,exercise,entry,trial,()=>goTo(target));
      if (comparison.hidden) investigate();
    },unit==="cost"?null:()=>{
      if (comparison.hidden) investigate();
      goTo(target);
    });
  }
  trial();
}

function speedExperiment(target,openChecker) {
  target.innerHTML = `<h3>Slow the board down</h3>
    <p>Keep the first two readings at 18 and 10 cm. The lookup tables and calculation have already made their forecasts. Change the motion that follows. Where does the calculation first fail?</p>
    <div class="comparison">
      <div class="motion board"><div id="projection"></div></div>
      <div class="control">
        <label for="step">Change per future step (cm)</label>
        <div class="range">
          <input type="range" id="step" min="-10" max="4" value="-8">
          <output for="step">−8</output>
        </div>
        <div class="story" aria-live="polite"></div>
      </div>
    </div>
    <p>We extend both steps on paper. A gap of zero or less means contact. The alert only gets the first two readings. It never gets to see the slider.</p>
    <button class="text-link">Open the checker</button>`;
  const range = target.querySelector("input");
  const negative = n=>n<0?"−"+Math.abs(n):String(n);
  function update() {
    const step = Number(range.value);
    const {before,now,future,rule,firstContact,height,falling} = changedMotion(step);
    target.querySelector("output").value = negative(step);
    const prediction = value=>value?"splash":"clear";
    const together = falling===rule ? "Direction and Calculate both predict "+prediction(falling)+"." :
      "Direction predicts "+prediction(falling)+". Calculate predicts "+prediction(rule)+".";
    const result = firstContact?"Contact on step "+firstContact+".":"Still clear after two steps.";
    const note = !firstContact?"Even the calculation misses. It assumed the old drop would continue.":
      step===now-before?"The drop continues at the same rate. The calculation matches.":
      "The speed changed. The calculation still got the outcome right this time.";
    const heights = [before,now,...future];
    const description = "Gaps in cm. Before "+before+", now "+now+", then "+future.join(" and ")+". "+result;
    const points = heights.map((n,i)=>[48+i*99,177-n*6.2]);
    const marks = points.map(([x,y],i)=>{
      const fill = i<2?"#95ead3":"#ff956e";
      return '<circle cx="'+x+'" cy="'+y+'" r="6.5" fill="'+fill+'"/>'+
        '<text x="'+x+'" y="'+(y-13)+'" text-anchor="middle">'+negative(heights[i])+'</text>';
    }).join("");
    target.querySelector("#projection").innerHTML = `<svg viewBox="0 0 396 266" role="img" aria-label="${description}">
      <rect x="0" y="177" width="396" height="89" fill="#276361"/>
      <path d="M198 22V246" stroke="#ffffff75" stroke-dasharray="4 5"/>
      <path d="M0 177H396" stroke="#95ead3"/>
      <g fill="#95ead3"><text x="20" y="29">OBSERVED</text><text x="20" y="203">Water</text></g>
      <text x="220" y="29" fill="#ffad87">PROJECTED</text>
      <polyline fill="none" points="${points.slice(0,2).join(" ")}" stroke="#95ead3" stroke-width="3"/>
      <polyline fill="none" points="${points.slice(1).join(" ")}" stroke="#ff956e" stroke-width="3" stroke-dasharray="7 4"/>
      ${marks}
    </svg>`;
    target.querySelector(".story").innerHTML =
      `<p>Height predicts ${prediction(height)}. ${together}</p>
      <p><strong>${result}</strong> ${note}</p>`;
  }
  range.oninput = update;
  target.querySelector("button").onclick = openChecker;
  update();
}

function tryBatch(area, {prediction,feedback,goTo,openChecker}) {
  area.innerHTML = `<div class="comparison"><div>
    <p class="eyebrow">Back at the mailroom</p><h3>${mailTrial.title}</h3>
    <p>${mailTrial.intro}</p></div>
    <div class="question"></div></div>
    <section id="seal-test" tabindex="-1" hidden></section>`;
  const question = area.querySelector(".question");
  const desk = area.querySelector("#seal-test");
  function show() {
    desk.hidden = false;
    if (!desk.firstChild) mailDesk(desk, openChecker);
  }
  function ask() {
    desk.hidden = true;
    prediction(question, "cost-later", mailTrial, entry=>{
      feedback(question, mailTrial, entry, ask, ()=>goTo("seal-test"));
      show();
    }, ()=>{show();goTo("seal-test");});
  }
  ask();
}

function mailDesk(area,openChecker) {
  let seals = [...swappedSeals];
  area.innerHTML = `<h3>Change the next eight letters</h3>
    <p>Press any seal to switch it. The correct desks stay fixed. Compare the machine you sent to work with a rule chosen after seeing all eight answers.</p>
    <div class="mail-head"><span>Seal</span><span>Correct desk</span></div>
    <div class="seal-tray" role="group" aria-label="Change individual seals">
      ${letters.map(()=>'<button type="button"></button>').join("")}
    </div>
    <div class="actions"><button class="quiet" data-reset>Today’s seals</button>
      <button class="quiet" data-original>Yesterday’s seals</button></div>
    <div class="mail-result" aria-live="polite"></div>
    <p>Which rule should go to work tomorrow? You can learn a new rule from these letters. Set that rule aside, then test it on letters you haven’t used yet.</p>
    <button class="text-link" data-counter>Try the match counter on your own rows</button>
    <p class="fine">The counter chooses the most frequent desk after seeing your rows. It remembers your scratch work and omits prices.</p>`;
  area.querySelector("[data-counter]").onclick=openChecker;
  const buttons = [...area.querySelectorAll(".seal-tray button")];
  function update(){
    const result=scoreBatch(seals);
    for(const [i,button] of buttons.entries()) {
      const [s,,desk]=result.batch[i];
      button.innerHTML=`<span>0${i+1}</span>${seal(s)}<span>${s}</span><strong>→ ${desk}</strong>`;
      button.setAttribute("aria-label",`Letter ${i+1}, ${s}, needs desk ${desk}. Switch to ${s==="Sun"?"Moon":"Sun"}`);
    }
    const card=(title,row)=>`<article>
      <h4>${title}</h4>
      <p>${["Sun", "Moon"].map(s=>row.route[s]?s+" → "+row.route[s]:"No "+s.toLowerCase()+" letters").join(" · ")}</p>
      <ol class="routing" aria-label="${title} destinations">
        ${row.destinations.map((d,i)=>{
          const need=result.batch[i][2], hit=d===need;
          return `<li class="${hit?"hit":"miss"}" aria-label="Letter ${i+1} went to ${d}, needed ${need}"><span>${d}</span> ${hit?"✓":"×"}</li>`;
        }).join("")}
      </ol>
      <strong>${row.solved}/8 correct · ${row.cost} credits</strong>
      <p>8 to read the seals + ${row.mistakes} for mistakes</p>
      ${row.ties.length?`<p>Tie for ${row.ties.join(" and ")}. We use A when either choice scores equally.</p>`:""}
    </article>`;
    const {frozen,refit,none,district}=result;
    const same=frozen.solved===refit.solved;
    area.querySelector(".mail-result").innerHTML = `<div class="mail-cards">
      ${card("Yesterday’s rule",frozen)}
      ${card("Chosen after seeing the answers",refit)}
      </div>
      <p>${same?"Both scores match on these letters.":"Choosing after the fact hides "+(frozen.cost-refit.cost)+" credits from the sorter’s bill."} Sending every letter to A would cost ${none.cost} credits. Using yesterday’s district rule would cost ${district.cost}. Both district and desk stayed the same for every letter.</p>`;
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    seals[i]=seals[i]==="Sun"?"Moon":"Sun";
    update();
  });
  area.querySelector("[data-reset]").onclick=()=>{seals=[...swappedSeals];update();};
  area.querySelector("[data-original]").onclick=()=>{seals=letters.map(([s])=>s);update();};
  update();
}
