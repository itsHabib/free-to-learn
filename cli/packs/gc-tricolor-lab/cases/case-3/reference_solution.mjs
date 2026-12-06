// A sketchbook runtime. Stack slots and object fields contain stable numeric
// handles or null. Physical rows may move only during the exclusive finish.
// Calls are atomic; the application may run between any two marking slices.
// The host may keep a weak handle and publish it while its row still exists.
function count(n, label) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(label);
  return n;
}

export function createHeap(frameSizes) {
  const roots = [];
  const frames = frameSizes.map(size => {
    count(size, "invalid frame size");
    const frame = { start: roots.length, size };
    for (let i = 0; i < size; i++) roots.push(null);
    return frame;
  });
  return { rows: [], address: new Map(), frames, roots, next: 1, mark: null };
}

function record(heap, handle) {
  if (!heap.address.has(handle)) throw new RangeError("unknown handle");
  const row = heap.rows[heap.address.get(handle)];
  if (row?.handle !== handle) throw new Error("stale handle mapping");
  return row;
}

function checkTarget(heap, handle) {
  if (handle !== null) record(heap, handle);
}

function shade(heap, handle) {
  if (handle === null) return;
  const row = record(heap, handle);
  if (row.color === "white") {
    row.color = "grey";
    heap.mark.queue.push(handle);
  }
}

export function allocateObject(heap, label, fieldCount) {
  const fields = Array(count(fieldCount, "invalid field count")).fill(null);
  const handle = heap.next++;
  heap.address.set(handle, heap.rows.length);
  heap.rows.push({
    handle, label, fields, cursor: 0, color: heap.mark ? "black" : "white"
  });
  return handle;
}

export function setStackSlot(heap, frameIndex, slot, target) {
  const frame = heap.frames[count(frameIndex, "invalid frame")];
  count(slot, "invalid slot");
  if (!frame || slot >= frame.size) throw new RangeError("missing stack slot");
  checkTarget(heap, target);
  const index = frame.start + slot;
  if (heap.mark) {
    shade(heap, heap.roots[index]);
    shade(heap, target);
  }
  heap.roots[index] = target;
}

export function mutateField(heap, owner, slot, target) {
  const row = record(heap, owner);
  count(slot, "invalid field");
  if (slot >= row.fields.length) throw new RangeError("missing field");
  checkTarget(heap, target);
  if (heap.mark) {
    // Save the displaced target while its old edge still exists.
    shade(heap, row.fields[slot]);
    // A grey row can already have slots behind its scan cursor.
    if (row.color === "black" || slot < row.cursor) shade(heap, target);
  }
  row.fields[slot] = target;
}

export function startCycle(heap) {
  if (heap.mark) throw new Error("cycle already active");
  heap.mark = { rootCursor: 0, queue: [], head: 0 };
}

function activeMark(heap) {
  if (!heap.mark) throw new Error("no active cycle");
  return heap.mark;
}

export function stepIncrementalMark(heap, budget) {
  const mark = activeMark(heap);
  count(budget, "invalid budget");
  let used = 0;
  while (used < budget) {
    if (mark.rootCursor < heap.roots.length) {
      shade(heap, heap.roots[mark.rootCursor++]);
    } else if (mark.head < mark.queue.length) {
      const row = record(heap, mark.queue[mark.head]);
      if (row.cursor < row.fields.length) shade(heap, row.fields[row.cursor++]);
      if (row.cursor === row.fields.length) {
        row.color = "black";
        mark.head++;
      }
    } else {
      break;
    }
    // Reading a root, reading a field, or retiring an empty row costs one.
    used++;
  }
  const done = mark.rootCursor === heap.roots.length && mark.head === mark.queue.length;
  return { used, done };
}

export function finishCycleAndSweep(heap) {
  // The caller holds the application paused for drain, sweep and relocation.
  if (!stepIncrementalMark(heap, Number.MAX_SAFE_INTEGER).done) {
    throw new Error("marking did not finish during exclusive drain");
  }
  const kept = [];
  const freed = [];
  const resultingRows = [];
  for (const row of heap.rows) {
    if (row.color === "white") {
      freed.push(row.handle);
      heap.address.delete(row.handle);
      continue;
    }
    heap.address.set(row.handle, kept.length);
    resultingRows.push({ handle: row.handle, label: row.label, slot: kept.length,
                         fields: [...row.fields] });
    row.color = "white";
    row.cursor = 0;
    kept.push(row);
  }
  heap.rows = kept;
  heap.mark = null;
  return { rows: resultingRows, freed };
}
