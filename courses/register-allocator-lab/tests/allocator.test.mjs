import test from 'node:test';
import {
  analyze,
  analyzeLiveness,
  parseIR,
  buildGraph,
  colorGraph,
  coalesceGraph,
} from '../allocator-engine.js';
import { fixtures, fixtureForLesson, examSplitPlan } from '../fixtures.js';

const block = (analysis, name) => analysis.blocks.find((b) => b.name === name);
const pairs = (edges) => edges.map(([a, b]) => [a, b].sort().join('-')).sort();
const trafficTotals = ({ loads, stores, total }) => [loads, stores, total];
const proper = ({ nodes, edges, colors, spills }, k) =>
  nodes.every((n) =>
    spills.includes(n)
      ? colors[n] === undefined
      : Number.isInteger(colors[n]) && colors[n] >= 0 && colors[n] < k,
  ) && edges.every(([a, b]) => spills.includes(a) || spills.includes(b) || colors[a] !== colors[b]);

test('Parse the editor grammar, preserve distinct repeated operands and reject malformed control flow', (t) => {
  t.plan(6);
  const [main] = parseIR('room [0] ->\n x = const 4 # start\n x = add x x\n storeslot output x');
  t.assert.deepEqual(main.successors, []);
  t.assert.deepEqual(main.instructions[1].args, ['x', 'x']);
  t.assert.deepEqual(main.instructions[1].use, ['x']);
  t.assert.deepEqual(main.instructions[2].use, ['x']);
  t.assert.throws(() => parseIR('room [0] -> missing\nuse x'), /missing/i);
  t.assert.throws(() => parseIR('room [0] ->\nx = add y'), /operand/i);
});

test('A loop carries a value into its own next iteration, and a definition kills the incoming copy', (t) => {
  t.plan(11);
  const live = analyzeLiveness(parseIR(fixtures.liveness));
  const entry = block(live, 'entry'),
    loop = block(live, 'loop'),
    exit = block(live, 'exit');
  t.assert.deepEqual(entry.use, []);
  t.assert.deepEqual(entry.def, ['count', 'step']);
  t.assert.deepEqual(entry.liveIn, []);
  t.assert.deepEqual(entry.liveOut, ['count', 'step']);
  t.assert.deepEqual(loop.use, ['count', 'step']);
  t.assert.deepEqual(loop.def, ['count']);
  t.assert.deepEqual(loop.liveIn, ['count', 'step']);
  t.assert.deepEqual(loop.liveOut, ['count', 'step']);
  t.assert.deepEqual(exit.liveIn, ['count']);
  t.assert.deepEqual(exit.liveOut, []);
  t.assert.ok(live.iterations > 1);
});

test('Backward fixed point satisfies both transfer equations across fork, join and empty block', (t) => {
  t.plan(5);
  const source = `start [0] -> left, pass
    seed = input
    flag = input
  pass [0] -> right
  right [0] -> join
    result = mov flag
  left [0] -> join
    result = mov seed
  join [0] ->
    return result`;
  const live = analyzeLiveness(parseIR(source));
  t.assert.deepEqual(block(live, 'start').liveOut, ['flag', 'seed']);
  t.assert.deepEqual(block(live, 'pass').liveIn, ['flag']);
  t.assert.deepEqual(block(live, 'left').liveIn, ['seed']);
  for (const mode of ['liveIn', 'liveOut']) {
    const expected = live.blocks.map((b) =>
      mode === 'liveIn'
        ? [...new Set([...b.use, ...b.liveOut.filter((n) => !b.def.includes(n))])].sort()
        : [...new Set(b.successors.flatMap((s) => block(live, s).liveIn))].sort(),
    );
    t.assert.deepEqual(
      live.blocks.map((b) => b[mode]),
      expected,
    );
  }
});

test('Interference follows definition against live-out, handles entry values, and excludes copy pairs', (t) => {
  t.plan(7);
  const g = analyze(fixtures.overlap);
  t.assert.deepEqual(g.edges, [['left', 'right']]);
  t.assert.deepEqual(g.nodes, ['left', 'right', 'sum']);
  t.assert.deepEqual(g.rows[2].liveIn, ['left', 'right']);
  t.assert.deepEqual(g.rows[2].liveOut, ['sum']);
  const live = analyzeLiveness(parseIR('entry [0] ->\n copy = mov src\n use src copy other'));
  const copies = buildGraph(live.rows);
  t.assert.deepEqual(copies.copies, [{ source: 'src', dest: 'copy' }]);
  t.assert.deepEqual(pairs(copies.edges), ['copy-other', 'other-src']);
  t.assert.ok(g.colors.left === g.colors.sum || g.colors.right === g.colors.sum);
});

test('An overwritten copy interferes with the old name when both later feed an instruction', (t) => {
  t.plan(3);
  const result = analyze('entry [0] ->\n from = input\n to = mov from\n from = input\n use to from', {
    coalesce: 'force',
  });
  t.assert.deepEqual(result.edges, [['from', 'to']]);
  t.assert.equal(result.moves.decisions[0].accepted, false);
  t.assert.notEqual(result.colors.from, result.colors.to);
});

test('Color a four-clique, emit exact reverse stack order, and spill once when a fifth interferes', (t) => {
  t.plan(7);
  const clique = (k) => {
    const nodes = ['a', 'b', 'c', 'd', 'e'].slice(0, k);
    const edges = nodes.flatMap((a, i) => nodes.slice(i + 1).map((b) => [a, b]));
    return { nodes, edges, ...colorGraph(nodes, edges, 4) };
  };
  const four = clique(4),
    five = clique(5);
  t.assert.deepEqual(four.spills, []);
  t.assert.equal(new Set(Object.values(four.colors)).size, 4);
  t.assert.ok(proper(four, 4));
  t.assert.ok(four.trace.slice(0, 4).every((e) => e.kind === 'simplify' && e.degree < 4));
  t.assert.deepEqual(
    four.trace.slice(4).map((e) => e.node),
    four.trace
      .slice(0, 4)
      .map((e) => e.node)
      .reverse(),
  );
  t.assert.deepEqual(five.spills, ['a']);
  t.assert.ok(proper(five, 4));
});

test('An optimistic candidate gets a register when its four neighbors reuse colors', (t) => {
  t.plan(6);
  const model = analyze(fixtures.simplify);
  t.assert.deepEqual(
    [model.trace[0].kind, model.trace[0].node, model.trace[0].degree],
    ['potential', 'a', 4],
  );
  t.assert.ok(model.nodes.every((n) => model.edges.filter((pair) => pair.includes(n)).length === 4));
  t.assert.deepEqual(model.spills, []);
  t.assert.equal(model.trace.at(-1).kind, 'select');
  t.assert.equal(model.trace.at(-1).node, 'a');
  t.assert.ok(proper(model, 4));
});

test('One debug name crosses two pressure peaks and triples the real memory counter', (t) => {
  t.plan(14);
  const plain = analyze(fixtureForLesson(1)),
    extra = analyze(fixtureForLesson(1, { debug: true }));
  t.assert.deepEqual(
    extra.nodes.filter((n) => !plain.nodes.includes(n)),
    ['debug'],
  );
  t.assert.deepEqual(plain.spills, []);
  t.assert.equal(plain.edges.length, 11);
  t.assert.equal(extra.edges.length, 17);
  t.assert.deepEqual(extra.spills, ['mask', 'step']);
  t.assert.deepEqual(trafficTotals(plain.traffic), [10, 10, 20]);
  t.assert.deepEqual(trafficTotals(extra.traffic), [30, 30, 60]);
  t.assert.equal(extra.traffic.total, 3 * plain.traffic.total);
  t.assert.deepEqual(extra.traffic.events.flatMap((e) => e.writes).sort(), ['mask', 'step']);
  t.assert.deepEqual(extra.traffic.events.flatMap((e) => e.reads).sort(), ['mask', 'step']);
  t.assert.equal(extra.traffic.byBlock.loop.visits, 10);
  t.assert.ok(extra.traffic.events.every((e) => e.block === 'loop'));
  t.assert.ok(proper(extra, 4));
  t.assert.deepEqual(analyze(fixtures.debug, { k: 5 }).spills, []);
});

test('Reference cost and final memory accounting apply loop depth independently', (t) => {
  t.plan(9);
  const weighted = analyze(fixtures.cost),
    flat = analyze(fixtures.cost, { weighted: false });
  t.assert.deepEqual(weighted.spills, ['receipt']);
  t.assert.deepEqual(flat.spills, ['a']);
  t.assert.equal(weighted.costs.a, 20);
  t.assert.equal(flat.costs.a, 2);
  t.assert.equal(weighted.costs.receipt, 4);
  t.assert.deepEqual(trafficTotals(weighted.traffic), [3, 1, 4]);
  t.assert.deepEqual(trafficTotals(flat.traffic), [10, 10, 20]);
  t.assert.equal(analyze(fixtures.cost, { weighted: false, depth: 2 }).traffic.total, 200);
  t.assert.equal(analyze(fixtures.cost, { depth: 0 }).traffic.total, 2);
});

test('Briggs declines a merge that would turn the four-color example into a five-clique', (t) => {
  t.plan(9);
  const safe = analyze(fixtures.coalesce, { coalesce: 'safe' }),
    force = analyze(fixtures.coalesce, { coalesce: 'force' });
  t.assert.deepEqual(
    safe.moves.decisions.map((d) => d.accepted),
    [false, true],
  );
  t.assert.equal(safe.moves.decisions[0].significant, 4);
  t.assert.equal(safe.moves.decisions[1].reason, 'Briggs');
  t.assert.deepEqual([safe.moves.eliminated, safe.moves.remaining], [1, 1]);
  t.assert.deepEqual(safe.spills, []);
  t.assert.deepEqual(
    force.moves.decisions.map((d) => d.accepted),
    [true, true],
  );
  t.assert.deepEqual([force.moves.eliminated, force.moves.remaining], [2, 0]);
  t.assert.deepEqual(force.spills, ['a']);
  t.assert.deepEqual(trafficTotals(force.traffic), [2, 2, 4]);
});

test('George safely accepts a copy when both endpoints already share every significant neighbor', (t) => {
  t.plan(4);
  const nodes = ['a', 'b', 'u', 'v', 'w', 'x', 'y', 'z'];
  const edges = ['u', 'v', 'w'].flatMap((n, i) => [
    ['a', n],
    ['b', n],
    [n, ['x', 'y', 'z'][i]],
  ]);
  const g = coalesceGraph(nodes, edges, [{ source: 'a', dest: 'b' }], 3, 'safe');
  t.assert.equal(g.decisions[0].reason, 'George');
  t.assert.equal(g.decisions[0].significant, 3);
  t.assert.equal(g.alias.a, g.alias.b);
  t.assert.equal(g.nodes.length, 7);
});

test('A single linear interval covers the dead gap between two definitions of tag', (t) => {
  t.plan(6);
  const coloring = analyze(fixtures.scan),
    scan = analyze(fixtures.scan, { method: 'scan' });
  t.assert.deepEqual(coloring.spills, []);
  t.assert.ok(!coloring.edges.some((edge) => edge.includes('tag')));
  t.assert.equal(scan.intervals.filter((i) => i.node === 'tag').length, 1);
  t.assert.deepEqual(scan.spills, ['tag']);
  t.assert.deepEqual(trafficTotals(scan.traffic), [2, 2, 4]);
  t.assert.ok(proper(scan, 4));
});

test('Transfer trace keeps ticket dormant, charges the chosen repair at both boundaries and preserves later uses', (t) => {
  t.plan(15);
  const before = analyze(fixtures.exam);
  const after = analyze(fixtures.exam, { split: examSplitPlan });
  const written = analyze(fixtureForLesson(8, { split: true }));
  t.assert.deepEqual(before.spills, ['amber']);
  t.assert.deepEqual(trafficTotals(before.traffic), [10, 10, 20]);
  t.assert.ok(block(before, 'mix').liveIn.includes('ticket'));
  t.assert.ok(block(before, 'mix').instructions.every((r) => !r.use.includes('ticket')));
  t.assert.deepEqual(after.spills, []);
  t.assert.deepEqual(block(after, 'mix').liveIn, []);
  t.assert.equal(after.traffic.byBlock.mix.total, 0);
  t.assert.deepEqual(trafficTotals(after.traffic.byBlock.gate), [0, 1, 1]);
  t.assert.deepEqual(trafficTotals(after.traffic.byBlock.leave), [1, 0, 1]);
  t.assert.deepEqual(trafficTotals(after.traffic), [1, 1, 2]);
  t.assert.deepEqual(block(after, 'done').instructions.at(-1).use, ['ticket_tail']);
  t.assert.deepEqual(
    after.rows.map((r) => r.text),
    written.rows.map((r) => r.text),
  );
  t.assert.ok(proper(after, 4));
  t.assert.throws(
    () => analyze(fixtures.exam, { split: { ...examSplitPlan, variable: 'red' } }),
    /needed in the loop/i,
  );
  t.assert.throws(
    () =>
      analyze(fixtures.exam.replace('gate [0] -> mix', 'gate [0] -> mix, leave'), {
        split: examSplitPlan,
      }),
    /split/i,
  );
});

test('Transfer exam accepts the correct prediction plus verified repair and rejects incomplete or uncosted fixes', async (t) => {
  t.plan(5);
  await import('../activities.js');
  const baseline = analyze(fixtures.exam).traffic.total;
  const total = analyze(fixtures.exam, { split: examSplitPlan }).traffic.total;
  const grade = (changes) =>
    globalThis.Activities.gradeExam({
      prediction: 'twenty',
      repair: 'split',
      baseline,
      total,
      ...changes,
    });
  t.assert.equal(grade({}).passed, true);
  t.assert.equal(grade({ prediction: 'zero' }).passed, false);
  t.assert.equal(grade({ repair: 'none' }).passed, false);
  t.assert.equal(grade({ total: 0 }).passed, false);
  t.assert.equal(grade({ total: baseline }).passed, false);
});

test('Editor and visualization use deterministic results and reject invalid control values', (t) => {
  t.plan(6);
  t.assert.deepEqual(analyze(fixtures.debug), analyze(fixtures.debug));
  t.assert.ok(Object.values(fixtures).every((src) => proper(analyze(src), 4)));
  t.assert.throws(() => analyze(fixtures.opening, { k: 0 }), /register/i);
  t.assert.throws(() => analyze(fixtures.opening, { depth: -1 }), /depth/i);
  t.assert.throws(() => analyze(fixtures.opening, { method: 'unknown' }), /scan/i);
  t.assert.throws(() => fixtureForLesson(0), /lesson/i);
});

test('Scan keeps incoming arguments distinct across an instruction-free entry fork', (t) => {
  t.plan(4);
  const text = 'entry [0] -> left, right\nleft [0] ->\n return a\nright [0] ->\n return b';
  const one = analyze(text, { k: 1, method: 'scan' });
  t.assert.deepEqual(one.edges, [['a', 'b']]);
  t.assert.equal(one.spills.length, 1);
  t.assert.ok(proper(one, 1));
  t.assert.ok(proper(analyze(text, { k: 2, method: 'scan' }), 2));
});

test('The learner-built backward pass shows reproducible evidence for a bad rule and its repair', async (t) => {
  t.plan(5);
  const engine = await import('../allocator-engine.js');
  await import('../activities.js');
  const apply = globalThis.Activities.runRuleCheck;
  const bad = apply(engine, 'branch', 'all', 'include');
  t.assert.equal(bad.ok, false);
  t.assert.deepEqual(bad.actual, ['x', 'y', 'z']);
  t.assert.deepEqual(bad.expected, ['y', 'z']);
  t.assert.equal(apply(engine, 'branch', 'all', 'subtract').ok, true);
  t.assert.deepEqual(apply(engine, 'loop', 'all', 'subtract').actual, ['pace', 'receipt', 'seed']);
});

test('Building a conflict graph exposes a live witness for a missing edge and both boundaries of an extra edge', async (t) => {
  t.plan(5);
  const engine = await import('../allocator-engine.js');
  await import('../activities.js');
  const check = (edges) => globalThis.Activities.testGraphEdges(engine, edges);
  t.assert.equal(check(['price/rate', 'fee/price']).ok, true);
  const missing = check(['price/rate']);
  t.assert.equal(missing.kind, 'missing');
  t.assert.deepEqual(missing.witness[0].names, ['fee', 'price']);
  const extra = check(['price/rate', 'fee/price', 'due/rate']);
  t.assert.equal(extra.kind, 'extra');
  t.assert.equal(extra.witness.length, 2);
});

test('The shipped file-browser runtime agrees with the Node module for the opening, copy guard and transfer repair', async (t) => {
  t.plan(4);
  const { readFileSync } = await import('node:fs');
  const { runInNewContext } = await import('node:vm');
  const context = { window: {} };
  runInNewContext(readFileSync(new URL('../lab-runtime.js', import.meta.url), 'utf8'), context);
  const browser = context.window.AllocatorLab;
  t.assert.equal(browser.fixtures.debug, fixtures.debug);
  for (const [name, options] of [
    ['debug', {}],
    ['coalesce', { coalesce: 'safe' }],
    ['exam', { split: examSplitPlan }],
  ]) {
    t.assert.equal(
      JSON.stringify(browser.analyze(browser.fixtures[name], options)),
      JSON.stringify(analyze(fixtures[name], options)),
    );
  }
});
