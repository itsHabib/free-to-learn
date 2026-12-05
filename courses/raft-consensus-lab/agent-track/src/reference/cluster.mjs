// Deterministic message-passing network for Raft nodes.
// FIFO delivery, seeded timers, directed link cuts, crash/restart from storage,
// and two safety ledgers: one leader per term, one command per applied index.
import { MemoryStorage, Node as ReferenceNode } from './raft.mjs';

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Cluster {
  constructor(ids, options = {}) {
    this.ids = ids;
    this.NodeClass = options.Node ?? ReferenceNode;
    this.rng = seededRandom(options.seed ?? 1);
    this.jitter = options.jitter ?? true;
    this.storages = new Map(ids.map((id) => [id, new MemoryStorage()]));
    this.nodes = new Map();
    this.down = new Set();
    this.cuts = new Set();
    this.queue = [];
    this.delivered = [];
    this.leaderOfTerm = new Map();
    this.appliedAt = new Map();
    this.violations = [];
    for (const id of ids) this.nodes.set(id, this.makeNode(id));
  }

  makeNode(id) {
    const hooks = {
      onLeader: (who, term) => this.recordLeader(who, term),
      onApply: (who, entry) => this.recordApply(who, entry),
    };
    return new this.NodeClass(id, this.ids, { storage: this.storages.get(id), hooks, rng: this.rng, jitter: this.jitter });
  }

  recordLeader(id, term) {
    const earlier = this.leaderOfTerm.get(term);
    if (earlier && earlier !== id) this.violations.push(`election safety: ${earlier} and ${id} both led term ${term}`);
    if (!earlier) this.leaderOfTerm.set(term, id);
  }

  recordApply(id, entry) {
    const key = JSON.stringify({ term: entry.term, cmd: entry.cmd });
    const earlier = this.appliedAt.get(entry.index);
    if (earlier && earlier.key !== key) {
      this.violations.push(`state machine safety: index ${entry.index} applied as ${earlier.key} by ${earlier.id} and ${key} by ${id}`);
    }
    if (!earlier) this.appliedAt.set(entry.index, { key, id });
  }

  node(id) { return this.nodes.get(id); }
  up() { return this.ids.filter((id) => !this.down.has(id)).map((id) => this.nodes.get(id)); }
  leaders() { return this.up().filter((n) => n.role === 'leader'); }

  linkOpen(from, to) {
    return !this.down.has(from) && !this.down.has(to) && !this.cuts.has(`${from}>${to}`);
  }

  cutOneWay(from, to) { this.cuts.add(`${from}>${to}`); }
  cut(a, b) { this.cutOneWay(a, b); this.cutOneWay(b, a); }

  partition(...groups) {
    for (const g of groups) {
      for (const other of groups) {
        if (other === g) continue;
        for (const a of g) for (const b of other) this.cutOneWay(a, b);
      }
    }
  }

  heal() { this.cuts.clear(); }

  crash(id) {
    this.collect();
    this.down.add(id);
    this.queue = this.queue.filter((m) => m.from !== id && m.to !== id);
    this.nodes.get(id).outbox = [];
  }

  restart(id) {
    this.down.delete(id);
    this.nodes.set(id, this.makeNode(id));
  }

  collect() {
    for (const node of this.up()) {
      this.queue.push(...node.outbox);
      node.outbox = [];
    }
  }

  // Deliver queued messages in FIFO order until the network is quiet.
  deliver(limit = 20000) {
    this.collect();
    let steps = 0;
    while (this.queue.length) {
      if (++steps > limit) throw new Error('network did not quiesce');
      const msg = this.queue.shift();
      if (!this.linkOpen(msg.from, msg.to)) continue;
      this.delivered.push(msg);
      this.nodes.get(msg.to).handle(msg);
      this.collect();
    }
  }

  tick(n = 1) {
    for (let i = 0; i < n; i += 1) {
      for (const node of this.up()) node.tick();
      this.deliver();
    }
  }

  campaign(id) { this.node(id).campaign(); this.deliver(); return this.node(id).role; }
  propose(id, cmd) { const index = this.node(id).propose(cmd); this.deliver(); return index; }
  heartbeat(id) { this.node(id).heartbeat(); this.deliver(); }
}
