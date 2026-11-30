# Capstone author notes

Learners implement `repair(state,actorId,request)` and an independent HTTP scenario. An **actor** is one player in the saved game state. Preparation copies starter policy and scenario files, the client helper, prompt, learner guide, and response form. Keep reference policies, scenarios, fixtures, and controls outside the learner workspace.

## Runtime boundary

| Module | Contract |
| --- | --- |
| `server.mjs` | ephemeral loopback repair server and owner move control |
| `client.mjs` | learner-safe session, state, and submit helpers |
| `fixtures.mjs` | pure policy cases plus scenario panel |
| `scenario-worker.mjs` | fresh process and server per variant |

Sessions start with **energy**, the number of repair points, at 4 and credits at 6. Repairs cost 2, add up to 3 energy, cap at 10, use a 400 mm radius, and retain two successful receipts per actor.

HTTP 200 carries rule decisions. HTTP 400 rejects malformed bodies. HTTP 401 rejects missing or unknown sessions. Policy exceptions return 500 without committing state.

The scenario **panel**, a set of policies run against the same cases, uses two correct controls and named wrong variants. Ordinary assertion failures can detect a defect. Crashes, runs that take too long, missing results, and excess output are runner failures.

Validate:

```sh
node --test tests/capstone.test.mjs
```

The panel catches the listed wrong behaviors in its cases. It does not isolate untrusted code or test simultaneous live requests.
