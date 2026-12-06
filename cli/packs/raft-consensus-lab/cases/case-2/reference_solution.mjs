// Compact Raft core with crash recovery: elections and log replication.
// Term, vote and log live on a simulated disk; a restart rebuilds the server from
// that record and nothing else. Commit and apply are out of scope for this module:
// it only decides who leads a term and which entries each server stores.
// Log entries are { term, cmd }; slots are numbered starting at 1.

export function isMajority(count, size) {
  return count * 2 > size;
}

// One fsync per save(). load() returns what the last completed save() wrote.
export class DiskStorage {
  constructor() { this.record = null; this.fsyncs = 0; }
  save(record) { this.record = JSON.parse(JSON.stringify(record)); this.fsyncs += 1; }
  load() { return this.record ? JSON.parse(JSON.stringify(this.record)) : null; }
}

export class RaftNode {
  constructor(id, ids, storage = new DiskStorage()) {
    this.id = id;
    this.peers = ids.filter((p) => p !== id);
    this.storage = storage;
    const saved = storage.load();
    this.currentTerm = saved ? saved.currentTerm : 0;
    this.votedFor = saved ? saved.votedFor : null;
    this.log = saved ? saved.log : [];
    this.role = "follower";
    this.nextIndex = {};
    this.matchIndex = {};
  }

  persist() {
    this.storage.save({ currentTerm: this.currentTerm, votedFor: this.votedFor, log: this.log });
  }

  lastIndex() { return this.log.length; }
  termAt(index) { return index === 0 ? 0 : this.log[index - 1]?.term ?? null; }
  lastTerm() { return this.termAt(this.lastIndex()); }

  observeTerm(term) {
    if (term <= this.currentTerm) return;
    this.currentTerm = term;
    this.votedFor = null;
    this.role = "follower";
    this.persist();
  }

  startElection() {
    this.currentTerm += 1;
    this.role = "candidate";
    this.votedFor = this.id;
    this.persist();
    return {
      term: this.currentTerm, candidateId: this.id,
      lastLogIndex: this.lastIndex(), lastLogTerm: this.lastTerm(),
    };
  }

  // The promise "my vote for this term is spent" has to be on disk before the
  // candidate can read the reply; otherwise a crash hands the same vote out twice.
  handleRequestVote(req) {
    this.observeTerm(req.term);
    const free = this.votedFor === null || this.votedFor === req.candidateId;
    const upToDate = req.lastLogTerm !== this.lastTerm()
      ? req.lastLogTerm > this.lastTerm()
      : req.lastLogIndex >= this.lastIndex();
    const granted = req.term === this.currentTerm && free && upToDate;
    if (granted && this.votedFor !== req.candidateId) {
      this.votedFor = req.candidateId;
      this.persist();
    }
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
    this.persist();
    return this.lastIndex();
  }

  appendRequestFor(peer) {
    const prevLogIndex = this.nextIndex[peer] - 1;
    return {
      term: this.currentTerm, leaderId: this.id,
      prevLogIndex, prevLogTerm: this.termAt(prevLogIndex),
      entries: this.log.slice(prevLogIndex).map((e) => ({ ...e })),
    };
  }

  handleAppendEntries(req) {
    if (req.term < this.currentTerm) return { term: this.currentTerm, success: false };
    this.observeTerm(req.term);
    this.role = "follower";
    if (req.prevLogIndex > this.lastIndex() || this.termAt(req.prevLogIndex) !== req.prevLogTerm) {
      return { term: this.currentTerm, success: false };
    }
    let changed = false;
    req.entries.forEach((entry, i) => {
      const slot = req.prevLogIndex + 1 + i;
      if (this.termAt(slot) === entry.term) return; // same slot and term: same entry
      this.log.length = slot - 1;
      this.log.push({ ...entry });
      changed = true;
    });
    if (changed) this.persist(); // empty heartbeats cost no fsync
    return { term: this.currentTerm, success: true, matchIndex: req.prevLogIndex + req.entries.length };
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
  }
}

// Deterministic harness: synchronous delivery, partitions, and crashes that drop
// all memory. Records every election win so election safety can be audited.
export class Cluster {
  constructor(ids) {
    this.ids = [...ids];
    this.down = new Set();
    this.groups = null;
    this.elected = []; // { term, id } for every election win
    this.disks = new Map(ids.map((id) => [id, new DiskStorage()]));
    this.nodes = new Map(ids.map((id) => [id, new RaftNode(id, ids, this.disks.get(id))]));
  }

  node(id) { return this.nodes.get(id); }

  partition(...groups) { this.groups = groups; }
  heal() { this.groups = null; }
  crash(id) { this.down.add(id); }

  // The old process is gone; the new one knows only what its disk holds.
  restart(id) {
    this.down.delete(id);
    this.nodes.set(id, new RaftNode(id, this.ids, this.disks.get(id)));
  }

  connected(a, b) {
    if (this.down.has(a) || this.down.has(b)) return false;
    return !this.groups || this.groups.some((g) => g.includes(a) && g.includes(b));
  }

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
    this.elected.push({ term: candidate.currentTerm, id });
    this.heartbeat(id);
    return true;
  }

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
