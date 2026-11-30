# HTTP verification

These tests drive the local server over **loopback HTTP**, which never leaves this computer. Only the owner harness can advance the fixed clock.

Run from the project directory:

```sh
node --test tests/*.test.mjs
node tests/mutants.mjs
node --test tests/proximity.test.mjs
```

The **proximity check** tests distance rules. It requires legal delivery and refusal of a remote pickup. `withServer(callback,{entry})` can target a copied server entry.

`tests/mutants.mjs` first runs the unchanged server. Each named wrong variant must still complete legal delivery before one server-state rule fails. Launch errors, crashes, and unrelated assertions are runner failures.

The checks cover order and **expiry**, the time limit on an action. They also cover **coalescing**, where several inputs become one clock step. Other cases cover request limits, **authentication** of a session, owner-control separation, warning detection, retry behavior, replay bounds, live-clock progress, and clean server stop.

Normal-clock run by hand:

```sh
node server.mjs --port 8787 --seed 17
node clients/honest.mjs --port 8787
node clients/adversarial.mjs --port 8787 --scenario remote-pickup
```

Valid traffic from altered client software remains indistinguishable from the same valid traffic sent by the provided client.
