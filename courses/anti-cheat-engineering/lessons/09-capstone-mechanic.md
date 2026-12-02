# Build a retry-safe repair station

You will implement one server-owned repair transaction and test its state changes through HTTP.

An **actor** is one player. A repair **station** can add energy and spend credits. Actor `actor-1` stands `300` mm east and `300` mm north of station `alpha`. Each gap is below the `400` mm limit, so you may predict `repaired`. The server allows total distance at most `400` mm. The diagonal is about `424` mm, so the rule returns `range`, meaning too far. An exact `400` mm distance returns `repaired`. Predict before running:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 09
```

## Use server-owned state

A **repair request** contains only a request ID and station ID. The server gets the actor ID from the local session. Position, energy, credits, prices, and station locations come from server state.

Extra client fields cannot replace those values. At the HTTP edge, an extra field makes the body invalid. Inside the policy, inputs are already validated.

{{figure:09-capstone}}

## Resolve retries before new checks

A **receipt** stores one successful change. Search this actor's receipts for the request ID first.

| Prior receipt | Result | State change |
| --- | --- | --- |
| same ID and station | `duplicate` with old receipt | none |
| same ID, different station | `conflict` | none |
| no matching ID | continue with a new request | not yet |

An actor may move after success. A retry still returns the original receipt and current state. Rechecking range first would lose that acknowledgment.

## Check one new transaction in order

For a new ID, apply these checks:

| Order | Test | Failure |
| ---: | --- | --- |
| 1 | station exists | `station` |
| 2 | receipt list has room | `history-full` |
| 3 | squared distance is at most `400²` | `range` |
| 4 | energy is below `10` | `full` |
| 5 | credits are at least `2` | `funds` |

On success, spend two credits. Add the smaller of three energy or the space below ten. Append one receipt. Return a fresh state without changing the input objects.

Question: energy is `9` and credits are `6`. What do `energyAdded`, final energy, and final credits become?

```text
energyAdded = ?
energy = ?
credits = ?
```

## Keep failures empty

A refusal changes no balance and appends no receipt. The same request ID may succeed later after the actor moves or gains funds.

Each actor keeps at most two success receipts in this exercise. When full, a new ID returns `history-full`. Existing IDs still resolve. Dropping an old receipt would let its request charge again.

| Receipt list | Request ID | Decision |
| --- | --- | --- |
| two stored | new | `history-full` |
| two stored | existing | return its stored result |

## Test effects, not status words

The capstone scenario sends HTTP requests to a fresh local server. Compare energy, credits, receipt fields, and state after refusal. A `range` reason alone cannot show that credits stayed unchanged.

One test should cover the exact `400` mm edge. Another should retry after moving away. A third should send the same ID for another actor. These cases separate range math, retry scope, and server-owned identity.

The checker runs the scenario against two correct policies and several named faults. A timeout or process error means the check did not finish. It is not evidence that the scenario detected a faulty policy.

Transfer: a printer spends quota when it accepts a job. Define the request identity, receipt fields, bound, and restart rule. Explain how a retry distinguishes a completed job from a refusal.

## Carry the boundary onto a network

You now have a server-owned decision, an ordered request, a receipt and a restart rule.
Keep those four ideas. In [lesson 10](10.md), the client is no longer a browser beside
your server: it is an untrusted network peer sending artillery controls. Before you open
the next lesson, write one sentence naming which of the four ideas should reject an old
or repeated shot. Then test that prediction against Lob's admission rule.
