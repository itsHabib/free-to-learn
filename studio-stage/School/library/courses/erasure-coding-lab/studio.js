(() => {
  // rs-engine.js
  var powers = new Uint8Array(510), logs = new Uint8Array(256), power = 1;
  for (let i = 0; i < 255; i++)
    powers[i] = power, powers[i + 255] = power, logs[power] = i, power <<= 1, power & 256 && (power ^= 285);
  function byte(value) {
    if (!Number.isInteger(value) || value < 0 || value > 255)
      throw new RangeError("A field element must be an integer from 0 to 255.");
    return value;
  }
  function product(a, b) {
    return a === 0 || b === 0 ? 0 : powers[logs[a] + logs[b]];
  }
  function mul(a, b) {
    return product(byte(a), byte(b));
  }
  function exp(n) {
    if (!Number.isSafeInteger(n)) throw new RangeError("Expected an integer exponent.");
    return powers[(n % 255 + 255) % 255];
  }
  function inv(a) {
    if (byte(a) === 0) throw new RangeError("Zero has no multiplicative inverse.");
    return powers[255 - logs[a]];
  }
  function pow(a, n) {
    if (byte(a), !Number.isSafeInteger(n)) throw new RangeError("Expected an integer exponent.");
    if (n === 0) return 1;
    if (a !== 0) return exp(logs[a] * (n % 255));
    if (n < 0) throw new RangeError("Zero has no negative power.");
    return 0;
  }
  function byteRow(row) {
    if (row instanceof Uint8Array) return row;
    if (!Array.isArray(row)) throw new TypeError("Expected a row of bytes.");
    return Uint8Array.from(row, byte);
  }
  function identity(size) {
    return Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_2, c) => +(r === c)));
  }
  function addScaled(target, source, coefficient) {
    if (coefficient !== 0)
      for (let i = 0; i < target.length; i++)
        target[i] ^= product(coefficient, source[i]);
  }
  function elimination(matrix, steps) {
    let size = matrix.length, unit = identity(size), rows = Array.from(matrix, (row, i) => {
      let values = byteRow(row);
      if (values.length !== size) throw new RangeError("The matrix must be square.");
      return [...values, ...unit[i]];
    });
    function record(label) {
      steps && steps.push({ label, matrix: rows.map((row) => row.slice()) });
    }
    record("Start with the surviving rows on the left and the identity on the right.");
    for (let col = 0; col < size; col++) {
      let pivot = rows.findIndex((row, i) => i >= col && row[col] !== 0);
      if (pivot < 0) throw new RangeError("Singular matrix: the surviving rows do not give enough independent equations.");
      pivot !== col && ([rows[col], rows[pivot]] = [rows[pivot], rows[col]], record(`Swap rows ${col + 1} and ${pivot + 1}.`));
      let scale = inv(rows[col][col]);
      scale !== 1 && (rows[col] = rows[col].map((value) => product(value, scale)), record(`Multiply row ${col + 1} by ${scale} to make its pivot 1.`)), rows.forEach((row, i) => {
        let coefficient = row[col];
        i === col || coefficient === 0 || (addScaled(row, rows[col], coefficient), record(`Add ${coefficient} times row ${col + 1} to row ${i + 1} to clear column ${col + 1}.`));
      });
    }
    return record("Left side is the identity. Read the inverse on the right."), rows.map((row) => row.slice(size));
  }
  function invert(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0)
      throw new RangeError("Expected a nonempty square matrix.");
    return elimination(matrix);
  }
  function dimensions(k, m, kind) {
    if (!Number.isInteger(k) || !Number.isInteger(m) || k < 1 || m < 1 || k + m > 256)
      throw new RangeError("Use at least one data and one parity shard, up to 256 total.");
    if (kind === "xor" && m !== 1) throw new RangeError("Single XOR parity uses m = 1.");
    if ((kind === "raid6" || kind === "duplicate") && m !== 2)
      throw new RangeError("This example uses two parity shards.");
  }
  function combine(coefficients, inputs) {
    let output = new Uint8Array(inputs[0].length);
    return coefficients.forEach((weight, i) => addScaled(output, inputs[i], weight)), output;
  }
  function generator(k, m, kind = "vandermonde") {
    dimensions(k, m, kind);
    let top = identity(k), parity = Array.from({ length: m }, () => Array(k).fill(1));
    switch (kind) {
      case "xor":
      case "duplicate":
        return top.concat(parity);
      case "raid6":
        return parity[1] = parity[1].map((_, c) => exp(c)), top.concat(parity);
      case "cauchy":
        return top.concat(parity.map((row, r) => row.map((_, c) => inv(k + r ^ c))));
      case "vandermonde": {
        let evaluation = (point) => Array.from({ length: k }, (_, c) => pow(point, c)), basis = invert(top.map((_, r) => evaluation(r)));
        return top.concat(parity.map((_, r) => Array.from(combine(evaluation(k + r), basis))));
      }
      default:
        throw new RangeError(`Unknown generator: ${kind}.`);
    }
  }
  function sameWidth(rows) {
    if (rows.some((row) => row.length !== rows[0].length))
      throw new RangeError("All present shards must have equal byte length.");
  }
  function encodeRows(data, matrix) {
    let parity = matrix.slice(data.length).map((row) => combine(row, data));
    return data.map((row) => Uint8Array.from(row)).concat(parity);
  }
  function encode(data, m, kind = "vandermonde") {
    if (!Array.isArray(data)) throw new TypeError("Expected an array of data shards.");
    let matrix = generator(data.length, m, kind), rows = Array.from(data, byteRow);
    return sameWidth(rows), encodeRows(rows, matrix);
  }
  function recover(shards, k, m, kind = "vandermonde", trace = !1) {
    let matrix = generator(k, m, kind);
    if (!Array.isArray(shards) || shards.length !== k + m)
      throw new RangeError("Expected one shard or null for every generator row.");
    let rows = Array.from(shards, (row) => row === null ? null : byteRow(row)), present = rows.flatMap((row, i) => row === null ? [] : [i]);
    if (present.length < k)
      throw new RangeError(`Only ${present.length} readable shards. Need at least ${k} to recover uniquely.`);
    let selected = present.slice(0, k);
    sameWidth(present.map((i) => rows[i]));
    let steps = [], inverse = elimination(selected.map((i) => matrix[i]), trace ? steps : null), survivors = selected.map((i) => rows[i]), data = inverse.map((row) => combine(row, survivors)), rebuilt = encodeRows(data, matrix);
    for (let i of present)
      if (rows[i].some((value, j) => value !== rebuilt[i][j]))
        throw new Error("Surviving shards disagree with the rebuilt codeword. Check trusted checksums.");
    return { shards: rebuilt, selected, inverse, steps };
  }
  function crc32(bytes) {
    let crc = 4294967295;
    for (let value of byteRow(bytes)) {
      crc ^= value;
      for (let bit = 0; bit < 8; bit++)
        crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
    }
    return (crc ^ 4294967295) >>> 0;
  }
  function verify(shards, checksums) {
    if (!Array.isArray(shards) || !checksums || checksums.length !== shards.length)
      throw new RangeError("Expected one trusted checksum per shard.");
    let mismatches = [];
    for (let i = 0; i < shards.length; i++) {
      let checksum = checksums[i];
      if (!Number.isInteger(checksum) || checksum < 0 || checksum > 4294967295)
        throw new RangeError("Expected an unsigned 32-bit checksum.");
      shards[i] !== null && crc32(shards[i]) !== checksum && mismatches.push(i);
    }
    return mismatches;
  }

  // studio-model.js
  function copiesVersusChecks(dataDrives) {
    if (!Number.isInteger(dataDrives) || dataDrives < 2 || dataDrives > 12) throw new RangeError("Use 2 to 12 data drives.");
    let copyDrives = dataDrives * 3, checkDrives = dataDrives + 2;
    return {
      copyDrives,
      checkDrives,
      copyExtra: copyDrives - dataDrives,
      checkExtra: 2,
      copyPairs: countSurvivingPairs(copyDrives, (pair) => copiesSurvive(pair, dataDrives)),
      checkPairs: countSurvivingPairs(checkDrives, (pair) => checksSurvive(pair, dataDrives))
    };
  }
  function countSurvivingPairs(total, survives) {
    let tried = 0, survived = 0;
    for (let a = 0; a < total; a++)
      for (let b = a + 1; b < total; b++)
        tried++, survives([a, b]) && survived++;
    return { tried, survived };
  }
  function copiesSurvive(dead, dataDrives) {
    for (let video = 0; video < dataDrives; video++)
      if ([0, 1, 2].map((c) => c * dataDrives + video).every((drive) => dead.includes(drive))) return !1;
    return !0;
  }
  function checksSurvive(dead, dataDrives) {
    let data = Array.from({ length: dataDrives }, (_, i) => [(17 * i + 3) % 256, (29 * i + 11) % 256]), shards = encode(data, 2, "cauchy"), damaged = shards.map((row, i) => dead.includes(i) ? null : row), { shards: rebuilt } = recover(damaged, dataDrives, 2, "cauchy");
    return rebuilt.every((row, i) => row.every((value, j) => value === shards[i][j]));
  }
  var SUM_DRIVES = [4, 7, 1, 6];
  function sumRepair(lostCount) {
    if (lostCount !== 1 && lostCount !== 2) throw new RangeError("Lose one or two drives.");
    let total = SUM_DRIVES.reduce((s, v) => s + v, 0), lost = lostCount === 1 ? [1] : [1, 2], known = SUM_DRIVES.reduce((s, v, i) => lost.includes(i) ? s : s + v, 0), missing = total - known;
    if (lostCount === 1) return { total, lost, missing, candidates: [[missing]] };
    let candidates = [];
    for (let a = 0; a <= 9; a++) {
      let b = missing - a;
      b >= 0 && b <= 9 && candidates.push([a, b]);
    }
    return { total, lost, missing, candidates };
  }
  var CURVE_DATA = [3, 5, 5, 4], CURVE_XS = [0, 1, 2, 3, 4, 5], LOSS_ORDER = [1, 4, 2];
  function lagrange(points, x) {
    let sum = 0;
    for (let [xi, yi] of points) {
      let term = yi;
      for (let [xj] of points) xj !== xi && (term *= (x - xj) / (xi - xj));
      sum += term;
    }
    return sum;
  }
  function curvePoints() {
    let base = CURVE_DATA.map((y, x) => [x, y]);
    return CURVE_XS.map((x) => [x, lagrange(base, x)]);
  }
  function curveRepair(lostCount) {
    if (!Number.isInteger(lostCount) || lostCount < 0 || lostCount > 3) throw new RangeError("Lose 0 to 3 points.");
    let all = curvePoints(), lost = LOSS_ORDER.slice(0, lostCount), survivors = all.filter((_, i) => !lost.includes(i));
    if (survivors.length >= 4) {
      let fit = survivors.slice(0, 4), exact = all.every(([x, y]) => Math.abs(lagrange(fit, x) - y) < 1e-9);
      return { all, lost, survivors, unique: exact, rival: null };
    }
    return { all, lost, survivors, unique: !1, rival: (x) => lagrange(all.slice(0, 4), x) + 0.4 * survivors.reduce((p, [sx]) => p * (x - sx), 1) };
  }
  function byteMath(a, b) {
    if (![a, b].every((v) => Number.isInteger(v) && v >= 1 && v <= 255)) throw new RangeError("Use bytes from 1 to 255.");
    let ordinary = a * b, wheel = mul(a, b), undone = mul(wheel, inv(b));
    return { a, b, ordinary, fitsByte: ordinary <= 255, wheel, undone, wheelBigger: wheel > a };
  }
  var ROT_FILE = "FREE TO LEARN!!!";
  function bitRot(rotShard, checkFirst) {
    if (!Number.isInteger(rotShard) || rotShard < 0 || rotShard > 5) throw new RangeError("Pick shard 1 to 6.");
    let bytes = Array.from(ROT_FILE, (ch) => ch.charCodeAt(0)), data = [0, 1, 2, 3].map((i) => bytes.slice(i * 4, i * 4 + 4)), clean = encode(data, 2, "cauchy"), fingerprints = clean.map((row) => crc32(row)), stored = clean.map((row) => Uint8Array.from(row));
    stored[rotShard][1] ^= 4;
    let flagged = checkFirst ? verify(stored, fingerprints) : [], readable = stored.map((row, i) => flagged.includes(i) ? null : row), used = readable.flatMap((row, i) => row ? [i] : []).slice(0, 4), firstFour = readable.map((row, i) => used.includes(i) ? row : null), { shards } = recover(firstFour, 4, 2, "cauchy"), text = shards.slice(0, 4).flatMap((row) => Array.from(row)).map((c) => String.fromCharCode(c)).join("");
    return { flagged, used, text, correct: text === ROT_FILE };
  }

  // studio-steps.js
  var list = (items) => items.join(", "), STEPS = [
    {
      id: "copies",
      title: "Copies vs Check Slices",
      intro: "A video site stores videos across data drives, and drives die. Three full copies triple the disk count. The check-slice plan keeps two extra parity drives beside the 6 data drives below. Predict the parity overhead at 6 data drives first; committing unlocks the slider across 2 to 12 drives.",
      knob: { label: "Data drives of videos", min: 2, max: 12, value: 6 },
      lockKnobBeforeCommit: !0,
      questionVersion: "overhead-v2",
      question: "At this slider setting, how much extra disk overhead do the two check drives add above the data drives?",
      choices: [
        { id: "under50", label: "Under 50% extra disk (fewer than half as many check drives as data drives)." },
        { id: "exact50", label: "Exactly 50% extra disk (half as many check drives as data drives)." },
        { id: "over50", label: "Over 50% extra disk (more than half as many check drives as data drives)." }
      ],
      run({ value }) {
        let r = copiesVersusChecks(value), pct = Math.round(r.checkExtra / value * 100);
        return {
          answer: r.checkExtra * 2 < value ? "under50" : r.checkExtra * 2 === value ? "exact50" : "over50",
          detail: r,
          observed: `Three copies: ${r.copyDrives} drives (+200% overhead), ${r.copyPairs.survived} of ${r.copyPairs.tried} pairs survived. Check slices: ${r.checkDrives} drives (+${pct}% overhead), ${r.checkPairs.survived} of ${r.checkPairs.tried} pairs survived.`,
          explain: `The studio erased and rebuilt every two-drive failure pair. Two check drives add +${pct}% disk overhead here (versus +200% for three copies) while surviving every pair—at the trade that repairing one lost drive reads ${value} surviving drives.`
        };
      }
    },
    {
      id: "double-loss",
      title: "Two Dead Drives",
      intro: "Here are four data drives, each holding one digit, plus one <em>sum drive</em> that stores their total. When one drive dies, the total tells you exactly what it held. Now try losing two drives at the same moment.",
      knob: { label: "Drives lost at once", min: 1, max: 2, value: 2 },
      question: "The sum drive is still healthy. Can it tell you exactly what the lost drives held?",
      choices: [
        { id: "one", label: "Yes. Take the survivors away from the total and the answer is left." },
        { id: "many", label: "No. More than one answer fits." }
      ],
      run({ value }) {
        let r = sumRepair(value), pairs = r.candidates.map((c) => c.join(" and "));
        return {
          answer: r.candidates.length === 1 ? "one" : "many",
          detail: r,
          observed: r.candidates.length === 1 ? `The lost drive must hold ${r.missing}. Exactly one answer.` : `The two lost drives must add up to ${r.missing}. ${r.candidates.length} different pairs fit: ${list(pairs)}.`,
          explain: "One total is one clue, and one clue pins down one unknown, not two. Real drives hold numbers from 0 to 255, so even more pairs add up to the same sum. Surviving two losses needs two different clues: the next step shows how to make them."
        };
      }
    },
    {
      id: "curve",
      title: "Dots on a Curve",
      intro: "Treat the four data values as the heights of four dots. Exactly one smooth curve with up to two bends passes through all four. Read that same curve at two more places and store those heights on two check drives. Six dots now share one curve. Choose how many drives die—even losing data and check dots together leaves four dots to redraw the curve.",
      knob: { label: "Dots lost", min: 0, max: 3, value: 2 },
      question: "Can the surviving dots redraw the exact original curve, lost data included?",
      choices: [
        { id: "gone", label: "No. Lost data dots are gone for good." },
        { id: "exact", label: "Yes, exactly." }
      ],
      run({ value }) {
        let r = curveRepair(value), heights = r.lost.map((i) => `dot ${i + 1} at height ${r.all[i][1].toFixed(0)}`);
        return {
          answer: r.unique ? "exact" : "gone",
          detail: r,
          observed: r.unique ? r.lost.length ? `The curve through four survivors passes through every lost dot: ${list(heights)}.` : "Nothing was lost. Any four of the six dots redraw the same curve." : "Only three dots survive. The dashed curve passes through all three survivors too, yet it misses the lost dots.",
          explain: r.unique ? "Four dots fix one curve, so any four survivors are enough, whichever ones died. This is the idea behind Reed-Solomon codes, which protect real storage systems." : "Three dots allow endless curves, just as one total allowed many pairs. Two check dots cover any two losses; a third loss needs a third check dot."
        };
      }
    },
    {
      id: "byte",
      title: "Wrapping Past 255",
      intro: "Each drive stores numbers as bytes — eight on/off switches (called bits) holding whole numbers from <code>0</code> to <code>255</code>. Curve math multiplies and divides, and ordinary products soon pass <code>255</code> and stop fitting in one byte. Storage systems use a <em>byte wheel</em> instead: every product lands back on the wheel, and dividing by the same number takes you back where you started. The wheel steps in a special scramble order, not ordinary clock counting, so expect answers that look odd at first.",
      knob: { label: "Multiply 200 by", min: 2, max: 20, value: 2 },
      question: "On the byte wheel, does 200 times this number come out bigger than 200?",
      choices: [
        { id: "bigger", label: "Bigger than 200." },
        { id: "smaller", label: "Smaller than 200." }
      ],
      run({ value }) {
        let r = byteMath(200, value);
        return {
          answer: r.wheelBigger ? "bigger" : "smaller",
          detail: r,
          observed: `Ordinary product: ${r.ordinary}, too big for one byte. Wheel product: ${r.wheel}, still one byte. Dividing ${r.wheel} by ${value} on the wheel gives back ${r.undone}.`,
          explain: "Wheel answers do not track size, and they do not need to. Every answer fits in one byte and every step reverses exactly, so the curve trick works on real bytes without overflow or lost information."
        };
      }
    },
    {
      id: "rot",
      title: "Quiet Data Decay",
      intro: "Rebuilding works when a drive admits it is dead. Sometimes a drive keeps answering while one stored bit has quietly flipped: <em>bit rot</em>. Each slice saves a short check number worked out from its contents — a <em>fingerprint</em> (called a checksum). A flipped bit changes the fingerprint. The file is four data slices plus two check slices. Pick which slice rots, and whether to check fingerprints first.",
      knob: { label: "Slice that rots", min: 1, max: 6, value: 3 },
      toggle: "Check fingerprints before rebuilding",
      question: "Every drive reports “OK”. The rebuild uses the first four slices that answer. Will the file come back exactly right?",
      choices: [
        { id: "right", label: "Yes. Every drive said it was fine." },
        { id: "wrong", label: "No. The file comes back damaged." }
      ],
      run({ value, toggle }) {
        let r = bitRot(value - 1, toggle), flagged = toggle ? r.flagged.length ? `Fingerprints flagged slice ${r.flagged[0] + 1}.` : "Fingerprints flagged nothing." : "Fingerprints were not checked.", explain = "A rotted slice fed the rebuild and nothing complained. Turn on the fingerprint check: the bad slice becomes a known missing slice, and a healthy check slice takes its place.";
        return r.correct && toggle && (explain = "The fingerprint turned a silent error into a known missing slice, so the rebuild skipped it. Real systems also <em>scrub</em>: they reread every slice in the background to catch rot before a second failure arrives."), r.correct && !toggle && (explain = "The rot hit a check slice the rebuild never read, so this run was lucky. Move the rot to a data slice and run again."), {
          answer: r.correct ? "right" : "wrong",
          detail: r,
          observed: `Rebuilt file: “${r.text}”. Slices used: ${list(r.used.map((i) => i + 1))}. ${flagged}`,
          explain
        };
      }
    }
  ];

  // <stdin>
  var studio = typeof document < "u" ? document.getElementById("studio") : null, room = typeof document < "u" ? document.getElementById("lesson-room") : null, wantsLessons = room !== null && typeof location < "u" && (new URLSearchParams(location.search).has("lessons") || location.hash !== "");
  studio && !wantsLessons && (studio.hidden = !1, room && (room.hidden = !0), mount());
  function mount() {
    let $ = (id) => document.getElementById(id), svg = $("picture"), key = "ftl.erasure-studio.attempts.v1", attempts = [];
    try {
      attempts = JSON.parse(localStorage.getItem(key) ?? "[]").filter((a) => a && typeof a.step == "string");
    } catch {
      attempts = [];
    }
    let index = 0, ran = null;
    STEPS.forEach((step, i) => {
      let b = document.createElement("button");
      b.type = "button", b.textContent = i + 1 + ". " + step.title, b.addEventListener("click", () => show(i)), $("studio-tabs").append(b);
    }), $("knob").addEventListener("input", () => {
      clear(), draw();
    }), $("toggle").addEventListener("change", () => {
      clear(), draw();
    }), $("run").addEventListener("click", run);
    function hasCurrentAttempt(step) {
      let choiceIds = new Set(step.choices.map((c) => c.id));
      return attempts.some(
        (a) => a.step === step.id && (!step.questionVersion || a.questionVersion === step.questionVersion) && choiceIds.has(a.prediction)
      );
    }
    function state() {
      return { value: Number($("knob").value), toggle: $("toggle").checked };
    }
    function show(i) {
      index = i;
      let step = STEPS[i];
      [...$("studio-tabs").children].forEach((b, j) => b.setAttribute("aria-current", j === i ? "step" : "false")), $("part-number").textContent = "Part " + (i + 1) + " of 5", $("step-title").textContent = step.title, $("step-intro").innerHTML = step.intro, $("knob-label").textContent = step.knob.label, Object.assign($("knob"), {
        min: step.knob.min,
        max: step.knob.max,
        step: 1,
        value: step.knob.value,
        disabled: !!(step.lockKnobBeforeCommit && !hasCurrentAttempt(step))
      }), $("toggle-row").hidden = !step.toggle, $("toggle").checked = !1, $("toggle-label").textContent = step.toggle ?? "", $("question").textContent = step.question, $("choices").replaceChildren(...step.choices.map(choice)), clear(), draw();
    }
    function choice(c) {
      let label = document.createElement("label"), input = document.createElement("input");
      return Object.assign(input, { type: "radio", name: "answer", value: c.id }), input.addEventListener("change", () => {
        $("need-prediction").textContent = "";
      }), label.append(input, " " + c.label), label;
    }
    function clear() {
      ran = null, $("outcome").hidden = !0, $("need-prediction").textContent = "", $("knob-value").textContent = $("knob").value, document.querySelectorAll("input[name=answer]").forEach((r) => {
        r.checked = !1;
      });
    }
    function run() {
      let picked = document.querySelector("input[name=answer]:checked");
      if (!picked) {
        $("need-prediction").textContent = "Pick a prediction first. The result stays hidden until you commit.";
        return;
      }
      let step = STEPS[index];
      ran = step.run(state());
      let held = picked.value === ran.answer;
      $("verdict").textContent = held ? "Your prediction held." : "Your prediction failed. Look at what happened instead.", $("verdict").className = "verdict " + (held ? "held" : "failed"), $("observed").textContent = ran.observed, $("explain").innerHTML = ran.explain, $("outcome").hidden = !1, attempts.push({
        step: step.id,
        questionVersion: step.questionVersion ?? "v1",
        setting: state(),
        prediction: picked.value,
        result: ran.answer,
        held,
        at: (/* @__PURE__ */ new Date()).toISOString()
      }), $("knob").disabled = !1;
      try {
        localStorage.setItem(key, JSON.stringify(attempts)), $("history-status").textContent = "";
      } catch {
        $("history-status").textContent = "Predictions are kept for this visit only.";
      }
      history(), draw();
    }
    function history() {
      $("history-count").textContent = "Your predictions (" + attempts.length + ")", $("history").replaceChildren(...attempts.slice(-20).map((a) => {
        let li = document.createElement("li"), step = STEPS.find((s) => s.id === a.step);
        return li.textContent = (step ? step.title : a.step) + ", setting " + a.setting.value + ": " + (a.held ? "held" : "failed"), li;
      }));
    }
    function draw() {
      svg.replaceChildren();
      let s = state(), caption = [drawCopies, drawSum, drawCurve, drawWheel, drawRot][index](s);
      $("picture-caption").textContent = caption, svg.setAttribute("aria-label", caption);
    }
    function node(tag, attrs, text) {
      let n = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      return text !== void 0 && (n.textContent = text), svg.append(n), n;
    }
    function drawCopies({ value }) {
      let r = copiesVersusChecks(value);
      return [["Three copies of " + value + " drives", r.copyDrives, () => "copy"], [value + " data drives + 2 check slices", r.checkDrives, (i) => i >= value ? "check" : "data"]].forEach(([name, count, kind], row) => {
        let y = 30 + row * 90;
        node("text", { x: 10, y, class: "svg-label" }, name + ": " + count + " drives");
        let w = Math.min(26, 340 / count);
        for (let i = 0; i < count; i++) node("rect", { x: 10 + i * w, y: y + 12, width: w - 3, height: 34, rx: 3, class: "drive " + kind(i) });
      }), `Top row: ${r.copyDrives} drives for three copies. Bottom row: ${value} data drives and 2 check drives.`;
    }
    function drawSum({ value }) {
      let lost = value === 1 ? [1] : [1, 2], total = SUM_DRIVES.reduce((a, b) => a + b, 0);
      return [...SUM_DRIVES, total].forEach((v, i) => {
        let x = 14 + i * 68, dead = lost.includes(i);
        node("rect", { x, y: 50, width: 58, height: 70, rx: 5, class: "drive " + (i === 4 ? "check" : "data") + (dead ? " dead" : "") }), node("text", { x: x + 29, y: 96, class: "svg-value", "text-anchor": "middle" }, dead ? "?" : String(v)), node("text", { x: x + 29, y: 145, class: "svg-label", "text-anchor": "middle" }, i === 4 ? "sum" : "drive " + (i + 1));
      }), `Four data drives and one sum drive holding ${total}. ${lost.length === 1 ? "Drive 2 is dead." : "Drives 2 and 3 are dead."}`;
    }
    function drawCurve({ value }) {
      let r = curveRepair(value), X = (x) => 30 + x * 60, Y = (y) => 180 - y * 28, path = (f) => Array.from({ length: 51 }, (_, i) => {
        let x = i / 10;
        return (i ? "L" : "M") + X(x).toFixed(1) + " " + Math.max(4, Math.min(196, Y(f(x)))).toFixed(1);
      }).join(" ");
      return node("line", { x1: 20, y1: 180, x2: 350, y2: 180, class: "axis" }), node("path", { d: path((x) => lagrange(r.all.slice(0, 4), x)), class: "curve" }), ran && r.rival && node("path", { d: path(r.rival), class: "curve rival" }), r.all.forEach(([x, y], i) => {
        let lost = r.lost.includes(i);
        node("circle", { cx: X(x), cy: Y(y), r: 8, class: "dot " + (i < 4 ? "data" : "check") + (lost ? " lost" : "") }), node("text", { x: X(x), y: 194, class: "svg-small", "text-anchor": "middle" }, i < 4 ? "data" : "check");
      }), `Six dots on one curve: four data dots, two check dots. ${r.lost.length} lost, drawn hollow.` + (ran && r.rival ? " A dashed rival curve also fits the survivors." : "");
    }
    function drawWheel({ value }) {
      let r = byteMath(200, value), cx = 100, cy = 100, rad = 78;
      node("circle", { cx, cy, r: rad, class: "wheel" }), node("line", { x1: cx, y1: cy - rad - 9, x2: cx, y2: cy - rad + 9, class: "origin" }), node("text", { x: cx, y: cy - rad + 26, class: "svg-small", "text-anchor": "middle" }, "0");
      let mark = (v, cls, label) => {
        let a = v / 256 * 2 * Math.PI - Math.PI / 2;
        node("circle", { cx: cx + rad * Math.cos(a), cy: cy + rad * Math.sin(a), r: 7, class: "mark " + cls }), node("text", { x: cx + (rad - 26) * Math.cos(a), y: cy + (rad - 26) * Math.sin(a) + 5, class: "svg-small", "text-anchor": "middle" }, label);
      };
      mark(200, "start", "200"), ran && mark(r.wheel, "answer", String(r.wheel)), node("text", { x: cx, y: cy + 5, class: "svg-small", "text-anchor": "middle" }, "0 to 255");
      let scale = 150 / Math.max(r.ordinary, 255);
      return node("text", { x: 200, y: 40, class: "svg-label" }, "Ordinary product"), node("rect", { x: 200, y: 52, width: Math.max(4, r.ordinary * scale), height: 22, class: "bar over" }), node("line", { x1: 200 + 255 * scale, y1: 46, x2: 200 + 255 * scale, y2: 82, class: "limit" }), node("text", { x: 200, y: 102, class: "svg-small" }, "red mark ="), node("text", { x: 200, y: 127, class: "svg-small" }, "255 ceiling"), `The byte wheel holds 0 to 255, starting from the 0 tick at the top, with 200 marked. The ordinary product ${r.ordinary} overshoots the red 255 ceiling mark.` + (ran ? ` Wheel product ${r.wheel} is marked too.` : "");
    }
    function drawRot({ value, toggle }) {
      let r = ran ? bitRot(value - 1, toggle) : null;
      for (let i = 0; i < 6; i++) {
        let x = 8 + i * 58, rot = i === value - 1, used = r && r.used.includes(i);
        node("rect", { x, y: 50, width: 50, height: 80, rx: 5, class: "drive " + (i < 4 ? "data" : "check") + (used ? " used" : "") }), node("text", { x: x + 25, y: 98, class: "svg-value", "text-anchor": "middle" }, "OK"), node("text", { x: x + 25, y: 150, class: "svg-small", "text-anchor": "middle" }, (i < 4 ? "data " : "check ") + (i + 1)), rot && node("text", { x: Math.min(318, Math.max(46, x + 25)), y: 38, class: "svg-small warn", "text-anchor": "middle" }, "bit flipped");
      }
      return `Four data slices and two check slices, all reporting OK. Slice ${value} has a flipped bit, yet still says OK.` + (r ? " Thick outlines mark the four slices the rebuild used." : "");
    }
    history(), show(0);
  }
})();
