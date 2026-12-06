import { createHash } from "node:crypto";

// This synchronous pool serves one fixed scalar attention head. Projected rows belong
// to a logical token position. Only the page table mentions physical addresses.
export function createCache(blockSize, blockCount) {
  if (![blockSize, blockCount].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new RangeError("positive page dimensions required");
  }
  return {
    blockSize,
    slots: Array(blockCount).fill(null),
    prefixIndex: new Map(),
    sequences: new Map()
  };
}

function checkToken(token) {
  if (!Number.isInteger(token) || token < 0 || token > 255) {
    throw new RangeError("token must be a byte");
  }
}

function project(token, position) {
  const key = (token % 4 - 1.5) / 4 + position / 64;
  return { token, position, key, value: (token - 7) / 8 };
}

// Each page signature commits to its complete preceding prompt and its own bytes.
// A physical page at address zero may have belonged to a different prompt earlier.
function signature(parent, portion) {
  return createHash("sha256").update(parent).update(":").update(Buffer.from(portion)).digest("hex");
}

function requireSpace(cache, needed) {
  const free = cache.slots.reduce((sum, block) => sum + Number(block === null), 0);
  if (needed > free) throw new RangeError("page pool full");
}

function storePage(cache, rows, indexKey = null) {
  const address = cache.slots.indexOf(null);
  cache.slots[address] = { refs: 1, rows, indexKey };
  if (indexKey !== null) cache.prefixIndex.set(indexKey, address);
  return address;
}

function unindex(cache, block) {
  if (block.indexKey !== null) {
    cache.prefixIndex.delete(block.indexKey);
    block.indexKey = null;
  }
}

// Score the two possible continuations of this toy head. The last token asks the
// question; every visible row contributes exp(query * key) times its value.
function readScores(cache, sequence) {
  const tail = cache.slots[sequence.pages.at(-1)].rows.at(-1);
  const query = tail.token % 3 - 1;
  let largest = -Infinity;
  for (const address of sequence.pages) {
    for (const row of cache.slots[address].rows) largest = Math.max(largest, query * row.key);
  }
  let mass = 0;
  let weightedSum = 0;
  for (const address of sequence.pages) {
    for (const row of cache.slots[address].rows) {
      const weight = Math.exp(query * row.key - largest);
      mass += weight;
      weightedSum += weight * row.value;
    }
  }
  const score = weightedSum / mass;
  return [-score, score];
}

// Admit a nonempty prompt under a new request ID. Both admission and decode
// return two raw next-token scores. A capacity refusal leaves the pool unchanged.
// Use a fresh ID per request lifetime if a delayed close can reach the caller.
export function allocatePrefillBlocks(cache, id, tokens) {
  if (typeof id !== "string" || !id || cache.sequences.has(id)) throw new Error("invalid request ID");
  if (!Array.isArray(tokens) || tokens.length === 0) throw new RangeError("empty prompt");
  for (const token of tokens) checkToken(token);

  const plan = [];
  let parent = "";
  let needed = 0;
  for (let start = 0; start < tokens.length; start += cache.blockSize) {
    const portion = tokens.slice(start, start + cache.blockSize);
    parent = signature(parent, portion);
    const address = cache.prefixIndex.get(parent);
    if (address === undefined) needed++;
    plan.push({ key: parent, start, portion, address });
  }
  requireSpace(cache, needed);
  const pages = [];
  for (const part of plan) {
    if (part.address === undefined) {
      const rows = part.portion.map((token, offset) => project(token, part.start + offset));
      pages.push(storePage(cache, rows, part.key));
    } else {
      cache.slots[part.address].refs++;
      pages.push(part.address);
    }
  }
  const sequence = { length: tokens.length, pages };
  cache.sequences.set(id, sequence);
  return readScores(cache, sequence);
}

export function appendDecodeToken(cache, id, token) {
  checkToken(token);
  const sequence = cache.sequences.get(id);
  if (!sequence) throw new Error("unknown request");
  const oldAddress = sequence.pages.at(-1);
  const tail = cache.slots[oldAddress];
  const row = project(token, sequence.length);

  if (tail.rows.length === cache.blockSize) {
    requireSpace(cache, 1);
    sequence.pages.push(storePage(cache, [row]));
  } else if (tail.refs > 1) {
    requireSpace(cache, 1);
    const address = storePage(cache, [...tail.rows, row]);
    sequence.pages[sequence.pages.length - 1] = address;
    tail.refs--;
  } else {
    unindex(cache, tail);
    tail.rows.push(row);
  }
  sequence.length++;
  return readScores(cache, sequence);
}

// A repeated close is harmless. Free a physical page only after the last owner.
export function releaseSequence(cache, id) {
  const sequence = cache.sequences.get(id);
  if (!sequence) return false;
  cache.sequences.delete(id);
  for (const address of sequence.pages) {
    const block = cache.slots[address];
    block.refs--;
    if (block.refs === 0) {
      unindex(cache, block);
      cache.slots[address] = null;
    }
  }
  return true;
}
