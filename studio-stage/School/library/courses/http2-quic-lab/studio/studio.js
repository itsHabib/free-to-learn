(() => {
  // ../net-transport.js
  var FRAME_TYPES = { DATA: 0, HEADERS: 1, WINDOW_UPDATE: 8 }, TYPE_NAMES = Object.fromEntries(Object.entries(FRAME_TYPES).map(([k, v]) => [v, k]));
  function interleave(streams, chunk = 4) {
    let cursors = streams.map(() => 0), frames = [], progress = !0;
    for (; progress; )
      progress = !1, streams.forEach((s, k) => {
        if (cursors[k] >= s.bytes.length) return;
        let payload = s.bytes.slice(cursors[k], cursors[k] + chunk);
        cursors[k] += chunk, frames.push({ type: FRAME_TYPES.DATA, streamId: s.id, payload }), progress = !0;
      });
    return frames;
  }
  function quicDeliver(packets, lost = /* @__PURE__ */ new Set(), rttMs = 100) {
    let perStream = {};
    for (let p of packets) {
      let s = perStream[p.streamId] || (perStream[p.streamId] = { readable: 0, waiting: 0, done: rttMs });
      lost.has(p.pn) ? (s.waiting += p.bytes.length, s.done = rttMs + 3 * rttMs, s.hole = !0) : s.hole ? s.waiting += p.bytes.length : s.readable += p.bytes.length;
    }
    return perStream;
  }
  function tcpDeliver(packets, lost = /* @__PURE__ */ new Set(), rttMs = 100) {
    let hole = !1, perStream = {};
    for (let p of packets) {
      let s = perStream[p.streamId] || (perStream[p.streamId] = { readable: 0, waiting: 0, done: rttMs });
      lost.has(p.pn) && (hole = !0), hole ? (s.waiting += p.bytes.length, s.done = rttMs + 3 * rttMs) : s.readable += p.bytes.length;
    }
    return perStream;
  }
  function handshakeRtts({ stack, resumed = !1 }) {
    if (stack === "tcp+tls13") return resumed ? 1 : 2;
    if (stack === "quic") return resumed ? 0 : 1;
    throw new Error("unknown stack");
  }
  var SAFE_METHODS = /* @__PURE__ */ new Set(["GET", "HEAD", "OPTIONS"]);
  function zeroRttGuard(request) {
    return request.zeroRtt ? SAFE_METHODS.has(request.method) ? { accepted: !0, reason: `${request.method} is safe to repeat` } : { accepted: !1, reason: `${request.method} rejected in 0-RTT: replay would repeat it`, retryAfter1Rtt: !0 } : { accepted: !0, reason: "1-RTT data: fresh keys" };
  }
  function migrate({ transport, from, to, connectionId = "c0ffee", rttMs = 100, inFlight = 6 }) {
    return from.ip === to.ip && from.port === to.port ? { survives: !0, restarted: 0, delayMs: 0, connectionId } : transport === "h3" ? { survives: !0, restarted: 0, delayMs: rttMs, connectionId, pathValidation: !0 } : {
      survives: !1,
      restarted: inFlight,
      delayMs: 2 * rttMs,
      // TCP + TLS 1.3 again
      connectionId: null,
      reset: !0
    };
  }

  // model.js
  var experiments = [
    {
      title: "Turn-Taking Pieces",
      heading: "Can the headline beat the photo?",
      opening: "Your phone needs a four-piece photo and a one-piece headline.",
      story: "The website's computer (the server) starts with the photo. It sends labeled pieces called frames, taking turns (interleaving) between the two files.",
      question: "After two sends, what can the browser show?",
      answers: ["The photo", "The headline", "Neither file"],
      correct: 1,
      reason: "The second turn belongs to the headline. Its only piece completes it while the photo still needs three.",
      code: ["send = take_turns", "send = finish_file"],
      rule: "Send order",
      modes: ["Take turns", "Finish each file"],
      unit: "Pieces sent",
      max: 5,
      target: 2,
      labels: ["Photo", "Headline"],
      sizes: [4, 1],
      caption: "Each tile is one piece. Here the browser shows a file when all its pieces arrive."
    },
    {
      title: "One-Pipe Jam",
      heading: "The headline arrived. Can you read it?",
      story: "A packet carries a piece of a file. A photo packet goes missing. The headline and map arrive next. One shared pipe, called TCP, passes the pieces to your browser in send order.",
      question: "Before the missing packet returns, which files can the browser use?",
      answers: ["Headline and map", "All three files", "None yet"],
      correct: 2,
      reason: "TCP holds even the complete headline and map behind the missing photo bytes. The browser sees the waiting bytes only when the gap closes.",
      code: ["queue = connection", "queue = file"],
      rule: "Delivery order",
      modes: ["One queue for all files", "One queue per file"],
      unit: "Arrival events",
      max: 4,
      target: 3,
      labels: ["Photo", "Headline", "Map"],
      sizes: [1, 1, 1],
      caption: "One tile stands for one file packet."
    },
    {
      title: "Separate Lanes",
      heading: "One packet is late. Who has to wait?",
      story: "A photo piece goes missing. The headline and map arrive. A simpler pipe called UDP delivers packets as they arrive. QUIC reads the label on each piece to put it in the right place in its own file.",
      question: "Before the photo packet returns, which files can the browser use?",
      answers: ["Headline and map", "Just the first file", "None yet"],
      correct: 0,
      reason: "QUIC can deliver the complete headline and map. Only the photo has a gap in its own byte sequence.",
      code: ["queue = file", "queue = connection"],
      rule: "Delivery order",
      modes: ["One queue per file", "One queue for all files"],
      unit: "Arrival events",
      max: 4,
      target: 3,
      labels: ["Photo", "Headline", "Map"],
      sizes: [1, 1, 1],
      caption: "One tile stands for one file packet."
    },
    {
      title: "Faster Greeting & Ticket",
      heading: "How soon can you ask for the page?",
      story: "Your phone wants a homepage. A round trip is a message to the website’s computer (the server) and a reply back. TCP greets the server, then exchanges secret keys for privacy. QUIC combines both. Can it finish in one trip? Could a ticket from that visit let you skip the wait next time?",
      question: "After one round trip, who can send a private page request?",
      answers: ["Both phones", "Only the QUIC phone", "Neither phone"],
      correct: 1,
      reason: "On the first visit, QUIC finishes the greeting and key exchange in one round trip (1-RTT). On a return visit, it can send the saved ticket and the homepage request together, with zero round trips to wait (0-RTT). Someone could copy and resend that first message. Reading a homepage twice is harmless. Acting on “send $500” twice could charge you $1,000.",
      code: ["visit = fresh", "visit = resumed", "visit = payment"],
      rule: "Visit and request",
      modes: ["First visit · read homepage", "Saved ticket · read homepage", "Saved ticket · send $500"],
      unit: "Round trips",
      max: 2,
      target: 1,
      labels: ["TCP + secret keys", "QUIC"],
      sizes: [2, 2],
      caption: "The first tile tracks the connection. The second tracks the secret keys."
    },
    {
      title: "Network Switch",
      heading: "Can the download follow you outside?",
      story: "Half your map has downloaded. The computer sending it is the map server. Switching from Wi-Fi to cellular changes your phone’s address. TCP uses the old address. QUIC carries a badge (Connection ID) so the map server can recognize the download. The map server sends a check number to the new address.",
      question: "Once your phone echoes the map server’s check number back over cellular, which download continues?",
      answers: ["Both downloads", "Only the TCP download", "Only the QUIC download"],
      correct: 2,
      reason: "The badge tells the map server which download this is. The matching number tells it your phone can receive messages at the new cellular address. A phone giving a stranger’s address would miss the number. TCP needs a new connection.",
      code: ["route = cellular", "route = wifi"],
      rule: "Phone route",
      modes: ["Leave Wi-Fi for cellular", "Stay on Wi-Fi"],
      unit: "Journey step",
      max: 2,
      target: 2,
      labels: ["TCP download", "QUIC · badge #7"],
      sizes: [4, 4],
      caption: "Each tile is a quarter of the map on the original connection."
    }
  ], tile = (state, count) => Array(count).fill(state);
  function fileRow(received, size) {
    return {
      tiles: [...tile("ready", received), ...tile("queued", size - received)],
      status: received === size ? "Complete" : received ? received + " of " + size : "Queued"
    };
  }
  function sendOrder(mode, tick) {
    let files = [{ id: 1, bytes: [1, 2, 3, 4] }, { id: 3, bytes: [1] }], sent = (mode === 0 ? interleave(files, 1).map((frame) => frame.streamId) : [1, 1, 1, 1, 3]).slice(0, tick);
    return files.map((f) => fileRow(sent.filter((id) => id === f.id).length, f.bytes.length));
  }
  function lossRows(independent, tick) {
    let packets = [1, 2, 3].map((id) => ({ pn: id, streamId: id, bytes: [1] })), arrivals = packets.slice(0, tick), lost = tick === 4 ? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set([1]), view = (independent ? quicDeliver : tcpDeliver)(arrivals, lost);
    return packets.map(({ pn, streamId }) => view[streamId] ? view[streamId].readable ? { tiles: ["ready"], status: "Delivered" } : lost.has(pn) ? { tiles: ["lost"], status: "Missing" } : { tiles: ["held"], status: "Arrived · held" } : { tiles: ["queued"], status: "On its way" });
  }
  function setupRows(mode, tick) {
    return ["tcp+tls13", "quic"].map((stack) => {
      let resumed = mode !== 0, trips = handshakeRtts({ stack, resumed });
      if (resumed) {
        let tiles = [tick >= 1 ? "ready" : "queued", "saved"];
        return tick < trips ? { tiles, status: "Opening" } : zeroRttGuard({ zeroRtt: !0, method: mode === 1 ? "GET" : "POST" }).accepted ? { tiles, status: "Early request ready" } : tick === trips ? { tiles, status: "Wait for fresh keys" } : { tiles: ["ready", "ready"], status: "Payment ready" };
      }
      if (tick >= trips) return { tiles: ["ready", "ready"], status: "Request ready" };
      let open = stack === "tcp+tls13" && tick > 0;
      return { tiles: [open ? "ready" : "queued", "queued"], status: open ? "Securing" : "Setting up" };
    });
  }
  function journeyRows(mode, tick) {
    let wifi = { ip: "home", port: 1 }, next = mode === 1 ? wifi : { ip: "cell", port: 2 };
    return ["h2", "h3"].map((transport) => {
      let path = migrate({ transport, from: wifi, to: next });
      return tick ? path.survives ? path.pathValidation && tick === 1 ? { ...fileRow(2, 4), status: "Checking path" } : { ...fileRow(tick + 2, 4), status: tick === 1 ? "Downloading" : "Complete" } : { tiles: ["ready", "ready", "lost", "lost"], status: "Disconnected" } : { ...fileRow(2, 4), status: "On Wi-Fi" };
    });
  }
  function snapshot(part2, mode, tick) {
    return part2 === 1 ? sendOrder(mode, tick) : part2 === 2 || part2 === 3 ? lossRows(part2 === 2 ? mode === 1 : mode === 0, tick) : part2 === 4 ? setupRows(mode, tick) : journeyRows(mode, tick);
  }

  // <stdin>
  var byId = (id) => document.getElementById(id), symbols = { ready: "✓", queued: "", lost: "×", held: "Ⅱ", saved: "◇" }, prefix = "ftl.quic.studio.v1.", part = 1, lastAttempt, memory = [];
  function node(tag, content, className) {
    let element = document.createElement(tag);
    return content !== void 0 && (element.textContent = content), className && (element.className = className), element;
  }
  function historyFor(step) {
    return memory.filter((attempt) => attempt.part === step).sort((a, b) => a.when.localeCompare(b.when));
  }
  function loadHistory() {
    try {
      memory = Object.keys(localStorage).filter((key) => key.startsWith(prefix)).map((key) => JSON.parse(localStorage.getItem(key))).filter((entry) => entry && typeof entry.when == "string" && typeof entry.answer == "string");
    } catch {
      byId("error").textContent = "Saved predictions could not be read on this device.";
    }
  }
  function showHistory() {
    let history = historyFor(part), record = byId("record");
    record.hidden = !history.length, record.querySelector("ol").replaceChildren(...history.map((entry, i) => {
      let li = node("li");
      return li.append(node("strong", i === 0 ? "First prediction" : "Revision " + i)), li.append(" — " + entry.question + " You chose “" + entry.answer + "”. Result: " + entry.actual + "."), li;
    }));
  }
  function experimentTrace(mode, tick, rows) {
    return part === 1 ? "At send " + tick + ", " + rows.filter((row) => row.status === "Complete").length + " of the two files are complete." : part === 2 || part === 3 ? [
      "The server sends photo, headline, then map.",
      "The photo packet is missing.",
      "The headline packet arrives.",
      "The map packet arrives.",
      "The replacement photo packet arrives and closes the gap."
    ][tick] + " Delivered files: " + rows.filter((row) => row.status === "Delivered").length + "." : part === 4 && mode === 1 ? tick === 0 ? "The diamond marks a saved ticket. The QUIC phone asks for the homepage in its first packet, before any reply (0-RTT). The TCP phone must open its connection first." : "The TCP connection is now open, so its phone can use the ticket too. Repeating either homepage request just reads the page again." : part === 4 && mode === 2 ? [
      "The server holds the payment. Someone could resend the first packet. Acting on “send $500” twice could transfer $1,000.",
      "The QUIC phone now has fresh keys and can send the payment. The TCP phone has opened its connection and still needs the key exchange.",
      "Both phones now have fresh keys. Each can send its payment after the handshake."
    ][tick] : part === 4 ? tick === 0 ? "Both phones start on fresh connections." : "After " + tick + (tick === 1 ? " round trip" : " round trips") + ", " + rows.filter((row) => row.status === "Request ready").length + " of two phones can send a private request." : tick ? mode === 1 ? "The phone keeps its original address." : tick === 1 ? "The map server recognizes badge #7 and sends a check number to the new cellular address." : "Your phone echoes the check number back over cellular. The map server can reach your phone there and continues the download." : "The phone holds half of the map on each connection.";
  }
  function draw() {
    let exp = experiments[part - 1], tick = Number(byId("time").value), mode = Number(byId("rule").value), rows = snapshot(part, mode, tick);
    byId("count").textContent = String(tick), byId("clock").textContent = exp.unit + " · " + tick, byId("rows").replaceChildren(...rows.map((row, i) => {
      let lane = node("div", void 0, "row");
      lane.setAttribute("role", "listitem");
      let tiles = node("span", void 0, "tiles");
      return tiles.setAttribute("aria-hidden", "true"), tiles.append(...row.tiles.map((state) => node("span", symbols[state], "tile " + state))), lane.append(node("span", exp.labels[i], "file"), tiles, node("span", row.status, "status")), lane;
    })), byId("trace").textContent = experimentTrace(mode, tick, rows);
  }
  function prediction(choice) {
    if (lastAttempt) return;
    let exp = experiments[part - 1], attempt = {
      part,
      when: (/* @__PURE__ */ new Date()).toISOString(),
      question: exp.question,
      answer: exp.answers[choice],
      choices: exp.answers,
      actual: exp.answers[exp.correct],
      feedback: exp.reason,
      rule: exp.modes[0],
      tick: exp.target,
      assistance: historyFor(part).length ? "previous result available" : "none"
    };
    try {
      let id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      localStorage.setItem(prefix + id, JSON.stringify(attempt));
    } catch {
      byId("error").textContent = "This browser could not save your prediction. Enable site storage, then choose again.";
      return;
    }
    lastAttempt = attempt, memory.push(attempt), byId("error").textContent = "", byId("choices").querySelectorAll("button").forEach((button, index) => {
      button.disabled = !0, button.setAttribute("aria-pressed", String(index === choice));
    });
    let lead = choice === exp.correct ? "Your prediction matched. " : "You predicted “" + exp.answers[choice] + "”. ";
    byId("feedback").replaceChildren(node("strong", lead), "The result was “" + exp.answers[exp.correct] + "”. " + exp.reason), byId("time").value = String(exp.target), byId("controls").hidden = !1, showHistory(), draw();
  }
  function showPart() {
    let match = /^#part-([1-5])$/.exec(location.hash);
    part = match ? Number(match[1]) : 1;
    let exp = experiments[part - 1];
    lastAttempt = void 0, byId("heading").textContent = exp.heading, document.title = exp.title + " · Network studio", byId("story").replaceChildren(...[exp.opening, exp.story].filter(Boolean).map((line) => node("p", line))), byId("sender").hidden = part < 4, byId("sender-name").textContent = part === 5 ? "Map server" : "Server", byId("part-label").textContent = "Network studio / Part " + part + " of 5 · " + exp.title, byId("board-title").textContent = ["Files in the browser", "Files in the browser", "Files in the browser", "Private request setup", "Original connections"][part - 1], byId("caption").textContent = exp.caption, byId("question").textContent = exp.question, byId("choices").replaceChildren(...exp.answers.map((answer, i) => {
      let button = node("button", answer);
      return button.type = "button", button.addEventListener("click", () => prediction(i)), button;
    })), byId("feedback").replaceChildren(), byId("error").textContent = "", byId("controls").hidden = !0, byId("rule-label").textContent = exp.rule, byId("rule").replaceChildren(...exp.modes.map((mode, i) => new Option(mode, String(i)))), byId("code").value = exp.code[0], byId("syntax").textContent = "Valid rules: " + exp.code.join(" or ") + ".", byId("code-result").textContent = "", byId("code").closest("details").open = !1, byId("tick-label").textContent = exp.unit, byId("time").max = String(exp.max), byId("time").value = "0", byId("next").href = part < 5 ? "#part-" + (part + 1) : document.querySelector(".project").href, byId("next").textContent = part < 5 ? "Next experiment →" : "Continue to the coding project →", byId("parts").querySelectorAll("a").forEach((link, i) => {
      part === i + 1 ? link.setAttribute("aria-current", "step") : link.removeAttribute("aria-current");
    }), byId("record").open = !1, draw(), showHistory();
  }
  byId("parts").append(...experiments.map((exp, i) => {
    let link = node("a", String(i + 1) + ". " + exp.title);
    link.href = "#part-" + (i + 1);
    let li = node("li");
    return li.append(link), li;
  }));
  byId("rule").addEventListener("change", () => {
    byId("code").value = experiments[part - 1].code[Number(byId("rule").value)], byId("code-result").textContent = "", draw();
  });
  byId("apply").addEventListener("click", () => {
    let exp = experiments[part - 1], rule = byId("code").value.trim().replace(/\s*=\s*/g, " = "), mode = exp.code.indexOf(rule);
    if (mode < 0) {
      byId("code-result").textContent = "Unknown rule. Choose one of the rules shown above.";
      return;
    }
    byId("rule").value = String(mode), draw(), byId("code-result").textContent = "Applied " + exp.modes[mode] + ".";
  });
  byId("time").addEventListener("input", draw);
  byId("again").addEventListener("click", () => {
    showPart(), byId("choices").querySelector("button").focus();
  });
  window.addEventListener("hashchange", () => {
    /^#part-[1-5]$/.test(location.hash) && (showPart(), byId("experiment").focus(), window.scrollTo(0, 0));
  });
  showPart();
  loadHistory();
  showHistory();
})();
