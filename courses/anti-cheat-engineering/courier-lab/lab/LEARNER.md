# Repair a server-owned pickup rule

You will restore one server distance check and prove that legal delivery still works.

A client sends `{seq:1, move:'idle', interact:true}` while its courier is 1,500 mm from the core. `seq` orders inputs; `interact` asks for pickup. You may expect the distant request to fail. The starter server outputs `cargo:true` because its range guard is missing. Run `npm run lab:prepare`, enter the printed workspace, and record why the client request cannot decide cargo.

## Trace and predict the decision

The server keeps courier and core positions. A **tick** is one 50 ms game step. On the next tick, the server evaluates the staged interaction.

The allowed pickup radius is 250 mm, including its edge. Compare squared distance on both axes:

```text
distanceSquared = (courier.x - core.x)^2 + (courier.y - core.y)^2
allowedSquared  = 250^2
```

The server also owns `cargo`, `score`, and `nextInteractTick`. The last field is the first tick when another interaction may run. A request contains none of those values.

| Offset from target | Squared distance | Decision |
| --- | ---: | --- |
| `(250, 0)` | `62,500` | permit |
| `(251, 0)` | `63,001` | refuse |
| `(150, 200)` | `62,500` | permit |
| `(200, 200)` | `80,000` | refuse |

Write these predictions in `predictions.json`. Keep the first answers after later feedback. Put calculations and revisions in `lab/response.md`.

## Policy contract

Open `defense.mjs`. The function `interactionDenial(actor, target, tick)` returns a refusal reason or `null`. Find `LAB_PROXIMITY_GUARD`.

The existing cooldown decision must remain first. Add the two-axis range decision before pickup can change cargo or score. Use server positions, not request values.

```text
request asks -> server reads positions -> server checks cooldown and range -> state may change
```

Check a sibling circle before editing. A radius of 5 permits `(3,4)` because `3^2 + 4^2 = 25`. It refuses `(4,4)` because `32 > 25`. A square check on each coordinate would accept the wrong shape.

## Run the owner check

After saving the first prediction, run:

```sh
npm run lab:check -- --assistance none
```

Replace `none` with the help used. The check starts separate servers and sends real HTTP requests. It must show both outcomes:

| Case | Expected server state |
| --- | --- |
| remote pickup | `cargo:false` |
| legal pickup and delivery | cargo changes once, then score changes once |

A refusal alone is weak evidence. A guard that rejects every request also refuses the remote case. Read the expected and actual state for both cases.

The checker stores captured `defense.mjs`, your response, help record, and result under `artifacts/attempts`. It keeps earlier attempts. Append the first failed field and the reason for your repair to `lab/response.md`.

## Test transfer

Answer these in `lab/response.md`:

1. Why can a browser distance check not protect server cargo?
2. Why must a repeated legal request become a no-op instead of a cheating claim?
3. What can the server infer when a modified client sends the same legal messages?
4. A repair station has a 400 mm radius and charges one resource once. Name one edge test, one invalid-state test, and one retry test.

For the last case, include request identity. A retry after a lost response must not charge again.

## Compare and try a fresh case

After a captured check, open `prediction-feedback.json`. Append a correction without deleting the first answer. Then complete `fresh-practice.json` and run:

```sh
npm run lab:practice -- --assistance "none"
```

Record actual hints, reference views, or AI help. A blank required answer blocks feedback. Older workspaces keep their original format; do not replace their records.
