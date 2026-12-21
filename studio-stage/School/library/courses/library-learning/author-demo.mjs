// Author demonstration engine, separate from your project.
// Bounded symbolic teaching model. No source execution, I/O or learned weights.
const MAX_DEPTH = 32;
const MAX_NODES = 4000;
const MAX_NUMBER = 1000;
const MAX_ARITY = 3;
const identifier = /^[A-Za-z][A-Za-z0-9_]{0,31}$/;
const plain = value => value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
const hole = value => plain(value) && Object.keys(value).length === 1 && typeof value.param === 'string' && identifier.test(value.param);
const own = (value, key) => Object.hasOwn(value, key);
const copy = value => JSON.parse(JSON.stringify(value));
function requireThat(condition, message) { if (!condition) throw new Error(message); }
function integer(value, min, max, label) { requireThat(Number.isInteger(value) && value >= min && value <= max, `${label} must be an integer from ${min} to ${max}.`); }

function checkTerm(value, context = 'term', state = { count: 0, path: new Set() }, depth = 0) {
  requireThat(++state.count <= MAX_NODES && depth <= MAX_DEPTH, 'Program exceeds the node or nesting limit.');
  if (hole(value)) return;
  if (typeof value === 'number') {
    if (context === 'program') throw Object.assign(new Error('Expected a program, not a number.'), { code: 'AST_TYPE' });
    integer(value, -MAX_NUMBER, MAX_NUMBER, 'Number');
    return;
  }
  requireThat(Array.isArray(value) && context !== 'number', 'Expected a valid AST, number or parameter.');
  requireThat(Object.keys(value).length === value.length, 'AST arrays must be dense JSON arrays.');
  requireThat(!state.path.has(value), 'Cyclic input is not a JSON program.');
  requireThat(value.length <= 128, 'Too many operands.');
  state.path.add(value);
  checkNode(value, state, depth);
  state.path.delete(value);
}
function child(value, context, state, depth) { checkTerm(value, context, state, depth + 1); }
function checkNode(node, state, depth) {
  const [op, value] = node;
  if (op === 'move' || op === 'turn') {
    requireThat(node.length === 2, `${op} needs one argument.`);
    child(value, 'number', state, depth);
    if (op === 'move' && !hole(value)) integer(value, 1, MAX_NUMBER, 'Distance');
    return;
  }
  if (op === 'seq') { node.slice(1).forEach(item => child(item, 'program', state, depth)); return; }
  if (op === 'repeat') {
    requireThat(node.length === 3, 'repeat needs count and body.');
    child(value, 'number', state, depth);
    if (!hole(value)) integer(value, 0, MAX_NUMBER, 'Repeat count');
    child(node[2], 'program', state, depth);
    return;
  }
  requireThat(op === 'call' && typeof value === 'string' && identifier.test(value), 'Unknown or malformed program operator.');
  requireThat(node.length >= 2 && node.length <= MAX_ARITY + 2, 'Call arity exceeds the limit.');
  node.slice(2).forEach(item => child(item, 'term', state, depth));
}
function checkProgram(value) { checkTerm(value, 'program'); requireThat(Array.isArray(value), 'Expected a resolved program root.'); }
function children(node) {
  if (!Array.isArray(node)) return [];
  if (node[0] === 'call') return node.slice(2);
  return node.slice(1);
}
function visit(value, action) { action(value); children(value).forEach(item => visit(item, action)); }
function parametersIn(body) {
  const names = new Set();
  visit(body, value => { if (hole(value)) names.add(value.param); });
  return names;
}
function checkDefinition(definition) {
  requireThat(plain(definition) && Object.keys(definition).length === 2 && own(definition, 'parameters') && own(definition, 'body'), 'Definition needs parameters and body.');
  const { parameters, body } = definition;
  requireThat(Array.isArray(parameters) && parameters.length <= MAX_ARITY && parameters.every(name => typeof name === 'string' && identifier.test(name)), 'Invalid definition parameters.');
  requireThat(new Set(parameters).size === parameters.length, 'Duplicate definition parameter.');
  checkProgram(body);
  const used = parametersIn(body);
  requireThat(used.size === parameters.length && parameters.every(name => used.has(name)), 'Every parameter must be declared and used.');
}
function checkCalls(program, library) {
  visit(program, value => {
    if (!Array.isArray(value) || value[0] !== 'call') return;
    requireThat(own(library, value[1]), `Unknown function: ${value[1]}.`);
    requireThat(value.length - 2 === library[value[1]].parameters.length, `Wrong argument count for ${value[1]}.`);
  });
}
function checkLibrary(library) {
  requireThat(plain(library) && Object.keys(library).length <= 8, 'Library must contain at most eight definitions.');
  Object.entries(library).forEach(([name, definition]) => {
    requireThat(identifier.test(name), 'Invalid library name.');
    checkDefinition(definition);
  });
  Object.values(library).forEach(definition => checkCalls(definition.body, library));
  const completed = new Set();
  function checkCycle(name, path) {
    requireThat(!path.has(name), 'Recursive library definitions are not supported.');
    if (completed.has(name)) return;
    const next = new Set([...path, name]);
    visit(library[name].body, value => {
      if (Array.isArray(value) && value[0] === 'call') checkCycle(value[1], next);
    });
    completed.add(name);
  }
  Object.keys(library).forEach(name => checkCycle(name, new Set()));
}
function replaceParameters(value, bindings) {
  if (hole(value)) {
    requireThat(own(bindings, value.param), `Missing binding: ${value.param}.`);
    return copy(bindings[value.param]);
  }
  if (!Array.isArray(value)) return value;
  const offset = value[0] === 'call' ? 2 : 1;
  return [...value.slice(0, offset), ...value.slice(offset).map(item => replaceParameters(item, bindings))];
}
export function substitute(pattern, bindings) {
  checkTerm(pattern);
  requireThat(plain(bindings), 'Bindings must be a JSON object.');
  requireThat(Object.keys(bindings).length <= MAX_NODES, 'Too many bindings.');
  Object.values(bindings).forEach(value => checkTerm(value));
  const result = replaceParameters(pattern, bindings);
  checkTerm(result);
  return result;
}
function inline(value, library, state, depth = 0) {
  requireThat(++state.count <= MAX_NODES && depth <= MAX_DEPTH, 'Expansion exceeds the node or nesting limit.');
  requireThat(!hole(value), 'Unresolved parameter cannot execute.');
  if (!Array.isArray(value)) return value;
  if (value[0] === 'call') {
    const definition = library[value[1]];
    const args = value.slice(2).map(item => inline(item, library, state, depth + 1));
    const bindings = Object.fromEntries(definition.parameters.map((name, index) => [name, args[index]]));
    return inline(replaceParameters(definition.body, bindings), library, state, depth + 1);
  }
  return [value[0], ...value.slice(1).map(item => inline(item, library, state, depth + 1))];
}
export function expand(program, library = {}) {
  checkProgram(program);
  checkLibrary(library);
  checkCalls(program, library);
  const result = inline(program, library, { count: 0 });
  checkProgram(result);
  return result;
}

function runExpanded(program, maxSteps) {
  const result = { segments: [], x: 0, y: 0, heading: 0, steps: 0, trace: [] };
  let visits = 0;
  const vectors = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function run(node) {
    requireThat(++visits <= 20000, 'Execution exceeds the structural work limit.');
    if (node[0] === 'seq') { node.slice(1).forEach(run); return; }
    if (node[0] === 'repeat') { for (let index = 0; index < node[1]; index++) run(node[2]); return; }
    requireThat(result.steps < maxSteps, 'Execution exceeds maxSteps.');
    result.steps++;
    if (node[0] === 'turn') {
      result.heading = ((result.heading + node[1]) % 4 + 4) % 4;
      result.trace.push({ op: 'turn', value: node[1], x: result.x, y: result.y, heading: result.heading });
      return;
    }
    const [dx, dy] = vectors[result.heading];
    const x = result.x + dx * node[1]; const y = result.y + dy * node[1];
    result.segments.push({ x1: result.x, y1: result.y, x2: x, y2: y });
    result.x = x; result.y = y;
    result.trace.push({ op: 'move', value: node[1], x, y, heading: result.heading });
  }
  try { run(program); }
  catch (error) { error.primitiveSteps = result.steps; throw error; }
  return result;
}
export function execute(program, { library = {}, maxSteps = 400 } = {}) {
  integer(maxSteps, 1, 10000, 'maxSteps');
  return runExpanded(expand(program, library), maxSteps);
}
function same(left, right) { return JSON.stringify(left) === JSON.stringify(right); }
function sameBehavior(left, right) {
  return left.x === right.x && left.y === right.y && left.heading === right.heading && same(left.segments, right.segments);
}
function compatible(left, right) {
  return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left[0] === right[0] && (left[0] !== 'call' || left[1] === right[1]);
}
export function antiUnify(left, right) {
  checkTerm(left); checkTerm(right);
  const parameters = []; const pairs = new Map();
  function generalize(a, b) {
    if (same(a, b) && parametersIn(a).size === 0) return copy(a);
    if (compatible(a, b)) {
      const offset = a[0] === 'call' ? 2 : 1;
      return [...a.slice(0, offset), ...a.slice(offset).map((item, index) => generalize(item, b[index + offset]))];
    }
    const key = JSON.stringify([a, b]);
    if (pairs.has(key)) return { param: pairs.get(key) };
    const name = `p${parameters.length}`;
    pairs.set(key, name); parameters.push({ name, left: copy(a), right: copy(b) });
    return { param: name };
  }
  const pattern = generalize(left, right);
  return { pattern, parameters,
    leftBindings: Object.fromEntries(parameters.map(item => [item.name, item.left])),
    rightBindings: Object.fromEntries(parameters.map(item => [item.name, item.right])) };
}
function matchUnchecked(pattern, program, bindings) {
  if (hole(pattern)) {
    if (own(bindings, pattern.param)) return same(bindings[pattern.param], program);
    Object.defineProperty(bindings, pattern.param, { value: copy(program), enumerable: true, writable: true, configurable: true });
    return true;
  }
  if (!Array.isArray(pattern)) return same(pattern, program);
  if (!compatible(pattern, program)) return false;
  const offset = pattern[0] === 'call' ? 2 : 1;
  return pattern.slice(offset).every((item, index) => matchUnchecked(item, program[index + offset], bindings));
}
export function match(pattern, program) {
  checkTerm(pattern); checkTerm(program);
  const bindings = {};
  if (!matchUnchecked(pattern, program, bindings)) return null;
  return bindings;
}
function cost(value) {
  if (!Array.isArray(value)) return 1;
  return 1 + children(value).reduce((total, item) => total + cost(item), 0);
}
export function nodeCost(program) { checkTerm(program); return cost(program); }
function rewriteUnchecked(program, name, definition) {
  if (!Array.isArray(program)) return copy(program);
  const bindings = {};
  if (matchUnchecked(definition.body, program, bindings)) return ['call', name, ...definition.parameters.map(parameter => copy(bindings[parameter]))];
  const offset = program[0] === 'call' ? 2 : 1;
  return [...program.slice(0, offset), ...program.slice(offset).map(item => rewriteUnchecked(item, name, definition))];
}
export function rewrite(program, name, definition) {
  checkProgram(program); requireThat(typeof name === 'string' && identifier.test(name), 'Invalid function name.');
  checkDefinition(definition);
  return rewriteUnchecked(program, name, definition);
}
function checkCorpus(corpus) {
  requireThat(Array.isArray(corpus) && corpus.length > 0 && corpus.length <= 24, 'Corpus needs one to 24 programs.');
  const state = { count: 0, path: new Set() };
  corpus.forEach(program => { checkTerm(program, 'program', state); requireThat(Array.isArray(program), 'Corpus requires program roots.'); });
}
export function scoreLibrary(corpus, library) {
  checkCorpus(corpus); checkLibrary(library);
  const rewritten = corpus.map(program => Object.entries(library).reduce((current, [name, definition]) => rewriteUnchecked(current, name, definition), program));
  const before = corpus.reduce((sum, program) => sum + nodeCost(program), 0);
  const definitionCost = Object.values(library).reduce((sum, definition) => sum + 1 + definition.parameters.length + nodeCost(definition.body), 0);
  const programCost = rewritten.reduce((sum, program) => sum + nodeCost(program), 0);
  // A rewrite is accepted only when expansion reconstructs the exact original AST.
  rewritten.forEach((program, index) => requireThat(same(expand(program, library), expand(corpus[index], library)), 'Rewriting changed the expanded program.'));
  return { before, definitionCost, programCost, after: definitionCost + programCost, savings: before - definitionCost - programCost, rewritten };
}
function usefulPattern(pattern, parameters) {
  if (!Array.isArray(pattern) || parameters.length > MAX_ARITY) return false;
  let fixedPrimitives = 0; let fixedArguments = 0;
  visit(pattern, value => {
    if (Array.isArray(value) && (value[0] === 'move' || value[0] === 'turn')) fixedPrimitives++;
    if (typeof value === 'number') fixedArguments++;
  });
  return fixedPrimitives >= 2 && fixedArguments > 0 && nodeCost(pattern) > 4;
}
export function discover(corpus) {
  checkCorpus(corpus);
  const subtrees = new Map();
  corpus.forEach(program => visit(program, value => {
    if (Array.isArray(value) && subtrees.size < 32) subtrees.set(JSON.stringify(value), value);
  }));
  const nodes = [...subtrees.values()]; const found = new Map(); let pairs = 0;
  function consider(left, right) {
    const result = antiUnify(left, right);
    if (!usefulPattern(result.pattern, result.parameters)) return;
    const key = JSON.stringify(result.pattern);
    if (found.has(key)) return;
    const name = `shape${found.size + 1}`;
    const definition = { parameters: result.parameters.map(item => item.name), body: result.pattern };
    const score = scoreLibrary(corpus, { [name]: definition });
    if (score.savings <= 0) return;
    found.set(key, { name, ...definition, score });
  }
  function compareFrom(left, index) {
    for (let right = index; right < nodes.length && pairs < 256; right++) { pairs++; consider(left, nodes[right]); }
  }
  nodes.forEach(compareFrom);
  return [...found.values()].sort((a, b) => b.score.savings - a.score.savings || a.name.localeCompare(b.name));
}
function argumentTuples(arity) {
  if (arity === 0) return [[]];
  return argumentTuples(arity - 1).flatMap(tuple => [1, 2, 3].map(value => [...tuple, value]));
}
function searchActions(library) {
  const actions = [['move', 1], ['move', 2], ['turn', 1], ['turn', 3]];
  Object.entries(library).forEach(([name, definition]) => {
    argumentTuples(definition.parameters.length).forEach(args => {
      const program = ['call', name, ...args];
      // Number-only search cannot instantiate subtree-valued parameters.
      try { expand(program, library); actions.push(program); }
      catch (error) { if (error.code !== 'AST_TYPE') throw error; }
    });
  });
  return actions;
}
function sequenceAt(index, depth, actions) {
  const items = new Array(depth);
  for (let position = depth - 1; position >= 0; position--) {
    items[position] = actions[index % actions.length];
    index = Math.floor(index / actions.length);
  }
  return ['seq', ...items.map(copy)];
}
export function search(targetProgram, { library = {}, budget = 500, maxDepth = 5 } = {}) {
  integer(budget, 1, 50000, 'budget'); integer(maxDepth, 0, 12, 'maxDepth');
  const target = execute(targetProgram, { library });
  const actions = searchActions(library);
  const result = { solved: false, program: null, evaluated: 0, primitiveSteps: 0, exhausted: false, samples: [] };
  function attempt(index, depth) {
    const program = sequenceAt(index, depth, actions);
    let matched = false; let steps = 0; let error;
    // Validate the complete candidate, including aggregate macro expansion, with
    // the same interpreter used to replay a returned program.
    try { const observed = execute(program, { library }); steps = observed.steps; matched = sameBehavior(target, observed); }
    catch (caught) { steps = caught.primitiveSteps ?? 0; error = caught.message; }
    result.evaluated++; result.primitiveSteps += steps;
    if (result.samples.length < 12 || matched) result.samples.push({ program, steps, matched, ...(error ? { error } : {}) });
    if (matched) { result.solved = true; result.program = program; }
  }
  function level(depth) {
    const count = actions.length ** depth;
    for (let index = 0; index < count && result.evaluated < budget && !result.solved; index++) attempt(index, depth);
  }
  for (let depth = 0; depth <= maxDepth && result.evaluated < budget && !result.solved; depth++) level(depth);
  const available = Array.from({ length: maxDepth + 1 }, (_, depth) => actions.length ** depth).reduce((sum, count) => sum + count, 0);
  result.exhausted = !result.solved && result.evaluated >= Math.min(budget, available);
  return result;
}
export function format(program) {
  checkTerm(program);
  // Call form, as the prose writes programs: seq(move(2), turn(1)); a call node prints as corner(2).
  function render(value) {
    if (hole(value)) return value.param;
    if (!Array.isArray(value)) return String(value);
    const [name, ...args] = value[0] === 'call' ? value.slice(1) : value;
    return `${name}(${args.map(render).join(', ')})`;
  }
  return render(program);
}

const corner = size => ['seq', ['move', size], ['turn', 1], ['move', size]];
const cornerDefinition = { parameters: ['p0'], body: ['seq', ['move', { param: 'p0' }], ['turn', 1], ['move', { param: 'p0' }]] };
export const examples = {
  corner, cornerDefinition, cornerLibrary: { corner: cornerDefinition },
  corpus: [corner(1), corner(2), corner(3), corner(2)],
  target: corner(2), negativeTarget: ['seq', ['turn', 3], ['move', 2]],
  negativeLibrary: { corner: cornerDefinition },
};
