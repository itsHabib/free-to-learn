// Compact Raft core: elections, log replication, leader commit and apply.
// Log entries are { term, cmd }; slots are numbered starting at 1.
// Handlers return plain reply objects; the Cluster below carries requests
// between servers that are alive and on the same side of a partition.

export function isMajority(count, size) {
  return count * 2 > size;
}

export class RaftNode {
  constructor(id, ids, onApply = () => {}) {
    this.id = id;
    this.peers = ids.filter((p) => p !== id);
    this.onApply = onApply;
    // Durable across a crash: term, vote and log.
    this.currentTerm = 0;
    this.votedFor = null;
    this.log = [];
    this.resetVolatile();
  }

  // Everything a crash forgets, including the commit point.
  resetVolatile() {
    this.role = "follower";
    this.commitIndex = 0;
    this.lastApplied = 0;
    this.state = {};
    this.nextIndex = {};
    this.matchIndex = {};
  }

  clusterSize() { return this.peers.length + 1; }
  lastIndex() { return this.log.length; }
  termAt(index) { return index === 0 ? 0 : this.log[index - 1]?.term ?? null; }
  lastTerm() { return this.termAt(this.lastIndex()); }

  observeTerm(term) {
    if (term <= this.currentTerm) return;
    this.currentTerm = term;
    this.votedFor = null;
    this.role = "follower";
  }

  startElection() {
    this.currentTerm += 1;
    this.role = "candidate";
    this.votedFor = this.id;
    return {
      term: this.currentTerm, candidateId: this.id,
      lastLogIndex: this.lastIndex(), lastLogTerm: this.lastTerm(),
    };
  }

  handleRequestVote(req) {
    this.observeTerm(req.term);
    const free = this.votedFor === null || this.votedFor === req.candidateId;
    const upToDate = req.lastLogTerm !== this.lastTerm()
      ? req.lastLogTerm > this.lastTerm()
      : req.lastLogIndex >= this.lastIndex();
    const granted = req.term === this.currentTerm && free && upToDate;
    if (granted) this.votedFor = req.candidateId;
    return { term: this.currentTerm, granted };
  }

  becomeLeader() {
    this.role = "leader";
    for (const peer of this.peers) {
      this.nextIndex[peer] = this.lastIndex() + 1;
      this.matchIndex[peer] = 0;
    }
  }

  propose(cmd) {
    if (this.role !== "leader") return null;
    this.log.push({ term: this.currentTerm, cmd });
    this.advanceCommit();
    return this.lastIndex();
  }

  appendRequestFor(peer) {
    const prevLogIndex = this.nextIndex[peer] - 1;
    return {
      term: this.currentTerm, leaderId: this.id,
      prevLogIndex, prevLogTerm: this.termAt(prevLogIndex),
      entries: this.log.slice(prevLogIndex).map((e) => ({ ...e })),
      leaderCommit: this.commitIndex,
    };
  }

  handleAppendEntries(req) {
    if (req.term < this.currentTerm) return { term: this.currentTerm, success: false };
    this.observeTerm(req.term);
    this.role = "follower";
    if (req.prevLogIndex > this.lastIndex() || this.termAt(req.prevLogIndex) !== req.prevLogTerm) {
      return { term: this.currentTerm, success: false };
    }
    req.entries.forEach((entry, i) => {
      const slot = req.prevLogIndex + 1 + i;
      if (this.termAt(slot) === entry.term) return; // already holds this entry
      this.log.length = slot - 1; // drop the conflicting suffix, if any
      this.log.push({ ...entry });
    });
    const lastNew = req.prevLogIndex + req.entries.length;
    if (req.leaderCommit > this.commitIndex) {
      this.commitIndex = Math.max(this.commitIndex, Math.min(req.leaderCommit, lastNew));
      this.applyCommitted();
    }
    return { term: this.currentTerm, success: true, matchIndex: lastNew };
  }

  handleAppendReply(peer, reply) {
    this.observeTerm(reply.term);
    if (this.role !== "leader" || reply.term !== this.currentTerm) return;
    if (!reply.success) {
      this.nextIndex[peer] = Math.max(1, this.nextIndex[peer] - 1);
      return;
    }
    this.matchIndex[peer] = Math.max(this.matchIndex[peer], reply.matchIndex);
    this.nextIndex[peer] = this.matchIndex[peer] + 1;
    this.advanceCommit();
  }

  // A leader counts copies only for a slot it wrote in its own term. An older
  // slot becomes permanent indirectly, once a current-term slot above it commits:
  // from then on no server missing it can collect a majority of votes.
  advanceCommit() {
    for (let n = this.lastIndex(); n > this.commitIndex; n -= 1) {
      if (this.termAt(n) !== this.currentTerm) continue;
      const copies = 1 + this.peers.filter((p) => this.matchIndex[p] >= n).length;
      if (!isMajority(copies, this.clusterSize())) continue;
      this.commitIndex = n;
      break;
    }
    this.applyCommitted();
  }

  applyCommitted() {
    while (this.lastApplied < this.commitIndex) {
      this.lastApplied += 1;
      const entry = this.log[this.lastApplied - 1];
      if (entry.cmd && entry.cmd.set) this.state[entry.cmd.set] = entry.cmd.to;
      this.onApply(this.id, this.lastApplied, entry);
    }
  }
}

// Deterministic harness: synchronous delivery, partitions, crashes and restarts.
// Every apply is written to a ledger; two different commands at one slot is a violation.
export class Cluster {
  constructor(ids) {
    this.ids = [...ids];
    this.down = new Set();
    this.groups = null;
    this.ledger = new Map();
    this.violations = [];
    const onApply = (who, slot, entry) => this.recordApply(who, slot, entry);
    this.nodes = new Map(ids.map((id) => [id, new RaftNode(id, ids, onApply)]));
  }

  node(id) { return this.nodes.get(id); }

  recordApply(who, slot, entry) {
    const seen = JSON.stringify(entry.cmd);
    if (!this.ledger.has(slot)) this.ledger.set(slot, seen);
    else if (this.ledger.get(slot) !== seen) {
      this.violations.push(`index ${slot}: ${who} applied ${seen} over ${this.ledger.get(slot)}`);
    }
  }

  partition(...groups) { this.groups = groups; }
  heal() { this.groups = null; }
  crash(id) { this.down.add(id); }
  restart(id) { this.down.delete(id); this.node(id).resetVolatile(); }

  connected(a, b) {
    if (this.down.has(a) || this.down.has(b)) return false;
    return !this.groups || this.groups.some((g) => g.includes(a) && g.includes(b));
  }

  // One election round. Returns true when `id` wins and has sent its first heartbeat.
  campaign(id) {
    if (this.down.has(id)) return false;
    const candidate = this.node(id);
    const req = candidate.startElection();
    let votes = 1;
    for (const peer of candidate.peers) {
      if (!this.connected(id, peer)) continue;
      const reply = this.node(peer).handleRequestVote(req);
      candidate.observeTerm(reply.term);
      if (reply.granted) votes += 1;
    }
    if (candidate.role !== "candidate" || !isMajority(votes, this.ids.length)) return false;
    candidate.becomeLeader();
    this.heartbeat(id);
    return true;
  }

  // One AppendEntries exchange per reachable peer, walking back on a mismatch.
  heartbeat(id) {
    const leader = this.node(id);
    for (const peer of leader.peers) {
      for (let attempt = 0; attempt <= leader.lastIndex() + 1; attempt += 1) {
        if (leader.role !== "leader" || !this.connected(id, peer)) break;
        const reply = this.node(peer).handleAppendEntries(leader.appendRequestFor(peer));
        leader.handleAppendReply(peer, reply);
        if (reply.success) break;
      }
    }
  }

  propose(id, cmd) {
    if (this.down.has(id)) return null;
    const slot = this.node(id).propose(cmd);
    if (slot !== null) this.heartbeat(id);
    return slot;
  }
}
