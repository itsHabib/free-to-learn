// Rung 3: 32-bank shared memory, broadcast, and the conflict cycle count.
// Module under test: rung-03-banks.mjs.
// Exports used: createSharedMemory, conflictCycles(addrs, mask), warpLoad, warpStore.

import assert from 'node:assert/strict';
import { assertLanes, defineRungSuite, makeRng } from './helpers.mjs';

const FULL = 0xffffffff;
const WORDS = 2048;
const ACTIVE = (mask, lane) => ((mask >>> lane) & 1) === 1;
const strided = (stride, base = 0) => Array.from({ length: 32 }, (_, lane) => base + lane * stride);

// Brute force: for each bank, count addresses that no lower active lane already asked for.
function oracleCycles(addrs, mask) {
  let worst = 0;
  for (let bank = 0; bank < 32; bank++) {
    let distinct = 0;
    for (let i = 0; i < 32; i++) {
      if (!ACTIVE(mask, i) || addrs[i] % 32 !== bank) continue;
      let seen = false;
      for (let j = 0; j < i; j++) seen ||= ACTIVE(mask, j) && addrs[j] === addrs[i];
      if (!seen) distinct += 1;
    }
    worst = Math.max(worst, distinct);
  }
  return worst;
}

function filledMemory(impl, rng) {
  const mem = impl.createSharedMemory(WORDS);
  for (let i = 0; i < WORDS; i++) mem.words[i] = rng.i32();
  return mem;
}

function randomAddrs(rng) {
  const kind = rng.int(0, 3);
  if (kind === 0) return strided(rng.int(0, 64), rng.int(0, 100));
  if (kind === 1) return Array.from({ length: 32 }, () => rng.int(0, 7) * 32 + rng.int(0, 1));
  if (kind === 2) return Array.from({ length: 32 }, () => rng.pick([5, 37, 69, 5, 5]));
  return Array.from({ length: 32 }, () => rng.int(0, WORDS - 1));
}

const cost = (impl, stride) => impl.conflictCycles(strided(stride), FULL);

const checks = {
  'stride-1-is-1-cycle': (impl) => assert.equal(cost(impl, 1), 1),
  'stride-2-is-2-cycles': (impl) => assert.equal(cost(impl, 2), 2),
  'stride-32-is-32-cycles': (impl) => assert.equal(cost(impl, 32), 32),
  'stride-33-is-1-cycle': (impl) => assert.equal(cost(impl, 33), 1),
  'same-word-broadcast-is-1-cycle'(impl) {
    assert.equal(impl.conflictCycles(new Array(32).fill(64), FULL), 1, 'all lanes read word 64');
    const two = strided(0).map((_, lane) => (lane < 16 ? 0 : 32));
    assert.equal(impl.conflictCycles(two, FULL), 2, 'two words in bank 0, 16 lanes each');
  },
  'inactive-lanes-excluded'(impl) {
    assert.equal(impl.conflictCycles(strided(32), 0x00000001), 1, 'one active lane');
    assert.equal(impl.conflictCycles(strided(32), 0x0000000f), 4, 'four active lanes, one bank');
    const garbage = strided(1).map((a, lane) => (lane % 2 ? -7 : a));
    assert.equal(impl.conflictCycles(garbage, 0x55555555), 1, 'inactive lanes may hold bad addresses');
  },
  'empty-mask-costs-0-cycles'(impl) {
    assert.equal(impl.conflictCycles(strided(32), 0), 0);
    const mem = impl.createSharedMemory(64);
    assert.equal(impl.warpLoad(mem, strided(1), 0).cycles, 0);
  },
  'fuzz-matches-brute-force'(impl) {
    const rng = makeRng(31);
    for (let i = 0; i < 400; i++) {
      const addrs = randomAddrs(rng);
      const mask = rng.pick([FULL, rng.u32(), rng.u32() & rng.u32(), 0]);
      const mem = filledMemory(impl, rng);
      const { cycles, values } = impl.warpLoad(mem, addrs, mask);
      assert.equal(cycles, oracleCycles(addrs, mask), `case ${i}: ${JSON.stringify(addrs)} mask ${mask}`);
      const expected = addrs.map((a, lane) => (ACTIVE(mask, lane) ? mem.words[a] : 0));
      assertLanes(values, expected, `case ${i} values`);
    }
  },
  'store-highest-active-lane-wins'(impl) {
    const mem = impl.createSharedMemory(64);
    const values = strided(1, 100);
    const addrs = strided(0).map((_, lane) => lane % 4);
    const mask = 0x7fffffff;
    const { cycles } = impl.warpStore(mem, addrs, values, mask);
    assert.equal(cycles, 1, 'four distinct words in four banks');
    assert.deepEqual(Array.from(mem.words.slice(0, 4)), [128, 129, 130, 127]);
  },
  'padded-transpose-beats-unpadded'(impl) {
    let unpadded = 0;
    let padded = 0;
    for (let col = 0; col < 32; col++) {
      unpadded += impl.conflictCycles(strided(32, col), FULL);
      padded += impl.conflictCycles(strided(33, col), FULL);
    }
    assert.equal(unpadded, 1024, 'reading 32 columns of a 32-wide tile');
    assert.equal(padded, 32, 'reading 32 columns of a tile padded to 33 words per row');
  },
  'rejects-bad-active-addresses'(impl) {
    const mem = impl.createSharedMemory(64);
    assert.throws(() => impl.warpLoad(mem, strided(1, 40), FULL), 'past the end');
    assert.throws(() => impl.warpLoad(mem, strided(0).fill(1.5), FULL), 'fractional');
    assert.throws(() => impl.warpStore(mem, strided(1), [1, 2], FULL), 'too few values');
  },
};

defineRungSuite({
  rung: '03',
  moduleFile: 'rung-03-banks.mjs',
  checks,
  trapCaughtBy: 'same-word-broadcast-is-1-cycle',
});
