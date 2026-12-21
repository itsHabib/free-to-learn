// Pure deterministic card interpreter, step-by-step trace machine, Python line mapper,
// 511-river exhaustive oracle, and URL-safe share-code codec for Tack's River.
// Zero DOM dependencies.

export const OPS = Object.freeze({
  LAY: "LAY",
  STEP: "STEP",
  SERVE: "SERVE",
  REPEAT: "REPEAT",
  UNTIL: "UNTIL",
  IF: "IF",
});

export const CONDS = Object.freeze({
  DRY_AHEAD: "DRY_AHEAD",
  BELL_AHEAD: "BELL_AHEAD",
  WATER_AHEAD: "WATER_AHEAD",
  ISLAND_AHEAD: "ISLAND_AHEAD",
});

export const OUTCOMES = Object.freeze({
  DELIVERED_TO_BELL: "DELIVERED_TO_BELL",
  SERVED_TO_FROG: "SERVED_TO_FROG",
  CAUGHT_BY_RESCUE_BOAT: "CAUGHT_BY_RESCUE_BOAT",
  BLOCKED_LAY_ON_PLANK: "BLOCKED_LAY_ON_PLANK",
  BLOCKED_LAY_ON_LAND: "BLOCKED_LAY_ON_LAND",
  STEPPED_IN_WATER: "STEPPED_IN_WATER",
  BUMPED_BELL_DOCK: "BUMPED_BELL_DOCK",
  LOOP_LIMIT: "LOOP_LIMIT",
  STOPPED_WITHOUT_SERVING: "STOPPED_WITHOUT_SERVING",
});

const MAX_UNTIL_PASSES = 32;
const MAX_TRACE_STEPS = 16384;

export function validateMap(map) {
  if (!Array.isArray(map) || map.length < 1 || map.length > 9) return false;
  if (map[map.length - 1] !== "B") return false;
  for (let i = 0; i < map.length - 1; i++) {
    if (map[i] !== "W" && map[i] !== "I") return false;
  }
  return true;
}

export function validateProgram(cards, depth = 0) {
  if (!Array.isArray(cards) || cards.length > 8 || depth > 2) return false;
  for (const c of cards) {
    if (!c || typeof c !== "object") return false;
    if (c.op === "LAY" || c.op === "STEP" || c.op === "SERVE") continue;
    if (c.op === "REPEAT") {
      if (!Number.isInteger(c.count) || c.count < 0 || c.count > 8) return false;
      if (!validateProgram(c.body, depth + 1)) return false;
      continue;
    }
    if (c.op === "UNTIL") {
      if (c.cond !== "DRY_AHEAD" && c.cond !== "BELL_AHEAD") return false;
      if (!validateProgram(c.body, depth + 1)) return false;
      continue;
    }
    if (c.op === "IF") {
      if (c.cond !== "WATER_AHEAD" && c.cond !== "ISLAND_AHEAD") return false;
      if (!validateProgram(c.yes, depth + 1) || !validateProgram(c.no, depth + 1)) return false;
      continue;
    }
    return false;
  }
  return true;
}

export function cloneProgram(cards) {
  if (!Array.isArray(cards)) return [];
  return cards.map((c) => {
    if (c.op === "REPEAT") return { op: "REPEAT", count: c.count, body: cloneProgram(c.body) };
    if (c.op === "UNTIL") return { op: "UNTIL", cond: c.cond, body: cloneProgram(c.body) };
    if (c.op === "IF") return { op: "IF", cond: c.cond, yes: cloneProgram(c.yes), no: cloneProgram(c.no) };
    return { op: c.op };
  });
}

export function checkCondition(cond, cells, pos) {
  const ahead = cells[pos + 1];
  if (cond === "BELL_AHEAD") return ahead === "B";
  if (cond === "DRY_AHEAD") return ahead === "I" || ahead === "B";
  if (cond === "WATER_AHEAD") return ahead === "W";
  if (cond === "ISLAND_AHEAD") return ahead === "I";
  return false;
}

export function evaluateRiver(map, program) {
  const cells = [...map];
  let pos = -1;
  let actions = 0;
  let passes = 0;
  let outcome = null;

  const execList = (list) => {
    for (const c of list) {
      if (outcome) return;
      if (c.op === "LAY") {
        actions++;
        const ahead = cells[pos + 1];
        if (ahead === "W") cells[pos + 1] = "P";
        else if (ahead === "P") outcome = "BLOCKED_LAY_ON_PLANK";
        else outcome = "BLOCKED_LAY_ON_LAND";
      } else if (c.op === "STEP") {
        actions++;
        const ahead = cells[pos + 1];
        if (ahead === "P" || ahead === "I") pos++;
        else if (ahead === "W") {
          pos++;
          outcome = "STEPPED_IN_WATER";
        } else {
          outcome = "BUMPED_BELL_DOCK";
        }
      } else if (c.op === "SERVE") {
        actions++;
        const target = cells[pos + 1];
        if (target === "B") outcome = "DELIVERED_TO_BELL";
        else if (target === "I") outcome = "SERVED_TO_FROG";
        else outcome = "CAUGHT_BY_RESCUE_BOAT";
      } else if (c.op === "REPEAT") {
        const total = c.count > 0 ? c.count : 0;
        for (let k = 0; k < total && !outcome; k++) {
          passes++;
          execList(c.body);
        }
      } else if (c.op === "UNTIL") {
        let guard = 0;
        while (!outcome && !checkCondition(c.cond, cells, pos)) {
          if (++guard > MAX_UNTIL_PASSES) {
            outcome = "LOOP_LIMIT";
            break;
          }
          passes++;
          execList(c.body);
        }
      } else if (c.op === "IF") {
        execList(checkCondition(c.cond, cells, pos) ? c.yes : c.no);
      }
    }
  };

  execList(program);
  if (!outcome) outcome = "STOPPED_WITHOUT_SERVING";
  return { outcome, pos, cells, actions, passes };
}

export function toPythonLines(program) {
  const lines = [];
  const push = (path, indent, code) => {
    const pad = "    ".repeat(indent);
    lines.push({
      line: lines.length + 1,
      path,
      indent,
      code,
      text: `${pad}${code}`,
    });
  };

  push("start", 0, "pos = -1  # left bank");

  const emitList = (list, prefix, indent) => {
    if (!list || list.length === 0) {
      push(prefix ? `${prefix}.empty` : "empty", indent, "pass");
      return;
    }
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const path = prefix ? `${prefix}.${i}` : `${i}`;
      if (c.op === "LAY") {
        push(path, indent, "lay_plank(pos + 1)");
      } else if (c.op === "STEP") {
        push(path, indent, "pos += 1");
      } else if (c.op === "SERVE") {
        push(path, indent, "serve(pos + 1)");
      } else if (c.op === "REPEAT") {
        push(path, indent, `for trip in range(${c.count}):`);
        emitList(c.body, `${path}.body`, indent + 1);
      } else if (c.op === "UNTIL") {
        const pyCond = c.cond === "BELL_AHEAD"
          ? 'while ahead(pos) != "BELL":'
          : "while not is_dry(ahead(pos)):";
        push(path, indent, pyCond);
        emitList(c.body, `${path}.body`, indent + 1);
      } else if (c.op === "IF") {
        const pyIf = c.cond === "WATER_AHEAD"
          ? 'if ahead(pos) == "WATER":'
          : 'if ahead(pos) == "ISLAND":';
        push(path, indent, pyIf);
        emitList(c.yes, `${path}.yes`, indent + 1);
        if (c.no && c.no.length > 0) {
          push(`${path}.else`, indent, "else:");
          emitList(c.no, `${path}.no`, indent + 1);
        }
      }
    }
  };

  emitList(program, "", 0);
  return lines;
}

export function pathLineMap(program) {
  const py = toPythonLines(program);
  const map = { finish: py[py.length - 1].line };
  for (const entry of py) {
    if (map[entry.path] === undefined) map[entry.path] = entry.line;
  }
  return map;
}

function getListByPath(program, itemsPath) {
  if (!itemsPath) return program;
  const parts = itemsPath.split(".");
  let cur = program;
  for (let i = 0; i < parts.length; i += 2) {
    const idx = Number(parts[i]);
    const branch = parts[i + 1];
    const node = cur[idx];
    if (!node) return [];
    cur = node[branch] || [];
  }
  return cur;
}

function findPrimaryRepeatTotal(program) {
  for (const c of program) {
    if (c && c.op === "REPEAT") return c.count > 0 ? c.count : 0;
  }
  return 0;
}

function cloneFrames(stack) {
  return stack.map((f) => ({ ...f }));
}

function clampCellIndex(cells, idx) {
  if (cells.length === 0) return 0;
  if (idx < 0) return 0;
  if (idx >= cells.length) return cells.length - 1;
  return idx;
}

function stepSnapshot(prev, program, lineLookup) {
  if (prev.phase === "finish") return null;

  const cells = [...prev.cells];
  let pos = prev.pos;
  let actions = prev.actions;
  let passes = prev.passes;
  let rivetsFilled = prev.rivetsFilled;
  let rivetTotal = prev.rivetTotal;
  const rivetsByPath = { ...(prev.rivetsByPath || {}) };
  let outcome = prev.outcome;
  let faultCell = prev.faultCell;
  let stack = cloneFrames(prev.stack);

  if (outcome !== null) {
    return {
      stepIndex: prev.stepIndex + 1,
      phase: "finish",
      op: "FINISH",
      activePath: "finish",
      pythonLine: lineLookup.finish || 1,
      pos,
      cells,
      observedIndex: pos + 1,
      observedCell: cells[pos + 1] ?? null,
      cond: null,
      condResult: null,
      branchTaken: null,
      passes,
      rivetsFilled,
      rivetTotal,
      rivetsByPath,
      actions,
      outcome,
      faultCell,
      stack: [],
    };
  }

  while (stack.length > 0) {
    const top = stack[stack.length - 1];

    if (top.type === "SEQ") {
      const list = getListByPath(program, top.itemsPath);
      if (top.index >= list.length) {
        stack.pop();
        continue;
      }
      const idx = top.index;
      top.index = idx + 1;
      const card = list[idx];
      const cardPath = top.itemsPath ? `${top.itemsPath}.${idx}` : `${idx}`;
      const pyLine = lineLookup[cardPath] || 1;
      const observedIndex = pos + 1;
      const observedCell = cells[observedIndex] ?? null;

      if (card.op === "LAY") {
        actions++;
        if (observedCell === "W") {
          cells[observedIndex] = "P";
        } else if (observedCell === "P") {
          outcome = "BLOCKED_LAY_ON_PLANK";
          faultCell = clampCellIndex(cells, observedIndex);
          stack = [];
        } else {
          outcome = "BLOCKED_LAY_ON_LAND";
          faultCell = clampCellIndex(cells, observedIndex);
          stack = [];
        }
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "action",
          op: "LAY",
          activePath: cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond: null,
          condResult: null,
          branchTaken: null,
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }

      if (card.op === "STEP") {
        actions++;
        if (observedCell === "P" || observedCell === "I") {
          pos++;
        } else if (observedCell === "W") {
          pos++;
          outcome = "STEPPED_IN_WATER";
          faultCell = clampCellIndex(cells, pos);
          stack = [];
        } else {
          outcome = "BUMPED_BELL_DOCK";
          faultCell = clampCellIndex(cells, observedIndex);
          stack = [];
        }
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "action",
          op: "STEP",
          activePath: cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond: null,
          condResult: null,
          branchTaken: null,
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }

      if (card.op === "SERVE") {
        actions++;
        if (observedCell === "B") {
          outcome = "DELIVERED_TO_BELL";
          faultCell = null;
        } else if (observedCell === "I") {
          outcome = "SERVED_TO_FROG";
          faultCell = clampCellIndex(cells, observedIndex);
        } else {
          outcome = "CAUGHT_BY_RESCUE_BOAT";
          faultCell = clampCellIndex(cells, observedIndex);
        }
        stack = [];
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "action",
          op: "SERVE",
          activePath: cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond: null,
          condResult: null,
          branchTaken: null,
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }

      if (card.op === "REPEAT") {
        const count = card.count > 0 ? card.count : 0;
        const isTopLevel = top.itemsPath === "";
        rivetsByPath[cardPath] = 0;
        if (isTopLevel) {
          rivetsFilled = 0;
          rivetTotal = count;
        }
        stack.push({
          type: "REPEAT",
          cardPath,
          count,
          started: 0,
          completed: 0,
          inPass: false,
          isTopLevel,
        });
        continue;
      }

      if (card.op === "UNTIL") {
        stack.push({
          type: "UNTIL",
          cardPath,
          cond: card.cond,
          guard: 0,
        });
        continue;
      }

      if (card.op === "IF") {
        const res = checkCondition(card.cond, cells, pos);
        const branchName = res ? "yes" : "no";
        stack.push({
          type: "SEQ",
          itemsPath: `${cardPath}.${branchName}`,
          index: 0,
        });
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "test",
          op: "IF",
          activePath: cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond: card.cond,
          condResult: res,
          branchTaken: branchName,
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }
    } else if (top.type === "REPEAT") {
      if (top.inPass) {
        top.completed++;
        top.inPass = false;
      }
      rivetsByPath[top.cardPath] = top.completed;
      if (top.isTopLevel) {
        rivetsFilled = top.completed;
        rivetTotal = top.count;
      }
      const pyLine = lineLookup[top.cardPath] || 1;
      const observedIndex = pos + 1;
      const observedCell = cells[observedIndex] ?? null;

      if (top.started < top.count) {
        top.started++;
        top.inPass = true;
        passes++;
        stack.push({
          type: "SEQ",
          itemsPath: `${top.cardPath}.body`,
          index: 0,
        });
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "test",
          op: "REPEAT",
          activePath: top.cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond: null,
          condResult: true,
          branchTaken: "enter",
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }

      const cardPath = top.cardPath;
      stack.pop();
      return {
        stepIndex: prev.stepIndex + 1,
        phase: "test",
        op: "REPEAT",
        activePath: cardPath,
        pythonLine: pyLine,
        pos,
        cells,
        observedIndex,
        observedCell,
        cond: null,
        condResult: false,
        branchTaken: "exit",
        passes,
        rivetsFilled,
        rivetTotal,
        rivetsByPath,
        actions,
        outcome,
        faultCell,
        stack,
      };
    } else if (top.type === "UNTIL") {
      const pyLine = lineLookup[top.cardPath] || 1;
      const observedIndex = pos + 1;
      const observedCell = cells[observedIndex] ?? null;
      const met = checkCondition(top.cond, cells, pos);

      if (met) {
        const cardPath = top.cardPath;
        const cond = top.cond;
        stack.pop();
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "test",
          op: "UNTIL",
          activePath: cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond,
          condResult: true,
          branchTaken: "exit",
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }

      top.guard++;
      if (top.guard > MAX_UNTIL_PASSES) {
        outcome = "LOOP_LIMIT";
        faultCell = clampCellIndex(cells, observedIndex);
        const cardPath = top.cardPath;
        const cond = top.cond;
        stack = [];
        return {
          stepIndex: prev.stepIndex + 1,
          phase: "test",
          op: "UNTIL",
          activePath: cardPath,
          pythonLine: pyLine,
          pos,
          cells,
          observedIndex,
          observedCell,
          cond,
          condResult: false,
          branchTaken: "limit",
          passes,
          rivetsFilled,
          rivetTotal,
          rivetsByPath,
          actions,
          outcome,
          faultCell,
          stack,
        };
      }

      passes++;
      stack.push({
        type: "SEQ",
        itemsPath: `${top.cardPath}.body`,
        index: 0,
      });
      return {
        stepIndex: prev.stepIndex + 1,
        phase: "test",
        op: "UNTIL",
        activePath: top.cardPath,
        pythonLine: pyLine,
        pos,
        cells,
        observedIndex,
        observedCell,
        cond: top.cond,
        condResult: false,
        branchTaken: "enter",
        passes,
        rivetsFilled,
        rivetTotal,
        rivetsByPath,
        actions,
        outcome,
        faultCell,
        stack,
      };
    }
  }

  const finalOutcome = outcome || "STOPPED_WITHOUT_SERVING";
  const finalFault = finalOutcome === "DELIVERED_TO_BELL"
    ? null
    : (faultCell ?? clampCellIndex(cells, pos + 1));

  return {
    stepIndex: prev.stepIndex + 1,
    phase: "finish",
    op: "FINISH",
    activePath: "finish",
    pythonLine: lineLookup.finish || 1,
    pos,
    cells,
    observedIndex: pos + 1,
    observedCell: cells[pos + 1] ?? null,
    cond: null,
    condResult: null,
    branchTaken: null,
    passes,
    rivetsFilled,
    rivetTotal,
    rivetsByPath,
    actions,
    outcome: finalOutcome,
    faultCell: finalFault,
    stack: [],
  };
}

export function traceRiver(map, program) {
  const lineLookup = pathLineMap(program);
  const rivetTotal = findPrimaryRepeatTotal(program);
  const initial = {
    stepIndex: 0,
    phase: "start",
    op: "START",
    activePath: "start",
    pythonLine: 1,
    pos: -1,
    cells: [...map],
    observedIndex: 0,
    observedCell: map[0] ?? null,
    cond: null,
    condResult: null,
    branchTaken: null,
    passes: 0,
    rivetsFilled: 0,
    rivetTotal,
    rivetsByPath: {},
    actions: 0,
    outcome: null,
    faultCell: null,
    stack: [{ type: "SEQ", itemsPath: "", index: 0 }],
  };
  return resumeFromSnapshot(initial, program);
}

export function resumeFromSnapshot(snapshot, program) {
  const lineLookup = pathLineMap(program);
  const startSnap = {
    ...snapshot,
    cells: [...snapshot.cells],
    rivetsByPath: { ...(snapshot.rivetsByPath || {}) },
    stack: cloneFrames(snapshot.stack || []),
  };
  const out = [startSnap];
  let cur = startSnap;
  let safety = 0;
  while (cur.phase !== "finish" && safety < MAX_TRACE_STEPS) {
    safety++;
    const next = stepSnapshot(cur, program, lineLookup);
    if (!next) break;
    out.push(next);
    cur = next;
  }
  return out;
}

export function verifyRiverRun(map, program) {
  const evalRes = evaluateRiver(map, program);
  const trace = traceRiver(map, program);
  const last = trace[trace.length - 1];
  const mid = Math.floor(trace.length / 2);
  const resumed = resumeFromSnapshot(trace[mid], program);
  const scrubMatches = JSON.stringify(resumed) === JSON.stringify(trace.slice(mid));
  const traceMatchesEval =
    last.phase === "finish" &&
    last.outcome === evalRes.outcome &&
    last.pos === evalRes.pos &&
    JSON.stringify(last.cells) === JSON.stringify(evalRes.cells) &&
    last.actions === evalRes.actions &&
    last.passes === evalRes.passes;
  return {
    outcome: evalRes.outcome,
    pos: evalRes.pos,
    cells: evalRes.cells,
    actions: evalRes.actions,
    passes: evalRes.passes,
    scrubMatches,
    traceMatchesEval,
  };
}

export function riverFromIndex(idx) {
  let rem = idx;
  let len = 0;
  while (rem >= (1 << len)) {
    rem -= (1 << len);
    len++;
  }
  const out = [];
  for (let b = 0; b < len; b++) {
    out.push(((rem >> b) & 1) ? "I" : "W");
  }
  out.push("B");
  return out;
}

export function sweepAll511Rivers(program) {
  let passedCount = 0;
  let firstCounterexample = null;
  for (let idx = 0; idx < 511; idx++) {
    const map = riverFromIndex(idx);
    const res = evaluateRiver(map, program);
    const ok = res.outcome === "DELIVERED_TO_BELL" && res.pos === map.length - 2;
    if (ok) {
      passedCount++;
    } else if (!firstCounterexample) {
      firstCounterexample = { index: idx, map, result: res };
    }
  }
  return {
    total: 511,
    passedCount,
    allPassed: passedCount === 511,
    firstCounterexample,
  };
}

function encodeCards(cards) {
  let out = "";
  for (const c of cards) {
    if (c.op === "LAY") out += "L";
    else if (c.op === "STEP") out += "S";
    else if (c.op === "SERVE") out += "V";
    else if (c.op === "REPEAT") out += `R${c.count}o${encodeCards(c.body)}c`;
    else if (c.op === "UNTIL") out += `U${c.cond === "BELL_AHEAD" ? "b" : "d"}o${encodeCards(c.body)}c`;
    else if (c.op === "IF") {
      out += `F${c.cond === "WATER_AHEAD" ? "w" : "i"}o${encodeCards(c.yes)}e${encodeCards(c.no)}c`;
    }
  }
  return out;
}

export function encodeShareCode(map, program) {
  if (!validateMap(map) || !validateProgram(program)) return null;
  const mapToken = map.join("");
  const progToken = encodeCards(program) || "x";
  return `RIVER1-${mapToken}-${progToken}`;
}

export function decodeShareCode(code) {
  if (typeof code !== "string") return null;
  const trimmed = code.trim();
  if (!trimmed.startsWith("RIVER1-")) return null;
  const parts = trimmed.split("-");
  if (parts.length !== 3) return null;
  const mapStr = parts[1];
  const progStr = parts[2];

  if (!/^[WI]{0,8}B$/.test(mapStr)) return null;
  const map = mapStr.split("");

  if (progStr === "x") {
    return { map, program: [] };
  }

  let cursor = 0;
  const parseList = (stopChars, depth) => {
    if (depth > 2) return null;
    const list = [];
    while (cursor < progStr.length) {
      const ch = progStr[cursor];
      if (stopChars.includes(ch)) return list;
      if (list.length >= 8) return null;

      if (ch === "L") {
        cursor++;
        list.push({ op: "LAY" });
      } else if (ch === "S") {
        cursor++;
        list.push({ op: "STEP" });
      } else if (ch === "V") {
        cursor++;
        list.push({ op: "SERVE" });
      } else if (ch === "R") {
        const digit = progStr[cursor + 1];
        const open = progStr[cursor + 2];
        if (!digit || digit < "0" || digit > "8" || open !== "o") return null;
        cursor += 3;
        const body = parseList(["c"], depth + 1);
        if (!body || progStr[cursor] !== "c") return null;
        cursor++;
        list.push({ op: "REPEAT", count: Number(digit), body });
      } else if (ch === "U") {
        const kind = progStr[cursor + 1];
        const open = progStr[cursor + 2];
        if ((kind !== "b" && kind !== "d") || open !== "o") return null;
        cursor += 3;
        const body = parseList(["c"], depth + 1);
        if (!body || progStr[cursor] !== "c") return null;
        cursor++;
        list.push({ op: "UNTIL", cond: kind === "b" ? "BELL_AHEAD" : "DRY_AHEAD", body });
      } else if (ch === "F") {
        const kind = progStr[cursor + 1];
        const open = progStr[cursor + 2];
        if ((kind !== "w" && kind !== "i") || open !== "o") return null;
        cursor += 3;
        const yes = parseList(["e"], depth + 1);
        if (!yes || progStr[cursor] !== "e") return null;
        cursor++;
        const no = parseList(["c"], depth + 1);
        if (!no || progStr[cursor] !== "c") return null;
        cursor++;
        list.push({
          op: "IF",
          cond: kind === "w" ? "WATER_AHEAD" : "ISLAND_AHEAD",
          yes,
          no,
        });
      } else {
        return null;
      }
    }
    if (stopChars.length > 0) return null;
    return list;
  };

  const program = parseList([], 0);
  if (!program || cursor !== progStr.length) return null;
  if (!validateMap(map) || !validateProgram(program)) return null;
  return { map, program };
}
