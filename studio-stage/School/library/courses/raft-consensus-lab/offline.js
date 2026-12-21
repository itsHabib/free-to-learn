(() => {
  "use strict";
  const modules = {};
  modules["raft-engine"] = /* @__PURE__ */ (() => {
    const clone = (value) => structuredClone(value), voters = (config) => [.../* @__PURE__ */ new Set([...config.old, ...config.new || []])], configEntry = (entry) => entry.command.type === "config";
    class Raft {
      constructor({ ids = ["A", "B", "C", "D", "E"], members = ids, seed = 1, auto = !0 } = {}) {
        if (this.ids = [...ids], !ids.length || new Set(ids).size !== ids.length || !this.validMembers(members))
          throw new RangeError("Use distinct node IDs and a nonempty voting set drawn from them.");
        this.auto = auto, this.seed = seed >>> 0, this.time = 0, this.sequence = 0, this.queue = [], this.events = [], this.groups = null, this.faults = { dropRate: 0, delay: 0 }, this.nodes = /* @__PURE__ */ Object.create(null);
        const config = { old: [...members], new: null };
        for (const id of ids)
          this.nodes[id] = {
            id,
            alive: !0,
            term: 0,
            role: "follower",
            votedFor: null,
            votes: [],
            commitIndex: 0,
            lastApplied: 0,
            log: [],
            state: {},
            snapshot: { index: 0, term: 0, state: {}, config: clone(config) },
            config: clone(config),
            nextIndex: {},
            matchIndex: {},
            deadline: this.newDeadline(),
            heartbeat: 0
          };
      }
      validMembers(members) {
        return Array.isArray(members) && members.length > 0 && new Set(members).size === members.length && members.every((id) => this.ids.includes(id));
      }
      // The seed drives both timer jitter and loss. No wall clock is consulted.
      random() {
        return this.seed = Math.imul(this.seed, 1664525) + 1013904223 >>> 0, this.seed / 4294967296;
      }
      newDeadline() {
        return this.time + 8 + Math.floor(this.random() * 9);
      }
      event(kind, text, fields = {}) {
        this.events.push({ tick: this.time, kind, text, ...fields });
      }
      lastIndex(id) {
        const n = this.nodes[id];
        return n.log.at(-1)?.index ?? n.snapshot.index;
      }
      termAt(id, index) {
        const n = this.nodes[id];
        return index === n.snapshot.index ? n.snapshot.term : n.log[index - n.snapshot.index - 1]?.term;
      }
      hasQuorum(ids, config) {
        const seen = new Set(ids), majority = (group) => group.filter((id) => seen.has(id)).length > group.length / 2;
        return majority(config.old) && (!config.new || majority(config.new));
      }
      connected(a, b) {
        return !this.groups || this.groups.some((group) => group.includes(a) && group.includes(b));
      }
      setPartition(groups) {
        if (groups !== null && (!Array.isArray(groups) || groups.some((g) => !this.validMembers(g)) || !this.validMembers(groups.flat()) || groups.flat().length !== this.ids.length))
          throw new RangeError("Assign every node to exactly one group, or pass null to heal the links.");
        this.groups = clone(groups), this.event("network", groups ? "Links cut between " + groups.map((g) => g.join("")).join(" / ") : "All links restored.", { groups: clone(groups) });
        for (const p of [...this.queue])
          this.connected(p.from, p.to) || this.drop(p.id, "partition");
      }
      setFaults({ dropRate = this.faults.dropRate, delay = this.faults.delay } = {}) {
        if (!Number.isFinite(dropRate) || dropRate < 0 || dropRate > 1 || !Number.isSafeInteger(delay) || delay < 0)
          throw new RangeError("Drop rate must be 0–1. Delay is a whole number of extra ticks.");
        this.faults = { dropRate, delay }, this.event("network", "Packet loss " + Math.round(dropRate * 100) + "%, extra delay " + delay + " ticks.");
      }
      setAlive(id, alive) {
        const n = this.nodes[id];
        if (n.alive !== !!alive && (n.alive = !!alive, this.follow(n, n.term), this.event("power", id + (alive ? " restarted with its saved log and vote." : " stopped."), { to: id }), !alive))
          for (const p of [...this.queue]) p.to === id && this.drop(p.id, "node stopped");
      }
      take(id) {
        const i = this.queue.findIndex((p) => p.id === id);
        return i < 0 ? null : this.queue.splice(i, 1)[0];
      }
      packetEvent(kind, p, suffix = "") {
        this.event(
          kind,
          p.from + " → " + p.to + " " + p.type + suffix,
          { from: p.from, to: p.to, type: p.type, packetId: p.id }
        );
      }
      drop(id, reason = "manual drop") {
        const p = this.take(id);
        return p && this.packetEvent("drop", p, " dropped (" + reason + ")."), !!p;
      }
      delay(id, ticks = 2) {
        if (!Number.isSafeInteger(ticks) || ticks < 0) throw new RangeError("Use whole, nonnegative ticks.");
        const p = this.queue.find((packet) => packet.id === id);
        return p && (p.due += ticks, this.packetEvent("delay", p, " delayed until tick " + p.due + ".")), !!p;
      }
      send(type, from, to, data = {}) {
        const p = {
          id: ++this.sequence,
          from,
          to,
          type,
          term: this.nodes[from].term,
          sentAt: this.time,
          due: this.time + 1 + this.faults.delay,
          ...clone(data)
        };
        if (!this.connected(from, to)) return this.packetEvent("drop", p, " dropped (partition).");
        if (!this.nodes[to].alive) return this.packetEvent("drop", p, " dropped (node stopped).");
        if (this.faults.dropRate && this.random() < this.faults.dropRate)
          return this.packetEvent("drop", p, " dropped (packet loss).");
        this.queue.push(p), this.packetEvent("send", p);
      }
      step() {
        this.time++;
        for (const p of this.queue.filter((p2) => p2.due <= this.time)) this.deliver(p.id);
        if (this.auto)
          for (const n of Object.values(this.nodes))
            n.alive && (n.role === "leader" && n.heartbeat <= this.time && this.broadcast(n.id), n.role !== "leader" && n.deadline <= this.time && this.campaign(n.id));
      }
      follow(n, term) {
        term > n.term && (n.votedFor = null), n.term = term, n.role = "follower", n.votes = [], n.nextIndex = {}, n.matchIndex = {}, n.deadline = this.newDeadline();
      }
      campaign(id) {
        const n = this.nodes[id];
        if (!n.alive || n.role === "leader" || !voters(n.config).includes(id)) return !1;
        n.term++, n.role = "candidate", n.votedFor = id, n.votes = [id], n.deadline = this.newDeadline();
        const lastLogIndex = this.lastIndex(id), lastLogTerm = this.termAt(id, lastLogIndex);
        this.event("election", id + " asks for votes in term " + n.term + ".", { from: id });
        for (const peer of voters(n.config))
          peer !== id && this.send("RequestVote", id, peer, { lastLogIndex, lastLogTerm });
        return this.checkElection(n), !0;
      }
      checkElection(n) {
        if (!this.hasQuorum(n.votes, n.config)) return;
        n.role = "leader";
        const end = this.lastIndex(n.id);
        n.nextIndex = Object.fromEntries(this.ids.map((id) => [id, end + 1])), n.matchIndex = Object.fromEntries(this.ids.map((id) => [id, id === n.id ? end : 0])), this.event("leader", n.id + " wins term " + n.term + " with " + n.votes.join(", ") + ".", { from: n.id }), this.broadcast(n.id);
      }
      vote(n, p) {
        const end = this.lastIndex(n.id), term = this.termAt(n.id, end), fresh = p.lastLogTerm > term || p.lastLogTerm === term && p.lastLogIndex >= end, granted = p.term === n.term && fresh && (!n.votedFor || n.votedFor === p.from);
        granted && (n.votedFor = p.from, n.deadline = this.newDeadline()), this.send("VoteReply", n.id, p.from, { granted });
      }
      deliver(id) {
        const p = this.take(id);
        if (!p) return !1;
        const n = this.nodes[p.to];
        if (!n.alive || !this.connected(p.from, p.to))
          return this.packetEvent("drop", p, " dropped (unreachable)."), !1;
        switch (this.packetEvent("deliver", p), p.term > n.term && (this.event("term", n.id + " sees term " + p.term + " and follows.", { to: n.id }), this.follow(n, p.term)), p.type) {
          case "RequestVote":
            this.vote(n, p);
            break;
          case "VoteReply":
            n.role === "candidate" && p.term === n.term && p.granted && !n.votes.includes(p.from) && (n.votes.push(p.from), this.checkElection(n));
            break;
          case "AppendEntries":
            this.receiveAppend(n, p);
            break;
          case "InstallSnapshot":
            this.receiveSnapshot(n, p);
            break;
          case "AppendReply":
          case "SnapshotReply":
            this.receiveReply(n, p);
            break;
        }
        return !0;
      }
      append(n, command) {
        if (n.role !== "leader" || !n.alive) return null;
        const index = this.lastIndex(n.id) + 1;
        return n.log.push({ index, term: n.term, command: clone(command) }), n.matchIndex[n.id] = index, this.refreshConfig(n), this.event("append", n.id + " stores slot " + index + " locally.", { from: n.id, index }), this.advance(n) || this.broadcast(n.id), index;
      }
      write(id, key, value) {
        if (typeof key != "string" || !key.length) throw new RangeError("Use a nonempty key.");
        return this.append(this.nodes[id], { type: "set", key, value });
      }
      // Configuration takes effect on append. Log repair or snapshot installation
      // therefore also recomputes it. Only one transition may be in progress.
      refreshConfig(n) {
        n.config = clone(n.log.findLast(configEntry)?.command.config ?? n.snapshot.config);
      }
      beginJoint(id, members) {
        const n = this.nodes[id], lastConfig = n.log.findLast(configEntry);
        return !this.validMembers(members) || n.config.new || lastConfig && lastConfig.index > n.commitIndex ? null : this.append(n, { type: "config", config: { old: [...n.config.old], new: [...members] } });
      }
      finalizeJoint(id) {
        const n = this.nodes[id], lastConfig = n.log.findLast(configEntry);
        return !n.config.new || lastConfig && lastConfig.index > n.commitIndex ? null : this.append(n, { type: "config", config: { old: [...n.config.new], new: null } });
      }
      broadcast(id) {
        const n = this.nodes[id];
        if (!n.alive || n.role !== "leader") return !1;
        n.heartbeat = this.time + 3;
        for (const peer of this.ids) peer !== id && this.replicate(n, peer);
        return !0;
      }
      replicate(n, peer) {
        const next = n.nextIndex[peer];
        if (next <= n.snapshot.index) {
          this.send("InstallSnapshot", n.id, peer, { snapshot: n.snapshot });
          return;
        }
        const prevLogIndex = next - 1;
        this.send("AppendEntries", n.id, peer, {
          prevLogIndex,
          prevLogTerm: this.termAt(n.id, prevLogIndex),
          entries: n.log.filter((e) => e.index >= next),
          leaderCommit: n.commitIndex
        });
      }
      receiveAppend(n, p) {
        p.term === n.term && this.follow(n, p.term);
        const prevMatches = this.termAt(n.id, p.prevLogIndex) === p.prevLogTerm;
        if (p.term !== n.term || !prevMatches) {
          this.event("reject", n.id + " rejects predecessor " + p.prevLogIndex + "/" + p.prevLogTerm + ".", { to: n.id });
          const boundary = p.prevLogIndex < n.snapshot.index ? { compactedIndex: n.snapshot.index, compactedTerm: n.snapshot.term } : {};
          this.send("AppendReply", n.id, p.from, { success: !1, prevLogIndex: p.prevLogIndex, ...boundary });
          return;
        }
        for (const entry of p.entries) {
          if (this.termAt(n.id, entry.index) === entry.term) continue;
          if (entry.index <= n.commitIndex) throw new Error("Refusing to overwrite committed slot " + entry.index);
          const cut = entry.index - n.snapshot.index - 1;
          cut < n.log.length && (this.event("overwrite", n.id + " replaces its uncommitted suffix at slot " + entry.index + ".", { to: n.id }), n.log.length = cut), n.log.push(clone(entry));
        }
        this.refreshConfig(n);
        const matchIndex = p.prevLogIndex + p.entries.length;
        this.applyThrough(n, Math.min(p.leaderCommit, matchIndex)), this.send("AppendReply", n.id, p.from, { success: !0, matchIndex, prevLogIndex: p.prevLogIndex });
      }
      receiveReply(n, p) {
        if (p.term !== n.term || n.role !== "leader") return;
        if (!p.success) {
          if (p.prevLogIndex !== n.nextIndex[p.from] - 1) return;
          if (p.compactedIndex && this.termAt(n.id, p.compactedIndex) === p.compactedTerm)
            n.nextIndex[p.from] = p.compactedIndex + 1;
          else {
            if (p.prevLogIndex <= n.matchIndex[p.from]) return;
            n.nextIndex[p.from] = p.prevLogIndex;
          }
          this.replicate(n, p.from);
          return;
        }
        const before = n.matchIndex[p.from];
        n.matchIndex[p.from] = Math.max(before, p.matchIndex), n.nextIndex[p.from] = Math.max(n.nextIndex[p.from], n.matchIndex[p.from] + 1), !this.advance(n) && p.matchIndex > before && n.nextIndex[p.from] <= this.lastIndex(n.id) && this.replicate(n, p.from);
      }
      advance(n) {
        for (let i = this.lastIndex(n.id); i > n.commitIndex; i--) {
          if (this.termAt(n.id, i) !== n.term) continue;
          const holders = this.ids.filter((id) => n.matchIndex[id] >= i);
          if (!this.hasQuorum(holders, n.config)) continue;
          this.applyThrough(n, i), this.broadcast(n.id);
          const latestConfig = n.log.findLast(configEntry);
          return !voters(n.config).includes(n.id) && (!latestConfig || latestConfig.index <= i) && this.follow(n, n.term), !0;
        }
        return !1;
      }
      applyThrough(n, end) {
        if (!(end <= n.commitIndex)) {
          for (let i = n.lastApplied + 1; i <= end; i++)
            this.applySet(n.state, n.log[i - n.snapshot.index - 1].command);
          n.commitIndex = end, n.lastApplied = end, this.event("commit", n.id + " commits and applies through slot " + end + ".", {
            to: n.id,
            index: end,
            state: clone(n.state),
            groups: clone(this.groups)
          });
        }
      }
      applySet(state, command) {
        command.type === "set" && Object.defineProperty(state, command.key, {
          value: clone(command.value),
          writable: !0,
          enumerable: !0,
          configurable: !0
        });
      }
      compact(id, throughIndex = this.nodes[id].lastApplied) {
        const n = this.nodes[id];
        if (!n.alive || !Number.isInteger(throughIndex) || throughIndex <= n.snapshot.index || throughIndex > n.lastApplied) return !1;
        const next = clone(n.snapshot);
        next.index = throughIndex, next.term = this.termAt(id, throughIndex);
        const cut = throughIndex - n.snapshot.index;
        for (const e of n.log.slice(0, cut))
          this.applySet(next.state, e.command), configEntry(e) && (next.config = clone(e.command.config));
        return n.snapshot = next, n.log.splice(0, cut), this.event("compact", id + " saves a snapshot through slot " + next.index + ", term " + next.term + ".", { from: id }), !0;
      }
      receiveSnapshot(n, p) {
        const s = p.snapshot;
        if (p.term < n.term) {
          this.send("SnapshotReply", n.id, p.from, { success: !1 });
          return;
        }
        if (this.follow(n, p.term), s.index > n.commitIndex) {
          const keepSuffix = this.termAt(n.id, s.index) === s.term;
          n.log = keepSuffix ? n.log.filter((e) => e.index > s.index) : [], n.snapshot = clone(s), n.state = clone(s.state), n.commitIndex = n.lastApplied = s.index, this.refreshConfig(n), this.event("install", n.id + " installs snapshot at slot " + s.index + ", term " + s.term + ".", { to: n.id });
        }
        this.send("SnapshotReply", n.id, p.from, { success: !0, matchIndex: s.index });
      }
    }
    return { Raft };
  })(), modules.lessons = { startHere: {
    navLabel: "Start Here: What Is Raft?",
    title: "What Is Raft Consensus, and Why Do Cloud Databases Need It?",
    subtitle: "A 3-minute, zero-jargon visual guide to split-brain crashes, majority quorums, and how 5 servers agree on one shared truth.",
    whyTitle: "Why Copying Data Across 5 Servers Is Harder Than It Looks",
    whyCards: [
      {
        kind: "danger",
        title: "1 Server = One Crash Loses Everything",
        body: "If your app writes bookings to a single computer, one dead hard drive or power failure takes the whole system offline until you restore from a backup."
      },
      {
        kind: "danger",
        title: "2 Servers = Split-Brain Double-Booking",
        body: "If you keep two copies (A and B) and a backhoe cuts the network cable between them, A thinks B crashed and B thinks A crashed. Both accept different bookings for the same seat—a bug called split-brain."
      }
    ],
    rules: [
      {
        title: "Rule 1 · Majority Quorum (3 of 5)",
        body: "To elect a leader or confirm a write, a server must get replies from a strict majority (at least 3 of 5 servers). Because any two groups of 3 out of 5 overlap, two sides of a cut network can never both reach 3."
      },
      {
        title: "Rule 2 · Numbered Election Terms",
        body: "Time is divided into numbered rounds called terms (Term 1, Term 2, Term 3…). Every new election increments the term. If an old leader sees a message with a higher term, it steps down immediately."
      },
      {
        title: "Rule 3 · Commit Only After 3 Disks Confirm",
        body: 'Each server stores changes in a log (an ordered disk list of numbered slots: slot 1, slot 2…). A leader writes a client request (such as WRITE X=9, setting stored value X to 9) to its own log first, then copies it to followers. Only after at least 3 disks store that slot does the leader commit it (mark it safe) and reply "Done!" to the client.'
      }
    ],
    modes: {
      healthy: {
        label: "Healthy 5-Server Cluster",
        caption: 'All 5 servers (A–E) start with slot 1 holding X=1 and can talk freely. Leader A receives WRITE X=9 for slot 2, copies it to followers B, C, D, and E, collects 3+ acknowledgments, commits slot 2, and replies "Done!" to the client.'
      },
      split: {
        label: "Network Cut: 2 vs 3 Split",
        caption: "Starting from slot 1 (X=1), a cut cable isolates A and B (2 servers) from C, D, and E (3 servers). A writes X=9 into slot 2 locally, but reaches only 2 servers—so X=9 NEVER commits. Meanwhile C, D, and E form a 3-of-5 majority, elect C in Term 2, and safely commit X=6 in slot 2!"
      }
    },
    glossary: [
      { term: "Nodes A–E", desc: "Five independent servers, each with its own disk log (ordered list of numbered slots) and live applied state (starting at X=1)." },
      { term: "Term", desc: "The current election round number (Term 1, Term 2, Term 3…). Higher terms always outrank lower terms." },
      { term: "Log[]", desc: "Ordered disk list of numbered slots (slot 1, slot 2…) storing each command (like X=9) and the term when it was written." },
      { term: "Commit Index", desc: "The highest log slot guaranteed safe on a majority of servers—never overwritten." },
      { term: "Packet Queue", desc: "Simulated network messages in flight: RequestVote (asking peers for an election vote) and AppendEntries (leader sending log entries or periodic check-in pings)." }
    ]
  }, lessons: [
    {
      id: 1,
      title: "Can the client count on nine?",
      shortTitle: "A write in doubt",
      topic: "A write across a broken network",
      opening: "Distributed databases copy records across five computers so one crash never loses confirmed data. Only a majority quorum (three of five) can choose a leader for a numbered round (a term) and save changes. Here five computers start at X=1 with A leading. A client sends WRITE X=9, then links break before three store 9, leaving A reaching only B. You’ll trace what happens to its write.",
      teach: [
        "In Raft, one server acts as the <strong>leader</strong> (receiving client requests) while the others act as <strong>followers</strong> (copying the leader’s instructions). Every election round has a rising number called a <strong>term</strong>.",
        "Each server keeps an ordered list of instructions on disk called its <strong>log</strong> (slot 1, slot 2, …), plus a <strong>commit index</strong> marking the last slot confirmed by a <strong>majority quorum</strong> (at least <strong>3 of 5</strong> servers). Only committed slots are applied to the server’s live state (<code>lastApplied</code>) and promised back to the client.",
        "Receiving a client request does <em>not</em> make it safe. If a cut cable isolates a leader on a minority island of 2 servers before 3 disks copy the entry, that write stays <strong>uncommitted</strong>—and a new leader elected by the 3-server majority will overwrite it."
      ],
      worked: {
        title: "Worked Trace: Uncommitted X=9 vs. Majority X=6",
        steps: [
          "Start: All 5 servers hold committed entry <code>1/1 X=1</code> (compact notation meaning <strong>slot 1 / term 1, command X=1</strong>; <code>commitIndex = 1</code>, live state <code>X=1</code>). A leads in Term 1.",
          "Network cuts into <code>[A, B]</code> (2 servers) and <code>[C, D, E]</code> (3 servers). Client sends <code>WRITE X=9</code> to A.",
          "A appends <code>2/1 X=9</code> (slot 2 / term 1, X=9) to A and B (only 2 copies!). Because 2 &lt; 3, A cannot advance <code>commitIndex</code> beyond 1.",
          "On the 3-server side, C wins Term 2, accepts <code>WRITE X=6</code>, copies <code>2/2 X=6</code> (slot 2 / term 2, X=6) to D and E (3 copies!), and commits slot 2."
        ],
        result: "When the cable heals, A sees Term 2 &gt; Term 1, steps down, and replaces its uncommitted 2/1 X=9 with C’s committed 2/2 X=6."
      },
      question: "The other three choose C to accept changes. C receives WRITE X=6 and can exchange messages with both partners. When the links return, what will all five show?",
      choices: ["9. A could reach a majority when the client sent the write.", "6. The three on C’s side can make a lasting decision.", "Each side will keep its own value after the links return."],
      answer: 1,
      feedback: ["A had the votes to lead. Those votes never acknowledged this write. Only A and B stored 9.", "C, D and E stored 6 in the same slot. C could confirm it, and A later replaced its 9.", "Both sides briefly kept different instructions. A accepted C’s newer leadership and replaced the conflicting instruction."],
      inspect: "Watch the second slot in A’s list of instructions, called its log. Compare that slot with A’s applied value, the number its client could use.",
      explain: "A and C both thought they led. That split is called split brain. Raft is the set of rules these machines use to agree. A majority is three of the five. To commit a write is to make it safe to keep. Being elected earlier gave A permission to propose 9. It did not give A three copies of 9. After the links heal, A can discard the unconfirmed instruction without undoing any applied change.",
      task: "Now the client still wants 9. Make a new write it can rely on.",
      build: {
        prompt: "Which action will let the client finish safely?",
        choices: ["Treat the original send time as proof.", "Send 9 to C and wait until C applies it.", "Read the old instruction from B."],
        answer: 1,
        feedback: ["A timestamp says nothing about which machines stored a copy.", "C can collect three acknowledgments, apply the new instruction and return success.", "A copy of an unconfirmed instruction cannot settle the client’s request."]
      }
    },
    {
      id: 2,
      title: "Break an election tie",
      shortTitle: "Election timers",
      topic: "Terms & split votes",
      opening: "E is offline. Of the four computers still running, A and B both ask to lead. Each votes for itself. C hears A first, and D hears B first. An election round has a number called a term. You’ll find out how the next round can end the tie.",
      teach: [
        "When a follower stops hearing <strong>heartbeats</strong> (periodic empty “I am still alive” pings from the leader), its <strong>election timer</strong> expires. It increments its <strong>term</strong>, switches from follower to <strong>candidate</strong>, votes for itself, and sends <code>RequestVote</code> (vote-request) messages to every other server.",
        "Each server has <strong>at most one vote per term</strong>, saved on disk so a crash cannot make it vote twice. If two candidates start at the same <strong>tick</strong> (one simulated clock step) in a 4-node subset, each can collect 2 votes (itself + 1 neighbor) and stall—a <strong>split vote</strong>.",
        "To break ties without a central referee, every Raft server picks a <strong>randomized election timeout</strong> (wait time measured in ticks). One candidate’s timer fires sooner, bumps the term to <code>Term + 1</code>, and collects 3 votes before the other candidate even wakes up."
      ],
      worked: {
        title: "Worked Trace: How Randomized Timeouts Break a 2–2 Tie",
        steps: [
          "In Term 1, A and B time out together (E is offline). A gets votes from A, C (2 votes); B gets B, D (2 votes). Neither reaches 3.",
          "Both candidates stay stuck until a timeout expires. Suppose A picks wait = <code>4 ticks</code> and B picks wait = <code>9 ticks</code>.",
          "At tick +4, A’s timer fires first! A starts Term 2, votes for itself, and sends <code>RequestVote(term=2)</code> to B, C, and D.",
          "Because Term 2 &gt; Term 1, C and D grant their Term 2 votes to A immediately—giving A 3 votes before B’s 9-tick timer fires."
        ],
        result: "Different random wait times let one candidate win Term 2 cleanly, then send heartbeats to reset everyone else’s timer."
      },
      question: "A and B each have two votes. Which change can produce a leader?",
      choices: ["Count two votes as a win while E is away.", "Ask C to vote twice in this term.", "Let each computer choose its own wait before the next election."],
      answer: 2,
      feedback: ["E is still a member. An election still needs three votes.", "Each member has at most one vote per term. C cannot give its vote to both candidates.", "With different waits, one candidate can reach three voters before another starts. A later collision could still cause another tie."],
      inspect: "A message called RequestVote asks a machine for its vote. Compare the vote totals at the tie. Step through the next clock ticks. The first computer whose timer expires asks again, in a higher numbered term.",
      explain: "Without a clear winner, the machines draw new waiting times. If one times out early enough, its vote requests reach others before they ask to lead. A vote from a previous term does not bind the voter in this new term. A leader then sends regular messages to reset its followers’ timers.",
      task: "Bring E back and confirm the elected leader can carry a write.",
      build: {
        prompt: "How will you test whether the tie has actually cleared?",
        choices: ["Restart E, then replicate a test write through the elected leader.", "Add the losing votes from the last two terms.", "Give both candidates a turn accepting writes."],
        answer: 0,
        feedback: ["E catches up and the new leader advances its committed position.", "Votes from different terms cannot be combined.", "Two leaders in the same term could choose different commands for the same slot."]
      }
    },
    {
      id: 3,
      title: "Count the votes on each side",
      shortTitle: "Majority quorums",
      topic: "Majority quorums & stale leaders",
      opening: "A leads five machines. A broken link puts A and B on one side and C, D and E on the other. Each side hears only its neighbors. You’ll decide which side can elect a leader and explain why two winners in one round are impossible.",
      teach: [
        "A <strong>quorum</strong> is the minimum number of votes needed to make a binding decision: for a 5-server cluster, <code>floor(5 / 2) + 1 = 3</code> (where <code>floor</code> rounds down to a whole number).",
        "Why 3? By simple counting, any two groups of 3 chosen from 5 servers must share at least <strong>1 overlapping server</strong>. Since a server can grant at most one vote per term, two different candidates can never both reach 3 votes in the same term.",
        "What about across different terms? An isolated old leader like A can still hold its old Term 1 title on the 2-server island—a <strong>stale leader</strong>. It can append proposals to its local log, but can never reach 3 copies to commit. Once links heal, any <code>AppendEntries</code> check-in or log-sync message from C’s higher Term 2 forces A back to follower."
      ],
      worked: {
        title: "Worked Trace: Minority Stale Leader vs. Majority Quorum",
        steps: [
          "Partition splits cluster into <code>[A, B]</code> (size 2) and <code>[C, D, E]</code> (size 3). A still thinks it leads in Term 1.",
          "On the minority side, A proposes writes—max 2 copies (A and B). <code>2 &lt; 3</code>, so nothing commits.",
          "On the majority side, C runs in Term 2 and collects votes from C, D, and E (3 of 5). C becomes Term 2 leader and commits writes.",
          "When the link heals, C sends an <code>AppendEntries(term=2)</code> heartbeat. A sees <code>2 &gt; 1</code> and immediately becomes a follower."
        ],
        result: "Only the 3-server majority can ever commit writes; the stale Term 1 leader steps down the instant it hears Term 2."
      },
      question: "A still calls itself leader. If C wins a new election, what can both sides do?",
      choices: ["Each side can confirm its own writes.", "Only C’s side can confirm a new write.", "Neither side can act until A resigns."],
      answer: 1,
      feedback: ["A has only two reachable copies. It can accept a proposal but cannot confirm it.", "C has three votes in a later term and three reachable copies. A still has its old title and only two copies.", "C does not need A’s permission. It needs three votes from eligible members."],
      inspect: "Compare the term numbers beside the two leader labels. Count the members behind each label.",
      explain: "Three votes form a quorum, a set large enough to decide. Two groups of three chosen from five must overlap. The shared voter can vote only once in one term. This rules out two winners in that term. Across terms, an isolated machine may still think it leads until a newer message reaches it.",
      task: "Make both sides agree on who leads without restarting either side.",
      build: {
        prompt: "Which evidence should cause A to step down?",
        choices: ["Its old election had exactly three votes.", "B is still reachable.", "A message from C carries the higher term."],
        answer: 2,
        feedback: ["A won a valid election then. The old vote count does not tell it what happened since.", "B can report only what it has observed.", "Restoring the links lets C announce its term. A switches to follower when it sees that higher number."]
      }
    },
    {
      id: 4,
      title: "Find the first mismatched slot",
      shortTitle: "Matching log entries",
      topic: "Log replication & backtracking",
      opening: "A and D agree that the first instruction set X to 1. Their second slots disagree. Each instruction carries its term, the election round when it was written. D also has a third slot. D now leads and the link to A is back. You’ll trace how D finds the point where the two lists still match.",
      teach: [
        "Leaders replicate logs using <code>AppendEntries</code> messages. Every <code>AppendEntries</code> carries two consistency checks from the slot right before the new entries: <code>prevLogIndex</code> (slot number) and <code>prevLogTerm</code> (the term stored there).",
        "A follower accepts the incoming entries <strong>only if its own log has an entry at <code>prevLogIndex</code> with the exact same <code>prevLogTerm</code></strong>. If the slot is missing or its term differs, the follower replies <code>success: false</code>.",
        "When rejected, the leader decrements <code>nextIndex[follower]</code> (backing up one slot at a time) until it finds the last matching slot—then overwrites only the conflicting suffix while keeping the shared prefix untouched."
      ],
      worked: {
        title: "Worked Trace: Backing Up From Slot 3 to Slot 1",
        steps: [
          "Leader D holds <code>[1/1 X=1, 2/2 X=2, 3/2 Y=3]</code>. Reconnected follower A holds <code>[1/1 X=1, 2/1 X=8]</code>.",
          "D tries sending after <code>prevLogIndex = 3, prevLogTerm = 2</code>. A has no slot 3 → A rejects (<code>false</code>).",
          "D backs up and tries <code>prevLogIndex = 2, prevLogTerm = 2</code>. A’s slot 2 has Term 1 ≠ Term 2 → A rejects (<code>false</code>).",
          "D backs up to <code>prevLogIndex = 1, prevLogTerm = 1</code>. Match! A deletes conflicting slot 2 (<code>X=8</code>) and appends D’s slots 2 and 3."
        ],
        result: "Both logs now match identically: [1/1 X=1, 2/2 X=2, 3/2 Y=3], with zero damage to the shared slot 1."
      },
      question: "D first asks A to match slot 3. A ends at slot 2. What must D do next?",
      choices: ["Try an earlier slot and compare its term as well as its number.", "Append after A’s last slot even if its term differs.", "Erase everything on A, including the shared first slot."],
      answer: 0,
      feedback: ["D backs up until both copies agree at the previous index and term. It then sends the suffix after that match.", "Equal lengths can hide different instructions. A would retain a conflicting prefix.", "The shared first instruction is already safe. Replacing it is unnecessary."],
      inspect: "D sends AppendEntries, a request to match a previous slot and then copy the following entries. Watch A reject a missing slot and a slot from the wrong term.",
      explain: "The request names the previous position (prevLogIndex) and its election round (prevLogTerm). A accepts only if both match. The first conflicting incoming entry cuts off A’s old suffix. A heartbeat is the same request with no new entries. A match alone leaves the rest of the list intact.",
      task: "Test the repaired prefix with one more instruction.",
      build: {
        prompt: "How can you verify A will accept the next slot?",
        choices: ["Compare only the lengths of A’s and D’s lists.", "Append a new value through D and compare A’s applied result.", "Clear A’s first slot before D sends."],
        answer: 1,
        feedback: ["Two logs of equal length can still disagree at the same slot.", "The next append must match the repaired boundary before A can apply it.", "The shared first slot belongs to the committed prefix."]
      }
    },
    {
      id: 5,
      title: "Three copies from an older term",
      shortTitle: "The Figure 8 trap",
      topic: "Commit index safety",
      opening: "A has returned to leadership in term 4. Its second instruction, X=2, dates from term 2. E once led in term 3 and still holds a different second instruction, X=8. You’ll test whether copying A’s older instruction to a third machine is enough to promise 2.",
      teach: [
        "You might think: “Once 3 of 5 machines hold slot 2, slot 2 is permanently safe!” That works for entries created in the <strong>current leader’s own term</strong>—but fails for entries left over from an <strong>older term</strong> (the famous <strong>Figure 8 trap</strong> from the Raft paper).",
        "Why? During an election, voters compare log freshness: a log with a <strong>higher last-entry term</strong> (Term 3 &gt; Term 2) beats a log with a lower last-entry term, even if the lower-term log is longer!",
        "Because A, B, and C only have Term 2 at the end of their logs, a returning E with Term 3 can win votes from B, C, D, and E—and overwrite <code>X=2</code> with <code>X=8</code>! Therefore, Raft’s golden commit rule states: <strong>a leader may only commit entries from its own current term by counting copies</strong>; doing so automatically commits all earlier entries too."
      ],
      worked: {
        title: "Worked Trace: Unsafe Old-Term Commit vs. Safe Current-Term Anchor",
        steps: [
          "A (Term 4) replicates old entry <code>2/2 X=2</code> to B and C. Now A, B, C hold slot 2 (Term 2). E (offline) holds <code>2/3 X=8</code> (Term 3).",
          "Unsafe branch: If A crashes before writing a Term 4 entry, E wakes up. E’s last term (3) &gt; C’s last term (2), so E wins Term 5 and erases <code>X=2</code>!",
          "Safe branch: Instead of committing slot 2 directly, A writes a new Term 4 entry <code>3/4 Y=4</code> and copies it to B and C.",
          "Once 3 machines hold <code>3/4</code> (Term 4 &gt; Term 3), E can no longer win any vote from A, B, or C. Both <code>X=2</code> and <code>Y=4</code> commit safely!"
        ],
        result: "Counting copies only commits entries from the leader’s own term (Term 4), which permanently locks in the older prefix underneath."
      },
      question: "When A sees X=2 on A, B and C, may it advance its safe position to slot 2?",
      choices: ["Yes. Three identical copies always settle a five-member cluster.", "Yes, once E is offline.", "No. A first needs three copies of an entry from its own term."],
      answer: 2,
      feedback: ["E has a later final log term than those three. If A fails now, E can still win a future election.", "An offline E may return with its term-3 instruction intact.", "An entry from term 4 changes which logs can win future votes. Committing that new entry also covers the older prefix."],
      inspect: "Compare each log entry’s term with the term of the current leader. commitIndex is the last slot a machine knows is safe.",
      explain: "Figure 8 in the Raft paper follows two possible futures from this point. Try the other branch. A stops, E restarts and the links heal. C compares its last entry (term 2) with E’s (term 3). E can win that vote and replace X=2. For equal final terms, a voter requires a log at least as long as its own. If A first copies a term-4 entry to three machines, E can no longer beat their logs. Even counting its own vote and D’s, E has at most two.",
      task: "Take the safe branch. Keep X=2 and prove an entry from term 4 is committed.",
      build: {
        prompt: "What can A replicate to make the prefix safe?",
        choices: ["A new term-4 instruction after X=2.", "The same term-2 instruction one more time on B.", "A new term number written over the old entry."],
        answer: 0,
        feedback: ["A commits the new entry by counting three copies in its own term. All entries before it become safe too.", "A repeated acknowledgment from B is still one machine and the entry still belongs to term 2.", "A log entry keeps the term in which its leader created it."]
      }
    },
    {
      id: 6,
      title: "Distinguish a late packet from a lost one",
      shortTitle: "Fault injector",
      topic: "Partition, drop & delay",
      opening: "A, B and C are on one side of a broken network. D and E are on the other. A needs both B and C to confirm a change. You’ll make one message arrive late and make another disappear, then decide which fault needs a resend.",
      teach: [
        "Real networks misbehave in three distinct ways: a <strong>partition</strong> cuts links between groups of nodes; a <strong>delay</strong> holds a packet in transit for extra clock ticks; a <strong>drop</strong> deletes a packet completely so it never arrives.",
        "Crucially, Raft only counts a follower toward a majority quorum <strong>after the follower’s acknowledgment actually comes back</strong>—never just because the leader sent a message.",
        "If C’s packet is dropped while D and E are cut off, A and B (2 copies) stall until the leader sends a <strong>retry</strong> <code>AppendEntries</code> that successfully reaches C."
      ],
      worked: {
        title: "Worked Trace: Delayed Packet vs. Dropped Packet",
        steps: [
          "Partition: <code>[A, B, C] | [D, E]</code>. Leader A proposes <code>X=9</code> and sends <code>AppendEntries</code> to B and C.",
          "Faults injected: B’s packet is delayed by <code>+4 ticks</code>; C’s packet is dropped.",
          "Even after 4 ticks when B finally receives and acknowledges <code>X=9</code>, only A and B hold it (2 of 5 &lt; 3).",
          "A must send a fresh retry to C. When C receives it and replies, A reaches 3 copies and commits <code>X=9</code>."
        ],
        result: "A delayed packet eventually delivers; a dropped packet requires a retry before the 3rd copy can confirm."
      },
      question: "The copy for B is delayed and the copy for C is dropped. Will waiting for B alone let A confirm the write?",
      choices: ["Yes, because A sent three copies.", "No, because only A and B will have stored it.", "No, because a delayed message never arrives."],
      answer: 1,
      feedback: ["A cannot count a message just because it sent it. C never received this one.", "A plus B makes two. A still needs a fresh successful exchange with C or another reachable voter.", "Delay adds clock ticks before delivery. A drop removes the message entirely."],
      inspect: "In the message list, compare the delayed packet’s arrival tick with the dropped packet. Count copies after the delay expires.",
      explain: "A partition blocks messages across a cut in both directions here. A drop removes one packet. A delay changes when it can arrive. None of these faults erases a stored instruction. A leader periodically retries replication, which can restore progress when a path works again.",
      task: "Keep the cut in place. Recover the write using just the three reachable machines.",
      build: {
        prompt: "Which operation can supply the missing third copy?",
        choices: ["Wait for the removed packet to arrive.", "Count D as reachable because it is alive.", "Send A’s replication request to C again."],
        answer: 2,
        feedback: ["A removed packet has no arrival tick.", "An online machine across the cut still cannot receive A’s request.", "The retry reaches C, whose acknowledgment gives A its third copy."]
      }
    },
    {
      id: 7,
      title: "Catch up from a saved state",
      shortTitle: "Snapshot install",
      topic: "Log compaction & snapshot install",
      opening: "E stopped after X became 1. While E was away, A applied two more changes. A saved the resulting values and discarded those first three instructions. That saved state is a snapshot. You’ll bring E back and catch it up even though it cannot fetch the missing instructions.",
      teach: [
        "A production database cannot keep millions of log entries in memory forever. Once entries are committed and applied, a server takes a <strong>snapshot</strong>—saving the current key-value state (e.g., <code>{X: 3}</code>) plus the boundary it covers (<code>lastIncludedIndex</code> and <code>lastIncludedTerm</code>)—and deletes the compacted log prefix.",
        "When a lagging follower like E reconnects and needs slot 2 (which A already deleted!), A cannot send <code>AppendEntries</code>. Instead, A sends an <code>InstallSnapshot</code> message carrying the saved state and boundary.",
        "E installs the snapshot (jumping straight to <code>lastApplied = 3</code> with <code>{X: 3}</code>), keeps the exact numbering of any entries after slot 3, and then receives slot 4 normally via <code>AppendEntries</code>."
      ],
      worked: {
        title: "Worked Trace: Bridging a Deleted Log Prefix With InstallSnapshot",
        steps: [
          "A applies slots 1, 2, 3 (leaving <code>X=3</code>), takes a snapshot at boundary <code>index=3, term=1</code>, and trims slots 1–3. Then A appends slot 4 (<code>Y=7</code>).",
          "Offline E wakes up holding only slot 1. A tries <code>nextIndex[E] = 4</code>, fails, and sees E needs slot 2—already compacted!",
          "A sends <code>InstallSnapshot(index=3, term=1, state={X:3})</code> to E. E loads <code>X=3</code> and sets <code>lastApplied = 3</code>.",
          "Now A sends <code>AppendEntries(prevLogIndex=3, prevLogTerm=1, slot 4)</code>. The boundary matches, so E applies <code>Y=7</code>!"
        ],
        result: "E jumps cleanly across the deleted prefix and catches up to {X: 3, Y: 7} without renumbering any slots."
      },
      question: "A still has a fourth instruction. What must E receive to use it?",
      choices: ["The saved values and their last included slot and term, then slot 4.", "Only slot 4, regardless of E’s earlier state.", "A new slot 1 with the current value of X."],
      answer: 0,
      feedback: ["E installs state through slot 3. Its saved index and term then match the predecessor required for slot 4.", "Slot 4 assumes everything through slot 3 has already been applied.", "Renumbering entries would break comparisons with every other machine’s log."],
      inspect: "Find the saved boundary on A and the shorter history on E. InstallSnapshot sends that boundary and its values to E. The next AppendEntries can start immediately after it.",
      explain: "Compaction removes old instructions after their effects have been saved. The snapshot remembers what slot and term it covers, plus the list of machines allowed to vote there. Later entries keep their original numbers. Suppose E already has slot 4. It can keep that entry if its slot 3 matches the snapshot’s term. A different term at slot 3 breaks that link. lastApplied is the last slot whose effects a machine has put into its local values.",
      task: "Prove that E can use another write after installing the snapshot.",
      build: {
        prompt: "Which check exercises both the saved values and the remaining log?",
        choices: ["Confirm E has an empty list of old instructions.", "Send a later change through A, then compare the actual values on E.", "Renumber the first remaining entry to 1."],
        answer: 1,
        feedback: ["The length of a retained log does not tell you the state it represents.", "E keeps the values restored from the snapshot and applies the following changes at their original positions.", "The last included slot must match the next entry’s predecessor."]
      }
    },
    {
      id: 8,
      title: "Change the voting roster",
      shortTitle: "Joint consensus",
      topic: "Membership changes",
      opening: "A, B and C vote today. Tomorrow C, D and E should vote. C leads the change. If machines switch lists independently, A and B could claim an old win while D and E claim a new one. You’ll test a safer handover using both rosters.",
      teach: [
        "Why can’t servers simply switch their configuration from <code>Old = {A, B, C}</code> to <code>New = {C, D, E}</code> all at once? Because each server picks up a config file at a slightly different time—creating a window where <code>{A, B}</code> thinks it is a majority of Old while <code>{D, E}</code> thinks it is a majority of New!",
        "Raft prevents this with a two-step bridge called <strong>joint consensus</strong> (<code>C_old,new</code>). First, the leader logs a joint configuration entry containing both lists. While <code>C_old,new</code> is active, every commit and every election requires <strong>a majority of Old AND a separate majority of New</strong>.",
        "Once <code>C_old,new</code> commits, no old-only or new-only split can win. The leader then logs the final <code>C_new = {C, D, E}</code> entry; once that commits, A and B gracefully retire from voting."
      ],
      worked: {
        title: "Worked Trace: Two Independent Majorities During Handover",
        steps: [
          "Old roster = <code>{A, B, C}</code> (needs 2 of 3). New roster = <code>{C, D, E}</code> (needs 2 of 3). Leader C logs joint entry <code>C_old,new</code>.",
          "Suppose A, B, and C store <code>C_old,new</code>. That is 3 of 3 in Old—but only <strong>1 of 3</strong> (C alone) in New! The handover stalls.",
          "Now reconnect D so D receives <code>C_old,new</code>. C + D = 2 of 3 in New, and A + B + C = 3 of 3 in Old. Both majorities agree, so <code>C_old,new</code> commits!",
          "C logs final <code>C_new = {C, D, E}</code> and replicates it to D. Once 2 of 3 in New confirm, the handover finishes safely."
        ],
        result: "Requiring majorities of BOTH rosters during the bridge prevents two disjoint groups from ever electing competing leaders."
      },
      question: "During the handover, A, B and C have stored the change. Is that enough?",
      choices: ["Yes. Three of the five machines have a copy.", "Yes. C belongs to both lists, so its vote counts twice in each.", "No. The new roster still needs D or E alongside C."],
      answer: 2,
      feedback: ["One combined headcount misses the new roster’s missing second vote.", "C counts once in each roster. In the new roster, C is only one of three.", "A, B and C cover the old roster. Only C is in the new one, which needs two of three."],
      inspect: "Count old members and new members separately. C_old,new means both rosters are in force together. Each decision during this phase needs a majority of each.",
      explain: "C first proposes the joint roster. After majorities of both lists have accepted it, C can propose the final new-only roster. This second entry finishes the handover when the new majority commits it. The membership instructions travel in the same ordered log as ordinary writes.",
      task: "Finish the handover and check a write with only the new voters connected.",
      build: {
        prompt: "Which sequence preserves a deciding group throughout?",
        choices: ["Connect D, finish the joint entry, then commit the new roster.", "Remove A and B before either roster entry commits.", "Tell each member to pick whichever roster gives a win."],
        answer: 0,
        feedback: ["C and D supply a new majority. Once the handover finishes, C, D and E can confirm writes on their own.", "Removing voters before the joint decision leaves no agreed handover point.", "Separate choices could create two groups that never share a voter."]
      }
    },
    {
      id: 9,
      title: "Recover the booking desk",
      shortTitle: "The recovery exam",
      topic: "Full cluster challenge",
      opening: "A booking desk asked to reserve four places (X=4) and received success. At that instant A, B and C held the instruction. A broken link separates A and B from C, D and E. Then C stops. Another client asks A for X=7 and gets no reply. You’ll restore service and preserve the booking the desk already confirmed.",
      teach: [
        "In this final incident exam, combine everything you learned across Lessons 1–8: <strong>quorums</strong>, <strong>log freshness</strong>, and <strong>partition healing</strong>.",
        "First check which writes actually committed: <code>X=4</code> reached 3 nodes (A, B, C) and was confirmed to the client. Later, <code>X=7</code> only reached A and B (2 nodes)—it is uncommitted.",
        "On the right side of the cut, D and E alone only have 2 nodes and lack <code>X=4</code>. If you simply heal the partition first while A still leads, or let D/E run without C, you risk losing or stalling service. Instead, bring C back on its 3-node side first, elect C, prove new writes work with <code>Y=1</code>, and <em>then</em> heal the partition so A and B drop the uncommitted <code>X=7</code>!"
      ],
      worked: {
        title: "Worked Recovery Plan: Majority First, Heal Second",
        steps: [
          "Inspect all 5 logs: A and B have committed <code>X=4</code> plus uncommitted <code>X=7</code>. C (stopped) has committed <code>X=4</code>. D and E have empty logs.",
          "Restart C on the <code>[C, D, E]</code> side while keeping the partition in place.",
          "Elect C (its log has <code>X=4</code>, fresher than D and E), then write and commit probe <code>Y=1</code> across C, D, and E.",
          "Now heal the network (<code>lab.heal()</code>) and sync. A steps down, drops uncommitted <code>X=7</code>, and all 5 nodes converge on <code>{X: 4, Y: 1}</code>."
        ],
        result: "Confirmed booking X=4 survives everywhere, uncommitted X=7 is cleanly erased, and the healed cluster proves live writes with Y=1."
      },
      question: "Before any repair, which result can the desk rely on?",
      choices: ["X=7, because A wrote it after X=4.", "X=4 stays safe, but neither side can confirm a new booking.", "D and E can elect a leader and replace X=4."],
      answer: 1,
      feedback: ["A and B have only two copies of the later request. Its outcome is uncertain to the client.", "A’s side has two members. D and E also have two live members. The confirmed booking survives even while nobody can confirm a new one.", "D and E cannot win with just two votes. A candidate missing the confirmed instruction also cannot get C’s vote after C returns."],
      inspect: "Inspect all five logs before choosing a repair. Identify the machine on the larger side that both holds X=4 and can become its third voter.",
      explain: "The desk needs two separate results. The confirmed booking must survive. A new booking must be able to finish. An old leader label or a restarted process proves neither. Use the surviving copy on C, then test the new service with a separate field Y.",
      task: "Keep the cut while service resumes on C’s side. Confirm Y=1 there, heal the cut and check that every machine applies X=4 and Y=1.",
      build: {
        prompt: "Choose the recovery plan that passes both checks.",
        choices: ["Keep C down and ask D and E to confirm Y=1.", "Accept A’s pending X=7 as the desk’s last confirmed booking.", "Restart C, elect it with D and E, confirm Y=1, then reconnect all five."],
        answer: 2,
        feedback: ["Two reachable machines cannot confirm the probe. C’s surviving copy and vote are both useful here.", "The success receipt was for 4. A never collected a third acknowledgment for 7.", "C brings the confirmed prefix to the new majority. Its probe commits before the cut heals, then A and B replace the pending 7."]
      }
    }
  ] }, modules.scenarios = (() => {
    const { Raft } = modules["raft-engine"], AB_CDE = [["A", "B"], ["C", "D", "E"]], ABC_DE = [["A", "B", "C"], ["D", "E"]], newCluster = (options) => new Raft({ auto: !1, ...options }), frame = (label, run) => ({ label, run }), applied = (r, ids, key, value) => ids.every((id) => r.nodes[id].state[key] === value), winner = (r) => Object.values(r.nodes).find((n) => n.alive && n.role === "leader"), all = (r, key, value) => applied(r, r.ids, key, value);
    function settle(r) {
      const end = r.time + 200;
      for (; r.queue.length && r.time < end; ) r.step();
    }
    function select(r, type, from, to) {
      return r.queue.find((p) => p.type === type && p.from === from && p.to === to);
    }
    function deliver(r, type, from, to) {
      const packet = select(r, type, from, to);
      packet && r.deliver(packet.id);
    }
    function elect(r, id) {
      r.campaign(id), settle(r);
    }
    function write(r, id, key, value) {
      r.write(id, key, value), settle(r);
    }
    function broadcast(r, id) {
      r.broadcast(id), settle(r);
    }
    function baseline(leader = "A") {
      const r = newCluster();
      return elect(r, leader), write(r, leader, "X", 1), r;
    }
    function converge(r, leader) {
      r.setPartition(null), broadcast(r, leader);
    }
    function splitWrite() {
      return {
        engine: baseline(),
        steps: [
          frame("The client sends WRITE X=9 to A.", (r) => {
            r.write("A", "X", 9);
          }),
          frame("Cut the links before three machines store 9.", (r) => {
            r.setPartition(AB_CDE), settle(r);
          }),
          frame("C asks for votes. Only D and E can hear it.", (r) => {
            r.campaign("C");
          }),
          frame("Count the votes that reached C.", (r) => {
            settle(r);
          }),
          frame("A client sends WRITE X=6 to C.", (r) => {
            write(r, "C", "X", 6);
          }),
          frame("Reconnect both sides. C sends its history.", (r) => {
            r.setPartition(null), r.broadcast("C");
          }),
          frame("Deliver the replies and inspect slot 2.", (r) => {
            settle(r);
          })
        ],
        repairLabel: "Retry WRITE X=9 through C",
        repair(r) {
          write(r, "C", "X", 9);
        },
        verify: (r) => all(r, "X", 9) && r.nodes.C.lastApplied >= 3
      };
    }
    function splitVote() {
      const engine = newCluster({ seed: 7 });
      return engine.setAlive("E", !1), {
        engine,
        steps: [
          frame("A and B start the same election round.", (r) => {
            r.campaign("A"), r.campaign("B");
          }),
          frame("C hears A first. D hears B first.", (r) => {
            deliver(r, "RequestVote", "A", "C"), deliver(r, "RequestVote", "B", "D"), settle(r);
          }),
          frame("Advance to the first new timeout.", (r) => {
            r.auto = !0;
            const end = Math.min(...Object.values(r.nodes).filter((n) => n.alive).map((n) => n.deadline));
            for (; r.time < end; ) r.step();
          }),
          frame("Let the new vote requests and replies arrive.", (r) => {
            const end = r.time + 80;
            for (; !winner(r) && r.time < end; ) r.step();
            r.auto = !1, settle(r);
          })
        ],
        repairLabel: "Restart E and replicate a test write",
        repair(r) {
          r.setAlive("E", !0);
          const lead = winner(r);
          lead && write(r, lead.id, "X", 2);
        },
        verify: (r) => all(r, "X", 2) && Object.values(r.nodes).filter((n) => n.role === "leader").length === 1
      };
    }
    function staleLeader() {
      return {
        engine: baseline(),
        steps: [
          frame("Divide A and B from C, D and E.", (r) => {
            r.setPartition(AB_CDE);
          }),
          frame("C starts a new election without A.", (r) => {
            r.campaign("C");
          }),
          frame("Deliver the votes. Inspect both leader labels.", (r) => {
            settle(r);
          }),
          frame("A proposes X=5. C proposes X=8.", (r) => {
            r.write("A", "X", 5), r.write("C", "X", 8);
          }),
          frame("Find the side whose safe position advances.", (r) => {
            settle(r);
          })
        ],
        repairLabel: "Reconnect and deliver C’s announcement",
        repair(r) {
          converge(r, "C");
        },
        verify: (r) => all(r, "X", 8) && r.nodes.A.role === "follower" && r.nodes.A.term === r.nodes.C.term
      };
    }
    function conflictingLogs() {
      const engine = baseline();
      return engine.setPartition(AB_CDE), write(engine, "A", "X", 9), elect(engine, "C"), write(engine, "C", "X", 6), write(engine, "C", "Y", 3), elect(engine, "D"), engine.setPartition(null), engine.broadcast("D"), {
        engine,
        steps: [
          frame("Deliver D’s first probe to A.", (r) => {
            deliver(r, "AppendEntries", "D", "A");
          }),
          frame("Return A’s reply. Try the preceding slot.", (r) => {
            deliver(r, "AppendReply", "A", "D"), deliver(r, "AppendEntries", "D", "A");
          }),
          frame("Return the second reply and inspect D’s next request.", (r) => {
            deliver(r, "AppendReply", "A", "D");
          }),
          frame("Deliver the suffix after the shared slot.", (r) => {
            deliver(r, "AppendEntries", "D", "A");
          }),
          frame("Deliver the remaining packets.", (r) => {
            settle(r);
          })
        ],
        repairLabel: "Append a new instruction through D",
        repair(r) {
          write(r, "D", "Z", 4);
        },
        verify: (r) => all(r, "X", 6) && all(r, "Y", 3) && all(r, "Z", 4)
      };
    }
    function figureEight() {
      const engine = baseline("B");
      return elect(engine, "A"), engine.setPartition(AB_CDE), write(engine, "A", "X", 2), engine.setPartition(null), elect(engine, "E"), engine.setPartition([["A", "B", "C", "D"], ["E"]]), write(engine, "E", "X", 8), engine.setAlive("E", !1), engine.setPartition(ABC_DE), engine.campaign("A"), deliver(engine, "RequestVote", "A", "B"), deliver(engine, "VoteReply", "B", "A"), deliver(engine, "RequestVote", "A", "C"), deliver(engine, "VoteReply", "C", "A"), {
        engine,
        steps: [
          frame("C checks the previous slot named by A.", (r) => {
            deliver(r, "AppendEntries", "A", "C");
          }),
          frame("C rejects the match. A moves its next attempt back one slot.", (r) => {
            deliver(r, "AppendReply", "C", "A");
          }),
          frame("Store A’s older instruction on C.", (r) => {
            deliver(r, "AppendEntries", "A", "C");
          }),
          frame("Count acknowledgments in A’s current term.", (r) => {
            settle(r);
          })
        ],
        alternateLabel: "Crash A before it commits the new entry",
        alternate(r) {
          r.setAlive("A", !1), r.setAlive("E", !0), r.setPartition(null), elect(r, "E"), r.nodes.E.role !== "leader" && elect(r, "E"), write(r, "E", "Y", 5), r.setAlive("A", !0), broadcast(r, "E");
        },
        repairLabel: "Replicate a term-4 entry after X=2",
        repair(r) {
          write(r, "A", "Y", 4);
        },
        verify: (r) => applied(r, ["A", "B", "C"], "X", 2) && applied(r, ["A", "B", "C"], "Y", 4) && r.nodes.A.commitIndex >= 3
      };
    }
    function faultLab() {
      const engine = baseline();
      return engine.setPartition(ABC_DE), {
        engine,
        steps: [
          frame("Send X=6 through A.", (r) => {
            r.write("A", "X", 6);
          }),
          frame("Delay A’s packet to B and drop A’s packet to C.", (r) => {
            const b = select(r, "AppendEntries", "A", "B"), c = select(r, "AppendEntries", "A", "C");
            b && r.delay(b.id, 3), c && r.drop(c.id);
          }),
          frame("Advance one tick. Inspect the pending delivery.", (r) => {
            r.step();
          }),
          frame("Wait for B’s reply. Compare A’s safe position.", (r) => {
            settle(r);
          })
        ],
        repairLabel: "Retry replication with the cut in place",
        repair(r) {
          broadcast(r, "A");
        },
        verify: (r) => !r.connected("A", "D") && applied(r, ["A", "B", "C"], "X", 6)
      };
    }
    function snapshotLab() {
      const engine = baseline();
      return engine.setAlive("E", !1), write(engine, "A", "X", 7), write(engine, "A", "Y", 3), engine.compact("A"), write(engine, "A", "Z", 4), {
        engine,
        steps: [
          frame("Restart E with its old storage.", (r) => {
            r.setAlive("E", !0);
          }),
          frame("A checks how far E has fallen behind.", (r) => {
            r.broadcast("A");
          }),
          frame("Deliver the snapshot to E. Inspect the boundary.", (r) => {
            deliver(r, "InstallSnapshot", "A", "E");
          }),
          frame("Confirm the saved boundary and send the remaining slot.", (r) => {
            deliver(r, "SnapshotReply", "E", "A");
          }),
          frame("Apply the entries after the snapshot.", (r) => {
            settle(r);
          })
        ],
        repairLabel: "Append a fifth slot and verify E’s values",
        repair(r) {
          write(r, "A", "Z", 5);
        },
        verify: (r) => r.nodes.E.snapshot.index === 3 && applied(r, ["E"], "X", 7) && applied(r, ["E"], "Y", 3) && all(r, "Z", 5)
      };
    }
    function changeRoster() {
      const engine = newCluster({ members: ["A", "B", "C"] });
      return elect(engine, "C"), write(engine, "C", "X", 1), engine.setPartition(ABC_DE), {
        engine,
        steps: [
          frame("C adds the handover instruction to its log.", (r) => {
            r.beginJoint("C", ["C", "D", "E"]);
          }),
          frame("Let A and B store it. Count each roster separately.", (r) => {
            settle(r);
          }),
          frame("Ask C to finish the handover with D and E cut off.", (r) => r.finalizeJoint("C") === null ? "C keeps the joint roster. Its handover entry is still uncommitted." : "C appended the final roster.")
        ],
        repairLabel: "Connect D, finish the handover and test the new roster",
        repair(r) {
          r.setPartition([["A", "B", "C", "D"], ["E"]]), broadcast(r, "C"), r.finalizeJoint("C"), settle(r), r.setPartition(AB_CDE), write(r, "C", "Y", 8);
        },
        verify: (r) => !r.connected("A", "C") && ["C", "D", "E"].every((id) => {
          const n = r.nodes[id];
          return n.config.new === null && n.config.old.join("") === "CDE" && n.state.Y === 8;
        })
      };
    }
    function confirmedDuringFirstOutage(events) {
      const crossesCut = (group) => group.some((id) => "AB".includes(id)) && group.some((id) => "CDE".includes(id)), incident = events.findIndex((e) => e.kind === "network" && e.groups?.length === 2 && !e.groups.some(crossesCut));
      if (incident === -1) return !1;
      for (const e of events.slice(incident + 1)) {
        if (e.kind === "network" && "groups" in e && (!e.groups || e.groups.some(crossesCut))) return !1;
        if (e.kind === "commit" && ["C", "D", "E"].includes(e.to) && e.state.X === 4 && e.state.Y === 1) return !0;
      }
      return !1;
    }
    function bookingDesk() {
      const engine = newCluster();
      elect(engine, "A"), engine.setPartition(ABC_DE), write(engine, "A", "X", 4), engine.setPartition(null);
      const baselineEvents = engine.events.length;
      return {
        engine,
        steps: [
          frame("Cut the links between AB and CDE.", (r) => {
            r.setPartition(AB_CDE);
          }),
          frame("Stop C, leaving two live members on each side.", (r) => {
            r.setAlive("C", !1);
          }),
          frame("A accepts the later request for X=7.", (r) => {
            write(r, "A", "X", 7);
          }),
          frame("D requests votes. Inspect its supporters.", (r) => {
            elect(r, "D");
          })
        ],
        repairLabel: "Recover C, confirm Y=1, then heal",
        repair(r) {
          r.setAlive("C", !0), elect(r, "C"), r.nodes.C.role !== "leader" && elect(r, "C"), write(r, "C", "Y", 1), converge(r, "C");
        },
        verify(r) {
          return confirmedDuringFirstOutage(r.events.slice(baselineEvents)) && r.groups === null && all(r, "X", 4) && all(r, "Y", 1) && r.ids.every((id) => r.nodes[id].alive && !r.nodes[id].log.some((e) => e.command.key === "X" && e.command.value === 7));
        }
      };
    }
    const factories = [splitWrite, splitVote, staleLeader, conflictingLogs, figureEight, faultLab, snapshotLab, changeRoster, bookingDesk];
    function createScenario(id) {
      if (!Number.isInteger(id) || id < 1 || id > factories.length) throw new RangeError("Choose a lesson from 1 to 9.");
      return factories[id - 1]();
    }
    return { createScenario };
  })(), modules.topology = /* @__PURE__ */ (() => {
    const places = { A: [259, 98], B: [91, 66], C: [427, 63], D: [110, 205], E: [413, 204] }, colors = {
      leader: ["#e0ecd2", "#407954", "#28583c"],
      follower: ["#fbfcf2", "#c4d0bc", "#90a58c"],
      candidate: ["#fff0bd", "#dbb359", "#a4813c"],
      stopped: ["#e3e1d8", "#b4b2a8", "#8d9087"]
    }, escapeText = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    function machine(n, lessonId) {
      const [x, y] = places[n.id], role = n.alive ? n.role : "stopped", [top, front, side] = colors[role], width = 30, rise = 13, body = [6, 0].map((k) => `<g transform="translate(0 ${k})" stroke="#415746" stroke-width="1.4" stroke-linejoin="round">
    <path fill="${front}" d="m-${width} 0 30 13v10l-30-13z"/>
    <path fill="${side}" d="m0 13 30-13v10L0 23z"/>
    <path fill="${top}" d="m-30 0 30-${rise} 30 13-30 13z"/>
    <path d="m-22 6 9 4" stroke="#36553a" stroke-width="2.3"/><circle cx="-6" cy="14" r="1.3" fill="#f5f9d8" stroke="none"/>
    </g>`).join(""), pending = n.log.filter((e) => e.index > n.commitIndex).at(-1)?.command, state = typeof n.state.X > "u" ? "" : "X=" + JSON.stringify(n.state.X), pendingText = pending?.type === "set" ? " · " + pending.key + "=" + JSON.stringify(pending.value) + " pending" : "", joint = n.log.findLast((e) => e.command.type === "config" && e.command.config.new);
      let caption = pendingText ? state + pendingText : state;
      if (lessonId === 3 && (caption = "term " + n.term + (state ? " · " + state : "")), lessonId === 5) {
        const entry = n.log.find((e) => e.index === 2);
        caption = entry ? "slot 2 · term " + entry.term : "slot 2 empty";
      }
      return lessonId === 8 && (caption = n.config.new ? n.config.old.join("") + "+" + n.config.new.join("") + (joint?.index > n.commitIndex ? " pending" : " confirmed") : "voters " + n.config.old.join("")), caption = caption.slice(0, 32), `<g transform="translate(${x} ${y})"><title>Machine ${n.id}, ${role}, term ${n.term}</title>
    <ellipse cy="27" rx="34" ry="9" fill="#63785d" opacity=".14"/>${body}
    <rect x="-56" y="35" width="112" height="23" rx="4" fill="${role === "leader" ? "#265c3e" : "#fafbf3"}" stroke="#a9b8a4"/>
    <text text-anchor="middle" y="51" class="machine-name" fill="${role === "leader" ? "#fff" : "#25392c"}" font-size="14" font-family="monospace">${n.id} · ${role}</text>
    <text text-anchor="middle" y="73" class="machine-value" font-size="13" font-family="monospace" fill="#264834" paint-order="stroke" stroke="#eff2e8" stroke-width="3">${escapeText(caption)}</text></g>`;
    }
    function topology(engine, activity = [], reduced = !1, lessonId = 0) {
      const links = [];
      for (const [i, a] of engine.ids.entries())
        for (const b of engine.ids.slice(i + 1)) {
          const [x, y] = places[a], [u, v] = places[b], live = engine.connected(a, b) && engine.nodes[a].alive && engine.nodes[b].alive;
          links.push(`<path d="M${x} ${y + 12}L${u} ${v + 12}" fill="none" stroke="${live ? "#8c9e86" : "#b3a49a"}" stroke-width="${live ? 1.8 : 1.2}" ${live ? "" : 'stroke-dasharray="4 6"'} />`);
        }
      const traffic = activity.filter((p) => places[p.from] && places[p.to]).slice(-12).map((p, i) => {
        const [x, y] = places[p.from], [u, v] = places[p.to], vote = /Vote/.test(p.type), color = vote ? "#80581d" : "#236d83", pos = 0.29 + i % 4 * 0.12, mx = x + (u - x) * pos, my = y + 12 + (v - y) * pos, moving = reduced ? "" : `<animateMotion dur=".85s" path="M${x - mx} ${y + 12 - my}L${u - mx} ${v + 12 - my}" fill="freeze"/><animate attributeName="opacity" values="1;1;0" dur=".85s" fill="freeze"/>`;
        return `<circle cx="${mx}" cy="${my}" r="4.3" fill="${color}" stroke="#fff" stroke-width="1.4"><title>${escapeText(p.type)} ${p.from} to ${p.to}</title>${moving}</circle>`;
      });
      return `<title>Cluster topology</title><desc>${Object.values(engine.nodes).map((n) => n.id + " " + (n.alive ? n.role : "stopped")).join(", ")}. ${engine.groups ? "Separate groups: " + engine.groups.map((g) => g.join(", ")).join(" and ") : "All network links connected."}</desc>${links.join("")}${traffic.join("")}${Object.values(engine.nodes).map((n) => machine(n, lessonId)).join("")}`;
    }
    return { escapeText, topology };
  })(), modules.rules = (() => {
    const rules = [
      {
        name: "canConfirmWrite",
        signature: "slot, commitIndex, lastApplied, requestedId, appliedId",
        prompt: "The client gave its request a unique ID. Its write of 9 and C’s write of 6 can occupy the same slot at different times. commitIndex is the last safe slot. lastApplied is the last slot this machine has used. Return true when both numbers reach the requested slot and the ID applied there matches the waiting client’s ID.",
        starter: `// Compare the slot with both marks and check the request IDs.
return false;`,
        cases: [
          { args: [2, 1, 1, "save9", null], expected: !1, why: "A local slot beyond the commit mark is still pending." },
          { args: [2, 2, 1, "save9", null], expected: !1, why: "The machine still has to apply the write before replying." },
          { args: [2, 2, 2, "save9", "save6"], expected: !1, why: "The slot now holds the other request." },
          { args: [2, 2, 2, "save6", "save6"], expected: !0, why: "The applied request matches this client." },
          { args: [2, 5, 4, "save6", "save6"], expected: !0, why: "A later mark still covers an earlier slot." }
        ]
      },
      {
        name: "electionDeadline",
        signature: "now, draw",
        prompt: "Give each machine its own chance to go first. Return the next tick at which it can ask for votes. Wait 8 whole ticks plus 0 through 8 extra ticks. Split draw, a value from 0 up to but excluding 1, into nine equal bands. The first band adds zero.",
        starter: `// Math.floor rounds a number down to a whole tick.
return now + 8;`,
        cases: [
          { args: [10, 0], expected: 18, why: "The shortest wait adds eight ticks." },
          { args: [0, 0.49], expected: 12, why: "The fifth band adds four extra ticks." },
          { args: [20, 0.5], expected: 32, why: "The deadline includes the starting tick." },
          { args: [3, 0.999], expected: 19, why: "The ninth band adds eight extra ticks." }
        ]
      },
      {
        name: "hasMajority",
        signature: "voters, replies",
        prompt: "Return true if more than half the listed voters replied. A repeated reply from one machine counts once. A reply from a machine outside the voting list contributes nothing.",
        starter: `// Try voters.filter(id => replies.includes(id)).
return false;`,
        cases: [
          { args: [["A", "B", "C", "D", "E"], ["A", "B", "B", "Z"]], expected: !1, why: "Only two distinct voters replied." },
          { args: [["A", "B", "C", "D"], ["A", "B"]], expected: !1, why: "Exactly half cannot win." },
          { args: [["A", "B", "C", "D"], ["A", "B", "D"]], expected: !0, why: "Three of four is a majority." },
          { args: [["X"], ["X"]], expected: !0, why: "One of one is a majority." }
        ]
      },
      {
        name: "matchesPrevious",
        signature: "terms, prevLogIndex, prevLogTerm",
        prompt: "The receiver keeps the term of each slot in terms. Slot zero is a permanent starting mark with term zero. Before accepting a batch, return true if the sender names a slot that exists with the same term.",
        starter: `// terms[i] reads the term at slot i.
return true;`,
        cases: [
          { args: [[0, 1, 3], 2, 3], expected: !0, why: "Slot 2 exists with term 3." },
          { args: [[0, 1, 3], 2, 2], expected: !1, why: "The slot exists but its term differs." },
          { args: [[0, 1], 2, 2], expected: !1, why: "A short log lacks the required slot." },
          { args: [[0], 0, 0], expected: !0, why: "The empty log can accept its first batch." }
        ]
      },
      {
        name: "advanceCommit",
        signature: "entries, knownCommit, leaderTerm",
        prompt: "Each entry gives its slot index, term and a Boolean named majority that says whether enough machines have confirmed it. Return the highest slot the leader can now mark committed. Keep the existing mark if no later current-term entry qualifies.",
        starter: `// Read each entry’s term, majority and index.
return knownCommit;`,
        cases: [
          { args: [[{ index: 2, term: 1, majority: !0 }], 1, 3], expected: 1, why: "Counting copies of an earlier-term entry alone cannot advance the mark." },
          { args: [[{ index: 2, term: 1, majority: !0 }, { index: 3, term: 3, majority: !0 }], 1, 3], expected: 3, why: "A current-term majority commits its whole prefix." },
          { args: [[{ index: 3, term: 3, majority: !1 }], 2, 3], expected: 2, why: "A minority cannot advance the mark." },
          { args: [[{ index: 1, term: 1, majority: !0 }], 4, 3], expected: 4, why: "The mark can never move backward." }
        ]
      },
      {
        name: "routePacket",
        signature: "now, due, linkUp, receiverAlive, discard",
        prompt: 'Build the decision for one message. Return "drop" if its link is cut, its receiver is stopped or the loss switch says discard. Otherwise return "wait" before the due tick and "deliver" once the due tick arrives.',
        starter: `// Test reachability and loss before checking the clock.
return "wait";`,
        cases: [
          { args: [2, 5, !1, !0, !1], expected: "drop", why: "Cutting the link discards even a delayed packet." },
          { args: [5, 5, !0, !1, !1], expected: "drop", why: "A stopped receiver cannot process the packet." },
          { args: [8, 4, !0, !0, !0], expected: "drop", why: "The loss switch drops even a due packet." },
          { args: [2, 5, !0, !0, !1], expected: "wait", why: "The packet is in flight for three more ticks." },
          { args: [5, 5, !0, !0, !1], expected: "deliver", why: "A healthy link delivers at its due tick." }
        ]
      },
      {
        name: "snapshotAction",
        signature: "applied, boundary, boundaryTerm, localTerm",
        prompt: 'A snapshot describes state through slot boundary. localTerm is the term already at that slot, or null if it is missing. Return "ignore" when the snapshot covers only applied work. For a newer snapshot return "keep suffix" on a matching boundary term or "discard suffix" otherwise.',
        starter: `// Decide whether to install before checking the boundary.
return "ignore";`,
        cases: [
          { args: [8, 6, 3, 3], expected: "ignore", why: "Going backward would discard newer applied state." },
          { args: [5, 5, 2, 2], expected: "ignore", why: "A repeated snapshot would add nothing." },
          { args: [1, 5, 2, 2], expected: "keep suffix", why: "A matching boundary makes the later log usable." },
          { args: [1, 5, 2, 4], expected: "discard suffix", why: "A different boundary term makes the suffix incompatible." },
          { args: [1, 5, 2, null], expected: "discard suffix", why: "An absent boundary cannot anchor a local suffix." }
        ]
      },
      {
        name: "jointMajority",
        signature: "oldVoters, newVoters, replies",
        prompt: "Return true only if the replies contain a majority of each voting list. A machine on both lists contributes to each. Count its reply once per list, even after a retry. The voting lists themselves contain distinct names.",
        starter: `// Define a majority check, then apply it to each list.
return false;`,
        cases: [
          { args: [["A", "B", "C"], ["C", "D", "E"], ["A", "B", "D"]], expected: !1, why: "Only D answered from the new list." },
          { args: [["A", "B", "C"], ["C", "D", "E"], ["B", "D", "E"]], expected: !1, why: "Only B answered from the old list." },
          { args: [["A", "B", "C"], ["C", "D", "E"], ["A", "C", "D"]], expected: !0, why: "A and C form one majority, C and D form the other." },
          { args: [["A", "B", "C"], ["C", "D", "E"], ["A", "C", "C"]], expected: !1, why: "A duplicate from C cannot stand in for another new voter." }
        ]
      },
      {
        name: "repairVerified",
        signature: "events, finalValues",
        prompt: 'A recovery drill requires the new write to commit across the working side before the cut heals. events lists "commit Y=1", "heal" and other observations in time order. finalValues gives one {X,Y} record per machine. Return true only for the required order and five final copies of X=4, Y=1.',
        starter: `// Find the first matching events. indexOf returns -1 if absent.
return false;`,
        cases: [
          { args: [["restart", "commit Y=1", "heal"], Array.from({ length: 5 }, () => ({ X: 4, Y: 1 }))], expected: !0, why: "Service resumed during the cut, then every copy converged." },
          { args: [["heal", "commit Y=1"], Array.from({ length: 5 }, () => ({ X: 4, Y: 1 }))], expected: !1, why: "Healing first misses the required availability test." },
          { args: [["commit Y=1", "heal"], [{ X: 4, Y: 1 }]], expected: !1, why: "One good machine cannot establish five-way convergence." },
          { args: [["restart", "heal"], Array.from({ length: 5 }, () => ({ X: 4, Y: 1 }))], expected: !1, why: "The trace must contain a commit before healing." },
          { args: [["commit Y=1", "heal"], [...Array.from({ length: 4 }, () => ({ X: 4, Y: 1 })), { X: 7, Y: 1 }]], expected: !1, why: "The fifth machine still has the unconfirmed booking." }
        ]
      }
    ];
    async function checkRule(rule, body) {
      let worker, url, channel, timeout;
      try {
        return url = "rule-worker.js", worker = new Worker(url), channel = new MessageChannel(), await new Promise((resolve) => {
          let index = 0;
          timeout = setTimeout(() => resolve({ passed: !1, report: "Execution timed out. Check that each loop stops." }), 1500), worker.onerror = (event) => {
            event.preventDefault(), resolve({ passed: !1, report: "The rule could not run. " + (event.message || "Check the browser’s worker permissions.") });
          }, channel.port1.onmessage = ({ data }) => {
            const c = rule.cases[index];
            if (data.error) {
              resolve({ passed: !1, report: "Case " + (index + 1) + " could not run. " + data.error });
              return;
            }
            if (!Object.is(c.expected, data.value)) {
              resolve({ passed: !1, report: "Case " + (index + 1) + " with " + JSON.stringify(c.args) + " expected " + JSON.stringify(c.expected) + " and got " + JSON.stringify(data.value) + ". " + c.why });
              return;
            }
            ++index === rule.cases.length && resolve({ passed: !0, report: "Passed all " + index + " cases for " + rule.name + "." });
          }, worker.postMessage({ signature: rule.signature, body, inputs: rule.cases.map((c) => c.args) }, [channel.port2]);
        });
      } catch (error) {
        return { passed: !1, report: "The browser could not start the rule runner. " + error.message };
      } finally {
        clearTimeout(timeout), channel?.port1.close(), worker?.terminate();
      }
    }
    return { rules, checkRule };
  })(), modules.experiment = (() => {
    const { Raft } = modules["raft-engine"];
    function execute(r, name, args) {
      const node = (id) => {
        if (!r.ids.includes(id)) throw Error("Choose a machine A through E.");
        return id;
      };
      switch (name) {
        case "split":
          return r.setPartition(args[0].map((group) => [...group]));
        case "heal":
          return r.setPartition(null);
        case "power":
          return r.setAlive(node(args[0]), args[1]);
        case "campaign":
          return r.campaign(node(args[0]));
        case "write":
          return r.write(node(args[0]), String(args[1]), args[2]);
        case "send":
          return r.broadcast(node(args[0]));
        case "drop":
          return r.drop(args[0]);
        case "delay":
          return r.delay(args[0], args[1]);
        case "faults":
          return r.setFaults({ dropRate: args[0], delay: args[1] });
        case "compact":
          return r.compact(node(args[0]), args[1]);
        case "joint":
          return r.beginJoint(node(args[0]), args[1]);
        case "finalize":
          return r.finalizeJoint(node(args[0]));
        case "ticks": {
          const count = args[0] ?? 1;
          if (!Number.isInteger(count) || count < 1 || count > 100) throw Error("Run 1 to 100 ticks at a time.");
          r.auto = !0;
          for (let i = 0; i < count; i++) r.step();
          return;
        }
        case "settle": {
          const auto = r.auto;
          r.auto = !1;
          for (let i = 0; i < 160 && r.queue.length; i++) r.step();
          if (r.auto = auto, r.queue.length) throw Error("Delivery exceeded 160 ticks.");
          return;
        }
        default:
          throw Error("Unknown command " + name);
      }
    }
    async function runExperiment(engine, source) {
      const url = "experiment-worker.js", worker = new Worker(url);
      try {
        const ops = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(Error("Program stopped after three seconds. Check your loop.")), 3e3);
          worker.onmessage = ({ data }) => {
            clearTimeout(timeout), data.error ? reject(Error(data.error)) : resolve(data.ops);
          }, worker.onerror = (event) => {
            clearTimeout(timeout), reject(Error(event.message));
          }, worker.postMessage({ state: engine, source });
        }), result = Object.assign(new Raft(), structuredClone(engine));
        for (const [name, args] of ops) execute(result, name, args);
        return { result, count: ops.length };
      } finally {
        worker.terminate();
      }
    }
    return { runExperiment, commands: `lab.node("A")                    // read a copy of a machine
lab.packets()                    // inspect messages in flight
lab.split(["AB", "CDE"])          // separate two groups
lab.heal()                       // restore all links
lab.power("C", false)            // stop C; true restarts it
lab.campaign("C")                // ask other machines for votes
lab.write("C", "X", 9)           // propose a write on C
lab.send("C")                    // leader sends its log
lab.drop(id) / lab.delay(id, 3)   // discard or hold one packet
lab.faults(0.25, 2)              // loss probability, extra ticks
lab.ticks(8)                     // advance time with timers on
lab.settle()                     // deliver queued traffic
lab.compact("A", 2)              // save applied state at slot 2
lab.joint("A", ["C","D","E"])     // propose a new voting group
lab.finalize("A")                // propose the final group` };
  })(), modules["3d-stage"] = (() => {
    const TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
    function mat4Multiply(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
        o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3, o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3, o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3, o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return o;
    }
    function mat4Perspective(fovRad, aspect, near, far) {
      const f = 1 / Math.tan(fovRad / 2), nf = 1 / (near - far), o = new Float32Array(16);
      return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
    }
    function mat4LookAt(eye, target) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      const zl = Math.hypot(zx, zy, zz) || 1;
      zx /= zl, zy /= zl, zz /= zl;
      let xx = zz, xy = 0, xz = -zx;
      const xl = Math.hypot(xx, xy, xz) || 1;
      xx /= xl, xz /= xl;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, o = new Float32Array(16);
      return o[0] = xx, o[4] = xy, o[8] = xz, o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
    }
    function mat4TRS(pos, rot, scale) {
      const [tx, ty, tz] = pos, [rx, ry, rz] = rot, [sx, sy, sz] = scale, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
      return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = tx, o[13] = ty, o[14] = tz, o[15] = 1, o;
    }
    function projectPoint(vp, p, w, h) {
      const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      if (pw <= 0.05) return { sx: 0, sy: 0, z: -1, visible: !1 };
      const nx = x / pw, ny = y / pw;
      return { sx: (nx * 0.5 + 0.5) * w, sy: (1 - (ny * 0.5 + 0.5)) * h, z: z / pw, visible: nx >= -1.35 && nx <= 1.35 && ny >= -1.35 && ny <= 1.35 };
    }
    function buildBox() {
      const faces = [
        [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
        [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
        [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
        [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
        [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
        [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
      ], tri = [];
      for (const [n, a, b, c, d] of faces) for (const v of [a, b, c, a, c, d]) tri.push(...v, ...n);
      return new Float32Array(tri);
    }
    function buildSphere(latBands = 12, lonBands = 18) {
      const pts = [];
      for (let lat = 0; lat <= latBands; lat++) {
        const t = lat * Math.PI / latBands, st = Math.sin(t), ct = Math.cos(t);
        for (let lon = 0; lon <= lonBands; lon++) {
          const p = lon * TAU / lonBands, x = Math.cos(p) * st, y = ct, z = Math.sin(p) * st;
          pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
        }
      }
      const v = [], s = lonBands + 1;
      for (let lat = 0; lat < latBands; lat++)
        for (let lon = 0; lon < lonBands; lon++) {
          const a = pts[lat * s + lon], b = pts[(lat + 1) * s + lon], c = pts[(lat + 1) * s + lon + 1], d = pts[lat * s + lon + 1];
          v.push(...a, ...b, ...c, ...a, ...c, ...d);
        }
      return new Float32Array(v);
    }
    function buildCyl(segs = 18) {
      const v = [];
      for (let i = 0; i < segs; i++) {
        const a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
        v.push(
          x0 * 0.5,
          -0.5,
          z0 * 0.5,
          x0,
          0,
          z0,
          x1 * 0.5,
          -0.5,
          z1 * 0.5,
          x1,
          0,
          z1,
          x1 * 0.5,
          0.5,
          z1 * 0.5,
          x1,
          0,
          z1,
          x0 * 0.5,
          -0.5,
          z0 * 0.5,
          x0,
          0,
          z0,
          x1 * 0.5,
          0.5,
          z1 * 0.5,
          x1,
          0,
          z1,
          x0 * 0.5,
          0.5,
          z0 * 0.5,
          x0,
          0,
          z0
        ), v.push(0, 0.5, 0, 0, 1, 0, x1 * 0.5, 0.5, z1 * 0.5, 0, 1, 0, x0 * 0.5, 0.5, z0 * 0.5, 0, 1, 0);
      }
      return new Float32Array(v);
    }
    function buildTorus(majorR = 0.5, tubeR = 0.04, segs = 36, tSegs = 8) {
      const v = [], pt = (u, w) => {
        const cu = Math.cos(u), su = Math.sin(u), cw = Math.cos(w), sw = Math.sin(w), r = majorR + tubeR * cw;
        return [r * cu, tubeR * sw, r * su, cw * cu, sw, cw * su];
      };
      for (let i = 0; i < segs; i++) {
        const u0 = i / segs * TAU, u1 = (i + 1) / segs * TAU;
        for (let j = 0; j < tSegs; j++) {
          const w0 = j / tSegs * TAU, w1 = (j + 1) / tSegs * TAU, a = pt(u0, w0), b = pt(u1, w0), c = pt(u1, w1), d = pt(u0, w1);
          v.push(...a, ...b, ...c, ...a, ...c, ...d);
        }
      }
      return new Float32Array(v);
    }
    const VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWP = wp.xyz;
  vWN = mat3(uModel) * aNorm;
  gl_Position = uVP * wp;
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform vec3 uEmissive;
uniform vec3 uEye;
uniform float uUnlit;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  if (uUnlit > 0.5) { gl_FragColor = vec4(uColor.rgb + uEmissive, uColor.a); return; }
  vec3 N = normalize(vWN);
  vec3 V = normalize(uEye - vWP);
  vec3 L = normalize(vec3(5.0, 9.0, 6.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 32.0) * 0.6;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.45;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`, PAL = {
      teal: [0.05, 0.58, 0.53],
      cyan: [0.13, 0.83, 0.93],
      amber: [0.92, 0.58, 0.06],
      crimson: [0.88, 0.17, 0.18],
      emerald: [0.06, 0.72, 0.51],
      cobalt: [0.23, 0.51, 0.96],
      slate: [0.24, 0.31, 0.42],
      deck: [0.11, 0.16, 0.25]
    }, NODE_POS = {
      A: [-1.85, -0.5, -1.1],
      B: [-1.55, -0.5, 1.25],
      C: [1.45, -0.5, 1.35],
      D: [2.15, -0.5, -0.25],
      E: [1.25, -0.5, -1.55]
    };
    function mountRaft3dStage(hostEl, initialOpts = {}) {
      const wrap = document.createElement("div");
      wrap.className = "raft-3d-wrap";
      const viewport = document.createElement("div");
      viewport.className = "raft-3d-viewport";
      const glCanvas = document.createElement("canvas");
      glCanvas.className = "raft-3d-gl", glCanvas.setAttribute("aria-label", "Interactive 3D 5-Node Raft Cluster and Network Partition Stage");
      const hudCanvas = document.createElement("canvas");
      hudCanvas.className = "raft-3d-hud", hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
      const bar = document.createElement("div");
      bar.className = "raft-3d-bar";
      const presets = [
        ["iso", "Isometric 3D"],
        ["top", "Top-Down"],
        ["close", "Close-Up"]
      ];
      let cam = { yaw: 0.48, pitch: 0.58, dist: 8.8, target: [0, 0.25, 0] }, goal = { ...cam, target: [...cam.target] };
      for (const [key, label] of presets) {
        const b = document.createElement("button");
        b.type = "button", b.className = "raft-3d-btn", b.textContent = label, b.addEventListener("click", () => {
          key === "top" ? goal = { yaw: 0, pitch: 1.36, dist: 8.6, target: [0, 0.1, 0] } : key === "close" ? goal = { yaw: -0.62, pitch: 0.36, dist: 6.2, target: [-0.8, 0.3, 0] } : goal = { yaw: 0.48, pitch: 0.58, dist: 8.8, target: [0, 0.25, 0] };
        }), bar.append(b);
      }
      const wallBtn = document.createElement("button");
      wallBtn.type = "button", wallBtn.className = "raft-3d-btn raft-3d-wall-btn", wallBtn.textContent = "Toggle Partition Wall", wallBtn.addEventListener("click", () => {
        state.demoMode = !0, state.demoPartition = !state.demoPartition, wallBtn.textContent = state.demoPartition ? "Heal & Roll Back Term 2" : "Drop Partition Wall";
      }), bar.append(wallBtn);
      const hint = document.createElement("span");
      hint.className = "raft-3d-hint", hint.textContent = "Drag orbit · Scroll zoom", bar.append(hint), wrap.append(viewport, bar), hostEl.append(wrap);
      const gl = glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }) || glCanvas.getContext("experimental-webgl", { antialias: !0, alpha: !1 }), hctx = hudCanvas.getContext("2d");
      let prog = null, loc = {}, meshes = {};
      if (gl) {
        const compile = (type, src) => {
          const s = gl.createShader(type);
          return gl.shaderSource(s, src), gl.compileShader(s), s;
        };
        prog = gl.createProgram(), gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog), loc = {
          aPos: gl.getAttribLocation(prog, "aPos"),
          aNorm: gl.getAttribLocation(prog, "aNorm"),
          uModel: gl.getUniformLocation(prog, "uModel"),
          uVP: gl.getUniformLocation(prog, "uVP"),
          uColor: gl.getUniformLocation(prog, "uColor"),
          uEmissive: gl.getUniformLocation(prog, "uEmissive"),
          uEye: gl.getUniformLocation(prog, "uEye"),
          uUnlit: gl.getUniformLocation(prog, "uUnlit")
        };
        const mk = (arr) => {
          const buf = gl.createBuffer();
          return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
        };
        meshes = { box: mk(buildBox()), sphere: mk(buildSphere()), cyl: mk(buildCyl()), torus: mk(buildTorus()) }, gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND);
      }
      let dragging = !1, lx = 0, ly = 0;
      glCanvas.addEventListener("pointerdown", (ev) => {
        dragging = !0, lx = ev.clientX, ly = ev.clientY, glCanvas.setPointerCapture(ev.pointerId);
      }), glCanvas.addEventListener("pointermove", (ev) => {
        dragging && (goal.yaw -= (ev.clientX - lx) * 85e-4, goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 7e-3, 0.12, 1.46), lx = ev.clientX, ly = ev.clientY);
      });
      const end = () => {
        dragging = !1;
      };
      glCanvas.addEventListener("pointerup", end), glCanvas.addEventListener("pointercancel", end), glCanvas.addEventListener("wheel", (ev) => {
        ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, 4.5, 14);
      }, { passive: !1 });
      let state = {
        nodes: null,
        groups: null,
        queue: [],
        demoMode: !0,
        demoPartition: !0,
        ...initialOpts
      }, raf = 0;
      const render = (now) => {
        const t = now * 1e-3, rect = viewport.getBoundingClientRect(), w = Math.max(260, Math.round(rect.width || 560)), h = Math.max(220, Math.round(rect.height || 300)), dpr = Math.min(2, window.devicePixelRatio || 1);
        (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr)), cam.yaw = lerp(cam.yaw, goal.yaw, 0.1), cam.pitch = lerp(cam.pitch, goal.pitch, 0.1), cam.dist = lerp(cam.dist, goal.dist, 0.1);
        const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), eye = [
          cam.target[0] + cam.dist * cp * Math.sin(cam.yaw),
          cam.target[1] + cam.dist * sp,
          cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)
        ], vp = mat4Multiply(mat4Perspective(42 * Math.PI / 180, w / h, 0.1, 60), mat4LookAt(eye, cam.target)), draws = [], labels = [], box = (pos, scale, color, opts = {}) => draws.push({ mesh: "box", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts }), sphere = (pos, r, color, opts = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...opts }), cyl = (pos, scale, color, opts = {}) => draws.push({ mesh: "cyl", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts }), torus = (pos, scale, color, opts = {}) => draws.push({ mesh: "torus", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts }), beam = (a, b, r, color, opts = {}) => {
          const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1, rx = Math.acos(clamp(dy / len, -1, 1)), ry = Math.atan2(dx / len, dz / len);
          draws.push({ mesh: "cyl", pos: [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5], rot: [rx, ry, 0], scale: [r * 2, len, r * 2], color, ...opts });
        };
        cyl([0, -1.35, 0], [6.6, 0.16, 6.6], [...PAL.deck, 1]), torus([0, -1.26, 0], [6.55, 0.45, 6.55], [...PAL.cyan, 0.25], { unlit: !0, additive: !0 });
        const pulse = 0.5 + 0.5 * Math.sin(t * 4), ids = ["A", "B", "C", "D", "E"], partitioned = state.demoMode ? state.demoPartition : !!(state.groups && state.groups.length > 1);
        for (const id of ids) {
          const pos = NODE_POS[id], live = state.nodes?.[id], isLeft = id === "A" || id === "B";
          let role = "follower", alive = !0, term = 1, commitIdx = 1, logLen = 2, valStr = "X=1";
          if (state.demoMode)
            state.demoPartition ? (role = id === "A" || id === "C" ? "leader" : "follower", term = isLeft ? 1 : 2, commitIdx = isLeft ? 1 : 2, logLen = 2, valStr = isLeft ? "X=9?" : "X=6") : (role = id === "C" ? "leader" : "follower", term = 2, commitIdx = 2, logLen = 2, valStr = "X=6");
          else if (live) {
            role = live.role, alive = live.alive, term = live.term, commitIdx = live.commitIndex, logLen = live.log.length;
            const last = live.log.at(-1);
            valStr = last?.command?.type === "set" ? `${last.command.key}=${last.command.value}` : `X=${live.state?.X ?? 1}`;
          }
          const isLeader = alive && role === "leader", isStale = isLeader && isLeft && partitioned, pedCol = alive ? isStale ? PAL.amber : isLeader ? PAL.emerald : role === "candidate" ? PAL.amber : PAL.cobalt : PAL.slate;
          cyl(pos, [0.78, 0.36, 0.78], [...pedCol, 1], {
            emissive: isLeader ? [pedCol[0] * 0.28, pedCol[1] * 0.28, pedCol[2] * 0.28] : [0, 0, 0]
          });
          const shownBlocks = Math.max(1, Math.min(4, logLen));
          for (let b = 0; b < shownBlocks; b++) {
            const committed = b + 1 <= commitIdx || state.demoMode && b === 0, col = committed ? PAL.emerald : PAL.amber, em = committed ? [0.02, 0.18, 0.12] : [0.35 * pulse, 0.16, 0.02];
            box([pos[0], pos[1] + 0.36 + b * 0.28, pos[2]], [0.46, 0.24, 0.46], [...col, committed ? 1 : 0.92], { emissive: em });
          }
          const tag = alive ? isStale ? `${id} T${term} (${valStr} uncomm.)` : isLeader ? `${id} T${term} Leader (${valStr})` : `${id} T${term} (${valStr})` : `${id} (Down)`, border = alive ? isStale ? "#f59e0b" : isLeader ? "#10b981" : "#3b82f6" : "#64748b";
          labels.push({ p: [pos[0], pos[1] + 0.65 + shownBlocks * 0.28, pos[2]], text: tag, b: border });
        }
        const pPhase = t * 0.9 % 1, quorumLinks = [["C", "D"], ["C", "E"]];
        for (const [fId, tId] of quorumLinks) {
          const a = NODE_POS[fId], b = NODE_POS[tId];
          beam([a[0], 0.1, a[2]], [b[0], 0.1, b[2]], 0.025, [...PAL.emerald, 0.5]);
          const px = lerp(a[0], b[0], pPhase), pz = lerp(a[2], b[2], pPhase), py = 0.1 + Math.sin(pPhase * Math.PI) * 0.6;
          sphere([px, py, pz], 0.08, [...PAL.emerald, 1], { emissive: [0.08, 0.4, 0.2] });
        }
        if (partitioned) {
          box([-0.1, 0.38, 0], [0.12, 2.25, 4.4], [...PAL.crimson, 0.4], { additive: !0, emissive: [0.45, 0.04, 0.04] }), labels.push({ p: [-0.1, 1.95, 0], text: "PARTITION WALL (2 vs 3)", b: "#ef4444" });
          const bx = lerp(NODE_POS.B[0], -0.18, t * 1.1 % 1);
          sphere([bx, 0.35, 1.3], 0.08, [...PAL.amber, 1], { emissive: [0.45, 0.2, 0.02] });
        } else
          beam([NODE_POS.C[0], 0.1, NODE_POS.C[2]], [NODE_POS.B[0], 0.1, NODE_POS.B[2]], 0.028, [...PAL.teal, 0.72]), beam([NODE_POS.C[0], 0.1, NODE_POS.C[2]], [NODE_POS.A[0], 0.1, NODE_POS.A[2]], 0.028, [...PAL.teal, 0.55]), labels.push({ p: [0, 1.72, 0], text: "HEALED: Quorum Overwrites Uncommitted", b: "#10b981" });
        if (gl && prog) {
          gl.viewport(0, 0, glCanvas.width, glCanvas.height), gl.clearColor(0.047, 0.078, 0.141, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.uniform3fv(loc.uEye, new Float32Array(eye));
          const drawPass = (items, mask, add) => {
            gl.depthMask(mask), gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
            for (const d of items) {
              const m = meshes[d.mesh];
              gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.color[3] ?? 1);
              const em = d.emissive || [0, 0, 0];
              gl.uniform3f(loc.uEmissive, em[0], em[1], em[2]), gl.uniform1f(loc.uUnlit, d.unlit ? 1 : 0), gl.drawArrays(gl.TRIANGLES, 0, m.count);
            }
          };
          drawPass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), !0, !1), drawPass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), !1, !0), gl.depthMask(!0);
        }
        if (hctx) {
          hctx.save(), hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h);
          const compact = w < 460;
          hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace", hctx.textBaseline = "middle";
          const padX = compact ? 5 : 7, bh = compact ? 18 : 20, margin = 5, pts = labels.map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
            const tw = hctx.measureText(lb.text).width, bw = Math.min(w - 16, tw + padX * 2), ax = clamp(lb.pt.sx, 10, w - 10), ay = clamp(lb.pt.sy, 10, h - 10);
            return { ...lb, ax, ay, x: clamp(ax - bw / 2, 8, w - bw - 8), y: clamp(ay - bh / 2, 8, h - bh - 8), bw, bh };
          }).sort((a, b) => a.ay - b.ay || a.ax - b.ax), placed = [], overlaps = (r1, r2) => r1.x < r2.x + r2.bw + margin && r1.x + r1.bw + margin > r2.x && r1.y < r2.y + r2.bh + margin && r1.y + r1.bh + margin > r2.y;
          for (const boxItem of pts) {
            let bx = boxItem.x, by = boxItem.y;
            const cands = [[0, 0]];
            for (let s = 1; s <= 8; s++) {
              const dy = s * (bh + 5);
              if (cands.push([0, -dy], [0, dy]), s <= 4) {
                const dx = s * 30;
                cands.push([-dx, -dy * 0.5], [dx, -dy * 0.5], [-dx, dy * 0.5], [dx, dy * 0.5]);
              }
            }
            for (const [ox, oy] of cands) {
              const cx = clamp(boxItem.x + ox, 8, w - boxItem.bw - 8), cy = clamp(boxItem.y + oy, 8, h - boxItem.bh - 8), cand = { x: cx, y: cy, bw: boxItem.bw, bh: boxItem.bh };
              if (!placed.some((p) => overlaps(cand, p))) {
                bx = cx, by = cy;
                break;
              }
            }
            boxItem.x = bx, boxItem.y = by, placed.push(boxItem);
          }
          for (const lb of placed) {
            const cx = lb.x + lb.bw / 2, cy = lb.y + lb.bh / 2;
            Math.hypot(cx - lb.ax, cy - lb.ay) > 12 && (hctx.strokeStyle = lb.b, hctx.lineWidth = 1.2, hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, cy), hctx.stroke(), hctx.fillStyle = lb.b, hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = "#0f172a", hctx.strokeStyle = lb.b, hctx.lineWidth = 1.25, hctx.beginPath(), hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 5), hctx.fill(), hctx.stroke(), hctx.fillStyle = "#f8fafc", hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
          }
          hctx.restore();
        }
        raf = requestAnimationFrame(render);
      };
      return raf = requestAnimationFrame(render), {
        update(next) {
          if (state = { ...state, ...next }, state.demoMode === !1) {
            const p = !!(state.groups && state.groups.length > 1);
            wallBtn.textContent = p ? "Preview Heal (Demo)" : "Preview Partition (Demo)";
          }
        },
        destroy() {
          raf && cancelAnimationFrame(raf);
        }
      };
    }
    return { mountRaft3dStage };
  })(), modules.app = (() => {
    const { startHere, lessons } = modules.lessons, { createScenario } = modules.scenarios, { topology, escapeText: esc } = modules.topology, { commands, runExperiment } = modules.experiment, { rules, checkRule } = modules.rules, { mountRaft3dStage } = modules["3d-stage"], $ = (id) => document.getElementById(id), put = (id, value) => {
      $(id).textContent = value;
    }, num = (n) => String(n).padStart(2, "0"), svgNS = "http://www.w3.org/2000/svg";
    function el(tag, attrs = {}, children = []) {
      const n = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs))
        k === "html" ? n.innerHTML = v : k === "text" ? n.textContent = v : n.setAttribute(k, v);
      for (const c of children) n.append(c);
      return n;
    }
    function svgEl(tag, attrs = {}, text) {
      const n = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      return text !== void 0 && (n.textContent = text), n;
    }
    const storageKey = "free-to-learn.raft-lab.v1";
    let book = [], storageIssue = "";
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== null && (book = JSON.parse(raw), !Array.isArray(book)))
        throw Error("Invalid notebook");
    } catch {
      book = [], storageIssue = "Previous browser storage is unavailable. This session can still be exported.";
    }
    let lesson = null, scenario, engine, index = 0, selected = null, manual = !1, playing = 0, activeNode = "A", traceDone = !1, loaded = 0, alternate = !1, tab = "state", busy = !1;
    const stageHost = document.createElement("div");
    document.querySelector(".panel.topology .canvas-wrap").before(stageHost);
    const stage3d = mountRaft3dStage(stageHost, { demoMode: !0, demoPartition: !0 });
    function keep(kind, data) {
      if (book.push({ lesson: lesson.id, kind, when: (/* @__PURE__ */ new Date()).toISOString(), ...data }), !storageIssue)
        try {
          localStorage.setItem(storageKey, JSON.stringify(book));
        } catch {
          storageIssue = "Storage is full or unavailable. Export this session before closing.";
        }
      notebook();
    }
    function notebook() {
      const done = new Set(book.filter((x) => x.kind === "verified").map((x) => x.lesson));
      $("progress").value = done.size, put("progress-count", done.size + " / 9"), $("entries").innerHTML = book.slice().reverse().map((x) => "<li>Lesson " + esc(x.lesson) + " · " + esc(x.kind) + " — " + esc(x.summary ?? x.choice ?? x.result ?? "saved") + "</li>").join("") || "<li>Your first prediction will appear here.</li>", $("storage-note").textContent = storageIssue;
    }
    function download(name, blob) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob), a.download = name, document.body.append(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
    }
    function choices(target2, options, picked, callback) {
      const container = $(target2);
      container.replaceChildren(), options.forEach((text, i) => {
        const btn = document.createElement("button");
        btn.type = "button", btn.className = "choice", btn.setAttribute("aria-pressed", String(i === picked)), btn.innerHTML = '<span aria-hidden="true">' + String.fromCharCode(65 + i) + "</span><span>" + esc(text) + "</span>", btn.onclick = () => callback(i), container.append(btn);
      });
    }
    function renderNav(active) {
      const startLink = '<a class="nav-link" href="#start-here" ' + (active === 0 ? 'aria-current="page"' : "") + '><span class="course-no">00</span>' + esc(startHere.navLabel) + "</a>", lessonLinks = lessons.map((l) => '<a class="nav-link" href="#lesson-' + l.id + '" ' + (active === l.id ? 'aria-current="page"' : "") + '><span class="course-no">' + num(l.id) + "</span>" + esc(l.shortTitle) + "</a>").join("");
      $("lessons").innerHTML = startLink + lessonLinks;
    }
    function paintWorkedDiagram(id) {
      const pic = $("worked-svg");
      pic.replaceChildren(), id === 1 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Partition [A, B] vs [C, D, E]"),
        svgEl("rect", { x: 18, y: 40, width: 240, height: 74, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c", "stroke-width": 1.5 }),
        svgEl("text", { x: 138, y: 65, "text-anchor": "middle", class: "lbl bad" }, "A, B (2 of 5) · X=9"),
        svgEl("text", { x: 138, y: 92, "text-anchor": "middle", class: "lbl muted" }, "No quorum · Uncommitted"),
        svgEl("line", { x1: 286, y1: 34, x2: 286, y2: 122, stroke: "#8a1c1c", "stroke-width": 2.5, "stroke-dasharray": "5 4" }),
        svgEl("rect", { x: 314, y: 40, width: 308, height: 74, rx: 6, fill: "#eef6ef", stroke: "#165c43", "stroke-width": 1.5 }),
        svgEl("text", { x: 468, y: 65, "text-anchor": "middle", class: "lbl ok" }, "C, D, E (3 of 5) · Term 2 · X=6"),
        svgEl("text", { x: 468, y: 92, "text-anchor": "middle", class: "lbl ok" }, "Quorum reached · Committed!"),
        svgEl("text", { x: 18, y: 142, class: "lbl muted" }, "When links heal, A sees Term 2 > Term 1 and overwrites X=9 with X=6.")
      ) : id === 2 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Randomized Election Timers Break a 2–2 Tie"),
        svgEl("rect", { x: 18, y: 40, width: 250, height: 66, rx: 6, fill: "#fef3c7", stroke: "#b45309" }),
        svgEl("text", { x: 143, y: 65, "text-anchor": "middle", class: "lbl" }, "Term 1: A (2 votes) vs B (2 votes)"),
        svgEl("text", { x: 143, y: 89, "text-anchor": "middle", class: "lbl muted" }, "Stuck — neither has 3 votes"),
        svgEl("line", { x1: 268, y1: 73, x2: 312, y2: 73, stroke: "#165c43", "stroke-width": 2 }),
        svgEl("rect", { x: 314, y: 40, width: 308, height: 66, rx: 6, fill: "#eef6ef", stroke: "#165c43" }),
        svgEl("text", { x: 468, y: 65, "text-anchor": "middle", class: "lbl ok" }, "A timer fires first (+4 ticks) -> Term 2"),
        svgEl("text", { x: 468, y: 89, "text-anchor": "middle", class: "lbl ok" }, "Wins A, C, D (3 votes) before B wakes"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Heartbeats from A reset everyone else’s timer.")
      ) : id === 3 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Any Two Majorities (3 of 5) Must Share at Least One Voter"),
        svgEl("rect", { x: 24, y: 42, width: 270, height: 64, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
        svgEl("text", { x: 159, y: 68, "text-anchor": "middle", class: "lbl cobalt" }, "Quorum 1: { A, B, C }"),
        svgEl("text", { x: 159, y: 92, "text-anchor": "middle", class: "lbl muted" }, "3 servers"),
        svgEl("rect", { x: 346, y: 42, width: 270, height: 64, rx: 6, fill: "#eef6ef", stroke: "#165c43" }),
        svgEl("text", { x: 481, y: 68, "text-anchor": "middle", class: "lbl ok" }, "Quorum 2: { C, D, E }"),
        svgEl("text", { x: 481, y: 92, "text-anchor": "middle", class: "lbl muted" }, "3 servers"),
        svgEl("rect", { x: 268, y: 48, width: 104, height: 52, rx: 6, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 2 }),
        svgEl("text", { x: 320, y: 79, "text-anchor": "middle", class: "lbl" }, "Shared: C"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "C votes at most once per term, so two candidates can never both reach 3.")
      ) : id === 4 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Leader D Backtracks Until prevLogIndex & prevLogTerm Match"),
        svgEl("rect", { x: 18, y: 42, width: 180, height: 60, rx: 6, fill: "#eef6ef", stroke: "#165c43" }),
        svgEl("text", { x: 108, y: 68, "text-anchor": "middle", class: "lbl mono" }, "Slot 1 / Term 1"),
        svgEl("text", { x: 108, y: 90, "text-anchor": "middle", class: "lbl ok" }, "X=1 (MATCH!)"),
        svgEl("rect", { x: 214, y: 42, width: 196, height: 60, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
        svgEl("text", { x: 312, y: 68, "text-anchor": "middle", class: "lbl mono" }, "Slot 2: A=T1 vs D=T2"),
        svgEl("text", { x: 312, y: 90, "text-anchor": "middle", class: "lbl bad" }, "Term mismatch -> drop"),
        svgEl("rect", { x: 426, y: 42, width: 196, height: 60, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
        svgEl("text", { x: 524, y: 68, "text-anchor": "middle", class: "lbl mono" }, "Slot 3 / Term 2"),
        svgEl("text", { x: 524, y: 90, "text-anchor": "middle", class: "lbl cobalt" }, "Copied from D -> Y=3"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "D backs up 3 -> 2 -> 1, matches at slot 1, then repairs slots 2 and 3.")
      ) : id === 5 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Figure 8: Old Term-2 Copies vs. New Term-4 Anchor"),
        svgEl("rect", { x: 18, y: 40, width: 290, height: 68, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
        svgEl("text", { x: 163, y: 65, "text-anchor": "middle", class: "lbl bad" }, "A, B, C hold 2/2 X=2 (Term 2)"),
        svgEl("text", { x: 163, y: 89, "text-anchor": "middle", class: "lbl muted" }, "E holds 2/3 X=8 (Term 3 > 2!)"),
        svgEl("rect", { x: 332, y: 40, width: 290, height: 68, rx: 6, fill: "#eef6ef", stroke: "#165c43" }),
        svgEl("text", { x: 477, y: 65, "text-anchor": "middle", class: "lbl ok" }, "A writes 3/4 Y=4 (Term 4)"),
        svgEl("text", { x: 477, y: 89, "text-anchor": "middle", class: "lbl ok" }, "Term 4 > 3 -> E can never win"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Only committing a Term-4 entry anchors the older Term-2 entry safely.")
      ) : id === 6 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Delayed Packet vs. Dropped Packet"),
        svgEl("rect", { x: 18, y: 42, width: 290, height: 64, rx: 6, fill: "#fef3c7", stroke: "#b45309" }),
        svgEl("text", { x: 163, y: 67, "text-anchor": "middle", class: "lbl" }, "A -> B: Delayed (+4 ticks)"),
        svgEl("text", { x: 163, y: 90, "text-anchor": "middle", class: "lbl muted" }, "Eventually arrives (2 copies: A, B)"),
        svgEl("rect", { x: 332, y: 42, width: 290, height: 64, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
        svgEl("text", { x: 477, y: 67, "text-anchor": "middle", class: "lbl bad" }, "A -> C: Dropped (deleted)"),
        svgEl("text", { x: 477, y: 90, "text-anchor": "middle", class: "lbl bad" }, "Needs retry for 3rd copy!"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "A quorum counts acknowledgments received—never packets sent.")
      ) : id === 7 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "InstallSnapshot Bridges Deleted Prefix Slots 1–3"),
        svgEl("rect", { x: 18, y: 42, width: 240, height: 64, rx: 6, fill: "#eef6ef", stroke: "#165c43" }),
        svgEl("text", { x: 138, y: 67, "text-anchor": "middle", class: "lbl ok" }, "Snapshot @ idx=3, term=1"),
        svgEl("text", { x: 138, y: 90, "text-anchor": "middle", class: "lbl mono" }, "State: { X: 3 }"),
        svgEl("line", { x1: 258, y1: 74, x2: 304, y2: 74, stroke: "#165c43", "stroke-width": 2 }),
        svgEl("rect", { x: 306, y: 42, width: 316, height: 64, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
        svgEl("text", { x: 464, y: 67, "text-anchor": "middle", class: "lbl cobalt" }, "AppendEntries(prevIdx=3, slot 4)"),
        svgEl("text", { x: 464, y: 90, "text-anchor": "middle", class: "lbl mono" }, "E applies slot 4 -> { X: 3, Y: 7 }"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Original slot numbers never reset; slot 4 chains onto snapshot idx=3.")
      ) : id === 8 ? pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Joint Consensus C_old,new Needs BOTH Majorities"),
        svgEl("rect", { x: 18, y: 42, width: 280, height: 64, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
        svgEl("text", { x: 158, y: 67, "text-anchor": "middle", class: "lbl cobalt" }, "Old Roster { A, B, C }"),
        svgEl("text", { x: 158, y: 90, "text-anchor": "middle", class: "lbl ok" }, "Needs 2 of 3 (A, B, C = OK)"),
        svgEl("rect", { x: 342, y: 42, width: 280, height: 64, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
        svgEl("text", { x: 482, y: 67, "text-anchor": "middle", class: "lbl" }, "New Roster { C, D, E }"),
        svgEl("text", { x: 482, y: 90, "text-anchor": "middle", class: "lbl bad" }, "C alone = 1/3 (Needs D or E!)"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Connect D so C+D hits 2/3 New, commit C_old,new, then commit C_new.")
      ) : pic.append(
        svgEl("text", { x: 18, y: 24, class: "lbl" }, "Incident Map: Preserve Confirmed X=4, Drop Uncommitted X=7"),
        svgEl("rect", { x: 18, y: 42, width: 220, height: 66, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
        svgEl("text", { x: 128, y: 66, "text-anchor": "middle", class: "lbl bad" }, "A, B: X=4 + pending X=7"),
        svgEl("text", { x: 128, y: 90, "text-anchor": "middle", class: "lbl muted" }, "Only 2 nodes (minority)"),
        svgEl("line", { x1: 264, y1: 36, x2: 264, y2: 114, stroke: "#8a1c1c", "stroke-width": 2.5, "stroke-dasharray": "5 4" }),
        svgEl("rect", { x: 290, y: 42, width: 332, height: 66, rx: 6, fill: "#eef6ef", stroke: "#165c43" }),
        svgEl("text", { x: 456, y: 66, "text-anchor": "middle", class: "lbl ok" }, "Restart C -> { C, D, E } elects C"),
        svgEl("text", { x: 456, y: 90, "text-anchor": "middle", class: "lbl ok" }, "Confirm Y=1 FIRST, then heal!"),
        svgEl("text", { x: 18, y: 138, class: "lbl muted" }, "Healing after Y=1 commits forces A & B to discard X=7 and apply Y=1.")
      );
    }
    function loadStartHere() {
      pause(), loaded++, busy = !1, lesson = null, $("start-here-view").hidden = !1, $("lesson-view").hidden = !0, renderNav(0), notebook(), $("sidebar").classList.remove("open"), $("map-toggle").setAttribute("aria-expanded", "false");
      let splitMode = !1;
      const host = $("start-here-view");
      host.replaceChildren();
      const header = el("div", {}, [
        el("div", { class: "kicker" }, [el("span", { class: "accent-line" }), el("span", { text: "Start Here" }), el("span", { class: "dot", text: "/" }), el("span", { text: "3-Minute Visual Primer" })]),
        el("h1", { text: startHere.title }),
        el("p", { class: "opening", text: startHere.subtitle })
      ]), part1Svg = svgEl("svg", { viewBox: "0 0 640 155", role: "img", "aria-label": "Why 2 servers suffer split-brain while 5 servers with majority quorum stay consistent" });
      part1Svg.append(
        svgEl("rect", { x: 16, y: 16, width: 292, height: 122, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c", "stroke-width": 1.5 }),
        svgEl("text", { x: 30, y: 40, class: "lbl bad" }, "2 Servers (No Majority Tiebreaker)"),
        svgEl("text", { x: 30, y: 66, class: "lbl mono" }, "Cable breaks: [A]   |   [B]"),
        svgEl("text", { x: 30, y: 90, class: "lbl muted" }, "A books Seat 1 -> Ali"),
        svgEl("text", { x: 30, y: 112, class: "lbl muted" }, "B books Seat 1 -> Sam"),
        svgEl("text", { x: 30, y: 130, class: "lbl bad" }, "SPLIT-BRAIN: Double-booked!"),
        svgEl("rect", { x: 332, y: 16, width: 292, height: 122, rx: 6, fill: "#eef6ef", stroke: "#165c43", "stroke-width": 1.5 }),
        svgEl("text", { x: 346, y: 40, class: "lbl ok" }, "Raft: 5 Servers (3-of-5 Majority)"),
        svgEl("text", { x: 346, y: 66, class: "lbl mono" }, "Cable breaks: [A,B] | [C,D,E]"),
        svgEl("text", { x: 346, y: 90, class: "lbl muted" }, "A,B = 2 < 3 -> Blocked (safe!)"),
        svgEl("text", { x: 346, y: 112, class: "lbl muted" }, "C,D,E = 3 >= 3 -> One leader commits"),
        svgEl("text", { x: 346, y: 130, class: "lbl ok" }, "ZERO CONFLICT: Always one truth!")
      );
      const part1 = el("section", { class: "panel primer-section" }, [
        el("span", { class: "primer-kicker", text: "Part 1 · The Problem" }),
        el("h2", { text: startHere.whyTitle }),
        el("div", { class: "primer-grid" }, startHere.whyCards.map(
          (c) => el("div", { class: "primer-card " + c.kind }, [el("strong", { text: c.title }), el("p", { text: c.body })])
        )),
        part1Svg
      ]), ruleSvg = svgEl("svg", { viewBox: "0 0 640 190", role: "img", "aria-label": "Interactive 5-server cluster showing healthy quorum vs 2 vs 3 network split" }), ruleCaption = el("p", { class: "stage-caption" }), btnHealthy = el("button", { type: "button", class: "toggle-btn", text: startHere.modes.healthy.label, "aria-pressed": "true" }), btnSplit = el("button", { type: "button", class: "toggle-btn", text: startHere.modes.split.label, "aria-pressed": "false" }), drawPrimerCluster = () => {
        btnHealthy.setAttribute("aria-pressed", String(!splitMode)), btnSplit.setAttribute("aria-pressed", String(splitMode)), ruleSvg.replaceChildren();
        const xs = [70, 190, 340, 460, 570], names = ["A", "B", "C", "D", "E"];
        if (splitMode)
          ruleSvg.append(
            svgEl("line", { x1: xs[0], y1: 72, x2: xs[1], y2: 72, stroke: "#8a1c1c", "stroke-width": 2.5 }),
            svgEl("line", { x1: xs[2], y1: 72, x2: xs[3], y2: 72, stroke: "#165c43", "stroke-width": 2.5 }),
            svgEl("line", { x1: xs[3], y1: 72, x2: xs[4], y2: 72, stroke: "#165c43", "stroke-width": 2.5 }),
            svgEl("line", { x1: 265, y1: 20, x2: 265, y2: 148, stroke: "#8a1c1c", "stroke-width": 3, "stroke-dasharray": "6 4" }),
            svgEl("text", { x: 265, y: 16, "text-anchor": "middle", class: "lbl bad" }, "NETWORK CUT")
          ), names.forEach((n, i) => {
            const left = i < 2, isLeader = i === 0 || i === 2, stroke = left ? "#8a1c1c" : "#165c43", fill = isLeader ? stroke : "#fffefa";
            ruleSvg.append(
              svgEl("circle", { cx: xs[i], cy: 72, r: 26, fill, stroke, "stroke-width": 2.5 }),
              svgEl("text", { x: xs[i], y: 77, "text-anchor": "middle", class: "lbl", fill: isLeader ? "#fff" : "#1C1917" }, n),
              svgEl("text", { x: xs[i], y: 116, "text-anchor": "middle", class: "lbl muted" }, left ? i === 0 ? "Old Leader (Term 1)" : "Follower" : i === 2 ? "New Leader (Term 2)" : "Follower"),
              svgEl("text", { x: xs[i], y: 134, "text-anchor": "middle", class: left ? "lbl bad" : "lbl ok" }, left ? "X=9 (uncommitted)" : "X=6 (committed)")
            );
          }), ruleSvg.append(
            svgEl("text", { x: 130, y: 172, "text-anchor": "middle", class: "lbl bad" }, "2 of 5: No quorum"),
            svgEl("text", { x: 455, y: 172, "text-anchor": "middle", class: "lbl ok" }, "3 of 5: Quorum commits X=6!")
          ), ruleCaption.textContent = startHere.modes.split.caption;
        else {
          for (let i = 0; i < 4; i++) ruleSvg.append(svgEl("line", { x1: xs[i], y1: 72, x2: xs[i + 1], y2: 72, stroke: "#809584", "stroke-width": 2.5 }));
          names.forEach((n, i) => {
            const isLeader = i === 0;
            ruleSvg.append(
              svgEl("circle", { cx: xs[i], cy: 72, r: 26, fill: isLeader ? "#165c43" : "#fffefa", stroke: "#165c43", "stroke-width": 2.5 }),
              svgEl("text", { x: xs[i], y: 77, "text-anchor": "middle", class: "lbl", fill: isLeader ? "#fff" : "#1C1917" }, n),
              svgEl("text", { x: xs[i], y: 116, "text-anchor": "middle", class: "lbl muted" }, isLeader ? "Leader (Term 1)" : "Follower"),
              svgEl("text", { x: xs[i], y: 134, "text-anchor": "middle", class: "lbl ok" }, "X=9 safe")
            );
          }), ruleSvg.append(svgEl("text", { x: 320, y: 172, "text-anchor": "middle", class: "lbl ok" }, "5 of 5 connected -> Leader A gets 5 copies (>= 3 quorum) -> Committed!")), ruleCaption.textContent = startHere.modes.healthy.caption;
        }
      };
      btnHealthy.onclick = () => {
        splitMode = !1, drawPrimerCluster();
      }, btnSplit.onclick = () => {
        splitMode = !0, drawPrimerCluster();
      };
      const part2 = el("section", { class: "panel primer-section" }, [
        el("span", { class: "primer-kicker", text: "Part 2 · How Raft Solves Split-Brain" }),
        el("h2", { text: "Toggle a Network Cut to See Raft’s 3 Rules in Action" }),
        el("div", { class: "toggle-bar", role: "group", "aria-label": "Cluster network state" }, [btnHealthy, btnSplit]),
        ruleSvg,
        ruleCaption,
        el("div", { class: "primer-grid three" }, startHere.rules.map(
          (r) => el("div", { class: "primer-card info" }, [el("strong", { text: r.title }), el("p", { text: r.body })])
        ))
      ]);
      drawPrimerCluster();
      const cta = el("a", { href: "#lesson-1", class: "cta-btn", text: "Start Lesson 1: Can the client count on nine? →" }), part3 = el("section", { class: "panel primer-section" }, [
        el("span", { class: "primer-kicker", text: "Part 3 · Lab Screen Guide" }),
        el("h2", { text: "What Every Label on the Lab Screen Means" }),
        el("div", { class: "primer-grid three" }, startHere.glossary.map(
          (g) => el("div", { class: "primer-card" }, [el("strong", { text: g.term }), el("p", { text: g.desc })])
        )),
        el("div", { class: "cta-row" }, [cta])
      ]);
      host.append(header, part1, part2, part3);
    }
    function route() {
      const match = location.hash.match(/^#lesson-([1-9])$/);
      match ? (+match[1] !== lesson?.id || $("lesson-view").hidden) && loadLesson(+match[1]) : (location.hash === "" || location.hash === "#start-here" || !lesson) && loadStartHere();
    }
    function loadLesson(id) {
      pause(), loaded++, busy = !1, lesson = lessons[id - 1], scenario = createScenario(id), engine = scenario.engine, $("start-here-view").hidden = !0, $("lesson-view").hidden = !1, index = 0, selected = null, manual = !1, traceDone = !1, alternate = !1, activeNode = "A", put("chapter", "Lesson " + num(id) + " of 09"), put("topic", id === 1 ? "Five machines" : lesson.topic), put("title", lesson.title), put("opening", lesson.opening), put("question", lesson.question), $("teach-prose").innerHTML = lesson.teach.map((p) => "<p>" + p + "</p>").join(""), paintWorkedDiagram(id), put("worked-title", lesson.worked.title), $("worked-steps").innerHTML = lesson.worked.steps.map((s) => "<li>" + s + "</li>").join(""), $("worked-result").innerHTML = "<strong>Result:</strong> " + lesson.worked.result, renderNav(id), put("step-message", "Inspect the starting cluster table or 3D view above, choose a prediction, then step through the trace."), put("prediction-status", "Choose one answer to unlock the trace."), put("build-status", ""), put("code-status", ""), put("rule-result", ""), $("next").hidden = !0, $("practice").hidden = !0, $("bench").open = !1, $("workshop").open = !1, $("node-details").open = !1;
      const rule = rules[id - 1];
      put("rule-prompt", rule.prompt), put("rule-label", "function " + rule.name + "(" + rule.signature + ")");
      const savedRule = book.findLast((x) => x.lesson === id && x.kind === "rule");
      $("rule-code").value = savedRule?.code ?? rule.starter;
      const savedProgram = book.findLast((x) => x.lesson === id && x.kind === "program");
      $("program").value = savedProgram?.code ?? (id === 9 ? `// Recover the booking desk. Inspect C, then add your repair.
const c = lab.node("C");
` : `// Change the groups, run the clock, then inspect the machines.
lab.split(["AB", "CDE"]);
lab.ticks(12);`), $("node-select").innerHTML = engine.ids.map((n) => "<option>" + n + "</option>").join(""), $("sidebar").classList.remove("open"), $("map-toggle").setAttribute("aria-expanded", "false"), stage3d.update({ demoMode: id === 1, demoPartition: !0, nodes: engine.nodes, groups: engine.groups, queue: engine.queue }), paintChoices(), selectTab("state"), render(void 0, !0), notebook();
    }
    function paintChoices() {
      choices("choices", lesson.choices, selected, (i) => {
        selected = i, keep("prediction", { question: lesson.question, choice: lesson.choices[i], afterTrace: traceDone, step: index }), paintChoices(), put("prediction-status", traceDone ? lesson.feedback[i] : "Prediction recorded. Step or play to see what happens."), !traceDone && !index && put("step-message", lesson.id === 9 ? "Step through the outage. Inspect which machines still have the confirmed booking." : lesson.inspect), controls(), $("choices").children[i].focus({ preventScroll: !0 });
      });
    }
    function controls() {
      $("play").disabled = $("step").disabled = selected === null || busy || !manual && index === scenario.steps.length, $("play").innerHTML = playing ? "Ⅱ Pause" : '<span aria-hidden="true">▶</span> Play', put("mode", manual ? "Free play" : alternate ? "Alternative history" : index === 0 ? "Trace start · before step 1" : "Guided trace"), put("position", manual ? "Tick " + engine.time : "Step " + index + " / " + scenario.steps.length);
    }
    function pause() {
      playing && clearInterval(playing), playing = 0, lesson && controls();
    }
    function runStep() {
      if (selected === null || busy) return;
      const start = engine.events.length;
      if (manual)
        engine.auto = !0, engine.step(), put("step-message", "Tick " + engine.time + " · " + (engine.events.slice(start).at(-1)?.text ?? "The election timers advanced."));
      else {
        if (index >= scenario.steps.length) return;
        const frame = scenario.steps[index++], note = frame.run(engine);
        put("step-message", typeof note == "string" ? frame.label + " " + note : frame.label), index === scenario.steps.length && (pause(), traceDone = !0, reveal());
      }
      render(engine.events.slice(start).filter((e) => e.kind === "deliver" || e.kind === "send"));
    }
    function reveal() {
      $("practice").hidden = !1, put("prediction-status", lesson.feedback[selected]), put("inspect-prompt", lesson.inspect), put("explain", lesson.explain), put("build-question", lesson.build.prompt), put("build-task", lesson.task), $("alternate").hidden = !scenario.alternate, scenario.alternate && put("alternate", scenario.alternateLabel);
      const exam = lesson.id === 9;
      $("exam-hint").hidden = !exam, $("build-options").replaceChildren(), exam ? (put("explain", "Use the logs and votes to work out a recovery. Test your program against the live machines."), put("build-question", "Restore the booking desk"), $("bench").open = !0) : choices("build-options", lesson.build.choices, null, build);
    }
    $("exam-hint").onclick = () => {
      keep("hint", { summary: "Viewed recovery plans", step: index }), $("exam-hint").hidden = !0, put("explain", lesson.explain), choices("build-options", lesson.build.choices, null, build);
    };
    function build(i) {
      choices("build-options", lesson.build.choices, i, build);
      const b = lesson.build;
      if (keep("repair plan", { question: b.prompt, choice: b.choices[i] }), i !== b.answer) {
        put("build-status", b.feedback[i] + " Choose another plan.");
        return;
      }
      if (lesson.id === 9) {
        put("build-status", "Plan recorded. Implement it in the fault program below, then check the lesson goal."), $("bench").open = !0, $("program").focus();
        return;
      }
      if (!manual && !alternate) {
        const start = engine.events.length;
        scenario.repair(engine), render(engine.events.slice(start).filter((e) => e.kind === "send"));
      } else if (!scenario.verify(engine)) {
        put("build-status", "Your cluster has diverged from the guided trace. Implement your plan in the fault program, or reset to replay.");
        return;
      }
      goal("build-status", b.feedback[i]);
    }
    function goal(target2, prefix = "") {
      const passed = traceDone && scenario.verify(engine);
      put(target2, (prefix ? prefix + " " : "") + (passed ? "Verified against the cluster." : traceDone ? "Goal still open. " + lesson.task : "Finish the guided trace first, then test your repair.")), passed && lesson.id === 9 && put("explain", lesson.explain), passed && (keep("verified", { summary: lesson.task }), $("next").hidden = !1, put("next", lesson.id === 9 ? "Open my notebook" : "Next lesson →"));
    }
    function free() {
      pause(), manual = !0, controls();
    }
    function recordAction(message, fn) {
      if (selected === null) {
        put("step-message", "Record a prediction first."), $("choices").firstChild.focus();
        return;
      }
      if (busy) return;
      const before = engine.events.length;
      free();
      try {
        const result = fn();
        put("step-message", result === !1 || result === null ? "The machine could not perform that action in its current state." : message);
      } catch (e) {
        put("step-message", e.message);
      }
      render(engine.events.slice(before).filter((e) => e.kind === "send"));
    }
    function describe(entry) {
      const c = entry.command;
      return entry.index + "/" + entry.term + " " + (c.type === "set" ? c.key + "=" + JSON.stringify(c.value) : "voters " + c.config.old.join("") + (c.config.new ? " + " + c.config.new.join("") : ""));
    }
    function render(activity = [], keepDemo = !1) {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      !keepDemo && (index > 0 || manual || alternate) ? stage3d.update({ demoMode: !1, nodes: engine.nodes, groups: engine.groups, queue: engine.queue }) : stage3d.update({ nodes: engine.nodes, groups: engine.groups, queue: engine.queue }), $("diagram").innerHTML = topology(engine, activity.length ? activity : engine.queue, !activity.length || reduced, lesson.id), $("diagram").setAttribute("aria-label", engine.ids.map((i) => i + " " + (engine.nodes[i].alive ? engine.nodes[i].role : "stopped")).join(", ")), put("top-status", engine.groups ? engine.groups.map((g) => g.join("")).join(" | ") : "Links up"), put("other-key", engine.queue.length ? engine.queue.length + " in flight" : "");
      const packet = activity.findLast((p) => p.type === "RequestVote" || p.type === "AppendEntries" || p.type === "InstallSnapshot") ?? activity.at(-1) ?? engine.queue.at(0);
      if ($("traffic").hidden = !packet, put("traffic", packet ? "Message · " + packet.type + " · " + packet.from + " → " + packet.to : ""), lesson.id === 5 && index > 0 && engine.nodes.A.role === "leader") {
        const a = engine.nodes.A, names = engine.ids.filter((id) => id !== "A" && a.matchIndex[id] >= 2).join(", ") || "none yet";
        $("traffic").hidden = !1, put("traffic", "A leads in term " + a.term + " · slot 2 was written in term " + engine.termAt("A", 2) + " · followers acknowledging slot 2: " + names);
      }
      if (lesson.id === 8 && engine.nodes.C.config.new) {
        const c = engine.nodes.C, slot = c.log.findLast((e) => e.command.type === "config" && e.command.config.new)?.index;
        if (slot !== void 0) {
          const holders = engine.ids.filter((id) => engine.nodes[id].log.some((e) => e.index === slot && e.command.type === "config" && e.command.config.new)), count = (ids) => ids.filter((id) => holders.includes(id)).length + "/" + ids.length;
          $("traffic").hidden = !1, put("traffic", "Joint entry stored · old " + count(c.config.old) + " · new " + count(c.config.new) + " · needs 2 from each");
        }
      }
      put("clock", "Tick " + engine.time), $("state-rows").innerHTML = engine.ids.map((id) => {
        const n2 = engine.nodes[id];
        return '<tr><td><button aria-label="Inspect machine ' + id + '" data-id="' + id + '">' + id + '</button></td><td class="role">' + (n2.alive ? n2.role : "stopped") + "</td><td>" + n2.term + "</td><td>" + n2.commitIndex + "</td><td>" + n2.lastApplied + "</td><td>" + esc(n2.log.map(describe).join(" · ") || "—") + "</td></tr>";
      }).join(""), showNode();
      const n = engine.nodes[$("node-select").value || "A"];
      put("alive", n.alive ? "Stop node" : "Restart node"), put("partition", engine.groups ? "Heal links" : "Cut network"), $("loss").value = String(engine.faults.dropRate), $("latency").value = String(engine.faults.delay), $("packets").innerHTML = engine.queue.slice(0, 50).map((p) => '<div class="packet"><span>' + esc(p.from + " → " + p.to + " " + p.type + " · due " + p.due) + '</span><button data-drop="' + p.id + '">Drop</button><button data-delay="' + p.id + '">Delay</button></div>').join("") || '<p class="hint">No packets in flight.</p>', $("event-list").innerHTML = engine.events.slice(-100).reverse().map((e) => "<li><b>" + e.tick + "</b> · " + esc(e.text) + "</li>").join("") || "<li>No events yet.</li>", controls();
    }
    function showNode() {
      const n = engine.nodes[activeNode];
      put("node-title", "Machine " + activeNode + " · applied values " + JSON.stringify(n.state));
      const votes = n.votes.join(", ") || "none";
      $("node-info").innerHTML = "<p>Term is the election round. The commit index marks the last instruction known to be safe. Last applied marks the last instruction this machine has used.</p><pre>" + esc([
        "Local values    " + JSON.stringify(n.state),
        "Saved vote      " + (n.votedFor ?? "none"),
        "Votes received  " + votes,
        "Election timer  " + Math.max(0, n.deadline - engine.time) + " ticks remaining",
        "Voting roster   " + n.config.old.join("") + (n.config.new ? " + " + n.config.new.join("") : ""),
        "Snapshot        slot " + n.snapshot.index + " / term " + n.snapshot.term + " · " + JSON.stringify(n.snapshot.state),
        "Log (slot/term command)",
        "  " + (n.log.map(describe).join(`
  `) || "empty")
      ].join(`
`)) + "</pre>";
    }
    function selectTab(name) {
      tab = name;
      for (const button of $("tabs").children) {
        const active = button.dataset.tab === tab;
        button.setAttribute("aria-pressed", String(active)), $(button.dataset.tab + "-view").hidden = !active;
      }
    }
    $("tabs").onclick = (e) => {
      e.target.dataset.tab && selectTab(e.target.dataset.tab);
    }, $("state-rows").onclick = (e) => {
      e.target.dataset.id && (activeNode = e.target.dataset.id, $("node-details").open = !0, showNode(), $("node-title").focus());
    }, $("packets").onclick = (e) => {
      const { drop, delay } = e.target.dataset;
      drop && recordAction("Packet dropped.", () => engine.drop(+drop)), delay && recordAction("Packet delayed two ticks.", () => engine.delay(+delay, 2));
    }, $("step").onclick = runStep, $("play").onclick = () => {
      if (playing) {
        pause();
        return;
      }
      playing = setInterval(runStep, 1e3), runStep(), controls();
    }, $("reset").onclick = () => {
      loadLesson(lesson.id), put("step-message", "Trace reset. Your earlier attempts are in the notebook.");
    }, $("map-toggle").onclick = () => {
      const open = $("sidebar").classList.toggle("open");
      $("map-toggle").setAttribute("aria-expanded", String(open));
    }, $("notes-link").onclick = (e) => {
      e.preventDefault(), lesson || (location.hash = "#lesson-1", loadLesson(1)), $("notebook").open = !0, $("notebook").scrollIntoView(), $("notebook").querySelector("summary").focus();
    }, $("next").onclick = () => {
      lesson.id === 9 ? $("notes-link").click() : location.hash = "lesson-" + (lesson.id + 1);
    }, $("node-select").onchange = () => render();
    const target = () => $("node-select").value;
    return $("alive").onclick = () => recordAction("Machine power changed.", () => engine.setAlive(target(), !engine.nodes[target()].alive)), $("elect").onclick = () => recordAction("Election started on " + target() + ".", () => engine.campaign(target())), $("write").onclick = () => recordAction("Write proposed to " + target() + ".", () => engine.write(target(), "X", 9)), $("compact").onclick = () => recordAction("Applied history saved.", () => engine.compact(target())), $("partition").onclick = () => recordAction("Network links changed.", () => {
      const cut = engine.ids.indexOf($("split-at").value) + 1;
      engine.setPartition(engine.groups ? null : [engine.ids.slice(0, cut), engine.ids.slice(cut)]);
    }), $("loss").onchange = $("latency").onchange = () => recordAction("Network fault settings updated.", () => engine.setFaults({ dropRate: +$("loss").value, delay: +$("latency").value })), $("alternate").onclick = () => {
      pause(), scenario = createScenario(5), engine = scenario.engine, scenario.steps.forEach((f) => f.run(engine)), alternate = !alternate, alternate && scenario.alternate(engine), manual = !1, put("alternate", alternate ? "Return to the three-copy checkpoint" : scenario.alternateLabel), put("step-message", alternate ? "Inspect slot 2 on C after E wins the next election." : "Returned to the earlier-term entry on three machines."), render();
    }, $("run-code").onclick = async () => {
      if (location.protocol === "file:") {
        document.querySelector(".file-note").focus();
        return;
      }
      if (selected === null) {
        put("code-status", "Record a prediction first.");
        return;
      }
      if (busy) return;
      pause(), busy = !0, controls();
      const generation = loaded, code = $("program").value;
      let message;
      try {
        const { result, count } = await runExperiment(engine, code);
        if (loaded !== generation) return;
        engine = result, count && free(), message = count + " command" + (count === 1 ? "" : "s") + " executed. Inspect the node state or check the lesson goal.";
      } catch (e) {
        message = e.message;
      } finally {
        loaded === generation && (busy = !1, controls());
      }
      loaded === generation && (put("code-status", message), keep("program", { code, result: message }), render());
    }, $("verify-state").onclick = () => goal("code-status"), $("check-rule").onclick = async () => {
      if (location.protocol === "file:") {
        document.querySelector(".file-note").focus();
        return;
      }
      const generation = loaded, rule = rules[lesson.id - 1], code = $("rule-code").value;
      let res;
      try {
        res = await checkRule(rule, code);
      } catch (e) {
        res = { passed: !1, report: e.message };
      }
      generation === loaded && (put("rule-result", res.report), keep("rule", { code, question: rule.prompt, name: rule.name, passed: res.passed, result: res.report }));
    }, $("export").onclick = () => download("raft-notebook.json", new Blob([JSON.stringify(book, null, 2)], { type: "application/json" })), $("export-rules").onclick = () => {
      const source = rules.map((rule, i) => {
        const saved = book.findLast((x) => x.kind === "rule" && x.lesson === i + 1);
        return "// " + rule.prompt + `
export function ` + rule.name + "(" + rule.signature + `) {
` + (i === lesson.id - 1 ? $("rule-code").value : saved?.code ?? rule.starter) + `
}`;
      }).join(`

`);
      download("my-raft-rules.mjs", new Blob([source], { type: "text/javascript" }));
    }, put("commands", commands), window.addEventListener("hashchange", () => {
      route(), scrollTo(0, 0), $("main").focus({ preventScroll: !0 });
    }), route(), {};
  })();
})();
