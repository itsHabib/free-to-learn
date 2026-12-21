// A deterministic, message-driven model of Raft (Ongaro & Ousterhout, §§5–7).
// Each step is one logical tick. Writes return a local index; only commitIndex
// and lastApplied establish a successful client write. A crash retains storage.
// Elections omit an implicit no-op so earlier-term entries can be inspected.
const clone = value => structuredClone(value);
const voters = config => [...new Set([...config.old, ...(config.new || [])])];
const configEntry = entry => entry.command.type === 'config';

class Raft {
  constructor({ ids = ['A', 'B', 'C', 'D', 'E'], members = ids, seed = 1, auto = true } = {}) {
    this.ids = [...ids];
    if (!ids.length || new Set(ids).size !== ids.length || !this.validMembers(members)) {
      throw new RangeError('Use distinct node IDs and a nonempty voting set drawn from them.');
    }
    this.auto = auto;
    this.seed = seed >>> 0;
    this.time = 0;
    this.sequence = 0;
    this.queue = [];
    this.events = [];
    this.groups = null;
    this.faults = { dropRate: 0, delay: 0 };
    this.nodes = Object.create(null);
    const config = { old: [...members], new: null };
    for (const id of ids) {
      this.nodes[id] = {
        id, alive: true, term: 0, role: 'follower', votedFor: null, votes: [],
        commitIndex: 0, lastApplied: 0, log: [], state: {},
        snapshot: { index: 0, term: 0, state: {}, config: clone(config) },
        config: clone(config), nextIndex: {}, matchIndex: {},
        deadline: this.newDeadline(), heartbeat: 0
      };
    }
  }

  validMembers(members) {
    return Array.isArray(members) && members.length > 0 &&
      new Set(members).size === members.length && members.every(id => this.ids.includes(id));
  }

  // The seed drives both timer jitter and loss. No wall clock is consulted.
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  newDeadline() { return this.time + 8 + Math.floor(this.random() * 9); }

  event(kind, text, fields = {}) {
    this.events.push({ tick: this.time, kind, text, ...fields });
  }

  lastIndex(id) {
    const n = this.nodes[id];
    return n.log.at(-1)?.index ?? n.snapshot.index;
  }

  termAt(id, index) {
    const n = this.nodes[id];
    if (index === n.snapshot.index) return n.snapshot.term;
    return n.log[index - n.snapshot.index - 1]?.term;
  }

  hasQuorum(ids, config) {
    const seen = new Set(ids);
    const majority = group => group.filter(id => seen.has(id)).length > group.length / 2;
    return majority(config.old) && (!config.new || majority(config.new));
  }

  connected(a, b) {
    return !this.groups || this.groups.some(group => group.includes(a) && group.includes(b));
  }

  setPartition(groups) {
    if (groups !== null && (!Array.isArray(groups) || groups.some(g => !this.validMembers(g)) ||
        !this.validMembers(groups.flat()) || groups.flat().length !== this.ids.length)) {
      throw new RangeError('Assign every node to exactly one group, or pass null to heal the links.');
    }
    this.groups = clone(groups);
    this.event('network', groups ? 'Links cut between ' + groups.map(g => g.join('')).join(' / ') : 'All links restored.', { groups: clone(groups) });
    for (const p of [...this.queue]) {
      if (!this.connected(p.from, p.to)) this.drop(p.id, 'partition');
    }
  }

  setFaults({ dropRate = this.faults.dropRate, delay = this.faults.delay } = {}) {
    if (!Number.isFinite(dropRate) || dropRate < 0 || dropRate > 1 || !Number.isSafeInteger(delay) || delay < 0) {
      throw new RangeError('Drop rate must be 0–1. Delay is a whole number of extra ticks.');
    }
    this.faults = { dropRate, delay };
    this.event('network', 'Packet loss ' + Math.round(dropRate * 100) + '%, extra delay ' + delay + ' ticks.');
  }

  setAlive(id, alive) {
    const n = this.nodes[id];
    if (n.alive === Boolean(alive)) return;
    n.alive = Boolean(alive);
    this.follow(n, n.term);
    this.event('power', id + (alive ? ' restarted with its saved log and vote.' : ' stopped.'), { to: id });
    if (!alive) {
      for (const p of [...this.queue]) if (p.to === id) this.drop(p.id, 'node stopped');
    }
  }

  take(id) {
    const i = this.queue.findIndex(p => p.id === id);
    return i < 0 ? null : this.queue.splice(i, 1)[0];
  }

  packetEvent(kind, p, suffix = '') {
    this.event(kind, p.from + ' → ' + p.to + ' ' + p.type + suffix,
      { from: p.from, to: p.to, type: p.type, packetId: p.id });
  }

  drop(id, reason = 'manual drop') {
    const p = this.take(id);
    if (p) this.packetEvent('drop', p, ' dropped (' + reason + ').');
    return Boolean(p);
  }

  delay(id, ticks = 2) {
    if (!Number.isSafeInteger(ticks) || ticks < 0) throw new RangeError('Use whole, nonnegative ticks.');
    const p = this.queue.find(packet => packet.id === id);
    if (p) {
      p.due += ticks;
      this.packetEvent('delay', p, ' delayed until tick ' + p.due + '.');
    }
    return Boolean(p);
  }

  send(type, from, to, data = {}) {
    const p = { id: ++this.sequence, from, to, type, term: this.nodes[from].term,
      sentAt: this.time, due: this.time + 1 + this.faults.delay, ...clone(data) };
    if (!this.connected(from, to)) return this.packetEvent('drop', p, ' dropped (partition).');
    if (!this.nodes[to].alive) return this.packetEvent('drop', p, ' dropped (node stopped).');
    if (this.faults.dropRate && this.random() < this.faults.dropRate) {
      return this.packetEvent('drop', p, ' dropped (packet loss).');
    }
    this.queue.push(p);
    this.packetEvent('send', p);
  }

  step() {
    this.time++;
    for (const p of this.queue.filter(p => p.due <= this.time)) this.deliver(p.id);
    if (!this.auto) return;
    for (const n of Object.values(this.nodes)) {
      if (!n.alive) continue;
      if (n.role === 'leader' && n.heartbeat <= this.time) this.broadcast(n.id);
      if (n.role !== 'leader' && n.deadline <= this.time) this.campaign(n.id);
    }
  }

  follow(n, term) {
    if (term > n.term) n.votedFor = null;
    n.term = term;
    n.role = 'follower';
    n.votes = [];
    n.nextIndex = {};
    n.matchIndex = {};
    n.deadline = this.newDeadline();
  }

  campaign(id) {
    const n = this.nodes[id];
    if (!n.alive || n.role === 'leader' || !voters(n.config).includes(id)) return false;
    n.term++;
    n.role = 'candidate';
    n.votedFor = id;
    n.votes = [id];
    n.deadline = this.newDeadline();
    const lastLogIndex = this.lastIndex(id);
    const lastLogTerm = this.termAt(id, lastLogIndex);
    this.event('election', id + ' asks for votes in term ' + n.term + '.', { from: id });
    for (const peer of voters(n.config)) {
      if (peer !== id) this.send('RequestVote', id, peer, { lastLogIndex, lastLogTerm });
    }
    this.checkElection(n);
    return true;
  }

  checkElection(n) {
    if (!this.hasQuorum(n.votes, n.config)) return;
    n.role = 'leader';
    const end = this.lastIndex(n.id);
    n.nextIndex = Object.fromEntries(this.ids.map(id => [id, end + 1]));
    n.matchIndex = Object.fromEntries(this.ids.map(id => [id, id === n.id ? end : 0]));
    this.event('leader', n.id + ' wins term ' + n.term + ' with ' + n.votes.join(', ') + '.', { from: n.id });
    this.broadcast(n.id);
  }

  vote(n, p) {
    const end = this.lastIndex(n.id);
    const term = this.termAt(n.id, end);
    const fresh = p.lastLogTerm > term || (p.lastLogTerm === term && p.lastLogIndex >= end);
    const granted = p.term === n.term && fresh && (!n.votedFor || n.votedFor === p.from);
    if (granted) {
      n.votedFor = p.from;
      n.deadline = this.newDeadline();
    }
    this.send('VoteReply', n.id, p.from, { granted });
  }

  deliver(id) {
    const p = this.take(id);
    if (!p) return false;
    const n = this.nodes[p.to];
    if (!n.alive || !this.connected(p.from, p.to)) {
      this.packetEvent('drop', p, ' dropped (unreachable).');
      return false;
    }
    this.packetEvent('deliver', p);
    if (p.term > n.term) {
      this.event('term', n.id + ' sees term ' + p.term + ' and follows.', { to: n.id });
      this.follow(n, p.term);
    }
    switch (p.type) {
      case 'RequestVote': this.vote(n, p); break;
      case 'VoteReply':
        if (n.role === 'candidate' && p.term === n.term && p.granted && !n.votes.includes(p.from)) {
          n.votes.push(p.from);
          this.checkElection(n);
        }
        break;
      case 'AppendEntries': this.receiveAppend(n, p); break;
      case 'InstallSnapshot': this.receiveSnapshot(n, p); break;
      case 'AppendReply':
      case 'SnapshotReply': this.receiveReply(n, p); break;
    }
    return true;
  }

  append(n, command) {
    if (n.role !== 'leader' || !n.alive) return null;
    const index = this.lastIndex(n.id) + 1;
    n.log.push({ index, term: n.term, command: clone(command) });
    n.matchIndex[n.id] = index;
    this.refreshConfig(n);
    this.event('append', n.id + ' stores slot ' + index + ' locally.', { from: n.id, index });
    if (!this.advance(n)) this.broadcast(n.id);
    return index;
  }

  write(id, key, value) {
    if (typeof key !== 'string' || !key.length) throw new RangeError('Use a nonempty key.');
    return this.append(this.nodes[id], { type: 'set', key, value });
  }

  // Configuration takes effect on append. Log repair or snapshot installation
  // therefore also recomputes it. Only one transition may be in progress.
  refreshConfig(n) {
    n.config = clone(n.log.findLast(configEntry)?.command.config ?? n.snapshot.config);
  }

  beginJoint(id, members) {
    const n = this.nodes[id];
    const lastConfig = n.log.findLast(configEntry);
    if (!this.validMembers(members) || n.config.new || (lastConfig && lastConfig.index > n.commitIndex)) return null;
    return this.append(n, { type: 'config', config: { old: [...n.config.old], new: [...members] } });
  }

  finalizeJoint(id) {
    const n = this.nodes[id];
    const lastConfig = n.log.findLast(configEntry);
    if (!n.config.new || (lastConfig && lastConfig.index > n.commitIndex)) return null;
    return this.append(n, { type: 'config', config: { old: [...n.config.new], new: null } });
  }

  broadcast(id) {
    const n = this.nodes[id];
    if (!n.alive || n.role !== 'leader') return false;
    n.heartbeat = this.time + 3;
    for (const peer of this.ids) if (peer !== id) this.replicate(n, peer);
    return true;
  }

  replicate(n, peer) {
    const next = n.nextIndex[peer];
    if (next <= n.snapshot.index) {
      this.send('InstallSnapshot', n.id, peer, { snapshot: n.snapshot });
      return;
    }
    const prevLogIndex = next - 1;
    this.send('AppendEntries', n.id, peer, {
      prevLogIndex, prevLogTerm: this.termAt(n.id, prevLogIndex),
      entries: n.log.filter(e => e.index >= next), leaderCommit: n.commitIndex
    });
  }

  receiveAppend(n, p) {
    if (p.term === n.term) this.follow(n, p.term);
    const prevMatches = this.termAt(n.id, p.prevLogIndex) === p.prevLogTerm;
    if (p.term !== n.term || !prevMatches) {
      this.event('reject', n.id + ' rejects predecessor ' + p.prevLogIndex + '/' + p.prevLogTerm + '.', { to: n.id });
      const boundary = p.prevLogIndex < n.snapshot.index
        ? { compactedIndex: n.snapshot.index, compactedTerm: n.snapshot.term } : {};
      this.send('AppendReply', n.id, p.from, { success: false, prevLogIndex: p.prevLogIndex, ...boundary });
      return;
    }
    for (const entry of p.entries) {
      if (this.termAt(n.id, entry.index) === entry.term) continue;
      if (entry.index <= n.commitIndex) throw new Error('Refusing to overwrite committed slot ' + entry.index);
      const cut = entry.index - n.snapshot.index - 1;
      if (cut < n.log.length) {
        this.event('overwrite', n.id + ' replaces its uncommitted suffix at slot ' + entry.index + '.', { to: n.id });
        n.log.length = cut;
      }
      n.log.push(clone(entry));
    }
    this.refreshConfig(n);
    const matchIndex = p.prevLogIndex + p.entries.length;
    this.applyThrough(n, Math.min(p.leaderCommit, matchIndex));
    this.send('AppendReply', n.id, p.from, { success: true, matchIndex, prevLogIndex: p.prevLogIndex });
  }

  receiveReply(n, p) {
    if (p.term !== n.term || n.role !== 'leader') return;
    if (!p.success) {
      // A delayed rejection cannot undo a newer successful probe.
      if (p.prevLogIndex !== n.nextIndex[p.from] - 1) return;
      if (p.compactedIndex && this.termAt(n.id, p.compactedIndex) === p.compactedTerm) {
        // The follower compacted a prefix while its acknowledgements were lost.
        // Probe its boundary; the hint itself is not a replication acknowledgement.
        n.nextIndex[p.from] = p.compactedIndex + 1;
      } else {
        if (p.prevLogIndex <= n.matchIndex[p.from]) return;
        n.nextIndex[p.from] = p.prevLogIndex;
      }
      this.replicate(n, p.from);
      return;
    }
    const before = n.matchIndex[p.from];
    n.matchIndex[p.from] = Math.max(before, p.matchIndex);
    n.nextIndex[p.from] = Math.max(n.nextIndex[p.from], n.matchIndex[p.from] + 1);
    if (!this.advance(n) && p.matchIndex > before && n.nextIndex[p.from] <= this.lastIndex(n.id)) {
      this.replicate(n, p.from);
    }
  }

  advance(n) {
    for (let i = this.lastIndex(n.id); i > n.commitIndex; i--) {
      if (this.termAt(n.id, i) !== n.term) continue;
      const holders = this.ids.filter(id => n.matchIndex[id] >= i);
      if (!this.hasQuorum(holders, n.config)) continue;
      this.applyThrough(n, i);
      this.broadcast(n.id);
      const latestConfig = n.log.findLast(configEntry);
      if (!voters(n.config).includes(n.id) && (!latestConfig || latestConfig.index <= i)) this.follow(n, n.term);
      return true;
    }
    return false;
  }

  applyThrough(n, end) {
    if (end <= n.commitIndex) return;
    for (let i = n.lastApplied + 1; i <= end; i++) {
      this.applySet(n.state, n.log[i - n.snapshot.index - 1].command);
    }
    n.commitIndex = end;
    n.lastApplied = end;
    this.event('commit', n.id + ' commits and applies through slot ' + end + '.', {
      to: n.id, index: end, state: clone(n.state), groups: clone(this.groups)
    });
  }

  applySet(state, command) {
    if (command.type !== 'set') return;
    Object.defineProperty(state, command.key, {
      value: clone(command.value), writable: true, enumerable: true, configurable: true
    });
  }

  compact(id, throughIndex = this.nodes[id].lastApplied) {
    const n = this.nodes[id];
    if (!n.alive || !Number.isInteger(throughIndex) || throughIndex <= n.snapshot.index || throughIndex > n.lastApplied) return false;
    const next = clone(n.snapshot);
    next.index = throughIndex;
    next.term = this.termAt(id, throughIndex);
    const cut = throughIndex - n.snapshot.index;
    for (const e of n.log.slice(0, cut)) {
      this.applySet(next.state, e.command);
      if (configEntry(e)) next.config = clone(e.command.config);
    }
    n.snapshot = next;
    n.log.splice(0, cut);
    this.event('compact', id + ' saves a snapshot through slot ' + next.index + ', term ' + next.term + '.', { from: id });
    return true;
  }

  receiveSnapshot(n, p) {
    const s = p.snapshot;
    if (p.term < n.term) {
      this.send('SnapshotReply', n.id, p.from, { success: false });
      return;
    }
    this.follow(n, p.term);
    if (s.index > n.commitIndex) {
      const keepSuffix = this.termAt(n.id, s.index) === s.term;
      n.log = keepSuffix ? n.log.filter(e => e.index > s.index) : [];
      n.snapshot = clone(s);
      n.state = clone(s.state);
      n.commitIndex = n.lastApplied = s.index;
      this.refreshConfig(n);
      this.event('install', n.id + ' installs snapshot at slot ' + s.index + ', term ' + s.term + '.', { to: n.id });
    }
    this.send('SnapshotReply', n.id, p.from, { success: true, matchIndex: s.index });
  }
}

function execute(r, name, args) {
  const node = id => {
    if (!r.ids.includes(id)) throw Error('Choose a machine A through E.');
    return id;
  };
  switch(name) {
    case 'split': return r.setPartition(args[0].map(group=>[...group]));
    case 'heal': return r.setPartition(null);
    case 'power': return r.setAlive(node(args[0]),args[1]);
    case 'campaign': return r.campaign(node(args[0]));
    case 'write': return r.write(node(args[0]),String(args[1]),args[2]);
    case 'send': return r.broadcast(node(args[0]));
    case 'drop': return r.drop(args[0]);
    case 'delay': return r.delay(args[0],args[1]);
    case 'faults': return r.setFaults({dropRate:args[0],delay:args[1]});
    case 'compact': return r.compact(node(args[0]),args[1]);
    case 'joint': return r.beginJoint(node(args[0]),args[1]);
    case 'finalize': return r.finalizeJoint(node(args[0]));
    case 'ticks': {
      const count=args[0]??1;
      if (!Number.isInteger(count)||count<1||count>100) throw Error('Run 1 to 100 ticks at a time.');
      r.auto=true;
      for(let i=0;i<count;i++) r.step();
      return;
    }
    case 'settle': {
      // In a guided round, drain in-flight messages without starting new timers.
      const auto=r.auto; r.auto=false;
      for(let i=0;i<160&&r.queue.length;i++) r.step();
      r.auto=auto;
      if(r.queue.length) throw Error('Delivery exceeded 160 ticks.');
      return;
    }
    default: throw Error('Unknown command '+name);
  }
}

function workerMain(Engine, applyCommand) {
  self.onmessage = ({data}) => {
    try {
      const r=Object.assign(new Engine(),data.state);
      const ops=[];
      const names=['split','heal','power','campaign','write','send','drop','delay','faults','compact','joint','finalize','ticks','settle'];
      const lab=Object.fromEntries(names.map(name=>[name,(...args)=>{
        if(ops.length>=150) throw Error('Use at most 150 commands per run.');
        ops.push([name,structuredClone(args)]);
        return applyCommand(r,name,args);
      }]));
      lab.node=id=>structuredClone(r.nodes[id]);
      lab.packets=()=>structuredClone(r.queue);
      Function('lab','"use strict";\n'+data.source)(lab);
      self.postMessage({ops});
    } catch(error) { self.postMessage({error:error.message}); }
  };
}

workerMain(Raft, execute);
