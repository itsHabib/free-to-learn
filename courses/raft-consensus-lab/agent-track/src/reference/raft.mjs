// Reference Raft node: elections, log replication with fast backtracking, the
// current-term commit rule, ReadIndex reads, leadership transfer, snapshots and
// persist-before-reply. Messages leave through `this.outbox`; a Cluster moves them.
// Log entries carry absolute indexes: { index, term, cmd }.

export class MemoryStorage {
  constructor() { this.data = null; this.writes = 0; }
  save(record) { this.data = structuredClone(record); this.writes += 1; }
  load() { return this.data ? structuredClone(this.data) : null; }
}

export function isMajority(count, clusterSize) {
  return count * 2 > clusterSize;
}

const EMPTY_SNAPSHOT = { lastIndex: 0, lastTerm: 0, state: {} };

export class Node {
  constructor(id, peers, options = {}) {
    this.id = id;
    this.peers = peers.filter((p) => p !== id);
    this.storage = options.storage ?? new MemoryStorage();
    this.hooks = options.hooks ?? {};
    this.rng = options.rng ?? Math.random;
    this.jitter = options.jitter ?? true;
    this.baseTimeout = options.baseTimeout ?? 10;
    this.heartbeatInterval = options.heartbeatInterval ?? 3;
    const saved = this.storage.load();
    this.currentTerm = saved?.currentTerm ?? 0;
    this.votedFor = saved?.votedFor ?? null;
    this.log = saved?.log ?? [];
    this.snapshot = saved?.snapshot ?? structuredClone(EMPTY_SNAPSHOT);
    this.state = structuredClone(this.snapshot.state);
    this.commitIndex = this.snapshot.lastIndex;
    this.lastApplied = this.snapshot.lastIndex;
    this.role = 'follower';
    this.leaderId = null;
    this.votes = new Set();
    this.nextIndex = {};
    this.matchIndex = {};
    this.reads = new Map();
    this.readSeq = 0;
    this.transferTarget = null;
    this.outbox = [];
    this.elapsed = 0;
    this.resetTimeout();
  }

  // ---- persistence (rung 5) ----
  persist() {
    this.storage.save({ currentTerm: this.currentTerm, votedFor: this.votedFor, log: this.log, snapshot: this.snapshot });
  }

  // ---- log helpers ----
  clusterSize() { return this.peers.length + 1; }
  lastIndex() { return this.log.length ? this.log.at(-1).index : this.snapshot.lastIndex; }
  lastTerm() { return this.termAt(this.lastIndex()); }
  entryAt(index) { return this.log.find((e) => e.index === index); }
  termAt(index) {
    if (index === this.snapshot.lastIndex) return this.snapshot.lastTerm;
    return this.entryAt(index)?.term ?? null;
  }
  entriesFrom(index) { return this.log.filter((e) => e.index >= index).map((e) => ({ ...e })); }
  firstIndexOfTerm(term) { return this.log.find((e) => e.term === term)?.index ?? null; }
  lastIndexOfTerm(term) { return this.log.findLast((e) => e.term === term)?.index ?? null; }

  send(to, msg) { this.outbox.push({ ...msg, from: this.id, to, term: msg.term ?? this.currentTerm }); }

  resetTimeout() {
    const spread = this.jitter ? Math.floor(this.rng() * this.baseTimeout) : 0;
    this.electionTimeout = this.baseTimeout + spread;
  }

  // ---- terms and roles (rung 1) ----
  observeTerm(term) {
    if (term <= this.currentTerm) return false;
    this.currentTerm = term;
    this.votedFor = null;
    this.becomeFollower(null);
    this.persist();
    return true;
  }

  becomeFollower(leaderId) {
    this.role = 'follower';
    this.leaderId = leaderId;
    this.transferTarget = null;
    this.failPendingReads();
  }

  tick() {
    this.elapsed += 1;
    if (this.role === 'leader') {
      if (this.elapsed < this.heartbeatInterval) return;
      this.elapsed = 0;
      this.heartbeat();
      return;
    }
    if (this.elapsed >= this.electionTimeout) this.campaign();
  }

  campaign() {
    this.role = 'candidate';
    this.currentTerm += 1;
    this.votedFor = this.id;
    this.votes = new Set([this.id]);
    this.leaderId = null;
    this.elapsed = 0;
    this.resetTimeout();
    this.persist();
    if (isMajority(this.votes.size, this.clusterSize())) return this.becomeLeader();
    for (const peer of this.peers) {
      this.send(peer, { type: 'RequestVote', lastLogIndex: this.lastIndex(), lastLogTerm: this.lastTerm() });
    }
  }

  // Raft §5.4.1: compare the last entry's term first; only equal terms fall back to length.
  candidateIsUpToDate(msg) {
    const myTerm = this.lastTerm();
    if (msg.lastLogTerm !== myTerm) return msg.lastLogTerm > myTerm;
    return msg.lastLogIndex >= this.lastIndex();
  }

  onRequestVote(msg) {
    this.observeTerm(msg.term);
    const free = this.votedFor === null || this.votedFor === msg.from;
    const granted = msg.term === this.currentTerm && free && this.candidateIsUpToDate(msg);
    if (granted) {
      this.votedFor = msg.from;
      this.elapsed = 0;
      this.persist();
    }
    this.send(msg.from, { type: 'VoteReply', granted });
  }

  onVoteReply(msg) {
    if (this.observeTerm(msg.term)) return;
    if (this.role !== 'candidate' || msg.term !== this.currentTerm || !msg.granted) return;
    this.votes.add(msg.from);
    if (isMajority(this.votes.size, this.clusterSize())) this.becomeLeader();
  }

  becomeLeader() {
    this.role = 'leader';
    this.leaderId = this.id;
    this.elapsed = 0;
    for (const peer of this.peers) {
      this.nextIndex[peer] = this.lastIndex() + 1;
      this.matchIndex[peer] = 0;
    }
    this.hooks.onLeader?.(this.id, this.currentTerm);
    this.heartbeat();
  }

  // ---- replication (rung 2) ----
  propose(cmd) {
    if (this.role !== 'leader' || this.transferTarget) return null;
    const entry = { index: this.lastIndex() + 1, term: this.currentTerm, cmd };
    this.log.push(entry);
    this.persist();
    this.advanceCommit();
    for (const peer of this.peers) this.replicate(peer);
    return entry.index;
  }

  heartbeat(readSeq = null) {
    for (const peer of this.peers) this.replicate(peer, readSeq);
  }

  replicate(peer, readSeq = null) {
    const next = this.nextIndex[peer];
    if (next <= this.snapshot.lastIndex) {
      this.send(peer, { type: 'InstallSnapshot', snapshot: structuredClone(this.snapshot), readSeq });
      return;
    }
    const prevLogIndex = next - 1;
    this.send(peer, {
      type: 'AppendEntries', prevLogIndex, prevLogTerm: this.termAt(prevLogIndex),
      entries: this.entriesFrom(next), leaderCommit: this.commitIndex, readSeq,
    });
  }

  onAppendEntries(msg) {
    if (msg.term < this.currentTerm) return this.send(msg.from, { type: 'AppendReply', success: false, readSeq: msg.readSeq });
    this.observeTerm(msg.term);
    if (this.role !== 'follower' || this.leaderId !== msg.from) this.becomeFollower(msg.from);
    this.elapsed = 0;
    let prev = msg.prevLogIndex;
    let prevTerm = msg.prevLogTerm;
    let entries = msg.entries;
    if (prev < this.snapshot.lastIndex) {
      entries = entries.filter((e) => e.index > this.snapshot.lastIndex);
      prev = this.snapshot.lastIndex;
      prevTerm = this.snapshot.lastTerm;
    }
    if (prev > this.lastIndex()) return this.rejectAppend(msg, null, this.lastIndex() + 1);
    const have = this.termAt(prev);
    if (have !== prevTerm) return this.rejectAppend(msg, have, this.firstIndexOfTerm(have) ?? prev);
    this.mergeEntries(prev, entries);
    this.persist();
    const lastNew = prev + entries.length;
    if (msg.leaderCommit > this.commitIndex) {
      this.commitIndex = Math.max(this.commitIndex, Math.min(msg.leaderCommit, lastNew));
      this.applyCommitted();
    }
    this.send(msg.from, { type: 'AppendReply', success: true, matchIndex: lastNew, readSeq: msg.readSeq });
  }

  // Keep entries that already match; truncate only at the first real conflict.
  mergeEntries(prev, entries) {
    for (const entry of entries) {
      const existing = this.entryAt(entry.index);
      if (existing && existing.term === entry.term) continue;
      if (existing) this.log = this.log.filter((e) => e.index < entry.index);
      this.log.push({ ...entry });
    }
  }

  rejectAppend(msg, conflictTerm, conflictIndex) {
    this.send(msg.from, { type: 'AppendReply', success: false, conflictTerm, conflictIndex, readSeq: msg.readSeq });
  }

  onAppendReply(msg) {
    if (this.observeTerm(msg.term)) return;
    if (this.role !== 'leader' || msg.term !== this.currentTerm) return;
    if (msg.readSeq) this.ackRead(msg.readSeq, msg.from);
    if (!msg.success) return this.backtrack(msg);
    this.matchIndex[msg.from] = Math.max(this.matchIndex[msg.from], msg.matchIndex);
    this.nextIndex[msg.from] = this.matchIndex[msg.from] + 1;
    this.advanceCommit();
    this.maybeFinishTransfer(msg.from);
    if (this.nextIndex[msg.from] <= this.lastIndex()) this.replicate(msg.from);
  }

  // Fast backtracking: jump past a whole conflicting term instead of one slot per round trip.
  backtrack(msg) {
    if (msg.conflictIndex == null) return;
    const leaderLast = msg.conflictTerm == null ? null : this.lastIndexOfTerm(msg.conflictTerm);
    const next = leaderLast ? leaderLast + 1 : msg.conflictIndex;
    this.nextIndex[msg.from] = Math.max(1, Math.min(next, this.lastIndex() + 1));
    this.replicate(msg.from);
  }

  // ---- commit rule (rung 3) ----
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
      const entry = this.entryAt(this.lastApplied);
      if (entry.cmd?.set) this.state[entry.cmd.set] = entry.cmd.to;
      this.hooks.onApply?.(this.id, entry);
    }
    this.completeReads();
  }

  // ---- reads and transfer (rung 4) ----
  read(key) {
    const id = `${this.id}:${++this.readSeq}`;
    if (this.role !== 'leader') {
      this.reads.set(id, { status: 'redirect', leaderId: this.leaderId });
      return id;
    }
    if (this.termAt(this.commitIndex) !== this.currentTerm) {
      this.reads.set(id, { status: 'retry', reason: 'no entry from this term is committed yet' });
      return id;
    }
    this.reads.set(id, { status: 'pending', key, readIndex: this.commitIndex, acks: new Set([this.id]) });
    this.heartbeat(id);
    this.completeReads();
    return id;
  }

  ackRead(readId, from) {
    const read = this.reads.get(readId);
    if (read?.status !== 'pending') return;
    read.acks.add(from);
    this.completeReads();
  }

  completeReads() {
    for (const read of this.reads.values()) {
      if (read.status !== 'pending') continue;
      if (!isMajority(read.acks.size, this.clusterSize()) || this.lastApplied < read.readIndex) continue;
      read.status = 'ok';
      read.value = this.state[read.key];
    }
  }

  failPendingReads() {
    for (const read of this.reads.values()) {
      if (read.status === 'pending') read.status = 'failed';
    }
  }

  transferLeadership(target) {
    if (this.role !== 'leader' || !this.peers.includes(target)) return false;
    this.transferTarget = target;
    if (!this.maybeFinishTransfer(target)) this.replicate(target);
    return true;
  }

  maybeFinishTransfer(peer) {
    if (this.transferTarget !== peer || this.matchIndex[peer] !== this.lastIndex()) return false;
    this.send(peer, { type: 'TimeoutNow' });
    return true;
  }

  onTimeoutNow(msg) {
    if (msg.term === this.currentTerm) this.campaign();
  }

  // ---- snapshots (rung 5) ----
  compact() {
    if (this.lastApplied <= this.snapshot.lastIndex) return false;
    this.snapshot = { lastIndex: this.lastApplied, lastTerm: this.termAt(this.lastApplied), state: structuredClone(this.state) };
    this.log = this.log.filter((e) => e.index > this.snapshot.lastIndex);
    this.persist();
    return true;
  }

  onInstallSnapshot(msg) {
    if (msg.term < this.currentTerm) return this.send(msg.from, { type: 'SnapshotReply', matchIndex: 0, readSeq: msg.readSeq });
    this.observeTerm(msg.term);
    if (this.role !== 'follower' || this.leaderId !== msg.from) this.becomeFollower(msg.from);
    this.elapsed = 0;
    const snap = msg.snapshot;
    if (snap.lastIndex > this.snapshot.lastIndex) this.installSnapshot(snap);
    this.send(msg.from, { type: 'SnapshotReply', matchIndex: this.snapshot.lastIndex, readSeq: msg.readSeq });
  }

  installSnapshot(snap) {
    const keepSuffix = this.termAt(snap.lastIndex) === snap.lastTerm;
    this.log = keepSuffix ? this.log.filter((e) => e.index > snap.lastIndex) : [];
    this.snapshot = structuredClone(snap);
    this.persist();
    if (this.lastApplied < snap.lastIndex) {
      this.state = structuredClone(snap.state);
      this.lastApplied = snap.lastIndex;
    }
    this.commitIndex = Math.max(this.commitIndex, snap.lastIndex);
    this.applyCommitted();
  }

  onSnapshotReply(msg) {
    if (this.observeTerm(msg.term)) return;
    if (this.role !== 'leader' || msg.term !== this.currentTerm) return;
    if (msg.readSeq) this.ackRead(msg.readSeq, msg.from);
    this.matchIndex[msg.from] = Math.max(this.matchIndex[msg.from], msg.matchIndex);
    this.nextIndex[msg.from] = this.matchIndex[msg.from] + 1;
    this.advanceCommit();
    if (this.nextIndex[msg.from] <= this.lastIndex()) this.replicate(msg.from);
  }

  handle(msg) {
    const handler = this[`on${msg.type}`];
    if (!handler) throw new Error(`unknown message type ${msg.type}`);
    handler.call(this, msg);
  }
}
