# 09 · Remember a vote after a crash

Keep one approval after a process stops and starts again.

A voter starts with an empty **journal** (saved vote log) and receives a request for block `X` at height `7`. Speed-first intuition sends `X` to **peers** (other voters) right away, then saves it. The checker rejects that order and requires `persist` before `send`, because a **crash** (abrupt stop) after sending erases `X` and lets a restart approve a different block `Y` at height `7`.

Run `node restart.mjs check` in Node.js (the supplied `restart.mjs` checker tests this ordering):

```sh
node restart.mjs check
```

![Persist saves X before send exposes it; after crash and restart, the journal still remembers X.](figures/09-crash-restart.svg)

## One forgotten vote changes the fault count

A **block** is a parent-linked batch of accepted transactions. Its **height** is its numbered position. A **certificate** is a saved set of three different matching votes for one block. Voter `a` approves X and Y on purpose. Voter `b` sends X, crashes before saving that choice, and approves Y after restart. Voter `c` approves only X. Voter `d` approves only Y.

| Block | Voters | Certificate? |
| --- | --- | --- |
| X | `a`, `b`, `c` | yes |
| Y | `a`, `b`, `d` | yes |

The groups overlap at `a` and `b`. One is malicious. The other forgot an observed vote. The earlier assumption of at most one **equivocator**, a voter that approves competing blocks at one height, is now false. The certificate checker should accept both certificates because both contain authentic votes.

Write both voter groups before coding. The function you build can prevent `b` from forgetting. It cannot stop `a` from bypassing that function.

## Save before sending

An **effect** is one requested action. A `persist` effect appends a vote to committed history. A `send` effect signs the vote and exposes it to peers. The model runs effects in order. A crash drops the remaining effects but keeps committed history. A failed `persist` stops the list. Only one request runs at a time.

| Order | Crash point | Recovered journal | Risk |
| --- | --- | --- | --- |
| `send`, `persist` | after `send` | empty | Y looks new after restart. |
| `persist`, `send` | after `persist` | X saved | Y conflicts and must fail. |
| `persist`, `send` | after both | X saved | Retrying X is safe. |

A saved but unsent vote can delay progress. Keep it. Missing peer acknowledgment does not prove that no peer observed the vote.

{{practice:09a}}

## Implement the planner

Keep `work/protocol.mjs`. Start the separate vote guard:

```sh
node lab.mjs lesson 09
node restart.mjs start
node restart.mjs check
```

The first check must report `NOT_IMPLEMENTED`. Edit `work/vote-guard.mjs`. Running `start` again refuses to overwrite it.

Implement `planVote(journal, request)` as a **pure function**, code whose result depends only on its inputs and that does not change them. Each vote record has exactly `height` and `blockId`.

| Field | Valid value |
| --- | --- |
| `height` | A nonnegative safe integer |
| `blockId` | Exactly 64 lowercase hexadecimal characters |
| `journal` | An array of vote records for one voter key |

Validate the entire journal first. Malformed history or two different block IDs at one height returns exactly `{ok:false,code:'JOURNAL'}`. Identical duplicate records are allowed, even when separated. Do not return early when one record matches the request.

Next validate the request. Malformed input returns `{ok:false,code:'REQUEST'}`. Then apply this decision table:

| History at requested height | Result |
| --- | --- |
| No vote | `{ok:true,effects:[persist,send]}` for the requested vote |
| Same block ID | `{ok:true,effects:[send]}` |
| Different block ID | `{ok:false,code:'CONFLICT'}` |

Each effect has `{type:'persist'|'send',vote:{height,blockId}}`. Never change the journal or request. Retries must not add journal records.

The journal is a map of choices by height, not a highest-height marker. An unseen lower height is allowed. A recorded lower height remains protected after later votes. This small interface adds no rule for rounds or vote phases.

Before coding, answer three questions:

1. Which data structure makes one choice per height clear?
2. Why must journal validation finish before a retry returns?
3. Which effect can safely happen first?

The supplied `validVote` and `sameVote` helpers in `lib/restart-model.mjs` are optional.

Run `node restart.mjs check` after each repair. Checks cover retries, malformed recovery, write failure, and 729 three-request schedules. Each schedule combines three requests with three crash cuts. This is bounded exploration, not a proof for all inputs. Receipts save source in `work/restart-attempts/` before execution.

## Predict, crash, compare

Create `work/restart-report.md`. Predict X followed by conflicting Y for each row:

| Run | Stop point |
| --- | --- |
| 1 | Crash before effect 0 |
| 2 | Crash after effect 0 |
| 3 | Finish both effects, then restart |

Record the recovered journal, emitted votes, and possible certificates. Repeat the prediction for the unsafe send-before-persist order.

```sh
node restart.mjs simulate crash
```

The experiment first runs module 07 checks. If those fail, certificate results are blocked. Inspect `learner.rows` and `sendBeforePersistControl.rows` in the receipt. A correct guard produces no crash-only row with two certificates. The unsafe control exposes the gap after its first effect.

All signatures can be authentic while the certificates conflict. Signatures prove who approved bytes. They do not enforce one approval per height.

The block IDs are synthetic names. This experiment does not execute their transactions or choose a branch. Each run creates new in-memory keys, so compare decisions and voter sets instead of signature bytes.

## Changed case: storage forgets committed history

Now allow a **rollback**, recovery from an older saved snapshot that erases a committed vote. Voter `d` is malicious. Restarted voter `c` forgets. Voter `b` approves only X, and `a` approves only Y. The height is 19.

Predict the result, then run:

```sh
node restart.mjs simulate rollback
```

Find a row where X was saved and sent before rollback, yet Y was later sent. Name both three-voter groups and their overlap. An empty erased journal looks identical to a fresh journal when both are passed as `[]`. A pure function cannot recover missing history.

A stronger system needs an external assumption, such as a record that cannot roll back or one exclusive signer. This model does not implement either feature.

{{practice:09b}}

## Deliver evidence and state the boundary

Your report needs the saved predictions, source hashes, receipt paths, one unsafe trace, one safe trace, and the rollback counterexample. Explain duplicate resending versus a conflicting vote. Explain why rejecting every request preserves silence but fails progress. Add one threat outside the model, such as two processes sharing one signing key with separate journals.

| Reasoning dimension | Full-credit evidence |
| --- | --- |
| Effect order and retry | A concrete trace |
| Two certificate sets | Named voters and overlap |
| Rollback limit | Why erased and fresh journals look the same |
| Model boundary | Crash model versus real storage |

Each dimension receives 0, 1, or 2. The target is passing checks and 2 in every dimension. It is not a validated mastery threshold.

The journal is an in-memory model. Keys survive simulated crashes inside one process, then disappear when it exits. The lab does not test `fsync`, torn writes, real power loss, key migration, concurrent signers, hostile storage, or network transport. It provides no round locking, finality proof, or guaranteed progress after split votes.

Tendermint documents flushing its consensus **write-ahead log**, a record saved before later actions, before processing its own messages. This lab isolates that ordering lesson. It does not implement Tendermint's log or signing protocol. See `SOURCES.md` for the reference.
