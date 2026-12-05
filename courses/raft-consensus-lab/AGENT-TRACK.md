# Agent Track: Build Raft With Your Coding Agent

A bank stores your balance on five servers so one dead machine cannot lose it. Raft is the rulebook those servers follow to agree on every write; it runs inside etcd (the database behind Kubernetes), CockroachDB and Consul. A coding agent can write a Raft node in minutes. It will also, very often, slip in a bug that passes every happy-path test and loses a saved write the first time a cable breaks.

In this track you steer your agent (Claude Code, Codex, Cursor or another) through five rungs, from elections to crash safety. Each rung gives you a prompt that makes the agent state its rules before it writes code. It also names the **trap**: the subtle bug agents usually write on that rung. A test suite then runs the exact network failure that exposes it.

You need Node.js 22 or newer and basic JavaScript. No packages to install. If you have not met Raft before, try the [browser lessons](index.html) first, or read the six words below.

## Six words you need

- **Leader:** the one server that accepts writes and copies them to the others. The others are **followers**.
- **Term:** a numbered era. Each election starts a new term, and each term has at most one leader. A higher term always wins an argument.
- **Vote:** in an election, each server votes for at most one candidate per term. A candidate needs a **majority** (3 of 5 servers) to lead.
- **Log:** the ordered list of writes each server keeps. Each position is a **slot**; each entry remembers the term it was written in. `x=2` means a write that sets the stored value `x` to 2.
- **Committed:** the leader has promised the client the write is saved. A committed write must never be lost or replaced.
- **Partition:** a cut network link. Servers on each side keep running but cannot hear each other.

The rung prompts cite the Raft paper, *In Search of an Understandable Consensus Algorithm* (Ongaro and Ousterhout, 2014): §5.4.1 is the voting rule, §5.4.2 and its Figure 8 are the commit rule.

## How it works

You (and your agent) create `agent-track/src/mine/raft.mjs`, exporting a `Node` class. The simulator is provided. A node never touches a real network: it pushes messages onto `this.outbox`, and the deterministic `Cluster` in `src/reference/cluster.mjs` delivers them one at a time. The cluster can cut links (both ways or one way), crash a server, restart it from its saved storage, and run election timers from a seeded random generator. It also keeps two ledgers and flags any **two leaders in one term** or any **two different commands applied at the same log slot**.

```sh
cd courses/raft-consensus-lab/agent-track
node --test test/                                   # reference implementation, all rungs
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-01.test.mjs   # your node, one rung
```

Every suite does two things. It runs the correct-rule scenarios against an implementation: the provided reference by default, yours when `RAFT_IMPL` names your file. It also runs the matching trap from `src/traps/` and asserts that the trap **breaks**: a lost write, a gridlock, a stale read or a double leader. A passing run ends with `ℹ fail 0`. If a trap ever starts passing, the test that should catch it has gone soft.

## The five rungs

| Rung | You build | The trap agents write | What the test shows |
| --- | --- | --- | --- |
| [1](agent-track/prompts/rung-01.md) | A node that talks only through the simulator: terms, votes, randomized election timers | Keeping last term's vote after moving to a higher term; voting for the longer log instead of the newer last term (Raft §5.4.1) | Identical timers split every vote forever; sticky votes gridlock the survivors; a stale equal-length candidate wins and overwrites a committed write |
| [2](agent-track/prompts/rung-02.md) | Copying the leader's log to followers (the AppendEntries message): reject gaps, and catch up a far-behind follower a whole term at a time | Deleting every follower entry after the slot the message builds on, even when they match | A delayed duplicate deletes a committed entry |
| [3](agent-track/prompts/rung-03.md) | The commit rule (Raft §5.4.2) | Committing an old-term entry because it sits on a majority | The exact 5-server Figure 8 script: x=2 reported saved, then overwritten by x=3 |
| [4](agent-track/prompts/rung-04.md) | Reads that never return old data, by hearing from a majority after the read arrives (ReadIndex); handing leadership to a chosen server | Answering reads whenever `role === 'leader'` | A cut-off old leader serves x=1 after the new leader committed x=2, in symmetric and one-way partitions |
| [5](agent-track/prompts/rung-05.md) | Saving term, vote and log before any reply; folding old log entries into a snapshot and sending it to a far-behind follower (InstallSnapshot) | Batching the durable write until the next timer tick | A voter crashes after saying yes, forgets, and votes again: two leaders in term 1 |

## Working a rung

1. Open the rung prompt. Its **architect prompt** asks the agent to state its rules first; paste it to your agent. Do not let it write code until it has answered the questions in the prompt.
2. Compare its answers to the **contract**, the prompt's list of rules the code must keep. If a rule is missing or vague, push back before any code exists.
3. Let it implement. Run the rung's tests with `RAFT_IMPL` pointing at your file.
4. Ask the **review-gate question**, the prompt's one question about the trap, and make the agent point at the line that answers it.
5. Read the trap file for that rung. Explain to yourself, in one sentence, which scenario it breaks and why.

## Files

- `agent-track/src/reference/raft.mjs`: reference node (about 350 lines).
- `agent-track/src/reference/cluster.mjs`: deterministic network, crash/restart and safety ledgers.
- `agent-track/src/traps/`: one file per realistic bug, each a small subclass of the reference.
- `agent-track/test/rung-01..05.test.mjs`: the suites; `test/subject.mjs` picks the implementation.
- `agent-track/prompts/rung-01..05.md`: architect prompt, contract, review gate and verify command per rung.

The browser lessons in this course show each failure as a picture you can poke. This track is where you make an implementation survive them.
