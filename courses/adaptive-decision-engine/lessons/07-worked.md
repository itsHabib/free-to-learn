# 07 · Worked notebook

Reserve a budget slot before dispatch, then settle the matching **ticket** so a timeout cannot spend twice or apply late.

At `now = 15` with `deadline = 15`, intuition expects a boundary match to succeed. Because `now >= deadline`, `settle` rejects it with `error: 'timeout'` while keeping `used = 1`.

![Before-deadline vs at-deadline settlement](figures/worked-schedule.svg)

```json
{
  "reserved": {
    "state": { "used": 1, "maxRequests": 2, "timeoutMs": 5, "serial": 1, "pending": { "token": 1, "episodeId": "notebook", "revision": 3, "deadline": 15 }, "armed": false },
    "ticket": { "token": 1, "episodeId": "notebook", "revision": 3, "deadline": 15 }
  },
  "timely": {
    "state": { "used": 1, "maxRequests": 2, "timeoutMs": 5, "serial": 1, "pending": null, "armed": false },
    "accepted": true, "proposal": { "ok": true, "action": { "kind": "rest" } }
  },
  "atDeadline": {
    "state": { "used": 1, "maxRequests": 2, "timeoutMs": 5, "serial": 1, "pending": null, "armed": false },
    "accepted": false, "error": "timeout"
  }
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Start with `used = 1` and a pending ticket, then settle an **unavailable** failure before `deadline`. Verify `pending` clears to `null`, `accepted` is `false`, and `used` remains `1`. Next, keep `revision` `3` but change `episodeId`: a timely reply must still fail as `stale`.
