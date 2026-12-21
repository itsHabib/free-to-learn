"use strict"

;(() => {
  const {lights, sound, ask, opening, fit, words, predict, rule, score, usual, swapped, guest} = Theatre
  const byId = id => document.getElementById(id)
  const page = byId("page")
  const stage = byId("stage").innerHTML
  const version = "comet-1"
  const attempts = []
  const exposures = new Set()
  const plan = {keepDays: true, minimum: 2}
  let active = "repair"
  let revising = ""
  let repaired = false
  let openRow = 0
  let trialBatch = "swapped"
  let planCheck = null
  let frozen = null

  function number(value) {
    if (value < .005 || value >= 1e6) return value.toExponential(2)
    const rounded = Number(value.toFixed(2))
    if ([1, 2, 4, 8].includes(rounded) && Math.abs(rounded - value) > 1e-12)
      return String(Number(value.toPrecision(6)))
    return String(rounded)
  }

  function message(text) {
    byId("notice").textContent = text
  }

  function focus(id) {
    const element = byId(id)
    element.focus({preventScroll: true})
    const box = element.getBoundingClientRect()
    if (box.top < 0 || box.bottom > window.innerHeight)
      element.scrollIntoView({block: "nearest"})
  }

  function setPage(title, intro, content) {
    page.innerHTML = '<div class="opening"><div class="eyebrow">Advanced · A tiny text model</div>' +
      '<h1 tabindex="-1" id="heading">' + title + '</h1><p>' + intro + '</p></div>' + content
  }

  function proceed(link, text) {
    return '<a class="primary next" href="#' + link + '">' + text + ' →</a>'
  }

  function remember(entry) {
    attempts.push({version, sequence: attempts.length + 1, ...entry})
    byId("attempt-count").textContent = attempts.filter(row => row.type !== "preview").length
  }

  function prior(id) {
    return attempts.filter(row => row.id === id)
  }

  function earlierViews() {
    const current = "Visited " + document.querySelector("nav a[aria-current]").textContent
    return [...exposures].filter(item => item !== current)
  }

  const questions = {
    repair: {
      prompt: "Which crew will the program call?",
      premise: "The new note says “Moon lamp out.” Its only matching old note says “Moon lamp cracked” and carries the label Sound.",
      options: [lights, sound],
      answer: sound,
      misses: ["Lights can fix the lamp. The program only has the old label to go on."],
      reason: "The program calls Sound. It found both “moon” and “lamp” under Sound. It skipped “out” because that word never appeared.",
    },
    repeat: {
      prompt: "Would “lamp lamp” reach Lights?",
      premise: "In the corrected archive “lamp” gives Lights a 2× lead. Here the program needs at least 4× to call a crew. It counts every copy.",
      options: ["Yes, call Lights", "No, ask me"],
      answer: "Yes, call Lights",
      misses: ["", "A single “lamp” falls short. The program counts the second one too."],
      reason: "It calls Lights. Two copies give 2 × 2 = 4. Repeating a word can raise the score even if the writer adds no new fact.",
    },
    swap: {
      prompt: "Which will make more wrong calls?",
      premise: "Take the same eight notes and swap Monday with Friday. Keep the right crews and the 2× minimum lead fixed.",
      options: ["Word model", "Keyword rule", "Same number"],
      answer: "Word model",
      misses: ["", "The rule never looks at a weekday. Swapping the days cannot change its calls.", "The notes still need the same crews, but the word model counts the new day."],
      reason: "The word model makes six wrong calls and asks twice. The rule still makes zero wrong calls and asks four times. A weekday can outweigh the name of the equipment.",
    },
    order: {
      prompt: "Which change gets both notes to the right crew without asking?",
      premise: "“Mic before lamp” needs Sound first. “Lamp before mic” needs Lights first.",
      options: ["Count each word twice", "Keep the word just before “before”", "Train on both notes again"],
      answer: "Keep the word just before “before”",
      misses: ["Doubling every count leaves both inputs identical.", "", "Training on both adds one copy of each word to each crew. The two notes still look alike to a counter."],
      reason: "Keep the word just before “before”. That gives mic for Sound in one note and lamp for Lights in the other. A fixed choice from the same word counts would miss at least one.",
    },
    change: {
      prompt: "How many calls will that rule get right?",
      premise: "A visitor writes “Beam after speaker” and “Speaker after beam”. Try the rule that always calls the first piece of equipment named.",
      options: ["Neither", "One", "Both"],
      answer: "Neither",
      misses: ["", "Check both notes. In each one the word “after” sends the second crew first.", "A beam needs Lights and a speaker needs Sound. The word “after” reverses the order of both calls."],
      reason: "Neither. “Beam after speaker” needs Sound first. “Speaker after beam” needs Lights first. For these two patterns, read the word before “before” or the word after “after”. Ask about other forms.",
    },
  }

  function quiz(id, {preview = false, premise = true} = {}) {
    const q = questions[id]
    const last = prior(id).at(-1)
    if (last && revising !== id) {
      const answer = `<div id="answer-${id}" tabindex="-1">
        ${premise ? '<p>' + q.premise + '</p>' : ''}
        <p class="asked">${q.prompt}</p>
        <div class="response ${last.correct === false ? "miss" : ""}">
          <div class="eyebrow">${last.type === "preview" ? "Worked example" : (last.correct ? "Correct" : "Incorrect") + " · " + last.choice}</div>
          <p>${last.feedback}</p>
          <button class="subtle" data-revise="${id}">${last.type === "preview" ? "Try the question" : "Revise answer"}</button>
        </div>
      </div>`
      if (id === "repair" && repaired)
        return `<details><summary>Prediction before the repair</summary>${answer}</details>`
      return answer
    }
    return `<div class="quiz" data-quiz="${id}">
      ${premise ? '<p>' + q.premise + '</p>' : ''}
      <fieldset><legend tabindex="-1" id="prompt-${id}">${q.prompt}</legend>
        <div class="choices">${q.options.map((option, index) => `
          <label><input type="radio" name="${id}" value="${index}"><span>${option}</span></label>`).join("")}</div>
      </fieldset>
      <div class="actions">
        <button class="primary" disabled data-answer="${id}">Check prediction</button>
        ${preview ? '<button class="subtle" data-preview="' + id + '">Explore without answering</button>' : ''}
      </div>
    </div>`
  }

  function answer(id, preview) {
    const q = questions[id]
    const radio = page.querySelector(`input[name="${id}"]:checked`)
    if (!radio && !preview) return
    const choice = preview ? null : q.options[radio.value]
    const correct = preview ? null : choice === q.answer
    const previous = prior(id)
    const help = earlierViews()
    if (previous.length) help.push("Earlier feedback shown")
    const feedback = correct === false ? q.misses[radio.value] + " " + q.reason : q.reason
    remember({
      type: preview ? "preview" : previous.some(a => a.choice) ? "revision" : "prediction",
      id, prompt: q.prompt, premise: q.premise, options: q.options,
      choice, answer: q.answer, correct, feedback, help,
    })
    if (id === "repair") repaired = false
    revising = ""
    renderers[active]()
    focus("answer-" + id)
    message(feedback)
  }

  function crew(name) {
    return `<strong class="crew ${name.toLowerCase()}">${name}</strong>`
  }

  function archive(model) {
    return `<details class="archive"><summary>Read the 12 training notes</summary>
      <p>Each row pairs an old note with a crew. That crew name is the label the program learns from.</p>
      <table><thead><tr><th scope="col">Old note</th><th scope="col">Label</th></tr></thead>
        <tbody>${model.training.map(([note, label]) =>
          `<tr><th scope="row">${note}</th><td>${crew(label)}</td></tr>`).join("")}</tbody></table>
    </details>`
  }

  function leadText(result) {
    if (result.winner === ask) return "The crews tie"
    return result.winner + " leads by " + number(result.lead) + "×"
  }

  function why(result) {
    if (!result.clues.some(clue => !clue.ignored)) return "No word matched, so the program asks you."
    if (result.winner === ask) return "The crews tie, so the program asks you."
    const lead = leadText(result)
    if (result.crew === ask) return lead + ". Below " + result.minimum + "× the program asks you."
    return lead + ". The program calls " + result.crew + "."
  }

  function clueRow(clue) {
    // All tokens come from words(), which returns only lowercase letters a to z.
    const label = '<th scope="row">' + clue.word + '</th>'
    if (clue.ignored) {
      const reason = clue.day ? "Day removed" : "New word, skipped"
      return '<tr>' + label + '<td colspan="3" class="muted">' + reason + '</td></tr>'
    }
    const name = clue.factor === 1 ? "Tie" : clue.factor > 1 ? lights : sound
    return `<tr>${label}<td>${clue.left}</td><td>${clue.right}</td>
      <td>${name === "Tie" ? name : number(Math.max(clue.factor, 1 / clue.factor)) + "× " + name}</td></tr>`
  }

  function wordCalculation(clue) {
    const left = "(" + (clue.left + 1) + "/" + clue.leftTotal + ")"
    const right = "(" + (clue.right + 1) + "/" + clue.rightTotal + ")"
    const stronger = clue.factor >= 1 ? left + " ÷ " + right : right + " ÷ " + left
    const lead = Math.max(clue.factor, 1 / clue.factor)
    const equals = Number(number(lead)) === lead ? "=" : "≈"
    const winner = clue.factor === 1 ? "a tie" : number(lead) + "× for " + (clue.factor > 1 ? lights : sound)
    return `<p class="formula">${stronger} ${equals} ${winner}</p>`
  }

  function moonShares(model, clue) {
    const row = (crew, count, total) => `<div class="bar-row">
      <span>${crew}</span>
      <span class="blocks" aria-hidden="true">${"<i></i>".repeat(count)}<i class="added"></i></span>
      <b>${count + 1} of ${total}</b>
    </div>`
    return `<figure class="share">
      <h3>Copies of “moon”</h3>
      ${row(lights, clue.left, clue.leftTotal)}
      ${row(sound, clue.right, clue.rightTotal)}
      <figcaption>The solid square is the real copy. Each dashed square adds one pretend copy. Lights has ${model.totals.Lights} + ${model.size} words and Sound has ${model.totals.Sound} + ${model.size}.</figcaption>
      ${wordCalculation(clue)}
    </figure>`
  }

  function math(model, result) {
    const known = result.clues.filter(clue => !clue.ignored)
    if (!known.length) return ""
    const first = known[0]
    const factors = known.map(clue => number(clue.factor)).join(" × ")
    const formula = `(${first.left + 1}/${first.leftTotal}) ÷ (${first.right + 1}/${first.rightTotal})`
    const exact = value => Number(number(value)) === value
    const exactProduct = known.every(clue => exact(clue.factor)) && exact(result.odds)
    const direction = result.winner === sound ? "For a result below 1, divide 1 by the result to get Sound’s lead." :
      result.winner === lights ? "Above 1, this gives the lead for Lights." : "A result of 1 means a tie."
    return `<details class="arithmetic">
      <summary>Work out the lead</summary>
      <p>Start the crews even. Count repeated words each time. A word missing from one crew could still occur there, so add one pretend copy of each known word to each crew.</p>
      <p>Lights has ${model.totals.Lights} words and Sound has ${model.totals.Sound}. Each gets ${model.size} extra copies, one per distinct word. To combine words, always put Lights on top. For <b>${first.word}</b>, divide its share at Lights by its share at Sound.</p>
      <p class="formula">${formula} ${exact(first.factor) ? "=" : "≈"} ${number(first.factor)}</p>
      <p>Multiply these values for all the words that count. ${direction} The display rounds most values to two decimal places. The comparison uses the full values.</p>
      <p class="formula">${factors} ${exactProduct ? "=" : "≈"} ${number(result.odds)}</p>
      <p>This method is called <b>multinomial naive Bayes</b>. Each word contributes separately. A lead of 4× describes this model’s comparison. To find out how often it is right, check new notes.</p>
    </details>`
  }

  function evidence(model, result) {
    return `<div class="evidence">
      <table class="counts">
        <caption>Word counts in training</caption>
        <thead><tr><th scope="col">Word</th><th scope="col">Lights</th><th scope="col">Sound</th><th scope="col">Favors</th></tr></thead>
        <tbody>${result.clues.map(clueRow).join("")}</tbody>
      </table>
      <p class="result-line">${why(result)}</p>
      ${math(model, result)}
    </div>`
  }

  function theatre(result, known) {
    const caption = !known ? "The moon lamp is dark" :
      repaired ? "Lights gets the call and the lamp shines" : "Sound gets the call and the lamp stays dark"
    return `<figure class="theatre ${known && result.crew === lights ? "shining" : ""}">
      ${stage}
      <figcaption>
        <div class="ticket"><span class="eyebrow">New note</span><strong>${opening}</strong></div>
        <div class="lamp-status">${caption}.</div>
      </figcaption>
    </figure>`
  }

  function repair() {
    const known = prior("repair").length > 0
    const model = fit({repair: repaired})
    const result = predict(model, opening)
    const reviewed = known && revising !== "repair"
    const controls = `<div class="control">
      <div class="eyebrow">Comet Theatre · Old note</div>
      <div class="old-note">Moon lamp cracked ${crew(reviewed && repaired ? lights : sound)}</div>
      ${reviewed ? "" : '<p>Only this old note shares words with the new one. Here the program follows the crew name on the old note.</p>'}
      ${quiz("repair", {preview: true, premise: false})}
      ${reviewed ? `<button class="primary" id="correct">${repaired ? "Restore the old label" : "Change the label to Lights"}</button>
        <p id="repair-status">${repaired ? "The program counted the notes again. All three words moved from Sound to Lights. The new note now reaches the right crew." : "The repair log says Lights fixed the lamp. Use that fact to correct the crew name on the old note."}</p>` : ""}
      ${archive(reviewed ? model : fit({repair: false}))}
    </div>`
    const detail = reviewed ? `<section class="pair ruled" aria-labelledby="words-title">
      <div>
        <div class="eyebrow">${repaired ? "Corrected label" : "Original label"}</div>
        <h2 id="words-title">How much does “moon” count?</h2>
        <p>This text specialist has one job, choosing who gets a note. It trains by counting words under each crew’s name. A word one crew has never seen might still turn up there.</p>
        <p>Give each crew one pretend copy of each of the ${model.size} different words. Divide the larger share of “moon” by the smaller one.</p>
        ${moonShares(model, result.clues[0])}
      </div>
      <div>
        <h3>Combine the clues</h3>
        <p>The table shows real counts. Each word’s lead includes the extra copies. Both “moon” and “lamp” favor the same crew. The program multiplies their leads before rounding. Below 2× it asks you.</p>
        ${evidence(model, result)}
        ${repaired ? '<p><b>Before the repair</b>, the shares for “moon” were 2/47 at Sound and 1/41 at Lights. Dividing gave Sound a 1.74× lead. “Lamp” gave it the same lead. Together they gave Sound about 3.04×.</p>' : ""}
      </div>
    </section>` : ""
    const check = reviewed && repaired ? `<section class="pair ruled">
      <div><div class="eyebrow">Try a stricter limit</div><h2>One lamp or two?</h2></div>
      <div>${quiz("repeat")}</div>
    </section>` : ""
    setPage("Who can light the <em>moon?</em>",
      "Welcome to Comet Theatre. Lights must fix the moon lamp before the dance. Teach a program when to call Lights, Sound or you.",
      `<div class="pair first">${theatre(result, reviewed)}${controls}</div>${detail}${check}
      <div class="continue">${proceed("test", repaired ? "Test the corrected model" : "Skip the repair and test a fixed copy")}</div>`)
  }

  function tally(label, data) {
    return `<tr><th scope="row">${label}</th><td>${data.correct}</td><td>${data.wrong}</td>
      <td>${data.asked}</td><td><b>${data.minutes}</b></td></tr>`
  }

  function board(title, data) {
    return `<div class="board">
      <table>
        <caption>${title}</caption>
        <thead><tr><th scope="col">Sorter</th><th scope="col">Right</th>
          <th scope="col">Wrong</th><th scope="col">Ask</th><th scope="col" aria-label="Minutes">Min</th></tr></thead>
        <tbody>${tally("Model", data.model)}${tally("Rule", data.rule)}</tbody>
      </table>
      <p class="receipt">Model · ${data.model.wrong} × 5 + ${data.model.asked} × 1 = ${data.model.minutes} minutes</p>
    </div>`
  }

  function billSetup() {
    return `<p>A wrong call takes <b>5 minutes</b> to correct. Asking you takes <b>1 minute</b>. In this exercise you always know the right crew. A correct call costs no extra time.</p>
      <p>The <b>keyword rule</b> calls Lights for lamp, beam or spotlight. It calls Sound for mic, speaker or bass. It asks you if both crews match or neither does.</p>`
  }

  function controls(settings) {
    return `<div class="settings">
      <label class="toggle"><input type="checkbox" id="days"${settings.keepDays ? " checked" : ""}>
        Count Monday and Friday</label>
      <fieldset>
        <legend>Minimum lead to call a crew</legend>
        <div class="choices limits">
          ${[1, 2, 4, 8].map(limit => `<label>
            <input name="minimum" type="radio" value="${limit}"${settings.minimum === limit ? " checked" : ""}>
            <span>${limit === 1 ? "Any" : limit + "×"}</span>
          </label>`).join("")}
        </div>
      </fieldset>
      <p>At 2× the model calls a crew if its lead is at least double. “Any” accepts even a small lead. A tie always goes to you.</p>
    </div>`
  }

  function settingsText(settings) {
    const minimum = settings.minimum === 1 ? "any lead" : settings.minimum + "× minimum"
    return (settings.keepDays ? "Count days" : "Skip days") + " · " + minimum
  }

  function inspect(model, data) {
    const options = data.rows.map(({note, actual, model: call}, index) =>
      `<option value="${index}"${index === openRow ? " selected" : ""}>${index + 1}. ${note} · ${call === ask ? "Ask" : call === actual ? "Right" : "Wrong"}</option>`).join("")
    const {note, actual, model: call, rule: simple, result} = data.rows[openRow]
    const decision = picked => picked === ask ? "<b>Ask you</b>" :
      "<b>" + picked + "</b> (" + (picked === actual ? "right" : "wrong") + ")"
    return `<div class="inspect">
      <label class="eyebrow" for="open-row">Choose a note to inspect</label>
      <select id="open-row">${options}</select>
      <h3>${note}</h3>
      <p>Needs ${crew(actual)}.</p>
      <p>Model · ${decision(call)}<br>Rule · ${decision(simple)}</p>
      ${evidence(model, result)}
    </div>`
  }

  function testBench() {
    const model = fit(plan)
    const normal = score(model, plan.minimum, usual)
    const shifted = score(model, plan.minimum, swapped)
    const checked = planCheck ? `<div class="response ${planCheck.correct ? "" : "miss"}" tabindex="-1" id="plan-result">
      <div class="eyebrow">${planCheck.correct ? "Below the rule" : "Try another setting"}</div><p>${planCheck.feedback}</p>
    </div>` : ""
    return `<section class="ruled pair test-panel">
      <div>
        <div class="eyebrow">Practice · Same eight notes</div>
        <h2>Can you beat four minutes?</h2>
        <p>Get the model below the rule’s time on <b>both</b> schedules. Try a higher limit first. Then skip day names in training and in the new notes.</p>
        ${controls(plan)}
        <button type="button" id="check-plan" class="primary">Check my plan</button>
        ${checked}
      </div>
      <div id="bills">
        ${board("Usual days", normal)}
        ${board("Swapped days", shifted)}
      </div>
    </section>
    <section class="ruled pair">
      <div>
        <div class="eyebrow">Look inside one call</div>
        <h2>What beat “beam”?</h2>
        <p>With the days included, five old Lights notes mention Monday. Five Sound notes mention Friday. Only one Lights note says “beam”.</p>
        <p>On “Friday beam weak”, Friday favors Sound 6×. Beam favors Lights 2×. The word “weak” is new. That leaves Sound ahead by 6 ÷ 2 = 3, enough to send a wrong call at 2×.</p>
        <p>See what changes with your current settings. The words “haze” and “playback” belong to Lights and Sound in the theatre’s answer book. Neither appears in the training notes.</p>
        <div class="choices batch" role="group" aria-label="Schedule to inspect">
          <button type="button" data-batch="usual" aria-pressed="${trialBatch === "usual"}">Usual days</button>
          <button type="button" data-batch="swapped" aria-pressed="${trialBatch === "swapped"}">Swapped days</button>
        </div>
        ${archive(model)}
      </div>
      ${inspect(model, trialBatch === "usual" ? normal : shifted)}
    </section>`
  }

  function weekdayExample() {
    const model = fit()
    const clues = predict(model, "Monday Friday beam").clues
    return `<div class="weekday-example">
      <p>One new note says <b>“Monday beam weak”</b>. It needs Lights. The program skips “weak”. Look at the other clues.</p>
      <table class="counts">
        <caption>Counts from the 12 old notes</caption>
        <thead><tr><th scope="col">Word</th><th scope="col">Lights</th><th scope="col">Sound</th><th scope="col">Favors</th></tr></thead>
        <tbody>${clues.map(clueRow).join("")}</tbody>
      </table>
      <p>Add one pretend copy to every count. The crew totals match, so Monday favors Lights by 6 to 1. When two clues favor opposite crews, divide the larger lead by the smaller one.</p>
    </div>`
  }

  function test() {
    const revealed = prior("swap").length > 0 && revising !== "swap"
    const initial = score(fit(), 2, usual)
    const initialBoard = revealed ?
      board("First swap · Original settings", score(fit(), 2, swapped)) :
      board("First run · Usual days", initial)
    setPage("Can a weekday <em>fool it?</em>",
      "A theatre program learns from 12 old notes labeled Lights or Sound. Here the moon lamp label is fixed. Test it against a rule on eight new notes set aside before training.",
      `<section class="pair">
        <div>
          <h2>Time lost on eight notes</h2>
          ${billSetup()}
          <p>The <b>word model</b> counts all familiar words. It asks you when the lead falls below 2×.</p>
          ${weekdayExample()}
        </div>
        <div>
          ${initialBoard}
          ${revealed ? "<p>On the usual days, the model got all eight right. The rule asked you four times.</p>" : ""}
          ${quiz("swap", {preview: true})}
        </div>
      </section>
      ${revealed ? testBench() : ""}
      <div class="continue">
        <div class="takeaway">
          <p>Once you use a result to choose a setting, those notes become practice. Last call has six separate notes for a new test.</p>
          <details>
            <summary>How can a test give me too much credit?</summary>
            <p>Suppose you try two plans on four notes set aside before training. One plan always calls Lights. The other always calls Sound. Three notes need Lights, so you choose the first plan and report three right.</p>
            <p>You used those answers to pick the plan you scored. On the next four notes, three need Sound. Your chosen plan gets only one right. Choose a plan before seeing the answers you will use to judge it.</p>
          </details>
        </div>
        ${proceed("try", "Try your own words")}
      </div>`)
  }

  function checkPlan() {
    const model = fit(plan)
    const normal = score(model, plan.minimum, usual).model
    const shifted = score(model, plan.minimum, swapped).model
    const correct = normal.minutes < 4 && shifted.minutes < 4
    const reason = correct ? "Skipping days avoids the calendar shortcut. The model still asks about haze and playback because none of their remaining words appeared in training." :
      plan.keepDays ? "Raising the limit can trade wrong calls for more questions. Skip the days so the model has to use other words. Try a 2× minimum." :
      "The time went into questions. At 2× the model can send a one-word clue like “beam” to the right crew. Try that limit."
    const feedback = `Your model costs ${normal.minutes} minutes on the usual days and ${shifted.minutes} after the swap. ${reason}`
    planCheck = {correct, feedback}
    remember({type: prior("plan").length ? "revision" : "practice", id: "plan",
      prompt: "Can you get below four minutes on both schedules?", choice: settingsText(plan),
      help: ["Practice with live totals"], correct, feedback, normal, shifted})
    test()
    focus("plan-result")
    message(feedback)
  }

  function settingsChanged(target) {
    if (target.id === "days") plan.keepDays = target.checked
    if (target.name === "minimum") plan.minimum = Number(target.value)
    planCheck = null
    if (active === "next") return
    test()
    const control = target.id ? byId("days") : page.querySelector('input[name="minimum"]:checked')
    control.focus({preventScroll: true})
    const model = fit(plan)
    const costs = [usual, swapped].map(batch => score(model, plan.minimum, batch).model.minutes)
    message(`Model minutes on usual days ${costs[0]}, on swapped days ${costs[1]}.`)
  }

  // Scratch text lives only in this page's controls and the current result.
  const presets = [
    ["New word", "Thrum returned", "Thrum", sound],
    ["Repeated word", "Beam beam mic", "", lights],
    ["Conflicting clues", "Monday mic", "", sound],
  ]

  function sandbox() {
    setPage("Teach it <em>one word.</em>",
      "The theatre’s new speaker makes a low noise called a thrum. The sorter has never seen that word. Can one labeled note teach it who can fix the noise?",
      `<section class="pair scratch">
        <div class="control">
          <div class="eyebrow">Practice · Separate copy</div>
          <p>Use invented notes only. This page sends and saves none of your text. Leaving this experiment clears it.</p>
          <label class="field" for="draft">Note to sort</label>
          <input id="draft" type="text" maxlength="120" value="Thrum returned" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off">
          <label class="field" for="extra">One extra training note <span>(optional)</span></label>
          <input id="extra" type="text" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" placeholder="Try Thrum">
          <label class="field" for="label">Crew for the extra note</label>
          <select id="label"><option>Sound</option><option>Lights</option></select>
          <div class="actions">
            <button type="button" class="primary" id="run">Train and compare</button>
            <button type="button" class="subtle" id="clear">Clear text</button>
          </div>
          <p id="draft-error" role="alert"></p>
          <p>Try another example, then change one word and run again.</p>
          <div class="presets">${presets.map(([label], i) =>
            `<button type="button" class="outline" data-preset="${i}">${label}</button>`).join("")}</div>
        </div>
        <div id="comparison" tabindex="-1"></div>
      </section>
      <section class="pair ruled">
        <div>
          <h2>What it counts</h2>
          <p>Each run starts from 12 labeled notes. The model counts each run of letters A to Z as one word, in lower case. “MIC-2” becomes “mic”. It skips words outside its training list.</p>
          <p>These examples use the corrected archive, count weekdays and need a 2× lead. Changing the training text can change every word’s share. The other experiments keep their original notes.</p>
          ${archive(fit())}
        </div>
        <div>
          <h2>Test a shortcut</h2>
          <p>Try “Monday mic” with no extra note. Then remove Monday. The fixed rule sees mic both times. Does the model still call the same crew?</p>
          <p>The rule calls Lights for lamp, beam or spotlight and Sound for mic, speaker or bass. It asks you when both crews match or neither does.</p>
        </div>
      </section>
      <div class="continue">${proceed("next", "Try six fresh notes")}</div>`)
    compare(false)
  }

  function discardScratch() {
    if (!byId("draft")) return
    byId("draft").value = ""
    byId("extra").value = ""
    byId("comparison").replaceChildren()
    byId("draft-error").textContent = ""
    message("")
  }

  function newCounts(model, label, result) {
    const base = fit()
    const added = model.size - base.size
    const addedWords = added === 1 ? "one new word" : added + " new words"
    const real = model.totals[label] - base.totals[label]
    const text = real === 1 ? "one real copy" : real + " real copies"
    const first = result.clues.find(clue => !clue.ignored)
    const total = name => model.totals[name] + " + " + model.size + " = " + (model.totals[name] + model.size)
    return `<div class="new-counts">
      <h3>What did the extra note add?</h3>
      <p>Both crews started with 18 real words and 26 pretend copies. The note adds ${text} to ${label}. ${added ?
        "It introduces " + addedWords + ". Both crews get a pretend copy of each." :
        "All its words were already known, so the number of pretend copies stays the same."}</p>
      <p>Lights · ${total(lights)}<br>Sound · ${total(sound)}</p>
      ${first ? '<p>Compare the shares for <b>' + first.word + '</b>.</p>' + wordCalculation(first) : ""}
    </div>`
  }

  function compare(move = true) {
    const note = byId("draft").value
    const extra = byId("extra").value.trim()
    const label = byId("label").value
    const error = byId("draft-error")
    const output = byId("comparison")
    output.replaceChildren()
    error.textContent = ""
    if (!words(note).length || note.length > 120) {
      error.textContent = "Give the note at least one letter A to Z and at most 120 characters."
      byId("draft").focus()
      return
    }
    if (extra && (!words(extra).length || extra.length > 80)) {
      error.textContent = "Use letters A to Z in the extra note and at most 80 characters, or leave it blank."
      byId("extra").focus()
      return
    }
    const model = fit({extra: extra ? [extra, label] : null})
    const before = predict(fit(), note)
    const after = predict(model, note)
    const noMatch = !after.clues.some(clue => !clue.ignored)
    const missing = noMatch ? "The program skips every word. Add one to the training box and choose a crew." :
      "One note gives little evidence. Compare a new phrase and see what another label does."
    let diagnosis = missing
    if (extra) diagnosis = `Now the extra note counts toward ${label}. Try it with the other crew and compare the word counts.`
    if (extra && after.crew === ask && after.winner !== ask)
      diagnosis = `Adding a word also raises ${label}’s total. The lead falls short of 2×. Repeat the word in the extra note and run again.`
    output.innerHTML = `<div class="eyebrow">Word model · ${model.training.length} training notes</div>
      <h2>${after.crew === ask ? "Ask you" : "Call " + after.crew}</h2>
      <p>With only the original 12 notes the decision is <b>${before.crew}</b>. The keyword rule gives <b>${rule(note)}</b>.</p>
      ${evidence(model, after)}<p>${diagnosis}</p>
      ${extra ? newCounts(model, label, after) : ""}`
    if (move) focus("comparison")
    message(why(after))
  }

  function transfer() {
    const invitation = `<section class="pair">
      <div>
        <h2>Choose before you look</h2>
        <p>Use the word model trained on the 12 corrected notes. It counts familiar words for Lights and Sound. Choose whether to include day names, and how far ahead one crew must be.</p>
        ${billSetup()}
        <p>We’ll compare both sorters. The first run stays in Attempts for this tab. If you already saw the six notes elsewhere, count this run as practice.</p>
      </div>
      <div class="control">
        <div class="eyebrow">Your plan · Six new notes</div>
        ${controls(plan)}
        <button type="button" class="primary" id="freeze">Test my plan</button>
      </div>
    </section>`
    let content = invitation
    if (frozen) {
      const data = score(fit(frozen), frozen.minimum, guest)
      const first = prior("guest")[0]
      const again = prior("guest").length > 1
      const afterOrder = prior("order").length > 0 && revising !== "order"
      content = `<section class="pair">
        <div>
          <div class="eyebrow">${again ? "Practice" : "First run"} · ${settingsText(frozen)}</div>
          <h2 tabindex="-1" id="outcome">Where did time go?</h2>
          ${board("Guest show · Six notes", data)}
          <p>${prior("guest").at(-1).feedback}</p>
          ${again ? '<p><b>First run</b> · ' + first.choice + '. ' + first.feedback + '</p>' : ""}
          <details><summary>Review the costs and rule</summary>${billSetup()}</details>
          <details><summary>Practice on these notes</summary>
            ${controls(plan)}
            <button class="primary" id="freeze">Run as practice</button>
          </details>
        </div>
        ${inspect(fit(frozen), data)}
      </section>
      <section class="pair ruled">
        <div>
          <div class="eyebrow">Notes 5 and 6</div>
          <h2>The duet</h2>
          <p>Before two singers start, the crew named first in each note must act first. A mic needs Sound and a lamp needs Lights. Each extra question delays the singers.</p>
          <div class="duet"><p>Mic before lamp</p><p>Lamp before mic</p></div>
          ${afterOrder ? '<p>Each has one “mic” and one “lamp”. The model skips “before”. Their word counts match, so the model has to make the same choice for both.</p>' : ""}
        </div>
        ${quiz("order", {premise: false})}
      </section>
      ${afterOrder ? `<section class="pair ruled">
        <div><div class="eyebrow">Try the change</div><h2>What if the wording changes?</h2></div>
        ${quiz("change")}
      </section>` : ""}`
    }
    setPage("One last <em>call.</em>",
      "Comet Theatre has a visiting show. Six notes stayed out of training and the weekday tests. Find out whether your sorter saves time on them.", content)
  }

  function freeze() {
    frozen = {...plan}
    const {rule: basic, model} = score(fit(frozen), frozen.minimum, guest)
    const comparison = model.minutes === basic.minutes ? "ties the rule" :
      model.minutes < basic.minutes ? "saves time against the rule" : "costs more than the rule"
    const calls = model.wrong === 1 ? "1 wrong call" : model.wrong + " wrong calls"
    const feedback = `The model ${comparison}. It spends ${model.minutes} minutes on ${calls} and ${model.asked} questions. The rule takes ${basic.minutes} minutes.`
    remember({type: prior("guest").length ? "practice" : "first run", id: "guest",
      prompt: "How much time does your plan cost on six guest notes?", choice: settingsText(frozen),
      help: prior("guest").length ? ["Six guest notes already shown"] : earlierViews(), feedback, model, rule: basic})
    openRow = 4
    transfer()
    focus("outcome")
    message(feedback)
  }

  const renderers = {repair, test, try: sandbox, next: transfer}

  function showPage(move = true) {
    discardScratch()
    message("")
    const route = location.hash.slice(1)
    active = Object.hasOwn(renderers, route) ? route : "repair"
    openRow = active === "next" ? 4 : 0
    revising = ""
    for (const link of document.querySelectorAll("nav a")) {
      if (link.hash === "#" + active) link.setAttribute("aria-current", "page")
      else link.removeAttribute("aria-current")
    }
    exposures.add("Visited " + document.querySelector("nav a[aria-current]").textContent)
    renderers[active]()
    if (move) {
      byId("heading").focus({preventScroll: true})
      window.scrollTo(0, 0)
    }
  }

  function displayLog() {
    byId("record").innerHTML = attempts.length ? attempts.map(entry => `
      <article>
        <div class="eyebrow">${entry.sequence} · ${entry.type}</div>
        <h3>${entry.prompt}</h3>
        ${entry.premise ? "<p>" + entry.premise + "</p>" : ""}
        ${entry.choice ? "<p><b>Your choice</b> · " + entry.choice + "</p>" : ""}
        <p>${entry.feedback}</p>
        ${entry.help.length ? '<p class="muted">Earlier views · ' + entry.help.join(", ") + '</p>' : ""}
      </article>`).join("") : "<p>No predictions yet.</p>"
    byId("save").disabled = !attempts.length
    byId("log").showModal()
  }

  function saveLog() {
    const file = new Blob([JSON.stringify(attempts, null, 2)], {type: "application/json"})
    const link = document.createElement("a")
    link.href = URL.createObjectURL(file)
    link.download = "theatre-attempts.json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  function selectBatch(batch) {
    trialBatch = batch
    test()
    page.querySelector(`[data-batch="${batch}"]`).focus({preventScroll: true})
    message(byId("open-row").selectedOptions[0].textContent)
  }

  function handleClick(event) {
    const button = event.target.closest("button")
    if (!button) return
    const data = button.dataset
    if (data.answer || data.preview) return answer(data.answer || data.preview, Boolean(data.preview))
    if (data.revise) {
      revising = data.revise
      renderers[active]()
      focus("prompt-" + revising)
    }
    if (button.id === "correct") {
      repaired = !repaired
      repair()
      focus("correct")
      message(byId("repair-status").textContent + " " + page.querySelector(".lamp-status").textContent)
    }
    if (button.id === "check-plan") checkPlan()
    if (button.id === "freeze") freeze()
    if (data.batch) selectBatch(data.batch)
    if (button.id === "run") compare()
    if (button.id === "clear") {
      discardScratch()
      byId("draft").focus()
      message("Text cleared.")
    }
    if (data.preset !== undefined) {
      const [, draft, extra, label] = presets[data.preset]
      byId("draft").value = draft
      byId("extra").value = extra
      byId("label").value = label
      compare()
    }
  }

  page.addEventListener("change", ({target}) => {
    if (target.id === "days" || target.name === "minimum") return settingsChanged(target)
    if (target.id === "open-row") {
      openRow = Number(target.value)
      renderers[active]()
      byId("open-row").focus({preventScroll: true})
      return message(byId("open-row").selectedOptions[0].textContent)
    }
    if (target.closest(".quiz")) target.closest(".quiz").querySelector("[data-answer]").disabled = false
  })
  page.addEventListener("input", ({target}) => {
    if (active !== "try" || !target.closest(".control")) return
    byId("comparison").textContent = "Run Train and compare to see the new result."
    byId("draft-error").textContent = ""
  })
  page.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.matches('input[type="text"]') && !event.isComposing) compare()
  })
  page.addEventListener("click", handleClick)
  byId("keep").addEventListener("click", event => {
    const link = event.target.closest("a")
    if (link) exposures.add("Opened companion link to " + link.getAttribute("href"))
  })
  byId("attempts").addEventListener("click", displayLog)
  byId("close").addEventListener("click", () => byId("log").close())
  byId("save").addEventListener("click", saveLog)
  document.querySelector(".skip").addEventListener("click", event => {
    event.preventDefault()
    byId("lesson").focus()
  })
  window.addEventListener("hashchange", () => showPage())
  window.addEventListener("pagehide", discardScratch)
  showPage(false)
})()
