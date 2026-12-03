// A value can occupy one allocatable register or one private memory slot.
// The traffic model counts operand fetches and destination writes. It assumes
// a memory operand or temporary scratch space outside the register budget.
const namePattern = /^[A-Za-z_][A-Za-z_0-9]*$/;
const numeric = /^-?\d+$/;
const unique = (values) => [...new Set(values)].sort();
const lexical = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const record = () => Object.create(null);

function parseInstruction(text, line) {
  const match = /^(?:([A-Za-z_]\w*)\s*=\s*)?([a-z]+)(?:\s+(.*))?$/.exec(text);
  const fail = (why) => {
    throw new Error(`Line ${line}: ${why}`);
  };
  if (!match) fail('expected an instruction such as x = add a b.');
  const [, dest, op, tail = ''] = match;
  const args = tail
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  const arities = {
    const: [0, 1],
    input: [0, 0],
    mov: [1, 1],
    add: [2, 2],
    sub: [2, 2],
    mul: [2, 2],
    xor: [2, 2],
    loadslot: [1, 1],
    storeslot: [2, 2],
    use: [1, Infinity],
    return: [0, 1],
  };
  if (!Object.hasOwn(arities, op)) fail('unknown operation ' + op + '.');
  const [min, max] = arities[op];
  if (args.length < min || args.length > max) fail('check the number of operands for ' + op + '.');
  if (Boolean(dest) === ['use', 'return', 'storeslot'].includes(op))
    fail('check the destination for ' + op + '.');
  if (args.some((a) => !namePattern.test(a) && !numeric.test(a))) fail('expected a name or integer.');
  if (op === 'const' && args.length && !numeric.test(args[0])) fail('const takes an integer.');
  if (['storeslot', 'loadslot'].includes(op) && !namePattern.test(args[0])) fail('a slot needs a name.');
  if (op === 'mov' && !namePattern.test(args[0])) fail('mov copies a named value.');
  const operands = op === 'loadslot' ? [] : op === 'storeslot' ? args.slice(1) : args;
  return {
    text,
    line,
    op,
    args,
    use: unique(operands.filter((a) => namePattern.test(a))),
    def: dest ? [dest] : [],
  };
}

export function parseIR(text) {
  if (typeof text !== 'string' || text.length > 24000)
    throw new Error('Use a program under 24,000 characters.');
  const blocks = [],
    names = new Set();
  let block;
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const source = raw.replace(/(?:#|\/\/).*$/, '').trim();
    if (!source) continue;
    const header = /^([A-Za-z_]\w*)\s*\[([0-6])\]\s*->\s*(.*)$/.exec(source);
    if (!header) {
      if (!block) throw new Error('Start with a block, for example entry [0] -> loop.');
      block.instructions.push(parseInstruction(source, index + 1));
      continue;
    }
    const [, name, depth, tail] = header;
    if (names.has(name)) throw new Error('Duplicate block ' + name + '.');
    const successors = tail ? tail.split(/\s*,\s*/) : [];
    if (successors.some((s) => !namePattern.test(s)))
      throw new Error('Separate block exits with commas.');
    names.add(name);
    block = { name, depth: Number(depth), successors: [...new Set(successors)], instructions: [] };
    blocks.push(block);
  }
  if (!blocks.length || blocks.every((b) => !b.instructions.length))
    throw new Error('Enter at least one instruction.');
  for (const b of blocks)
    for (const s of b.successors) {
      if (!names.has(s)) throw new Error('Missing successor block ' + s + '.');
    }
  const instructions = blocks.flatMap((b) => b.instructions);
  const values = new Set(instructions.flatMap((i) => [...i.def, ...i.use]));
  if (instructions.length > 512 || values.size > 96 || blocks.length > 96) {
    throw new Error('Use at most 512 instructions, 96 values and 96 blocks in the lab.');
  }
  const reachable = new Set(),
    pending = [blocks[0].name];
  const byName = new Map(blocks.map((b) => [b.name, b]));
  while (pending.length) {
    const name = pending.pop();
    if (reachable.has(name)) continue;
    reachable.add(name);
    pending.push(...byName.get(name).successors);
  }
  for (const b of blocks) {
    if (!reachable.has(b.name)) throw new Error('Block ' + b.name + ' has no path from the entry.');
    const earlyReturn = b.instructions.findIndex((i) => i.op === 'return');
    if (earlyReturn !== -1 && (earlyReturn !== b.instructions.length - 1 || b.successors.length)) {
      throw new Error('A return ends its block and has no successors.');
    }
  }
  return blocks;
}

function sameSet(a, b) {
  return a.size === b.size && [...a].every((value) => b.has(value));
}

export function analyzeLiveness(program) {
  const states = new Map();
  for (const block of program) {
    const use = new Set(),
      def = new Set();
    for (const row of block.instructions) {
      for (const value of row.use) if (!def.has(value)) use.add(value);
      for (const value of row.def) def.add(value);
    }
    states.set(block.name, { use, def, liveIn: new Set(), liveOut: new Set() });
  }
  let changed = true,
    iterations = 0;
  while (changed) {
    changed = false;
    iterations++;
    for (let i = program.length - 1; i >= 0; i--) {
      const block = program[i],
        state = states.get(block.name);
      const out = new Set(block.successors.flatMap((name) => [...states.get(name).liveIn]));
      const input = new Set([...state.use, ...[...out].filter((v) => !state.def.has(v))]);
      if (!sameSet(out, state.liveOut) || !sameSet(input, state.liveIn)) changed = true;
      state.liveIn = input;
      state.liveOut = out;
    }
  }
  const blocks = [],
    rows = [];
  // Inputs without definitions may enter together. Also handle empty entry blocks.
  const entryLive = unique(states.get(program[0].name).liveIn);
  for (const block of program) {
    const state = states.get(block.name);
    blocks.push({
      ...block,
      ...Object.fromEntries(Object.entries(state).map(([key, set]) => [key, unique(set)])),
    });
    let out = unique(state.liveOut);
    const backward = [];
    for (let i = block.instructions.length - 1; i >= 0; i--) {
      const inst = block.instructions[i];
      const input = unique([...inst.use, ...out.filter((v) => !inst.def.includes(v))]);
      backward.push({ ...inst, block: block.name, depth: block.depth, liveIn: input, liveOut: out });
      out = input;
    }
    rows.push(...backward.reverse());
  }
  if (rows.length) rows[0].entryLive = entryLive;
  return { blocks, rows, iterations };
}

function edgeKey(a, b) {
  return a < b ? a + '/' + b : b + '/' + a;
}

export function buildGraph(rows) {
  const nodes = new Set(),
    edgeKeys = new Set(),
    copies = [];
  const addEdge = (a, b) => {
    if (a !== b) edgeKeys.add(edgeKey(a, b));
  };
  const inputs = rows[0]?.entryLive ?? rows[0]?.liveIn ?? [];
  for (let i = 0; i < inputs.length; i++) for (let j = 0; j < i; j++) addEdge(inputs[i], inputs[j]);
  for (const row of rows) {
    for (const value of [...row.def, ...row.use, ...row.liveIn, ...row.liveOut]) nodes.add(value);
    const source = row.op === 'mov' ? row.use[0] : undefined;
    if (source) copies.push({ source, dest: row.def[0] });
    for (const dest of row.def)
      for (const live of row.liveOut) {
        if (live !== source) addEdge(dest, live);
      }
  }
  return { nodes: unique(nodes), edges: unique(edgeKeys).map((key) => key.split('/')), copies };
}

function adjacency(nodes, edges) {
  const neighbors = new Map(nodes.map((name) => [name, new Set()]));
  for (const [a, b] of edges) {
    neighbors.get(a).add(b);
    neighbors.get(b).add(a);
  }
  return neighbors;
}

// Both guard tests are sufficient. For a George merge, every significant
// neighbor of one endpoint must already interfere with the other endpoint.
export function coalesceGraph(nodes, edges, copies, k, mode = 'safe') {
  const alias = Object.fromEntries(nodes.map((n) => [n, n])),
    decisions = [];
  let currentNodes = [...nodes],
    currentEdges = edges.map((e) => [...e]);
  for (const { source, dest } of copies) {
    const a = alias[source],
      b = alias[dest];
    const graph = adjacency(currentNodes, currentEdges);
    const adjacent = graph.get(a),
      other = graph.get(b);
    const neighbors = unique([...adjacent, ...other]);
    const high = neighbors.filter((n) => graph.get(n).size >= k);
    const george = (left, right) => [...left].every((n) => graph.get(n).size < k || right.has(n));
    let reason = 'guard declined',
      accepted = false;
    if (a === b) {
      accepted = true;
      reason = 'already joined';
    } else if (mode === 'off') reason = 'disabled';
    else if (adjacent.has(b)) reason = 'values interfere';
    else if (high.length < k) {
      accepted = true;
      reason = 'Briggs';
    } else if (george(adjacent, other) || george(other, adjacent)) {
      accepted = true;
      reason = 'George';
    } else if (mode === 'force') {
      accepted = true;
      reason = 'guard bypassed';
    }
    decisions.push({ source, dest, accepted, reason, significant: high.length });
    if (!accepted || a === b) continue;
    for (const n of nodes) if (alias[n] === b) alias[n] = a;
    currentNodes = currentNodes.filter((n) => n !== b);
    const merged = currentEdges.map(([l, r]) => [alias[l], alias[r]]).filter(([l, r]) => l !== r);
    currentEdges = unique(merged.map(([l, r]) => edgeKey(l, r))).map((key) => key.split('/'));
  }
  return { nodes: currentNodes, edges: currentEdges, alias, decisions };
}

export function colorGraph(nodes, edges, k = 4, costs = {}) {
  const original = adjacency(nodes, edges),
    remaining = adjacency(nodes, edges);
  const colors = record(),
    spills = [],
    trace = [],
    stack = [];
  // Deterministic ties make each decision reproducible in the stepper.
  while (remaining.size) {
    const available = unique(remaining.keys());
    const easy = available.find((n) => remaining.get(n).size < k);
    const score = (n) => (Object.hasOwn(costs, n) ? costs[n] : 1) / remaining.get(n).size;
    const node = easy ?? available.sort((a, b) => score(a) - score(b) || lexical(a, b))[0];
    const neighbors = remaining.get(node),
      degree = neighbors.size;
    stack.push(node);
    trace.push({
      kind: easy ? 'simplify' : 'potential',
      node,
      degree,
      stack: [...stack],
      detail: easy
        ? `${degree} remaining neighbors; fewer than ${k}.`
        : `Every degree is at least ${k}. Set aside ${node} at cost/degree ${score(node).toFixed(2)}.`,
    });
    for (const n of neighbors) remaining.get(n).delete(node);
    remaining.delete(node);
  }
  while (stack.length) {
    const node = stack.pop();
    const taken = new Set([...original.get(node)].map((n) => colors[n]));
    let color = 0;
    while (taken.has(color)) color++;
    if (color < k) colors[node] = color;
    else spills.push(node);
    trace.push({
      kind: color < k ? 'select' : 'spill',
      node,
      color: color < k ? color : null,
      stack: [...stack],
      detail:
        color < k
          ? `R${color + 1} is free among colored neighbors.`
          : `Neighbors occupy all ${k} registers.`,
    });
  }
  return { colors, spills: unique(spills), trace };
}

function makeIntervals(rows, alias) {
  const spans = new Map();
  function touch(value, pos) {
    const node = alias[value],
      span = spans.get(node);
    if (!span) spans.set(node, { node, start: pos, end: pos });
    else span.end = pos;
  }
  // Branch arguments coexist at entry even when the entry block has no instructions.
  for (const value of rows[0]?.entryLive ?? []) touch(value, 0);
  rows.forEach((row, i) => {
    for (const n of unique([...row.liveIn, ...row.use])) touch(n, 2 * i);
    for (const n of unique([...row.liveOut, ...row.def])) touch(n, 2 * i + 1);
  });
  return [...spans.values()].sort((a, b) => a.start - b.start || lexical(a.node, b.node));
}

export function linearScan(intervals, k = 4) {
  const active = [],
    colors = record(),
    spills = [],
    trace = [];
  for (const span of intervals) {
    for (let i = active.length - 1; i >= 0; i--) if (active[i].end < span.start) active.splice(i, 1);
    const used = new Set(active.map((s) => colors[s.node]));
    let color = 0;
    while (used.has(color)) color++;
    if (color === k) {
      const farthest = active.reduce((prior, s) => (s.end > prior.end ? s : prior));
      if (farthest.end > span.end) {
        color = colors[farthest.node];
        delete colors[farthest.node];
        spills.push(farthest.node);
        active.splice(active.indexOf(farthest), 1);
        trace.push({
          kind: 'evict',
          node: farthest.node,
          stack: [],
          detail: `Its interval ends later than ${span.node}'s.`,
        });
      }
    }
    if (color < k) {
      colors[span.node] = color;
      active.push(span);
    } else spills.push(span.node);
    trace.push({
      kind: color < k ? 'scan' : 'spill',
      node: span.node,
      color: color < k ? color : null,
      stack: [],
      detail:
        color < k
          ? `Assign R${color + 1} at position ${span.start}.`
          : 'This interval ends at least as late as each active interval.',
    });
  }
  return { colors, spills: unique(spills), trace };
}

// Split around one single-entry, single-exit region. Keep one stack slot alive
// across the region, then start a separately named register range at the exit.
export function splitRange(blocks, { variable, block, after, before }) {
  const byName = new Map(blocks.map((b) => [b.name, b]));
  const entry = byName.get(after),
    middle = byName.get(block),
    exit = byName.get(before);
  const needsWindow = () => {
    throw new Error('Split needs an entry leading to one loop and one exit.');
  };
  if (!entry || !middle || !exit || new Set([after, block, before]).size !== 3) needsWindow();
  if (entry.successors.length !== 1 || entry.successors[0] !== block) needsWindow();
  if (!middle.successors.includes(before) || middle.successors.some((s) => s !== block && s !== before))
    needsWindow();
  if (blocks.some((b) => b.name !== block && b.successors.includes(before))) needsWindow();
  if (blocks.some((b) => ![after, block].includes(b.name) && b.successors.includes(block)))
    needsWindow();
  if (middle.instructions.some((i) => [...i.use, ...i.def].includes(variable))) {
    throw new Error(variable + ' is needed in the loop. Choose a value that sleeps through it.');
  }
  const live = analyzeLiveness(blocks);
  if (!live.blocks.find((b) => b.name === before).liveIn.includes(variable)) {
    throw new Error(variable + ' must be needed on exit.');
  }
  // Only rename the tail if every arrival passes through the inserted reload.
  const tail = new Set(),
    queue = [before];
  while (queue.length) {
    const next = queue.pop();
    if (tail.has(next)) continue;
    tail.add(next);
    queue.push(...byName.get(next).successors);
  }
  if (tail.has(after) || tail.has(block)) needsWindow();
  if (blocks.some((b) => !tail.has(b.name) && b.name !== block && b.successors.some((s) => tail.has(s))))
    needsWindow();
  const rows = live.rows;
  const names = new Set(rows.flatMap((r) => [...r.use, ...r.def]));
  const slots = new Set(
    rows.filter((r) => ['loadslot', 'storeslot'].includes(r.op)).map((r) => r.args[0]),
  );
  const fresh = (base, used) => {
    let n = base;
    while (used.has(n)) n += '_';
    return n;
  };
  const newName = fresh(variable + '_tail', names),
    slot = fresh(variable + '_saved', slots);
  return blocks.map((b) => {
    let instructions = b.instructions.slice();
    if (b.name === after) instructions.push(parseInstruction(`storeslot ${slot} ${variable}`, 0));
    if (tail.has(b.name))
      instructions = instructions.map((i) => {
        const dest = i.def[0] === variable ? newName : i.def[0];
        const args = i.args.map((arg, index) => {
          if (index === 0 && ['loadslot', 'storeslot'].includes(i.op)) return arg;
          return arg === variable ? newName : arg;
        });
        return parseInstruction((dest ? dest + ' = ' : '') + [i.op, ...args].join(' '), i.line);
      });
    if (b.name === before) instructions.unshift(parseInstruction(`${newName} = loadslot ${slot}`, 0));
    return { ...b, instructions };
  });
}

function measureTraffic(rows, blocks, alias, colors, spills) {
  const spilled = new Set(spills),
    byBlock = record(),
    events = [];
  const traffic = { loads: 0, stores: 0, total: 0, byBlock, events };
  let eliminated = 0,
    remaining = 0;
  for (const b of blocks) byBlock[b.name] = { visits: 10 ** b.depth, loads: 0, stores: 0, total: 0 };
  for (const [index, row] of rows.entries()) {
    const block = byBlock[row.block],
      visits = block.visits;
    if (row.op === 'mov') {
      const source = alias[row.use[0]],
        dest = alias[row.def[0]];
      if (source === dest || (colors[source] !== undefined && colors[source] === colors[dest])) {
        eliminated++;
        continue;
      }
      remaining++;
    }
    const reads = unique(row.use.map((n) => alias[n])).filter((n) => spilled.has(n));
    const writes = unique(row.def.map((n) => alias[n])).filter((n) => spilled.has(n));
    const loads = (reads.length + Number(row.op === 'loadslot')) * visits;
    const stores = (writes.length + Number(row.op === 'storeslot')) * visits;
    if (loads || stores)
      events.push({ index, block: row.block, text: row.text, reads, writes, visits, loads, stores });
    block.loads += loads;
    block.stores += stores;
    block.total += loads + stores;
    traffic.loads += loads;
    traffic.stores += stores;
  }
  traffic.total = traffic.loads + traffic.stores;
  return { traffic, eliminated, remaining };
}

export function analyze(text, options = {}) {
  const { k = 4, weighted = true, coalesce = 'off', method = 'color', split = false, depth } = options;
  if (!Number.isInteger(k) || k < 1 || k > 16) throw new Error('Use 1 to 16 registers.');
  if (!['off', 'safe', 'force'].includes(coalesce))
    throw new Error('Choose off, safe or force for copy merging.');
  if (!['color', 'scan'].includes(method)) throw new Error('Choose color or scan.');
  if (depth !== undefined && (!Number.isInteger(depth) || depth < 0 || depth > 6))
    throw new Error('Choose depth 0 to 6.');
  let program = parseIR(text);
  if (depth !== undefined) program = program.map((b) => ({ ...b, depth: b.depth === 0 ? 0 : depth }));
  if (split) program = splitRange(program, split);
  const { blocks, rows, iterations } = analyzeLiveness(program);
  const original = buildGraph(rows);
  const { nodes, edges, alias, decisions } = coalesceGraph(
    original.nodes,
    original.edges,
    original.copies,
    k,
    coalesce,
  );
  const costs = record();
  for (const node of nodes) costs[node] = 0;
  for (const row of rows) {
    for (const value of [...row.def, ...row.use]) costs[alias[value]] += weighted ? 10 ** row.depth : 1;
  }
  const intervals = makeIntervals(rows, alias);
  // Both views are materialized for this teaching display. Comparing wall
  // time for this wrapper would include work the standalone scan does not need.
  const result = method === 'scan' ? linearScan(intervals, k) : colorGraph(nodes, edges, k, costs);
  const { traffic, eliminated, remaining } = measureTraffic(
    rows,
    blocks,
    alias,
    result.colors,
    result.spills,
  );
  const colors = Object.assign(record(), result.colors);
  for (const [value, node] of Object.entries(alias)) {
    if (result.colors[node] !== undefined) colors[value] = result.colors[node];
  }
  return {
    blocks,
    rows,
    iterations,
    nodes,
    edges,
    interferenceEdges: original.edges,
    alias,
    costs,
    intervals,
    colors,
    spills: result.spills,
    trace: result.trace,
    traffic,
    moves: { decisions, eliminated, remaining },
  };
}
