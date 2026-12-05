// Five tiny collector models for the 5-step Interactive Studio. Each takes the
// learner's switch (and slider) and returns what the collector frees.
// Pure functions: studio.js draws them, tests/studio.test.mjs checks them.
// A heap here is { box: [boxes it points at] }; roots are the boxes the program uses directly.

export const WHITE = 'white';
export const GREY = 'grey';
export const BLACK = 'black';

// Every box a path of arrows from a root reaches.
export function reachable(heap, roots) {
  const seen = new Set();
  const todo = [...roots];
  while (todo.length) {
    const id = todo.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    todo.push(...heap[id]);
  }
  return seen;
}

// Count arrows into each box (roots count too), then free count-zero boxes until nothing changes.
export function countAndFree(heap, roots) {
  const count = Object.fromEntries(Object.keys(heap).map((id) => [id, 0]));
  for (const id of roots) count[id]++;
  for (const targets of Object.values(heap)) targets.forEach((t) => { count[t]++; });
  const freed = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of Object.keys(heap)) {
      if (count[id] !== 0 || freed.includes(id)) continue;
      freed.push(id);
      heap[id].forEach((t) => { count[t]--; });
      changed = true;
    }
  }
  return { count, freed };
}

// Step 1: A and B point at each other; the root lets go of A.
export function abandonedLoop({ trace }) {
  const heap = { A: ['B'], B: ['A'] };
  const roots = [];
  if (trace) {
    const live = reachable(heap, roots);
    return { freed: Object.keys(heap).filter((id) => !live.has(id)), count: null };
  }
  return countAndFree(heap, roots);
}

// A steppable marker: colours, a to-visit list of grey boxes, and the visit order.
export function newMarker(heap, roots) {
  const color = Object.fromEntries(Object.keys(heap).map((id) => [id, WHITE]));
  const m = { heap, color, todo: [], visits: [] };
  roots.forEach((id) => shade(m, id, true));
  return m;
}

// Paint a box grey; queue it on the to-visit list unless `queue` is false.
export function shade(m, id, queue) {
  if (m.color[id] !== WHITE) return;
  m.color[id] = GREY;
  if (queue) m.todo.push(id);
}

// Check one grey box's arrows, then paint it black. Returns false when nothing is left.
export function markStep(m, { checkWhite = true } = {}) {
  const id = m.todo.shift();
  if (id === undefined) return false;
  m.visits.push(id);
  for (const t of m.heap[id]) {
    if (checkWhite && m.color[t] !== WHITE) continue;
    m.color[t] = GREY;
    m.todo.push(t);
  }
  m.color[id] = BLACK;
  return true;
}

export function finishMarking(m, opts = {}, maxVisits = 50) {
  while (m.visits.length < maxVisits && markStep(m, opts));
  return m.todo.length === 0;
}

// The sweep frees every box still white.
export function sweep(m) {
  return Object.keys(m.color).filter((id) => m.color[id] === WHITE);
}

// Step 2: A -> B -> C -> A is a loop and D is alone. Without the white check the loop never ends.
export function threeColorWave({ checkWhite, maxVisits = 12 }) {
  const heap = { A: ['B'], B: ['C'], C: ['A'], D: [] };
  const m = newMarker(heap, ['A']);
  const finished = finishMarking(m, { checkWhite }, maxVisits);
  return { visits: m.visits, color: m.color, finished, freed: finished ? sweep(m) : [] };
}

// Step 3: the heap is checked in slices. The game leaves room for `room` boxes per frame.
export function frameSlices({ budget, sliced, boxes = 2000, room = 300, frameMs = 16 }) {
  const frames = [];
  if (!sliced) frames.push(boxes);
  for (let left = boxes; sliced && left > 0; left -= budget) frames.push(Math.min(budget, left));
  const stutters = frames.filter((n) => n > room).length;
  // How long the worst frame keeps the picture frozen; zero when every slice fits.
  const frozenMs = stutters ? Math.round((Math.max(...frames) / room) * frameMs) : 0;
  return { frames, stutters, frozenMs };
}

// Steps 4 and 5 share one swap: X is black, G is grey and holds the only arrow to W.
// The app copies G's arrow onto X, then clears G. Z is real garbage. In step 5, W points at C.
function swapScenario({ appRunsMidScan, guard, queueOnShade, withChild }) {
  const heap = { X: [], G: ['W'], W: withChild ? ['C'] : [], Z: [] };
  if (withChild) heap.C = [];
  const roots = ['X', 'G'];
  const m = newMarker(heap, roots);
  markStep(m); // X checked: black. G is grey, W is white.
  if (!appRunsMidScan) finishMarking(m);
  heap.X = ['W'];
  if (guard && m.color.X === BLACK && m.color.W === WHITE) shade(m, 'W', queueOnShade);
  heap.G = [];
  finishMarking(m);
  const freed = sweep(m);
  const live = reachable(heap, roots);
  return { freed, freedLive: freed.filter((id) => live.has(id)), color: { ...m.color } };
}

// Step 4: let the app move the arrow mid-scan, or make it wait until marking ends.
export function pointerSwap({ appRunsMidScan }) {
  return swapScenario({ appRunsMidScan, guard: false });
}

// Step 5: the guard paints W grey; `queueOnShade` decides whether it also joins the to-visit list.
export function guardedSwap({ queueOnShade }) {
  return swapScenario({ appRunsMidScan: true, guard: true, queueOnShade, withChild: true });
}
