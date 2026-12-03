// Run beside the three engine files. The original engines stay available to
// the browser while the learner changes private copies under my-engine/.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const work = path.join(__dirname, 'my-engine');
const tasks = [
  {
    file: 'cache-sim.js',
    instruction: 'Move tail past the unused bytes and compare ownership transfers.',
    source: 'this.offsets = Object.freeze({ head: 0, tail: 8 + padding });',
    starter: 'this.offsets = Object.freeze({ head: 0, tail: 8 });',
    check({ CacheSim, queueTrial }) {
      assert.equal(new CacheSim(0).offsets.tail, 8, 'Adjacent counters should begin at bytes 0 and 8.');
      assert.equal(new CacheSim(56).offsets.tail, 64, 'With 56 unused bytes, tail should begin at byte 64.');
      assert.equal(queueTrial(56).bounces, 0, 'The separated counters should keep ownership.');
      assert.equal(queueTrial(56).multiplier, 4.8, 'Check the fixed 100-write workload.');
    }
  },
  {
    file: 'ring-buffer.js',
    instruction: 'Build the mask that reuses all N slots in order.',
    source: 'this.mask = capacity - 1;',
    starter: 'this.mask = capacity;',
    check({ SpscRing }) {
      for (const n of [2, 4, 8]) {
        const ring = new SpscRing(n);
        for (let turn = 0; turn < 3; turn++) {
          for (let i = 0; i < n; i++) assert.equal(ring.push(i + 10 * turn), true);
          assert.equal(ring.push(-1), false, 'A full ring must refuse the extra write.');
          for (let i = 0; i < n; i++) {
            assert.equal(ring.pop(), i + 10 * turn, 'Check which slot the mask picked.');
          }
          assert.equal(ring.pop(), null);
        }
      }
    }
  },
  {
    file: 'ring-buffer.js',
    instruction: 'Make the trace publish the payload when an acquire reads the release.',
    source: "const ordered = order === 'release-acquire';",
    starter: 'const ordered = false;',
    check({ publicationTrace }) {
      const relaxed = publicationTrace('relaxed').at(-1);
      const ordered = publicationTrace('release-acquire').at(-1);
      assert.equal(relaxed.flag, 1);
      assert.equal(relaxed.value, 0, 'Keep the allowed stale read in the relaxed trace.');
      assert.equal(ordered.flag, 1);
      assert.equal(ordered.value, 42, 'Reading the release should make the earlier write visible.');
    }
  },
  {
    file: 'ring-buffer.js',
    instruction: 'Delay the losing producer so it misses the next two retries.',
    source: 'ready[p] = tick + (backoff ? 3 : 1);',
    starter: 'ready[p] = tick + 1;',
    check({ contentionTrace }) {
      const immediate = contentionTrace(false);
      const delayed = contentionTrace(true);
      assert.equal(immediate.head, 6);
      assert.equal(delayed.head, 6, 'Both writers must finish their three tickets.');
      assert.equal(immediate.failures, 3);
      assert.equal(delayed.failures, 1, 'The loser should wait through the next two turns.');
      assert.equal(delayed.attempts, 7);
    }
  },
  {
    file: 'ring-buffer.js',
    instruction: 'Keep a retired slot off the free list while an older reader can see it.',
    source: 'for (const epoch of this.readers.values()) if (epoch <= retiredAt) return false;',
    starter: 'for (const epoch of this.readers.values()) if (epoch < retiredAt) return false;',
    check({ EpochGuard }) {
      const guard = new EpochGuard();
      guard.enter('early');
      const first = guard.retire();
      assert.equal(guard.canReuse(first), false, 'A reader pinned in the retirement epoch still matters.');
      guard.enter('later');
      const second = guard.retire();
      assert.equal(guard.canReuse(second), false);
      guard.leave('early');
      assert.equal(guard.canReuse(first), true, 'A newer reader alone cannot hold the first retired slot.');
      assert.equal(guard.canReuse(second), false);
      guard.leave('later');
      assert.equal(guard.canReuse(second), true);
    }
  },
  {
    file: 'orderbook.js',
    instruction: 'Insert a new order behind earlier orders at the same price.',
    source: 'while (next !== END && !precedes(side, price, this.pool[next].price)) {',
    starter: 'while (next !== END && precedes(side, this.pool[next].price, price)) {',
    check({ OrderBook }) {
      for (const side of ['buy', 'sell']) {
        const book = new OrderBook(4);
        const best = side === 'buy' ? 101 : 99;
        const take = side === 'buy' ? 'sell' : 'buy';
        book.submit('limit', side, 1, 100, 2);
        book.submit('limit', side, 2, 100, 2);
        book.submit('limit', side, 3, best, 1);
        book.submit('market', take, 4, 0, 4);
        assert.deepEqual(book.fills().map(f => f.makerId), [3, 1, 2],
          'Fill the best price first and break the remaining tie by arrival.');
      }
    }
  },
  {
    file: 'orderbook.js',
    instruction: 'Stop before the book changes when the outbound ring is full.',
    source: "if (this.outbound.size === this.outbound.capacity) return 'blocked';",
    starter: "if (this.outbound.size > this.outbound.capacity) return 'blocked';",
    check({ OrderBook, MatchingPipeline }) {
      const book = new OrderBook(2);
      const pipe = new MatchingPipeline(book, 2, 1);
      pipe.enqueue('limit', 'sell', 1, 100, 3);
      pipe.enqueue('market', 'buy', 2, 0, 2);
      assert.equal(pipe.step(), 'matched');
      assert.equal(pipe.step(), 'blocked', 'A full reply ring must stop the matcher before it takes another input.');
      assert.equal(book.depth().asks[0].qty, 3);
      assert.equal(pipe.ingressSize, 1);
      assert.equal(pipe.receive().id, 1);
      assert.equal(pipe.step(), 'matched');
      assert.equal(pipe.receive().fills[0].qty, 2);
      assert.equal(pipe.step(), 'idle');
    }
  },
  {
    file: 'cache-sim.js',
    instruction: 'Convert the nearest-rank percentile into a zero-based sample index.',
    source: 'return ordered[Math.ceil(fraction * samples.length) - 1];',
    starter: 'return ordered[Math.ceil(fraction * samples.length)];',
    check({ percentile }) {
      const samples = Array.from({ length: 100 }, (_, i) => 100 - i);
      assert.equal(percentile(samples, 0.99), 99, 'Rank 99 sits at index 98 after sorting.');
      assert.equal(percentile([20, 10, 30], 0.5), 20);
      assert.equal(percentile([4, 7], 1), 7, 'The last rank must address the last sample.');
    }
  }
];

function start() {
  const files = new Map();
  for (const [i, task] of tasks.entries()) {
    const text = files.get(task.file) ?? fs.readFileSync(path.join(__dirname, task.file), 'utf8');
    const target = text.split('\n').filter(line => line.trim() === task.source);
    if (target.length !== 1) throw new Error('The source for lesson ' + (i + 1) + ' differs from this build.');
    const indent = target[0].match(/^\s*/)[0];
    const todo = '// TODO ' + (i + 1) + ' — ' + task.instruction;
    files.set(task.file, text.replace(target[0], indent + todo + '\n' + indent + task.starter));
  }

  // Reserve the whole workspace before creating files; a second start refuses
  // even an empty existing folder or a symlink and preserves learner edits.
  try { fs.mkdirSync(work); }
  catch (err) {
    if (err.code === 'EEXIST') throw new Error('my-engine already exists. Your edits are there. Run check to continue.');
    throw err;
  }
  for (const [name, text] of files) fs.writeFileSync(path.join(work, name), text, { flag: 'wx' });
  console.log('Created my-engine/ with 8 numbered TODOs across 3 engine files.');
  console.log('Edit TODO 1 in my-engine/cache-sim.js, then run node build-lab.cjs check 1.');
}

function checkOne(number, integrated) {
  const task = tasks[number - 1];
  // Isolate each exercise. For the final pipeline run, wire BOTH learner modules.
  if (number === 7) require(path.join(integrated ? work : __dirname, 'ring-buffer.js'));
  const engine = require(path.join(work, task.file));
  task.check(engine);
}

function runCheck(number, integrated = false) {
  const result = spawnSync(process.execPath,
    [__filename, '--run-one', String(number), integrated ? 'integrated' : 'isolated'],
    { timeout: 4000, encoding: 'utf8' });
  const title = integrated ? 'Combined engine' : 'Lesson ' + number;
  if (result.status === 0) { console.log('PASS  ' + title); return true; }
  const detail = result.error?.code === 'ETIMEDOUT'
    ? 'The check timed out. Look for a loop that never finishes.'
    : result.stderr?.trim() || result.error?.message || 'The engine stopped before the check finished.';
  console.log('FIX   ' + title + ' · my-engine/' + tasks[number - 1].file + '\n      ' + detail);
  return false;
}

function main([action, number, mode]) {
  if (action === 'start' && number === undefined) return start();
  const validNumber = /^[1-8]$/.test(number);
  if (action === '--run-one' && validNumber) return checkOne(Number(number), mode === 'integrated');
  if (action !== 'check' || mode !== undefined || (number !== undefined && !validNumber)) {
    throw new Error('Use node build-lab.cjs start, node build-lab.cjs check N (1–8), or node build-lab.cjs check.');
  }
  if (!fs.existsSync(work)) throw new Error('Create your exercise files with node build-lab.cjs start.');
  const numbers = validNumber ? [Number(number)] : tasks.map((_, i) => i + 1);
  const results = numbers.map(n => runCheck(n));
  if (results.includes(false)) process.exitCode = 1;
  else if (!validNumber && !runCheck(7, true)) process.exitCode = 1;
}

try { main(process.argv.slice(2)); }
catch (err) { console.error(err.message); process.exitCode = 1; }
