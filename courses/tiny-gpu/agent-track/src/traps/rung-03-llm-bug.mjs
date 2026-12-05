// TRAP MODULE for rung 3. Same exports as the reference, one plausible bug: bank cost counts lanes, not distinct words, so a broadcast is charged as a conflict.
// Used by test/rung-03.test.mjs to prove the suite catches it. See prompts/rung-03.md.
// Rung 3 reference: 32-bank shared memory and the cycles a warp access costs.
//
// Shared memory is an array of 32-bit words split across 32 banks: word w lives in bank w % 32.
// Each bank can deliver one word per cycle. One word read by many lanes is delivered once and
// copied to all of them (broadcast), so it costs one cycle, not one per lane.
//
// Invariants this module keeps:
// 1. cycles = max over banks of the number of DISTINCT word addresses that ACTIVE lanes ask that
//    bank for. A warp with at least one active lane pays at least 1 cycle.
// 2. No active lane: 0 cycles, nothing read or written.
// 3. Inactive lanes are ignored completely: their addresses are not checked, counted or used.
//    Loads return 0 in inactive lanes.
// 4. Stores use the same cost rule. When several active lanes store to one word, the highest
//    active lane wins.
// 5. An active lane with an address that is not an integer inside memory is an error.

export const NUM_BANKS = 32;
export const WARP_SIZE = 32;

export function createSharedMemory(numWords) {
  if (!Number.isInteger(numWords) || numWords < 1) {
    throw new RangeError(`numWords must be a positive integer, got ${numWords}`);
  }
  return { words: new Int32Array(numWords) };
}

export function bankOf(wordAddress) {
  return wordAddress % NUM_BANKS;
}

export function conflictCycles(addrs, mask, numWords = Number.MAX_SAFE_INTEGER) {
  checkLanes(addrs, 'addrs');
  const perBank = new Array(NUM_BANKS).fill(0);
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (!isActive(mask, lane)) continue;
    const address = checkAddress(addrs[lane], lane, numWords);
    perBank[bankOf(address)] += 1;
  }
  let worst = 0;
  for (const requests of perBank) worst = Math.max(worst, requests);
  return worst;
}

export function warpLoad(mem, addrs, mask) {
  const cycles = conflictCycles(addrs, mask, mem.words.length);
  const values = new Int32Array(WARP_SIZE);
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (!isActive(mask, lane)) continue;
    values[lane] = mem.words[addrs[lane]];
  }
  return { cycles, values };
}

export function warpStore(mem, addrs, values, mask) {
  checkLanes(values, 'values');
  const cycles = conflictCycles(addrs, mask, mem.words.length);
  // Ascending lane order, so the highest active lane writing a word is the one that remains.
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (!isActive(mask, lane)) continue;
    mem.words[addrs[lane]] = values[lane] | 0;
  }
  return { cycles };
}

function isActive(mask, lane) {
  return ((mask >>> lane) & 1) === 1;
}

function checkLanes(list, name) {
  if (!list || list.length !== WARP_SIZE) {
    throw new RangeError(`${name} must hold ${WARP_SIZE} entries, one per lane`);
  }
}

function checkAddress(address, lane, numWords) {
  if (!Number.isInteger(address) || address < 0 || address >= numWords) {
    throw new RangeError(`lane ${lane} address ${address} is outside shared memory`);
  }
  return address;
}
