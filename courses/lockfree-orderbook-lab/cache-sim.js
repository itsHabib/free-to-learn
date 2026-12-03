// Two private L1 caches and a prewarmed shared L3. Costs are chosen teaching inputs.
(() => {
  'use strict';

  const LINE_BYTES = 64;
  const COST = Object.freeze({ local: 4, l3: 36, peer: 42, work: 6 });

  function lineOf(offset) {
    if (!Number.isSafeInteger(offset) || offset < 0) throw new RangeError('Expected a byte offset');
    return Math.floor(offset / LINE_BYTES);
  }

  function sameCacheLine(left, right) {
    return lineOf(left) === lineOf(right);
  }

  class CacheSim {
    constructor(padding = 0) {
      if (padding !== 0 && padding !== 56) throw new RangeError('Choose 0 or 56 bytes');
      this.padding = padding;
      this.offsets = Object.freeze({ head: 0, tail: 8 + padding });
      this.lines = [['I', 'I'], ['I', 'I']];
      this.bounces = 0;
    }

    states(line) {
      if (line !== 0 && line !== 1) throw new RangeError('Choose line 0 or 1');
      return this.lines[line].slice();
    }

    access(core, op, field) {
      if (core !== 0 && core !== 1) throw new RangeError('Choose core 0 or 1');
      if (op !== 'read' && op !== 'write') throw new RangeError('Choose read or write');
      if (field !== 'head' && field !== 'tail') throw new RangeError('Choose head or tail');
      const line = lineOf(this.offsets[field]);
      const state = this.lines[line];
      const peer = 1 - core;
      const otherHasCopy = state[peer] !== 'I';
      const write = op === 'write';
      let source = 'L1';
      let cycles = COST.local;

      // An S-to-M upgrade needs the peer to acknowledge invalidation even on a local hit.
      if (otherHasCopy && (write || state[core] === 'I')) {
        source = 'Peer';
        cycles = COST.peer;
      } else if (state[core] === 'I') {
        source = 'L3';
        cycles = COST.l3;
      }

      if (write) {
        if (otherHasCopy) this.bounces++;
        state[core] = 'M';
        state[peer] = 'I';
      } else if (state[core] === 'I') {
        state[core] = otherHasCopy ? 'S' : 'E';
        if (otherHasCopy) state[peer] = 'S';
      }
      return { core, op, field, line, source, cycles, states: this.states(line), bounces: this.bounces };
    }
  }

  function warmCounters(padding) {
    const cache = new CacheSim(padding);
    cache.access(0, 'write', 'head');
    cache.access(1, 'write', 'tail');
    cache.bounces = 0;
    return cache;
  }

  function queueTrial(padding) {
    const cache = warmCounters(padding);
    let cycles = 0;
    const writes = 100;
    for (let i = 0; i < writes; i++) {
      const core = i % 2;
      cycles += COST.work + cache.access(core, 'write', core ? 'tail' : 'head').cycles;
    }
    const packedCycles = writes * (COST.peer + COST.work);
    return { writes, cycles, multiplier: packedCycles / cycles, bounces: cache.bounces };
  }

  function percentile(samples, fraction) {
    if (!samples.length || !(fraction > 0 && fraction <= 1)) throw new RangeError('Invalid sample or rank');
    const ordered = [...samples].sort((left, right) => left - right);
    return ordered[Math.ceil(fraction * samples.length) - 1];
  }

  function tailTrial(padding) {
    // Time core 0 only. Core 1 writes just before requests 25, 50, 75, and 100.
    const cache = new CacheSim(padding);
    cache.access(0, 'write', 'head');
    const samples = [];
    let slowCount = 0;
    for (let request = 1; request <= 100; request++) {
      if (request % 25 === 0) cache.access(1, 'write', 'tail');
      const readout = cache.access(0, 'write', 'head');
      samples.push(readout.cycles + COST.work);
      if (readout.source === 'Peer') slowCount++;
    }
    return { samples, p50: percentile(samples, 0.50), p99: percentile(samples, 0.99),
      slowCount, bounces: cache.bounces };
  }

  const api = { LINE_BYTES, COST, lineOf, sameCacheLine, CacheSim, queueTrial, percentile, tailTrial };
  Object.assign(globalThis.LockfreeLab ||= {}, api);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
