# Admit new input and test its lifetime

You will write one input policy and an HTTP scenario that catches order and expiry defects.

State says `lastSeq:7` and **movement** `W`, the saved direction. A client sends older input `{seq:6, move:'E', interact:true}`. `seq` is an order number; `interact` asks for one action. You may expect east movement. The real server outputs `status:'stale'` and changes nothing. Run `npm run order:prepare`, enter the printed workspace, and save that prediction before editing.

## Policy contract

`admitInput(state,input,tick)` returns `{status,next}`. A **tick** is one 50 ms server step.

| Field | Plain meaning |
| --- | --- |
| `lastSeq` | greatest accepted input number |
| `lastSeen` | tick that accepted the newest input |
| `expiresAt` | last tick where movement remains active |
| `move` | `N`, `S`, `E`, `W`, or `idle` |
| `pendingInteract` | whether the next tick owes one interaction |

If `input.seq <= state.lastSeq`, return `stale` with every state field unchanged. A stale input cannot add an interaction.

For a newer input, return `admitted`. Set `lastSeq`, `lastSeen`, and `expiresAt = tick + 4`. Replace movement. Combine the old and new interaction bits with logical OR.

`movementActive(state,tick)` reads state without changing it. **Expiry** is the final active tick. Tick `T+4` is active; `T+5` is inactive.

## Trace one collision

Start from this state:

```js
{ lastSeq: 7, lastSeen: 10, expiresAt: 14, move: 'W', pendingInteract: false }
```

Apply `{seq:6, move:'E', interact:true}` at tick 12. Write every output field in `predictions.json`. Explain why the request spelling cannot override the order rule.

Then trace a newer idle input when `pendingInteract:true`. The pending action stays true until the engine consumes it.

| Boundary | `movementActive` |
| --- | --- |
| `expiresAt` | `true` |
| `expiresAt + 1` | `false` |

## Implement the policy

Edit `admission.mjs` in the workspace. The untouched functions throw because the learner policy is incomplete. The engine still owns identity, position, cargo, score, and tick order.

Start the completed workspace with `npm start` if you want to inspect the game. Stop it with Ctrl-C.

## Build an independent HTTP scenario

Export `async function scenario({base,advance})` from `learner-scenario.mjs`. `base` is the local server address. `advance(n)` moves the owner test clock by `n` ticks.

Use `join`, `input`, and `state` from `clients/http-client.mjs`. An HTTP 200 response means the request was handled. It does not mean an interaction changed game state.

```js
import assert from 'node:assert/strict';
import { join, input, state } from './clients/http-client.mjs';

export async function scenario({ base, advance }) {
  const { token } = await join(base);
  const response = await input(base, token, 1, 'idle', true);
  assert.equal(response.status, 200, 'well-shaped input reaches admission');
  await advance(1);
  const seen = await state(base, token);
  assert.equal(seen.actor.cargo, false, 'remote pickup must not grant cargo');
  assert.equal(seen.lastDecision.reason, 'range', 'owner denies distant interaction');
}
```

Use assertions on returned server state. Cover these behaviors:

| Behavior | Observation that separates it |
| --- | --- |
| older or equal input | direction, sequence, and pending action stay unchanged |
| expiry | four active steps, then stop |
| renewal at `T+4` | the next step still runs |
| state polling | reading does not extend expiry |
| retry | no repeated action and no advisory finding |
| clumped delivery | at most one interaction per tick |

Each run starts at tick 0. Seeds `17`, `31`, and `99` change the core position. Actors start at `(1000,1000)` and move 250 mm per active tick. Keep expiry cases away from walls.

## Run the check

Save predictions, then run:

```sh
npm run order:check -- --assistance "none"
```

The checker runs two correct policies and seven wrong variants. Your scenario must pass both correct versions and fail each wrong one through ordinary assertions. A crash or timeout is runner failure, not a detected defect.

Inspect the surviving variant and add the missing state observation. Preserve earlier attempts and append repairs to `response.md`.

## Transfer and fresh practice

Explain why polling must not renew movement. Then design one case where a late newer input resumes movement without repaying missed steps.

After a captured check, complete `fresh-practice.json` and run:

```sh
npm run order:practice -- --assistance "none"
```

Keep first answers and record all help used.
