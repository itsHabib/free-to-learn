# 5. Follow a download out the front door

A phone starts a download at home, then reaches cellular service. The server recognizes the download's connection ID on a new path. Its log also contains a late arrival from home. Which entry would you trust before marking the new path active?

**Design request for your agent.** “Review this offline handover log. List what identifies the download, what proves a path works in both directions, and what limits the server's outgoing bytes while it waits. Draw the decision after each event, then implement `work/rung-05.mjs`.”

Export `reviewHandover(connection, original, records)`. Return one snapshot per record with `{active, accepted, received, sent}`. The first two fields name the active path and whether the current decision succeeded. The byte totals are cumulative for the record's path. Start with a trusted original path and zero counters. Ignore records belonging to another connection.

An arrival in this log carries ordinary download traffic. QUIC calls such a packet *non-probing* because its contents do more than check a path. Each arrival has a packet number issued by the same sender, so you can compare numbers across paths. For example, cellular packet 12 arrives, then a delayed Wi-Fi packet 9 arrives. The Wi-Fi arrival adds bytes to Wi-Fi's budget. Cellular still owns the highest observed number, 12. A challenge or response row alone does not move that number.

| Kind | Fields alongside connection, kind and path | Decision in this log |
| --- | --- | --- |
| arrive | number, bytes | Record already-authenticated incoming bytes and the largest non-probing packet number seen on this path. Arrival alone preserves the active path. |
| spend | bytes | Count an outgoing datagram if the path is active or its new outgoing total is at most three times its incoming total. |
| challenge | bytes, tag | Spend under the same allowance. On success remember the opaque challenge tag for that path, replacing its previous tag. |
| response | tag | Accept the matching outstanding tag on the same logged path only if that path has the highest ordinary packet number seen across all paths for this connection. Promote that path and discard the spent tag. |

The log uses names like “cell” in place of addresses. A response row records a comparison only. Incoming datagram bytes have already been counted. This exercise keeps one outstanding challenge per path and waits for validation before moving application traffic. Real QUIC can probe concurrently and has additional migration policies. [Path validation](https://www.rfc-editor.org/rfc/rfc9000.html#section-8.2) and [path migration](https://www.rfc-editor.org/rfc/rfc9000.html#section-9).

```sh
QUIC_WORK=./work node --test agent-track/test/rung-05.test.mjs
```

**Audit.** The dashboard says “cell” as soon as the badge appears there. Which two rows does it confuse? Ask the agent to account for the bytes spent on the challenge itself.

**Transfer.** Two candidate paths appear. One returns the other's tag. Predict which path stays active and whether an extra outgoing byte fits exactly at the allowance boundary. Add a late arrival from home after a genuine handover and check your prediction.
