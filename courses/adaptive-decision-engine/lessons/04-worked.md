# 04 · Worked notebook

Follow the request, **binding**, and response path on a single encounter choice so you can spot mismatched answers.

Reading `Object.values(answers)[0]` instead of `answers.encounter` returns a valid-looking choice even when the answer key was `recovery`. Below, `requestId` `311e4f6d` locks the reply to `binding-notebook` at revision `0`.

![Worked binding accepts encounter and rejects wrong-question](figures/worked-adapter.svg)

```json
{
  "questionNames": ["encounter"],
  "offered": ["rest", "scout", "swarm", "brute"],
  "binding": { "requestId": "311e4f6d", "stateHash": "5704c776", "revision": 0 },
  "selected": "scout",
  "valid": {
    "ok": true,
    "action": { "kind": "scout" },
    "distribution": { "rest": 0.1, "scout": 0.7, "swarm": 0.1, "brute": 0.1 },
    "score": 0.68,
    "binding": {
      "stateHash": "5704c776", "questionHash": "ff03c5e8",
      "episodeId": "binding-notebook", "revision": 0,
      "allowed": ["rest", "scout", "swarm", "brute"],
      "model": "fixture-v1", "host": "offline",
      "adapterVersion": "beacon-adapter/1", "requestId": "311e4f6d"
    },
    "origin": "synthetic-fixture"
  },
  "wrongQuestion": { "ok": false, "error": "invalid-response" }
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Move `encounter` under another key name and verify which field catches the mismatch before fixing `adapter.mjs`. Then offer only `rest` and `scout` at a later revision, reverse the probability key order (must pass), and swap the model name (must fail). Never return a fake `rest` when parsing fails.
