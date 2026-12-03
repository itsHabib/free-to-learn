/* Browser controls and renderers for the seven hands-on workspaces. */
(() => {
  "use strict";
  const lab = (globalThis.LockfreeLab ||= {});
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const button = (id, label, primary = false) =>
    `<button type="button" data-do="${id}" class="wx-button${primary ? " wx-primary" : ""}">${esc(label)}</button>`;
  const metrics = (values) =>
    `<dl class="wx-metrics">${values.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`;
  const row = (...items) => `<div class="wx-actions">${items.join("")}</div>`;
  const choices = (id, label, opts, value) =>
    `<label class="wx-field">${esc(label)}<select data-field="${id}">${opts.map(([key, text]) => `<option value="${esc(key)}"${key === value ? " selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
  const field = (id, label, value, max = 2147483647) =>
    `<label class="wx-field">${esc(label)}<input data-field="${id}" type="number" inputmode="numeric" min="1" max="${max}" step="1" value="${esc(value)}"></label>`;
  const title = (heading, lead) =>
    `<div class="wx-heading"><h3>${esc(heading)}</h3><p>${esc(lead)}</p></div>`;
  const status = (message) =>
    `<p class="wx-status" role="status">${esc(message)}</p>`;

  // Keep delegated events local to this mount. Preserve keyboard focus when the view changes.
  function install(host, draw, handle) {
    host.replaceChildren();
    const panel = document.createElement("section");
    panel.className = "wx-panel";
    host.append(panel);
    function refresh() {
      const before = panel.contains(document.activeElement)
        ? document.activeElement
        : null;
      const key =
        before?.getAttribute("data-do") || before?.getAttribute("data-field");
      const kind = before?.hasAttribute("data-do") ? "data-do" : "data-field";
      panel.innerHTML = draw();
      if (key)
        panel
          .querySelector(`[${kind}="${CSS.escape(key)}"]`)
          ?.focus({ preventScroll: true });
    }
    panel.addEventListener("click", (event) => {
      const target = event.target.closest("button[data-do]");
      if (!target) return;
      handle(target.dataset.do, panel, refresh);
    });
    panel.addEventListener("change", (event) => {
      if (event.target.matches("select[data-field]"))
        handle("change-" + event.target.dataset.field, panel, refresh);
    });
    refresh();
  }

  function ringWorkspace(host) {
    let ring, next, message;
    function reset() {
      ring = new lab.SpscRing(4);
      // Rotate the cursors to the final slot to put the wrap one action away.
      for (let i = 0; i < 2; i++) {
        ring.push(i);
        ring.pop();
      }
      ring.push(71);
      next = 72;
      message =
        "Order 71 waits in slot 2. Write order 72 to the last slot, then inspect the next write.";
    }
    reset();
    function draw() {
      const cells = Array.from({ length: ring.capacity }, (_, index) => {
        const read = index === (ring.tail & ring.mask),
          write = index === (ring.head & ring.mask);
        const occupied = ((index - ring.tail) & ring.mask) < ring.size;
        return `<div class="wx-cell ${occupied ? "wx-filled" : ""}"><small>Slot ${index}</small><strong>${occupied ? "#" + ring.slots[index] : "·"}</strong><span class="wx-marker">${[read && "Read", write && "Write"].filter(Boolean).join(" / ") || "&nbsp;"}</span></div>`;
      }).join("");
      return (
        title(
          "Wrap the write counter",
          "Four slots hold orders until the reader takes them. The counters keep rising as the physical slots repeat.",
        ) +
        `<div class="wx-cells">${cells}</div>` +
        metrics([
          [
            "Next write",
            `${ring.head} & ${ring.mask} = ${ring.head & ring.mask}`,
          ],
          [
            "Next read",
            `${ring.tail} & ${ring.mask} = ${ring.tail & ring.mask}`,
          ],
          ["Occupied", `${ring.size} / ${ring.capacity}`],
        ]) +
        row(
          button("push", `Write #${next}`, true),
          button("pop", "Read oldest"),
          button("reset", "Reset ring"),
        ) +
        status(message)
      );
    }
    install(host, draw, (id, _, refresh) => {
      if (id === "reset") reset();
      if (id === "push") {
        const index = ring.head & ring.mask;
        message = ring.push(next)
          ? `Wrote #${next++} into slot ${index}. The next write targets slot ${ring.head & ring.mask}.`
          : "The ring is full. The writer keeps its order and retries after the reader frees a slot.";
      }
      if (id === "pop") {
        const id = ring.pop();
        message =
          id === null
            ? "The ring is empty. Its read counter stays put."
            : `Read #${id}. Slot ${(ring.tail - 1) & ring.mask} is free for a future write.`;
      }
      refresh();
    });
  }

  function traceWorkspace(host, spec) {
    let mode = spec.modes[0][0],
      sequence,
      index;
    function restart() {
      sequence = spec.trace(mode);
      index = -1;
    }
    restart();
    function draw() {
      const event = sequence[index];
      const finished = index === sequence.length - 1;
      const steps = sequence
        .map(
          (_, i) =>
            `<span class="${i <= index ? "wx-done" : ""}" aria-hidden="true"></span>`,
        )
        .join("");
      return (
        title(spec.heading, spec.lead) +
        choices("mode", spec.modeLabel, spec.modes, mode) +
        spec.visual(event, mode) +
        `<div class="wx-progress"><span>Step ${index + 1} of ${sequence.length}</span><div>${steps}</div></div>` +
        row(
          button("step", finished ? "Replay trace" : "Step forward", true),
          button("reset", "Start over"),
        ) +
        status(event ? event.text : spec.initial) +
        (finished ? `<p class="wx-note">${esc(spec.conclusion(mode))}</p>` : "")
      );
    }
    install(host, draw, (id, panel, refresh) => {
      if (id === "change-mode") {
        mode = panel.querySelector('[data-field="mode"]').value;
        restart();
      }
      if (id === "reset") restart();
      if (id === "step") {
        if (index === sequence.length - 1) restart();
        index++;
      }
      refresh();
    });
  }

  function orderingWorkspace(host) {
    traceWorkspace(host, {
      heading: "Follow one published order",
      lead: "One core writes an order number, then sets a ready flag. Another core reads the flag and looks in the slot. Step through what that reader can see.",
      modes: [
        ["relaxed", "Relaxed"],
        ["release-acquire", "Release / acquire"],
      ],
      modeLabel: "How the flag is shared",
      trace: (mode) => lab.publicationTrace(mode),
      initial:
        "Both shared values start at zero. Watch which one reaches the reader first.",
      visual: (e) =>
        `<div class="wx-route"><div><small>Producer</small><b>Write slot</b><span>Then publish flag</span></div><i aria-hidden="true">→</i><div class="wx-accent"><small>Reader sees</small><b>Flag ${e?.flag ?? 0}</b><span>Slot value ${e?.value ?? 0}</span></div></div>`,
      conclusion: (mode) =>
        mode === "relaxed"
          ? "These outcomes model two atomic values. A flag that arrives alone cannot vouch for the payload. Rerun with release / acquire."
          : "The acquire read saw the flag written by release. That link orders the earlier slot write. If two cores instead store their own flag and load the other, both loads may still see zero under release / acquire.",
    });
  }

  function contentionWorkspace(host) {
    traceWorkspace(host, {
      heading: "Race for the next ticket",
      lead: "Two writers want different tickets from the same counter. Each reads a value, then tries to change it only if it still matches. A failed compare-and-swap (CAS) must retry.",
      modes: [
        ["immediate", "Retry immediately"],
        ["backoff", "Stagger the retries"],
      ],
      modeLabel: "After a collision",
      trace: (mode) => lab.contentionTrace(mode === "backoff").steps,
      initial:
        "Each writer can read the same counter. Step until a claim fails and compare the two schedules.",
      visual: (e) =>
        metrics([
          ["Next ticket", e?.head ?? 0],
          ["CAS attempts", e?.attempts ?? 0],
          ["Failed claims", e?.failures ?? 0],
        ]),
      conclusion: (mode) =>
        mode === "immediate"
          ? "Count the failed claims. Now let one writer wait before retrying and compare the work for the same number of tickets."
          : "Spacing retries can reduce wasted attempts. The eventual winner depends on the schedule. A successful ticket claim still needs a separate signal when its payload is ready.",
    });
  }

  function epochWorkspace(host) {
    traceWorkspace(host, {
      heading: "Catch a recycled slot",
      lead: "A reader remembers the first free slot. Another worker removes that slot and tries to reuse it. Can the reader still trust the name it saved?",
      modes: [
        ["unsafe", "Compare slot only"],
        ["tag", "Compare slot and version"],
        ["epoch", "Hold reader epoch"],
      ],
      modeLabel: "Protect the saved reference",
      trace: (mode) => lab.reclamationTrace(mode).steps,
      initial:
        "The top slot starts at A. Follow its name through removal and possible reuse.",
      visual: (e) =>
        `<div class="wx-route"><div class="wx-accent"><small>Free-list head</small><b>${esc(e?.head ?? "A")}</b><span>Version ${esc(e?.tag ?? 0)}</span></div><i aria-hidden="true">·</i><div><small>Reuse guard</small><b>${e?.pinned ? "Reader active" : "Unpinned"}</b><span>${e?.retired ? "Removed slot waiting" : "No slot waiting"}</span></div></div>`,
      conclusion: (mode) =>
        ({
          unsafe:
            "A slot name can return while the list underneath has changed. Compare the same steps with a version check.",
          tag: "A different version rejects a stale comparison. A tag alone cannot protect a reader dereferencing freed memory, and a finite tag can wrap.",
          epoch:
            "A removed slot waits until readers from its old epoch have left. A stalled reader can keep that storage out of circulation.",
        })[mode],
    });
  }

  function ladder(book) {
    const depth = book.depth();
    const max = Math.max(
      1,
      ...[...depth.asks, ...depth.bids].map((level) => level.qty),
    );
    function side(levels, name) {
      const rows = levels
        .map(
          ({ price, qty }) =>
            `<tr><td>${price}</td><td class="wx-depth-qty"><svg class="wx-depth-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect x="${(100 - (100 * qty) / max).toFixed(2)}" y="0" width="${((100 * qty) / max).toFixed(2)}" height="10"/></svg><span>${qty}</span></td></tr>`,
        )
        .join("");
      return `<table class="wx-ladder wx-${name}"><caption>${name === "bids" ? "Buy bids" : "Sell offers"}</caption><thead><tr><th scope="col">Price</th><th scope="col">Units</th></tr></thead><tbody>${rows || '<tr><td colspan="2">Empty</td></tr>'}</tbody></table>`;
    }
    return `<div class="wx-ladders">${side(depth.bids, "bids")}${side(depth.asks, "asks")}</div>`;
  }

  const tradeText = (fill) =>
    `#${fill.takerId} took ${fill.qty} at ${fill.price} from #${fill.makerId}`;
  const outcomes = {
    rested: "Remaining units joined the queue.",
    filled: "The entire order traded.",
    partial: "Some units traded.",
    expired: "No more units could trade. The remainder expired.",
    canceled: "The order left the book and its slot is free.",
    unknown: "No resting order has this ID.",
    full: "The fixed pool has no free slot.",
    duplicate: "This ID already belongs to a resting order.",
    invalid: "The order fields are invalid.",
  };

  function bookWorkspace(host) {
    let book, pick, form, history, message;
    function reset() {
      book = new lab.OrderBook(8);
      book.submit("limit", "sell", 41, 101, 2);
      book.submit("limit", "sell", 42, 101, 3);
      book.submit("limit", "sell", 43, 103, 4);
      book.submit("limit", "buy", 44, 99, 3);
      form = { kind: "market", side: "buy", id: 45, price: 101, qty: 4 };
      history = [];
      pick = 0;
      message =
        "Orders #41 and #42 sell at 101. A market buy for four units should fill #41 first, then part of #42.";
    }
    reset();
    function entry() {
      const cancel = form.kind === "cancel";
      return (
        `<fieldset class="wx-order-entry"><legend>Order entry</legend><div class="wx-fields">` +
        choices(
          "kind",
          "Order type",
          [
            ["limit", "Limit"],
            ["market", "Market"],
            ["cancel", "Cancel"],
          ],
          form.kind,
        ) +
        (cancel
          ? ""
          : choices(
              "side",
              "Side",
              [
                ["buy", "Buy"],
                ["sell", "Sell"],
              ],
              form.side,
            )) +
        field("id", cancel ? "Resting order ID" : "Order ID", form.id) +
        (form.kind === "limit"
          ? field("price", "Limit price", form.price)
          : "") +
        (cancel ? "" : field("qty", "Units", form.qty)) +
        `</div>${row(button("submit", cancel ? "Cancel order" : "Submit order", true), button("reset", "Reset book"))}</fieldset>`
      );
    }
    function poolView() {
      const slots = book.slots(),
        selected = slots[pick];
      const link = (n) => (n < 0 ? "end" : `slot ${n}`);
      const description = selected.active
        ? `Slot ${pick} holds #${selected.id}, ${selected.side} ${selected.qty} at ${selected.price}. Previous ${link(selected.prev)}, next ${link(selected.next)}.`
        : `Slot ${pick} is free. Next free ${link(selected.next)}.`;
      const slotsHtml = slots
        .map(
          (s) =>
            `<button type="button" class="wx-slot ${s.active ? "wx-filled" : ""}" data-do="slot-${s.slot}" aria-pressed="${s.slot === pick}"><small>Slot ${s.slot}</small><b>${s.active ? "#" + s.id : "Free"}</b></button>`,
        )
        .join("");
      return `<div class="wx-subhead"><h4>Fixed slot pool</h4><span>${book.freeCount} of ${slots.length} free</span></div><div class="wx-pool">${slotsHtml}</div><p class="wx-inspect">${esc(description)} Version ${esc(selected.generation)}.</p>`;
    }
    function draw() {
      return (
        title(
          "Match orders by price and arrival",
          "Prices are whole ticks. A limit order sets a worst price. A market order takes the best available prices. Each column sums the units waiting at one price.",
        ) +
        '<div class="wx-subhead"><h4>Depth by price (L2)</h4><span>Total waiting units at each price</span></div>' +
        ladder(book) +
        entry() +
        status(message) +
        poolView() +
        `<div class="wx-subhead"><h4>Recent fills</h4><span>Latest command first</span></div>` +
        (history.length
          ? `<ul class="wx-fills">${history.map((f) => `<li>${esc(tradeText(f))}</li>`).join("")}</ul>`
          : '<p class="wx-empty">No units have traded yet.</p>')
      );
    }
    function readForm(panel) {
      for (const el of panel.querySelectorAll("[data-field]"))
        form[el.dataset.field] = el.value;
    }
    install(host, draw, (action, panel, refresh) => {
      readForm(panel);
      if (action === "reset") reset();
      if (action.startsWith("slot-")) pick = Number(action.slice(5));
      if (action === "submit") {
        const inputs = [...panel.querySelectorAll("input")];
        const invalid = inputs.find((i) => !i.value || !i.checkValidity());
        if (invalid) {
          invalid.setCustomValidity("Enter a positive whole number in range.");
          invalid.reportValidity();
          invalid.setCustomValidity("");
          return;
        }
        const id = Number(form.id),
          qty = Number(form.qty),
          price = Number(form.price);
        const result = book.submit(form.kind, form.side, id, price, qty);
        const fills = book.fills();
        history = [...fills, ...history].slice(0, 12);
        const traded = fills.reduce((sum, f) => sum + f.qty, 0);
        message = `Order #${id} · ${result}. ${outcomes[result] ?? ""}`;
        if (result === "partial")
          message += ` ${qty - traded} units ${form.kind === "market" ? "expired" : "remain on the book"}.`;
        if (fills.length)
          message += ` ${traded} units traded across ${fills.length} fill${fills.length === 1 ? "" : "s"}.`;
        if (
          form.kind !== "cancel" &&
          !["full", "duplicate", "invalid"].includes(result)
        )
          form.id = Math.min(2147483647, id + 1);
      }
      refresh();
    });
  }

  function pipelineWorkspace(host) {
    let pipe, book, incoming, outgoing, recent, number, kind, message;
    function reset() {
      book = new lab.OrderBook(8);
      book.submit("limit", "sell", 70, 102, 5);
      pipe = new lab.MatchingPipeline(book, 4, 2);
      incoming = [];
      outgoing = [];
      recent = null;
      number = 80;
      kind = "buy";
      message =
        "The book starts with five units for sale at 102. Enqueue a command, match one, then receive its reply.";
    }
    reset();
    function queueSide(name, items, count, capacity) {
      const cells = Array.from(
        { length: capacity },
        (_, i) =>
          `<span class="${i < count ? "wx-filled" : ""}">${items[i] === undefined ? "·" : "#" + items[i]}</span>`,
      ).join("");
      return `<div class="wx-stage"><small>${name}</small><b>${count} / ${capacity}</b><div class="wx-mini-queue">${cells}</div></div>`;
    }
    function draw() {
      const depth = book.depth(),
        units = depth.asks.reduce((s, l) => s + l.qty, 0);
      return (
        title(
          "Move one command through the engine",
          "Ingress holds commands in arrival order. One matcher changes the book. The outbound queue holds replies until a receiver takes them.",
        ) +
        `<div class="wx-pipeline">${queueSide("Ingress", incoming, pipe.ingressSize, 4)}<div class="wx-stage wx-accent"><small>Book</small><b>${units} sell units</b><span>Price 102</span></div>${queueSide("Outbound", outgoing, pipe.outboundSize, 2)}</div>` +
        choices(
          "command",
          "Next command",
          [
            ["buy", "Market buy · 2 units"],
            ["sell", "Limit sell · 3 at 102"],
          ],
          kind,
        ) +
        row(
          button("enqueue", `Enqueue #${number}`, true),
          button("match", "Match one"),
          button("receive", "Receive reply"),
          button("reset", "Reset pipeline"),
        ) +
        status(message) +
        (recent
          ? `<p class="wx-inspect"><b>Last received</b> · #${recent.id} ${esc(recent.status)}. ${recent.fills.length ? esc(recent.fills.map(tradeText).join(". ")) + "." : "No fills."}</p>`
          : "") +
        '<p class="wx-note">Try filling both outbound slots. Enqueue one more command and try to match it. Which stage needs to move first?</p>'
      );
    }
    install(host, draw, (action, panel, refresh) => {
      if (action === "reset") reset();
      if (action === "change-command")
        kind = panel.querySelector('[data-field="command"]').value;
      if (action === "enqueue") {
        const buy = kind === "buy";
        const ok = pipe.enqueue(
          buy ? "market" : "limit",
          buy ? "buy" : "sell",
          number,
          102,
          buy ? 2 : 3,
        );
        if (ok) {
          incoming.push(number);
          message = `Enqueued #${number++}. It waits behind earlier commands.`;
        } else
          message =
            "Ingress is full. The producer keeps its command and can retry after a match.";
      }
      if (action === "match") {
        const result = pipe.step();
        if (result === "matched") {
          const id = incoming.shift();
          outgoing.push(id);
          message = `Matched command #${id}. Its reply now occupies one outbound slot.`;
        } else
          message =
            result === "blocked"
              ? "Outbound is full. The next command remains in ingress and the book stays unchanged. Receive a reply to make room."
              : "Ingress is empty. Enqueue a command to run the matcher.";
      }
      if (action === "receive") {
        const reply = pipe.receive();
        if (reply) {
          recent = reply;
          outgoing.shift();
        }
        message = reply
          ? `Received reply #${reply.id}. One outbound slot is free again.`
          : "Outbound is empty. Match a waiting command to produce a reply.";
      }
      refresh();
    });
  }

  function tailWorkspace(host) {
    const original = lab.tailTrial(0);
    let active = original,
      first = null,
      guess = "",
      fix = "payload",
      triedFix = false;
    let message =
      "Inspect the four tall bars. Sort these 100 requests by time and predict the value in position 99.";
    function draw() {
      const high = Math.max(...original.samples);
      const bars = active.samples
        .map(
          (v, i) =>
            `<rect x="${i * 5}" y="${(100 - (100 * v) / high).toFixed(2)}" width="4" height="${((100 * v) / high).toFixed(2)}" class="${v > original.p50 ? "wx-slow" : ""}"><title>Request ${i + 1}, ${v} cycles</title></rect>`,
        )
        .join("");
      const groups = [...new Set(active.samples)]
        .sort((a, b) => a - b)
        .map(
          (v) =>
            `${active.samples.filter((n) => n === v).length} at ${v} cycles`,
        )
        .join(" · ");
      const chart = `<figure class="wx-chart"><figcaption>Request time <span>Modeled cycles</span></figcaption><div class="wx-plot"><div class="wx-axis"><span>${high}</span><span>0</span></div><div class="wx-bars" aria-hidden="true"><svg class="wx-bars-svg" viewBox="0 0 500 100" preserveAspectRatio="none">${bars}</svg></div></div><div class="wx-xaxis"><span>Request 1</span><span>50</span><span>100</span></div><p>${esc(groups)}</p></figure>`;
      let actions = row(
        choices(
          "guess",
          "Predicted P99",
          [
            ["", "Choose a time"],
            ...[original.p50, original.p99].map((v) => [
              String(v),
              `${v} cycles`,
            ]),
          ],
          guess,
        ),
        button("predict", "Check prediction", true),
      );
      if (first !== null) {
        actions =
          metrics([
            ["P50", `${active.p50} cycles`],
            ["P99", `${active.p99} cycles`],
            ["Transfers", active.bounces],
          ]) +
          row(
            choices(
              "repair",
              "Where would you add 56 bytes?",
              [
                ["payload", "After the last order slot"],
                ["counters", "Between the two counters"],
              ],
              fix,
            ),
            button("test", "Replay with repair", true),
            button("baseline", "Show baseline"),
          );
      }
      const result =
        first === null
          ? ""
          : `<p class="wx-note">First prediction ${first} cycles. The baseline P99 is ${original.p99} cycles. ${triedFix ? "Compare both runs on the same scale." : "Try a repair on the same 100 requests."}</p>`;
      return (
        title(
          "Find the slow request at rank 99",
          "The model times one queue writer across 100 requests. Another core updates a nearby counter before every 25th request. The 99th percentile (P99) is the 99th time in sorted order here.",
        ) +
        chart +
        actions +
        status(message) +
        result
      );
    }
    install(host, draw, (action, panel, refresh) => {
      if (action === "change-guess")
        guess = panel.querySelector('[data-field="guess"]').value;
      if (action === "change-repair")
        fix = panel.querySelector('[data-field="repair"]').value;
      if (action === "predict" && !guess)
        message =
          "Choose a predicted time, then check it against the sorted requests.";
      if (action === "predict" && guess) {
        first = Number(guess);
        host.dispatchEvent(
          new CustomEvent("exam-attempt", {
            bubbles: true,
            detail: {
              stage: "rank",
              question: "Predicted P99",
              choice: first,
              correct: first === original.p99,
              result: original.p99,
            },
          }),
        );
        message = `${first === original.p99 ? "Correct." : "Check the rank."} Positions 1–96 cost ${original.p50} cycles. Positions 97–100 cost ${original.p99}, including position 99.`;
      }
      if (action === "test") {
        const separate = fix === "counters";
        active = lab.tailTrial(separate ? 56 : 0);
        triedFix = true;
        host.dispatchEvent(
          new CustomEvent("exam-attempt", {
            bubbles: true,
            detail: {
              stage: "repair",
              question: "Where would you add 56 bytes?",
              choice: fix,
              correct: separate,
              p99: active.p99,
              transfers: active.bounces,
            },
          }),
        );
        message = separate
          ? `The counters sit on separate lines. The same four writes cause ${active.bounces} transfers. P99 falls to ${active.p99} cycles.`
          : `Space after the orders leaves the counters together. ${active.bounces} ownership transfers remain. Try moving the counters apart.`;
      }
      if (action === "baseline") {
        active = original;
        message =
          "The original trace is back. Compare its tall bars and transfer count with your repaired run.";
      }
      refresh();
    });
  }

  const workspaces = {
    2: ringWorkspace,
    3: orderingWorkspace,
    4: contentionWorkspace,
    5: epochWorkspace,
    6: bookWorkspace,
    7: pipelineWorkspace,
    8: tailWorkspace,
  };
  lab.mountWorkspace = function mountWorkspace(number, host) {
    if (!workspaces[number])
      throw new RangeError("Choose a workspace from lessons 2–8");
    workspaces[number](host);
  };
})();
