// From-zero visual primer + 9 progressive Raft consensus trace investigations.
export const startHere = {
  navLabel: 'Start Here: What Is Raft?',
  title: 'What Is Raft Consensus, and Why Do Cloud Databases Need It?',
  subtitle: 'A 3-minute, zero-jargon visual guide to split-brain crashes, majority quorums, and how 5 servers agree on one shared truth.',
  whyTitle: 'Why Copying Data Across 5 Servers Is Harder Than It Looks',
  whyCards: [
    {
      kind: 'danger',
      title: '1 Server = One Crash Loses Everything',
      body: 'If your app writes bookings to a single computer, one dead hard drive or power failure takes the whole system offline until you restore from a backup.'
    },
    {
      kind: 'danger',
      title: '2 Servers = Split-Brain Double-Booking',
      body: 'If you keep two copies (A and B) and a backhoe cuts the network cable between them, A thinks B crashed and B thinks A crashed. Both accept different bookings for the same seat—a bug called split-brain.'
    }
  ],
  rules: [
    {
      title: 'Rule 1 · Majority Quorum (3 of 5)',
      body: 'To elect a leader or confirm a write, a server must get replies from a strict majority (at least 3 of 5 servers). Because any two groups of 3 out of 5 overlap, two sides of a cut network can never both reach 3.'
    },
    {
      title: 'Rule 2 · Numbered Election Terms',
      body: 'Time is divided into numbered rounds called terms (Term 1, Term 2, Term 3…). Every new election increments the term. If an old leader sees a message with a higher term, it steps down immediately.'
    },
    {
      title: 'Rule 3 · Commit Only After 3 Disks Confirm',
      body: 'Each server stores changes in a log (an ordered disk list of numbered slots: slot 1, slot 2…). A leader writes a client request (such as WRITE X=9, setting stored value X to 9) to its own log first, then copies it to followers. Only after at least 3 disks store that slot does the leader commit it (mark it safe) and reply "Done!" to the client.'
    }
  ],
  modes: {
    healthy: {
      label: 'Healthy 5-Server Cluster',
      caption: 'All 5 servers (A–E) start with slot 1 holding X=1 and can talk freely. Leader A receives WRITE X=9 for slot 2, copies it to followers B, C, D, and E, collects 3+ acknowledgments, commits slot 2, and replies "Done!" to the client.'
    },
    split: {
      label: 'Network Cut: 2 vs 3 Split',
      caption: 'Starting from slot 1 (X=1), a cut cable isolates A and B (2 servers) from C, D, and E (3 servers). A writes X=9 into slot 2 locally, but reaches only 2 servers—so X=9 NEVER commits. Meanwhile C, D, and E form a 3-of-5 majority, elect C in Term 2, and safely commit X=6 in slot 2!'
    }
  },
  glossary: [
    { term: 'Nodes A–E', desc: 'Five independent servers, each with its own disk log (ordered list of numbered slots) and live applied state (starting at X=1).' },
    { term: 'Term', desc: 'The current election round number (Term 1, Term 2, Term 3…). Higher terms always outrank lower terms.' },
    { term: 'Log[]', desc: 'Ordered disk list of numbered slots (slot 1, slot 2…) storing each command (like X=9) and the term when it was written.' },
    { term: 'Commit Index', desc: 'The highest log slot guaranteed safe on a majority of servers—never overwritten.' },
    { term: 'Packet Queue', desc: 'Simulated network messages in flight: RequestVote (asking peers for an election vote) and AppendEntries (leader sending log entries or periodic check-in pings).' }
  ]
};

export const lessons = [
  {
    id: 1, title: 'Can the client count on nine?', shortTitle: 'A write in doubt', topic: 'A write across a broken network',
    opening: 'Distributed databases copy records across five computers so one crash never loses confirmed data. Only a majority quorum (three of five) can choose a leader for a numbered round (a term) and save changes. Here five computers start at X=1 with A leading. A client sends WRITE X=9, then links break before three store 9, leaving A reaching only B. You’ll trace what happens to its write.',
    teach: [
      'In Raft, one server acts as the <strong>leader</strong> (receiving client requests) while the others act as <strong>followers</strong> (copying the leader’s instructions). Every election round has a rising number called a <strong>term</strong>.',
      'Each server keeps an ordered list of instructions on disk called its <strong>log</strong> (slot 1, slot 2, …), plus a <strong>commit index</strong> marking the last slot confirmed by a <strong>majority quorum</strong> (at least <strong>3 of 5</strong> servers). Only committed slots are applied to the server’s live state (<code>lastApplied</code>) and promised back to the client.',
      'Receiving a client request does <em>not</em> make it safe. If a cut cable isolates a leader on a minority island of 2 servers before 3 disks copy the entry, that write stays <strong>uncommitted</strong>—and a new leader elected by the 3-server majority will overwrite it.'
    ],
    worked: {
      title: 'Worked Trace: Uncommitted X=9 vs. Majority X=6',
      steps: [
        'Start: All 5 servers hold committed entry <code>1/1 X=1</code> (compact notation meaning <strong>slot 1 / term 1, command X=1</strong>; <code>commitIndex = 1</code>, live state <code>X=1</code>). A leads in Term 1.',
        'Network cuts into <code>[A, B]</code> (2 servers) and <code>[C, D, E]</code> (3 servers). Client sends <code>WRITE X=9</code> to A.',
        'A appends <code>2/1 X=9</code> (slot 2 / term 1, X=9) to A and B (only 2 copies!). Because 2 &lt; 3, A cannot advance <code>commitIndex</code> beyond 1.',
        'On the 3-server side, C wins Term 2, accepts <code>WRITE X=6</code>, copies <code>2/2 X=6</code> (slot 2 / term 2, X=6) to D and E (3 copies!), and commits slot 2.'
      ],
      result: 'When the cable heals, A sees Term 2 &gt; Term 1, steps down, and replaces its uncommitted 2/1 X=9 with C’s committed 2/2 X=6.'
    },
    question: 'The other three choose C to accept changes. C receives WRITE X=6 and can exchange messages with both partners. When the links return, what will all five show?',
    choices: ['9. A could reach a majority when the client sent the write.', '6. The three on C’s side can make a lasting decision.', 'Each side will keep its own value after the links return.'], answer: 1,
    feedback: ['A had the votes to lead. Those votes never acknowledged this write. Only A and B stored 9.', 'C, D and E stored 6 in the same slot. C could confirm it, and A later replaced its 9.', 'Both sides briefly kept different instructions. A accepted C’s newer leadership and replaced the conflicting instruction.'],
    inspect: 'Watch the second slot in A’s list of instructions, called its log. Compare that slot with A’s applied value, the number its client could use.',
    explain: 'A and C both thought they led. That split is called split brain. Raft is the set of rules these machines use to agree. A majority is three of the five. To commit a write is to make it safe to keep. Being elected earlier gave A permission to propose 9. It did not give A three copies of 9. After the links heal, A can discard the unconfirmed instruction without undoing any applied change.',
    task: 'Now the client still wants 9. Make a new write it can rely on.',
    build: {prompt: 'Which action will let the client finish safely?', choices: ['Treat the original send time as proof.', 'Send 9 to C and wait until C applies it.', 'Read the old instruction from B.'], answer: 1,
      feedback: ['A timestamp says nothing about which machines stored a copy.', 'C can collect three acknowledgments, apply the new instruction and return success.', 'A copy of an unconfirmed instruction cannot settle the client’s request.']}
  },
  {
    id: 2, title: 'Break an election tie', shortTitle: 'Election timers', topic: 'Terms & split votes',
    opening: 'E is offline. Of the four computers still running, A and B both ask to lead. Each votes for itself. C hears A first, and D hears B first. An election round has a number called a term. You’ll find out how the next round can end the tie.',
    teach: [
      'When a follower stops hearing <strong>heartbeats</strong> (periodic empty “I am still alive” pings from the leader), its <strong>election timer</strong> expires. It increments its <strong>term</strong>, switches from follower to <strong>candidate</strong>, votes for itself, and sends <code>RequestVote</code> (vote-request) messages to every other server.',
      'Each server has <strong>at most one vote per term</strong>, saved on disk so a crash cannot make it vote twice. If two candidates start at the same <strong>tick</strong> (one simulated clock step) in a 4-node subset, each can collect 2 votes (itself + 1 neighbor) and stall—a <strong>split vote</strong>.',
      'To break ties without a central referee, every Raft server picks a <strong>randomized election timeout</strong> (wait time measured in ticks). One candidate’s timer fires sooner, bumps the term to <code>Term + 1</code>, and collects 3 votes before the other candidate even wakes up.'
    ],
    worked: {
      title: 'Worked Trace: How Randomized Timeouts Break a 2–2 Tie',
      steps: [
        'In Term 1, A and B time out together (E is offline). A gets votes from A, C (2 votes); B gets B, D (2 votes). Neither reaches 3.',
        'Both candidates stay stuck until a timeout expires. Suppose A picks wait = <code>4 ticks</code> and B picks wait = <code>9 ticks</code>.',
        'At tick +4, A’s timer fires first! A starts Term 2, votes for itself, and sends <code>RequestVote(term=2)</code> to B, C, and D.',
        'Because Term 2 &gt; Term 1, C and D grant their Term 2 votes to A immediately—giving A 3 votes before B’s 9-tick timer fires.'
      ],
      result: 'Different random wait times let one candidate win Term 2 cleanly, then send heartbeats to reset everyone else’s timer.'
    },
    question: 'A and B each have two votes. Which change can produce a leader?',
    choices: ['Count two votes as a win while E is away.', 'Ask C to vote twice in this term.', 'Let each computer choose its own wait before the next election.'], answer: 2,
    feedback: ['E is still a member. An election still needs three votes.', 'Each member has at most one vote per term. C cannot give its vote to both candidates.', 'With different waits, one candidate can reach three voters before another starts. A later collision could still cause another tie.'],
    inspect: 'A message called RequestVote asks a machine for its vote. Compare the vote totals at the tie. Step through the next clock ticks. The first computer whose timer expires asks again, in a higher numbered term.',
    explain: 'Without a clear winner, the machines draw new waiting times. If one times out early enough, its vote requests reach others before they ask to lead. A vote from a previous term does not bind the voter in this new term. A leader then sends regular messages to reset its followers’ timers.',
    task: 'Bring E back and confirm the elected leader can carry a write.',
    build: {prompt: 'How will you test whether the tie has actually cleared?', choices: ['Restart E, then replicate a test write through the elected leader.', 'Add the losing votes from the last two terms.', 'Give both candidates a turn accepting writes.'], answer: 0,
      feedback: ['E catches up and the new leader advances its committed position.', 'Votes from different terms cannot be combined.', 'Two leaders in the same term could choose different commands for the same slot.']}
  },
  {
    id: 3, title: 'Count the votes on each side', shortTitle: 'Majority quorums', topic: 'Majority quorums & stale leaders',
    opening: 'A leads five machines. A broken link puts A and B on one side and C, D and E on the other. Each side hears only its neighbors. You’ll decide which side can elect a leader and explain why two winners in one round are impossible.',
    teach: [
      'A <strong>quorum</strong> is the minimum number of votes needed to make a binding decision: for a 5-server cluster, <code>floor(5 / 2) + 1 = 3</code> (where <code>floor</code> rounds down to a whole number).',
      'Why 3? By simple counting, any two groups of 3 chosen from 5 servers must share at least <strong>1 overlapping server</strong>. Since a server can grant at most one vote per term, two different candidates can never both reach 3 votes in the same term.',
      'What about across different terms? An isolated old leader like A can still hold its old Term 1 title on the 2-server island—a <strong>stale leader</strong>. It can append proposals to its local log, but can never reach 3 copies to commit. Once links heal, any <code>AppendEntries</code> check-in or log-sync message from C’s higher Term 2 forces A back to follower.'
    ],
    worked: {
      title: 'Worked Trace: Minority Stale Leader vs. Majority Quorum',
      steps: [
        'Partition splits cluster into <code>[A, B]</code> (size 2) and <code>[C, D, E]</code> (size 3). A still thinks it leads in Term 1.',
        'On the minority side, A proposes writes—max 2 copies (A and B). <code>2 &lt; 3</code>, so nothing commits.',
        'On the majority side, C runs in Term 2 and collects votes from C, D, and E (3 of 5). C becomes Term 2 leader and commits writes.',
        'When the link heals, C sends an <code>AppendEntries(term=2)</code> heartbeat. A sees <code>2 &gt; 1</code> and immediately becomes a follower.'
      ],
      result: 'Only the 3-server majority can ever commit writes; the stale Term 1 leader steps down the instant it hears Term 2.'
    },
    question: 'A still calls itself leader. If C wins a new election, what can both sides do?',
    choices: ['Each side can confirm its own writes.', 'Only C’s side can confirm a new write.', 'Neither side can act until A resigns.'], answer: 1,
    feedback: ['A has only two reachable copies. It can accept a proposal but cannot confirm it.', 'C has three votes in a later term and three reachable copies. A still has its old title and only two copies.', 'C does not need A’s permission. It needs three votes from eligible members.'],
    inspect: 'Compare the term numbers beside the two leader labels. Count the members behind each label.',
    explain: 'Three votes form a quorum, a set large enough to decide. Two groups of three chosen from five must overlap. The shared voter can vote only once in one term. This rules out two winners in that term. Across terms, an isolated machine may still think it leads until a newer message reaches it.',
    task: 'Make both sides agree on who leads without restarting either side.',
    build: {prompt: 'Which evidence should cause A to step down?', choices: ['Its old election had exactly three votes.', 'B is still reachable.', 'A message from C carries the higher term.'], answer: 2,
      feedback: ['A won a valid election then. The old vote count does not tell it what happened since.', 'B can report only what it has observed.', 'Restoring the links lets C announce its term. A switches to follower when it sees that higher number.']}
  },
  {
    id: 4, title: 'Find the first mismatched slot', shortTitle: 'Matching log entries', topic: 'Log replication & backtracking',
    opening: 'A and D agree that the first instruction set X to 1. Their second slots disagree. Each instruction carries its term, the election round when it was written. D also has a third slot. D now leads and the link to A is back. You’ll trace how D finds the point where the two lists still match.',
    teach: [
      'Leaders replicate logs using <code>AppendEntries</code> messages. Every <code>AppendEntries</code> carries two consistency checks from the slot right before the new entries: <code>prevLogIndex</code> (slot number) and <code>prevLogTerm</code> (the term stored there).',
      'A follower accepts the incoming entries <strong>only if its own log has an entry at <code>prevLogIndex</code> with the exact same <code>prevLogTerm</code></strong>. If the slot is missing or its term differs, the follower replies <code>success: false</code>.',
      'When rejected, the leader decrements <code>nextIndex[follower]</code> (backing up one slot at a time) until it finds the last matching slot—then overwrites only the conflicting suffix while keeping the shared prefix untouched.'
    ],
    worked: {
      title: 'Worked Trace: Backing Up From Slot 3 to Slot 1',
      steps: [
        'Leader D holds <code>[1/1 X=1, 2/2 X=2, 3/2 Y=3]</code>. Reconnected follower A holds <code>[1/1 X=1, 2/1 X=8]</code>.',
        'D tries sending after <code>prevLogIndex = 3, prevLogTerm = 2</code>. A has no slot 3 → A rejects (<code>false</code>).',
        'D backs up and tries <code>prevLogIndex = 2, prevLogTerm = 2</code>. A’s slot 2 has Term 1 ≠ Term 2 → A rejects (<code>false</code>).',
        'D backs up to <code>prevLogIndex = 1, prevLogTerm = 1</code>. Match! A deletes conflicting slot 2 (<code>X=8</code>) and appends D’s slots 2 and 3.'
      ],
      result: 'Both logs now match identically: [1/1 X=1, 2/2 X=2, 3/2 Y=3], with zero damage to the shared slot 1.'
    },
    question: 'D first asks A to match slot 3. A ends at slot 2. What must D do next?',
    choices: ['Try an earlier slot and compare its term as well as its number.', 'Append after A’s last slot even if its term differs.', 'Erase everything on A, including the shared first slot.'], answer: 0,
    feedback: ['D backs up until both copies agree at the previous index and term. It then sends the suffix after that match.', 'Equal lengths can hide different instructions. A would retain a conflicting prefix.', 'The shared first instruction is already safe. Replacing it is unnecessary.'],
    inspect: 'D sends AppendEntries, a request to match a previous slot and then copy the following entries. Watch A reject a missing slot and a slot from the wrong term.',
    explain: 'The request names the previous position (prevLogIndex) and its election round (prevLogTerm). A accepts only if both match. The first conflicting incoming entry cuts off A’s old suffix. A heartbeat is the same request with no new entries. A match alone leaves the rest of the list intact.',
    task: 'Test the repaired prefix with one more instruction.',
    build: {prompt: 'How can you verify A will accept the next slot?', choices: ['Compare only the lengths of A’s and D’s lists.', 'Append a new value through D and compare A’s applied result.', 'Clear A’s first slot before D sends.'], answer: 1,
      feedback: ['Two logs of equal length can still disagree at the same slot.', 'The next append must match the repaired boundary before A can apply it.', 'The shared first slot belongs to the committed prefix.']}
  },
  {
    id: 5, title: 'Three copies from an older term', shortTitle: 'The Figure 8 trap', topic: 'Commit index safety',
    opening: 'A has returned to leadership in term 4. Its second instruction, X=2, dates from term 2. E once led in term 3 and still holds a different second instruction, X=8. You’ll test whether copying A’s older instruction to a third machine is enough to promise 2.',
    teach: [
      'You might think: “Once 3 of 5 machines hold slot 2, slot 2 is permanently safe!” That works for entries created in the <strong>current leader’s own term</strong>—but fails for entries left over from an <strong>older term</strong> (the famous <strong>Figure 8 trap</strong> from the Raft paper).',
      'Why? During an election, voters compare log freshness: a log with a <strong>higher last-entry term</strong> (Term 3 &gt; Term 2) beats a log with a lower last-entry term, even if the lower-term log is longer!',
      'Because A, B, and C only have Term 2 at the end of their logs, a returning E with Term 3 can win votes from B, C, D, and E—and overwrite <code>X=2</code> with <code>X=8</code>! Therefore, Raft’s golden commit rule states: <strong>a leader may only commit entries from its own current term by counting copies</strong>; doing so automatically commits all earlier entries too.'
    ],
    worked: {
      title: 'Worked Trace: Unsafe Old-Term Commit vs. Safe Current-Term Anchor',
      steps: [
        'A (Term 4) replicates old entry <code>2/2 X=2</code> to B and C. Now A, B, C hold slot 2 (Term 2). E (offline) holds <code>2/3 X=8</code> (Term 3).',
        'Unsafe branch: If A crashes before writing a Term 4 entry, E wakes up. E’s last term (3) &gt; C’s last term (2), so E wins Term 5 and erases <code>X=2</code>!',
        'Safe branch: Instead of committing slot 2 directly, A writes a new Term 4 entry <code>3/4 Y=4</code> and copies it to B and C.',
        'Once 3 machines hold <code>3/4</code> (Term 4 &gt; Term 3), E can no longer win any vote from A, B, or C. Both <code>X=2</code> and <code>Y=4</code> commit safely!'
      ],
      result: 'Counting copies only commits entries from the leader’s own term (Term 4), which permanently locks in the older prefix underneath.'
    },
    question: 'When A sees X=2 on A, B and C, may it advance its safe position to slot 2?',
    choices: ['Yes. Three identical copies always settle a five-member cluster.', 'Yes, once E is offline.', 'No. A first needs three copies of an entry from its own term.'], answer: 2,
    feedback: ['E has a later final log term than those three. If A fails now, E can still win a future election.', 'An offline E may return with its term-3 instruction intact.', 'An entry from term 4 changes which logs can win future votes. Committing that new entry also covers the older prefix.'],
    inspect: 'Compare each log entry’s term with the term of the current leader. commitIndex is the last slot a machine knows is safe.',
    explain: 'Figure 8 in the Raft paper follows two possible futures from this point. Try the other branch. A stops, E restarts and the links heal. C compares its last entry (term 2) with E’s (term 3). E can win that vote and replace X=2. For equal final terms, a voter requires a log at least as long as its own. If A first copies a term-4 entry to three machines, E can no longer beat their logs. Even counting its own vote and D’s, E has at most two.',
    task: 'Take the safe branch. Keep X=2 and prove an entry from term 4 is committed.',
    build: {prompt: 'What can A replicate to make the prefix safe?', choices: ['A new term-4 instruction after X=2.', 'The same term-2 instruction one more time on B.', 'A new term number written over the old entry.'], answer: 0,
      feedback: ['A commits the new entry by counting three copies in its own term. All entries before it become safe too.', 'A repeated acknowledgment from B is still one machine and the entry still belongs to term 2.', 'A log entry keeps the term in which its leader created it.']}
  },
  {
    id: 6, title: 'Distinguish a late packet from a lost one', shortTitle: 'Fault injector', topic: 'Partition, drop & delay',
    opening: 'A, B and C are on one side of a broken network. D and E are on the other. A needs both B and C to confirm a change. You’ll make one message arrive late and make another disappear, then decide which fault needs a resend.',
    teach: [
      'Real networks misbehave in three distinct ways: a <strong>partition</strong> cuts links between groups of nodes; a <strong>delay</strong> holds a packet in transit for extra clock ticks; a <strong>drop</strong> deletes a packet completely so it never arrives.',
      'Crucially, Raft only counts a follower toward a majority quorum <strong>after the follower’s acknowledgment actually comes back</strong>—never just because the leader sent a message.',
      'If C’s packet is dropped while D and E are cut off, A and B (2 copies) stall until the leader sends a <strong>retry</strong> <code>AppendEntries</code> that successfully reaches C.'
    ],
    worked: {
      title: 'Worked Trace: Delayed Packet vs. Dropped Packet',
      steps: [
        'Partition: <code>[A, B, C] | [D, E]</code>. Leader A proposes <code>X=9</code> and sends <code>AppendEntries</code> to B and C.',
        'Faults injected: B’s packet is delayed by <code>+4 ticks</code>; C’s packet is dropped.',
        'Even after 4 ticks when B finally receives and acknowledges <code>X=9</code>, only A and B hold it (2 of 5 &lt; 3).',
        'A must send a fresh retry to C. When C receives it and replies, A reaches 3 copies and commits <code>X=9</code>.'
      ],
      result: 'A delayed packet eventually delivers; a dropped packet requires a retry before the 3rd copy can confirm.'
    },
    question: 'The copy for B is delayed and the copy for C is dropped. Will waiting for B alone let A confirm the write?',
    choices: ['Yes, because A sent three copies.', 'No, because only A and B will have stored it.', 'No, because a delayed message never arrives.'], answer: 1,
    feedback: ['A cannot count a message just because it sent it. C never received this one.', 'A plus B makes two. A still needs a fresh successful exchange with C or another reachable voter.', 'Delay adds clock ticks before delivery. A drop removes the message entirely.'],
    inspect: 'In the message list, compare the delayed packet’s arrival tick with the dropped packet. Count copies after the delay expires.',
    explain: 'A partition blocks messages across a cut in both directions here. A drop removes one packet. A delay changes when it can arrive. None of these faults erases a stored instruction. A leader periodically retries replication, which can restore progress when a path works again.',
    task: 'Keep the cut in place. Recover the write using just the three reachable machines.',
    build: {prompt: 'Which operation can supply the missing third copy?', choices: ['Wait for the removed packet to arrive.', 'Count D as reachable because it is alive.', 'Send A’s replication request to C again.'], answer: 2,
      feedback: ['A removed packet has no arrival tick.', 'An online machine across the cut still cannot receive A’s request.', 'The retry reaches C, whose acknowledgment gives A its third copy.']}
  },
  {
    id: 7, title: 'Catch up from a saved state', shortTitle: 'Snapshot install', topic: 'Log compaction & snapshot install',
    opening: 'E stopped after X became 1. While E was away, A applied two more changes. A saved the resulting values and discarded those first three instructions. That saved state is a snapshot. You’ll bring E back and catch it up even though it cannot fetch the missing instructions.',
    teach: [
      'A production database cannot keep millions of log entries in memory forever. Once entries are committed and applied, a server takes a <strong>snapshot</strong>—saving the current key-value state (e.g., <code>{X: 3}</code>) plus the boundary it covers (<code>lastIncludedIndex</code> and <code>lastIncludedTerm</code>)—and deletes the compacted log prefix.',
      'When a lagging follower like E reconnects and needs slot 2 (which A already deleted!), A cannot send <code>AppendEntries</code>. Instead, A sends an <code>InstallSnapshot</code> message carrying the saved state and boundary.',
      'E installs the snapshot (jumping straight to <code>lastApplied = 3</code> with <code>{X: 3}</code>), keeps the exact numbering of any entries after slot 3, and then receives slot 4 normally via <code>AppendEntries</code>.'
    ],
    worked: {
      title: 'Worked Trace: Bridging a Deleted Log Prefix With InstallSnapshot',
      steps: [
        'A applies slots 1, 2, 3 (leaving <code>X=3</code>), takes a snapshot at boundary <code>index=3, term=1</code>, and trims slots 1–3. Then A appends slot 4 (<code>Y=7</code>).',
        'Offline E wakes up holding only slot 1. A tries <code>nextIndex[E] = 4</code>, fails, and sees E needs slot 2—already compacted!',
        'A sends <code>InstallSnapshot(index=3, term=1, state={X:3})</code> to E. E loads <code>X=3</code> and sets <code>lastApplied = 3</code>.',
        'Now A sends <code>AppendEntries(prevLogIndex=3, prevLogTerm=1, slot 4)</code>. The boundary matches, so E applies <code>Y=7</code>!'
      ],
      result: 'E jumps cleanly across the deleted prefix and catches up to {X: 3, Y: 7} without renumbering any slots.'
    },
    question: 'A still has a fourth instruction. What must E receive to use it?',
    choices: ['The saved values and their last included slot and term, then slot 4.', 'Only slot 4, regardless of E’s earlier state.', 'A new slot 1 with the current value of X.'], answer: 0,
    feedback: ['E installs state through slot 3. Its saved index and term then match the predecessor required for slot 4.', 'Slot 4 assumes everything through slot 3 has already been applied.', 'Renumbering entries would break comparisons with every other machine’s log.'],
    inspect: 'Find the saved boundary on A and the shorter history on E. InstallSnapshot sends that boundary and its values to E. The next AppendEntries can start immediately after it.',
    explain: 'Compaction removes old instructions after their effects have been saved. The snapshot remembers what slot and term it covers, plus the list of machines allowed to vote there. Later entries keep their original numbers. Suppose E already has slot 4. It can keep that entry if its slot 3 matches the snapshot’s term. A different term at slot 3 breaks that link. lastApplied is the last slot whose effects a machine has put into its local values.',
    task: 'Prove that E can use another write after installing the snapshot.',
    build: {prompt: 'Which check exercises both the saved values and the remaining log?', choices: ['Confirm E has an empty list of old instructions.', 'Send a later change through A, then compare the actual values on E.', 'Renumber the first remaining entry to 1.'], answer: 1,
      feedback: ['The length of a retained log does not tell you the state it represents.', 'E keeps the values restored from the snapshot and applies the following changes at their original positions.', 'The last included slot must match the next entry’s predecessor.']}
  },
  {
    id: 8, title: 'Change the voting roster', shortTitle: 'Joint consensus', topic: 'Membership changes',
    opening: 'A, B and C vote today. Tomorrow C, D and E should vote. C leads the change. If machines switch lists independently, A and B could claim an old win while D and E claim a new one. You’ll test a safer handover using both rosters.',
    teach: [
      'Why can’t servers simply switch their configuration from <code>Old = {A, B, C}</code> to <code>New = {C, D, E}</code> all at once? Because each server picks up a config file at a slightly different time—creating a window where <code>{A, B}</code> thinks it is a majority of Old while <code>{D, E}</code> thinks it is a majority of New!',
      'Raft prevents this with a two-step bridge called <strong>joint consensus</strong> (<code>C_old,new</code>). First, the leader logs a joint configuration entry containing both lists. While <code>C_old,new</code> is active, every commit and every election requires <strong>a majority of Old AND a separate majority of New</strong>.',
      'Once <code>C_old,new</code> commits, no old-only or new-only split can win. The leader then logs the final <code>C_new = {C, D, E}</code> entry; once that commits, A and B gracefully retire from voting.'
    ],
    worked: {
      title: 'Worked Trace: Two Independent Majorities During Handover',
      steps: [
        'Old roster = <code>{A, B, C}</code> (needs 2 of 3). New roster = <code>{C, D, E}</code> (needs 2 of 3). Leader C logs joint entry <code>C_old,new</code>.',
        'Suppose A, B, and C store <code>C_old,new</code>. That is 3 of 3 in Old—but only <strong>1 of 3</strong> (C alone) in New! The handover stalls.',
        'Now reconnect D so D receives <code>C_old,new</code>. C + D = 2 of 3 in New, and A + B + C = 3 of 3 in Old. Both majorities agree, so <code>C_old,new</code> commits!',
        'C logs final <code>C_new = {C, D, E}</code> and replicates it to D. Once 2 of 3 in New confirm, the handover finishes safely.'
      ],
      result: 'Requiring majorities of BOTH rosters during the bridge prevents two disjoint groups from ever electing competing leaders.'
    },
    question: 'During the handover, A, B and C have stored the change. Is that enough?',
    choices: ['Yes. Three of the five machines have a copy.', 'Yes. C belongs to both lists, so its vote counts twice in each.', 'No. The new roster still needs D or E alongside C.'], answer: 2,
    feedback: ['One combined headcount misses the new roster’s missing second vote.', 'C counts once in each roster. In the new roster, C is only one of three.', 'A, B and C cover the old roster. Only C is in the new one, which needs two of three.'],
    inspect: 'Count old members and new members separately. C_old,new means both rosters are in force together. Each decision during this phase needs a majority of each.',
    explain: 'C first proposes the joint roster. After majorities of both lists have accepted it, C can propose the final new-only roster. This second entry finishes the handover when the new majority commits it. The membership instructions travel in the same ordered log as ordinary writes.',
    task: 'Finish the handover and check a write with only the new voters connected.',
    build: {prompt: 'Which sequence preserves a deciding group throughout?', choices: ['Connect D, finish the joint entry, then commit the new roster.', 'Remove A and B before either roster entry commits.', 'Tell each member to pick whichever roster gives a win.'], answer: 0,
      feedback: ['C and D supply a new majority. Once the handover finishes, C, D and E can confirm writes on their own.', 'Removing voters before the joint decision leaves no agreed handover point.', 'Separate choices could create two groups that never share a voter.']}
  },
  {
    id: 9, title: 'Recover the booking desk', shortTitle: 'The recovery exam', topic: 'Full cluster challenge',
    opening: 'A booking desk asked to reserve four places (X=4) and received success. At that instant A, B and C held the instruction. A broken link separates A and B from C, D and E. Then C stops. Another client asks A for X=7 and gets no reply. You’ll restore service and preserve the booking the desk already confirmed.',
    teach: [
      'In this final incident exam, combine everything you learned across Lessons 1–8: <strong>quorums</strong>, <strong>log freshness</strong>, and <strong>partition healing</strong>.',
      'First check which writes actually committed: <code>X=4</code> reached 3 nodes (A, B, C) and was confirmed to the client. Later, <code>X=7</code> only reached A and B (2 nodes)—it is uncommitted.',
      'On the right side of the cut, D and E alone only have 2 nodes and lack <code>X=4</code>. If you simply heal the partition first while A still leads, or let D/E run without C, you risk losing or stalling service. Instead, bring C back on its 3-node side first, elect C, prove new writes work with <code>Y=1</code>, and <em>then</em> heal the partition so A and B drop the uncommitted <code>X=7</code>!'
    ],
    worked: {
      title: 'Worked Recovery Plan: Majority First, Heal Second',
      steps: [
        'Inspect all 5 logs: A and B have committed <code>X=4</code> plus uncommitted <code>X=7</code>. C (stopped) has committed <code>X=4</code>. D and E have empty logs.',
        'Restart C on the <code>[C, D, E]</code> side while keeping the partition in place.',
        'Elect C (its log has <code>X=4</code>, fresher than D and E), then write and commit probe <code>Y=1</code> across C, D, and E.',
        'Now heal the network (<code>lab.heal()</code>) and sync. A steps down, drops uncommitted <code>X=7</code>, and all 5 nodes converge on <code>{X: 4, Y: 1}</code>.'
      ],
      result: 'Confirmed booking X=4 survives everywhere, uncommitted X=7 is cleanly erased, and the healed cluster proves live writes with Y=1.'
    },
    question: 'Before any repair, which result can the desk rely on?',
    choices: ['X=7, because A wrote it after X=4.', 'X=4 stays safe, but neither side can confirm a new booking.', 'D and E can elect a leader and replace X=4.'], answer: 1,
    feedback: ['A and B have only two copies of the later request. Its outcome is uncertain to the client.', 'A’s side has two members. D and E also have two live members. The confirmed booking survives even while nobody can confirm a new one.', 'D and E cannot win with just two votes. A candidate missing the confirmed instruction also cannot get C’s vote after C returns.'],
    inspect: 'Inspect all five logs before choosing a repair. Identify the machine on the larger side that both holds X=4 and can become its third voter.',
    explain: 'The desk needs two separate results. The confirmed booking must survive. A new booking must be able to finish. An old leader label or a restarted process proves neither. Use the surviving copy on C, then test the new service with a separate field Y.',
    task: 'Keep the cut while service resumes on C’s side. Confirm Y=1 there, heal the cut and check that every machine applies X=4 and Y=1.',
    build: {prompt: 'Choose the recovery plan that passes both checks.', choices: ['Keep C down and ask D and E to confirm Y=1.', 'Accept A’s pending X=7 as the desk’s last confirmed booking.', 'Restart C, elect it with D and E, confirm Y=1, then reconnect all five.'], answer: 2,
      feedback: ['Two reachable machines cannot confirm the probe. C’s surviving copy and vote are both useful here.', 'The success receipt was for 4. A never collected a third acknowledgment for 7.', 'C brings the confirmed prefix to the new majority. Its probe commits before the cut heals, then A and B replace the pending 7.']}
  }
];
