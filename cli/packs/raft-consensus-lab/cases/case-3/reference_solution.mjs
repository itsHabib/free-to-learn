// Replicated key-value service on a scripted Raft cluster. No timers, no randomness.
// Three cooperating pieces share one cluster object:
//   submitCommand  : admission at the leader; { clientId, seq, op } becomes a log entry
//   stepCluster    : scripted events { type: "elect" | "partition" | "heal" | "tick" }
//   serveReadIndex : linearizable read of one key at the leader
// Log entries are { term, noop: true } or { term, clientId, seq, op }; slots start at 1.
// Ops are { type: "put", key, value } and { type: "inc", key, by }.
// A client numbers its commands 1, 2, 3... and may resend any of them to any node.
// Each (clientId, seq) pair runs at most once and its result is kept per request,
// so a resend of any earlier command gets that command's original answer.
// One tick: every leader replicates to the peers it can reach, advances its commit
// point, then every node applies what it knows to be committed. Followers learn a
// new commit point on the tick after the leader reached it.

export function createCluster(ids) {
  const nodes = {};
  for (const id of ids) {
    nodes[id] = {
      id, term: 0, votedFor: null, role: "follower", leaderHint: null,
      log: [], commitIndex: 0, applied: 0, matchIndex: {},
      kv: {}, sessions: {},
    };
  }
  return { ids: [...ids], nodes, groups: null };
}

function canReach(cluster, a, b) {
  if (a === b || cluster.groups === null) return true;
  return cluster.groups.some((group) => group.includes(a) && group.includes(b));
}

function isMajority(cluster, count) {
  return count * 2 > cluster.ids.length;
}

function termAt(node, index) {
  return index === 0 ? 0 : node.log[index - 1].term;
}

function stepDown(node, term) {
  node.term = term;
  node.role = "follower";
  node.votedFor = null;
  node.leaderHint = null;
}

function execute(kv, op) {
  if (op.type === "put") kv[op.key] = op.value;
  else kv[op.key] = (kv[op.key] ?? 0) + op.by;
  return kv[op.key];
}

// Runs on every node, leader or not. The session table (clientId -> { seq: result }
// for every command that client has had executed) is a pure function of the committed
// log, so whichever node leads next already knows which commands ran and what each
// one returned. An entry runs only if its (clientId, seq) has no recorded result.
function applyCommitted(node) {
  while (node.applied < node.commitIndex) {
    node.applied += 1;
    const entry = node.log[node.applied - 1];
    if (entry.noop) continue;
    const results = (node.sessions[entry.clientId] ??= {});
    if (Object.hasOwn(results, entry.seq)) continue;
    results[entry.seq] = execute(node.kv, entry.op);
  }
}

// Returns { status: "not_leader", leaderHint }, { status: "duplicate", result } with the
// original result for any command this node has already executed (however many newer
// commands that client has run since), or { status: "accepted", index, term }.
// Accepted means stored in the leader's log, not committed.
export function submitCommand(cluster, nodeId, request) {
  const node = cluster.nodes[nodeId];
  if (node.role !== "leader") return { status: "not_leader", leaderHint: node.leaderHint };
  const results = node.sessions[request.clientId];
  if (results && Object.hasOwn(results, request.seq)) {
    return { status: "duplicate", result: results[request.seq] };
  }
  node.log.push({ term: node.term, clientId: request.clientId, seq: request.seq, op: { ...request.op } });
  return { status: "accepted", index: node.log.length, term: node.term };
}

function runElection(cluster, candidate) {
  candidate.term += 1;
  candidate.role = "candidate";
  candidate.votedFor = candidate.id;
  const lastIndex = candidate.log.length;
  const lastTerm = termAt(candidate, lastIndex);
  let votes = 1;
  for (const peerId of cluster.ids) {
    if (peerId === candidate.id || !canReach(cluster, candidate.id, peerId)) continue;
    const peer = cluster.nodes[peerId];
    if (peer.term > candidate.term) { stepDown(candidate, peer.term); return false; }
    if (peer.term < candidate.term) stepDown(peer, candidate.term);
    const peerLastTerm = termAt(peer, peer.log.length);
    const current = lastTerm === peerLastTerm ? lastIndex >= peer.log.length : lastTerm > peerLastTerm;
    if (current && (peer.votedFor === null || peer.votedFor === candidate.id)) {
      peer.votedFor = candidate.id;
      votes += 1;
    }
  }
  if (!isMajority(cluster, votes)) { candidate.role = "follower"; return false; }
  candidate.role = "leader";
  candidate.leaderHint = candidate.id;
  candidate.matchIndex = {};
  candidate.log.push({ term: candidate.term, noop: true });
  return true;
}

function replicate(cluster, leader) {
  const leaderCommit = leader.commitIndex;
  for (const peerId of cluster.ids) {
    if (peerId === leader.id || !canReach(cluster, leader.id, peerId)) continue;
    const peer = cluster.nodes[peerId];
    if (peer.term > leader.term) { stepDown(leader, peer.term); return; }
    if (peer.term < leader.term) stepDown(peer, leader.term);
    peer.role = "follower";
    peer.leaderHint = leader.id;
    let keep = 0;
    while (keep < peer.log.length && keep < leader.log.length && peer.log[keep].term === leader.log[keep].term) keep += 1;
    peer.log.length = keep;
    for (let i = keep; i < leader.log.length; i += 1) peer.log.push({ ...leader.log[i] });
    peer.commitIndex = Math.max(peer.commitIndex, Math.min(leaderCommit, peer.log.length));
    leader.matchIndex[peerId] = leader.log.length;
  }
  for (let slot = leader.log.length; slot > leader.commitIndex; slot -= 1) {
    const copies = 1 + cluster.ids.filter((id) => id !== leader.id && (leader.matchIndex[id] ?? 0) >= slot).length;
    if (termAt(leader, slot) === leader.term && isMajority(cluster, copies)) { leader.commitIndex = slot; break; }
  }
}

// Returns { type, won, commit } where commit maps each node id to its commit point.
export function stepCluster(cluster, event) {
  let won = null;
  if (event.type === "partition") cluster.groups = event.groups.map((group) => [...group]);
  else if (event.type === "heal") cluster.groups = null;
  else if (event.type === "elect") won = runElection(cluster, cluster.nodes[event.id]);
  else if (event.type === "tick") {
    const leaders = cluster.ids.map((id) => cluster.nodes[id]).filter((node) => node.role === "leader");
    leaders.sort((a, b) => b.term - a.term);
    for (const leader of leaders) if (leader.role === "leader") replicate(cluster, leader);
    for (const id of cluster.ids) applyCommitted(cluster.nodes[id]);
  } else throw new Error(`unknown event type ${event.type}`);
  const commit = Object.fromEntries(cluster.ids.map((id) => [id, cluster.nodes[id].commitIndex]));
  return { type: event.type, won, commit };
}

// One heartbeat round, sent now. An answer collected earlier in the term says
// nothing about whether a newer leader has been elected since.
function confirmLeadership(cluster, leader) {
  let acks = 1;
  for (const peerId of cluster.ids) {
    if (peerId === leader.id || !canReach(cluster, leader.id, peerId)) continue;
    const peer = cluster.nodes[peerId];
    if (peer.term > leader.term) { stepDown(leader, peer.term); return false; }
    acks += 1;
  }
  return isMajority(cluster, acks);
}

// Returns { status: "ok", value, readIndex } (value is null for a missing key),
// { status: "not_leader", leaderHint }, { status: "not_ready" } while this leader has
// not yet committed an entry of its own term, or { status: "no_quorum" }.
export function serveReadIndex(cluster, nodeId, key) {
  const node = cluster.nodes[nodeId];
  if (node.role !== "leader") return { status: "not_leader", leaderHint: node.leaderHint };
  // Until an entry of this term commits, commitIndex may trail writes the previous
  // leader already acknowledged.
  if (termAt(node, node.commitIndex) !== node.term) return { status: "not_ready" };
  const readIndex = node.commitIndex;
  if (!confirmLeadership(cluster, node)) {
    if (node.role !== "leader") return { status: "not_leader", leaderHint: node.leaderHint };
    return { status: "no_quorum" };
  }
  applyCommitted(node);
  if (node.applied < readIndex) return { status: "not_ready" };
  return { status: "ok", value: node.kv[key] ?? null, readIndex };
}
