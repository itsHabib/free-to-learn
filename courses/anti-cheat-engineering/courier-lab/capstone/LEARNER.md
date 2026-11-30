# Build an idempotent repair transaction

You will implement one server-owned repair and an HTTP scenario that catches partial or repeated charges.

An **actor** is one player. Actor `actor-1` already used request ID `A`, then moved out of range. The client retries `A`. A request ID names one attempted operation. You may expect `range`. The real policy outputs `duplicate`, returns the original receipt, and spends no credits because identity is checked before current distance. Run `npm run core:prepare -- capstone`, enter the workspace, and save why the retry uses history.

## Policy contract

Edit `capstone/policy.mjs` and `capstone/scenario.mjs`. The policy exports `repair(state, actorId, request)`.

The request is exactly `{requestId,stationId}`. The session token supplies `actorId`. A **balance** is a stored credit or energy amount. Server state owns positions, balances, limits, actors, stations, and successful receipts.

```js
{
  repairCost: 2,
  repairEnergy: 3,
  energyCap: 10,
  rangeMm: 400,
  receiptLimit: 2
}
```

Return `{reason,receipt,state}` with a fresh state. Leave all inputs unchanged. A failed operation returns `receipt:null`.

## Request identity

A **receipt** records one successful repair. It is exactly:

```js
{ requestId, stationId, energyAdded, creditsSpent, energy, credits }
```

Search this actor's receipts before planning a new transaction.

| Existing receipt | Result |
| --- | --- |
| same request and station | `duplicate`, original receipt, current state |
| same request, different station | `conflict`, no change |
| no matching request | evaluate a new repair |

Another actor may use the same request ID. Identity is scoped to one actor.

## One resource transaction

For a new ID, check in this order:

| Check | Failure |
| --- | --- |
| station exists | `station` |
| receipt count below 2 | `history-full` |
| squared distance at most `400^2` | `range` |
| energy below 10 | `full` |
| credits at least 2 | `funds` |

On success, subtract 2 credits. Add the smaller of 3 and the space below energy 10. Append one receipt and return `repaired`.

## Failed requests

All changes happen together. A refusal changes no balance and adds no receipt. A failed request ID can succeed later after server state changes.

## Bounded receipts

| Actor offset | Decision |
| --- | --- |
| `(400,0)` | inside |
| `(401,0)` | outside |
| `(300,300)` | outside |

If energy is 9, a repair adds 1 and still costs 2. The receipt records the actual 1-unit change.

Write retry, range-edge, failed-ID, and full-history predictions in `predictions.json`. Keep reasons in `response.md`.

## Independent HTTP tests

Export `async scenario({base,moveActor})`. `base` is the local server address. `moveActor` is an owner test control, not an HTTP route.

Use `session`, `state`, and `submit` from `capstone/client.mjs`. Assert the returned reason and server state.

```text
request -> response -> read state -> compare energy, credits, and receipts
```

Cover duplicate charging, range-before-receipt order, station conflict, later success after a failed ID, inclusive range, wrong cost, wrong energy, bad receipt contents, refusal side effects, receipt removal, vertical distance, the same ID for two actors, and client resource claims.

An HTTP status or reason alone cannot expose hidden balance changes. Read state after refusal and success.

## Run the panel

Run:

```sh
npm run core:check -- --assistance "none"
```

The panel uses two correct implementations and named wrong variants. An **assertion** compares an observed value with an expected one. Your scenario must pass correct behavior and fail each defect through assertions. A crash or **timeout**, when work exceeds its time limit, is runner failure.

Repair the first policy mismatch or surviving variant. Keep earlier attempts and append why the new observation separates the case.

## Transfer and fresh practice

Design retry identity and a receipt history limit for a print service that charges **quota**, its allowed job count. State what must survive a restart.

After feedback, complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"`. Record actual help.
