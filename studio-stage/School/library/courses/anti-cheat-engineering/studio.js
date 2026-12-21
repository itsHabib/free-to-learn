(() => {
  // watch-poke.mjs
  function element(tag, text, className) {
    let node = document.createElement(tag);
    return text !== void 0 && (node.textContent = text), className && (node.className = className), node;
  }
  function selector(title, choices) {
    let label = element("label", title), select = element("select");
    return choices.forEach((choice, index) => select.add(new Option(choice, String(index)))), label.append(select), { label, select };
  }
  function mountStudio(root, cases2) {
    let prefix = "watch-poke:v1:" + root.dataset.studio + ":", lesson = selector("Choose a step", cases2.map((item, i) => i + 1 + " · " + item.title)), panel = element("div", void 0, "poke-panel");
    root.append(lesson.label, panel);
    function openRung() {
      let item = cases2[Number(lesson.select.value)], title = element("h3", item.title), story = element("p", item.story, "poke-story"), parameter = selector(item.parameter, item.options), figure = element("figure", void 0, "poke-observations"), controls = element("fieldset", void 0, "poke-predictions"), question = element("legend", item.question), status = element("p", void 0, "poke-feedback");
      status.setAttribute("role", "status");
      let retry = element("button", "Predict again");
      retry.type = "button";
      let log = element("details", void 0, "poke-log"), summary = element("summary"), records = element("ol");
      log.append(summary, records);
      let radios = (item.answers ?? item.observe(0).answers).map((answer, i) => {
        let label = element("label"), input = element("input");
        input.type = "radio", input.name = root.dataset.studio + "-prediction", input.value = String(i);
        let caption = document.createTextNode(answer);
        return label.append(input, caption), { label, input, caption };
      }), reveal = element("button", "Reveal result");
      reveal.type = "button", controls.append(question, ...radios.map((entry) => entry.label), reveal), panel.replaceChildren(title, story, parameter.label, figure, controls, status, retry, log);
      let key = prefix + item.id + ":", previousCount = 0;
      function refreshHistory() {
        try {
          let entries = Object.keys(localStorage).filter((k) => k.startsWith(key)).map((k) => JSON.parse(localStorage.getItem(k))).sort((a, b) => a.time - b.time);
          records.replaceChildren(...entries.map((rec) => element(
            "li",
            rec.setting + " · " + rec.question + " You chose " + rec.answer + ". Result: " + rec.result + "."
          ))), previousCount = entries.length, summary.textContent = "Saved predictions (" + entries.length + ")", log.hidden = entries.length === 0;
        } catch {
          log.hidden = !0;
        }
      }
      function preview() {
        let scene = item.observe(Number(parameter.select.value)), rows = scene.rows.map(([label, cells]) => {
          let group = element("div", void 0, "poke-row"), strip = element("div", void 0, "poke-strip");
          for (let cell of cells) strip.append(element("span", String(cell)));
          return group.append(element("strong", label), strip), group;
        });
        figure.replaceChildren(...rows);
        let answers = scene.answers ?? item.answers;
        radios.forEach(({ input, caption }, i) => {
          caption.textContent = answers[i], input.checked = !1, input.disabled = !1;
        }), reveal.disabled = !0, status.textContent = "", retry.hidden = !0;
      }
      controls.addEventListener("change", () => {
        reveal.disabled = !1;
      }), reveal.addEventListener("click", () => {
        let choice = radios.findIndex(({ input }) => input.checked);
        if (choice < 0 || reveal.disabled) return;
        let index = Number(parameter.select.value), result = item.observe(index), answers = result.answers ?? item.answers, record = {
          time: Date.now(),
          version: item.version ?? 1,
          story: item.story,
          setting: item.options[index],
          observations: result.rows,
          question: item.question,
          options: answers,
          answer: answers[choice],
          result: answers[result.answer],
          reason: result.reason,
          priorStudioReveals: previousCount
        };
        try {
          localStorage.setItem(key + Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"), JSON.stringify(record));
        } catch {
          status.textContent = "This browser could not save your prediction. Enable local storage and try again.";
          return;
        }
        let verdict = choice === result.answer ? "You predicted it." : "Compare the two rows.", ending = /[.!?]$/.test(record.result) ? " " : ". ";
        status.textContent = verdict + " " + record.result + ending + result.reason, radios.forEach(({ input }) => {
          input.disabled = !0;
        }), reveal.disabled = !0, retry.hidden = !1, refreshHistory();
      }), retry.addEventListener("click", () => {
        preview(), radios[0].input.focus();
      }), parameter.select.addEventListener("change", preview), preview(), refreshHistory();
    }
    lesson.select.addEventListener("change", openRung), openRung();
  }

  // <stdin>
  var cases = [
    {
      id: "movement",
      version: 3,
      title: "One second of play",
      parameter: "Server rule",
      story: "In one second, a player’s phone sends the server two requests for three steps each.",
      options: ["Check each update by itself", "Share one budget per second"],
      question: "How far does the player move?",
      answers: ["Capped at 4 steps", "Player moves 6 steps — exceeds the 4-step speed limit"],
      observe(i) {
        let updates = [3, 3], requested = updates.reduce((sum, steps) => sum + steps, 0), moved = i === 0 ? updates.reduce((sum, steps) => sum + Math.min(steps, 4), 0) : Math.min(requested, 4);
        return {
          rows: [["Steps per update", updates], ["Speed limit", ["4 steps per second"]]],
          answer: moved > 4 ? 1 : 0,
          reason: i === 0 ? "Each three-step request passes separately." : "The first move spends three steps. Only one remains."
        };
      }
    },
    {
      id: "rewind",
      title: "Find the recorded instant",
      parameter: "Oldest usable record",
      story: "A shot arrives late. The server has a picture from the shot time, 150 milliseconds ago. Older pictures can be unfair to players who moved.",
      options: ["100 milliseconds back", "200 milliseconds back"],
      question: "Is this picture recent enough?",
      answers: ["Use picture", "Outside window"],
      observe(i) {
        let window = [100, 200][i];
        return {
          rows: [["Picture age", ["150 ms"]], ["Allowed age", ["0 … " + window + " ms"]]],
          answer: 150 <= window ? 0 : 1,
          reason: "The shot-time picture is usable only inside the chosen window."
        };
      }
    },
    {
      id: "sight",
      title: "Send only what is visible",
      parameter: "Door position",
      story: "Two rivals stand on opposite sides of a doorway. The server sends each player only positions they can see.",
      options: ["Shut", "Open"],
      question: "May the rival’s position leave the server?",
      answers: ["Send position", "Keep private"],
      observe(i) {
        let open = i === 1;
        return {
          rows: [["Room", ["You", open ? "Gap" : "Door", "Rival"]], ["Sight line", [open ? "Clear" : "Blocked"]]],
          answer: open ? 0 : 1,
          reason: open ? "The open doorway leaves the rival in view." : "The shut door hides the rival. Leave its position out of the message."
        };
      }
    },
    {
      id: "review",
      title: "Separate luck from evidence",
      parameter: "Recorded sample",
      story: "A turn marked two is twice as likely with assisted aim as with human aim in this example. Multiply the marks. Twelve earns a review.",
      options: ["One turn", "A series of turns"],
      question: "Does the desk request review?",
      answers: ["Request review", "Keep observing"],
      observe(i) {
        let factors = i === 0 ? [2] : [2, 2, 4], combined = factors.reduce((total, factor) => total * factor, 1);
        return {
          rows: [["Recorded multipliers", factors], ["Review line", [12]]],
          answer: combined >= 12 ? 0 : 1,
          reason: "Multiplying the evidence gives " + combined + ". A reviewer checks the play before any decision."
        };
      }
    },
    {
      id: "replay",
      title: "Check the replay link",
      parameter: "Next recorded event",
      story: "Oak is the match. M identifies its last trusted event. Check whether the next event names Oak and points back to M.",
      options: ["Same match, same stamp", "Same match, different stamp", "Different match, same stamp"],
      question: "Does the replay continue?",
      answers: ["Accept link", "Reject link"],
      observe(i) {
        let match = i === 2 ? "Pine" : "Oak", previous = i === 1 ? "K" : "M";
        return {
          rows: [["Expected match / previous", ["Oak", "M"]], ["Recorded match / previous", [match, previous]]],
          answer: match === "Oak" && previous === "M" ? 0 : 1,
          reason: "Both the match and the previous stamp must agree with the trusted record."
        };
      }
    }
  ];
  for (let root of document.querySelectorAll('[data-studio="anti-cheat"]')) mountStudio(root, cases);
})();
