import { createHash } from "node:crypto";

// Routing history records have four string fields: id, firm, queue and route.
// A firm can submit many revisions. The deployment cohort consists of new firms.
function foldFor(key, folds) {
  const digest = createHash("sha256").update(key, "utf8").digest();
  return digest.readUInt32BE(0) % folds;
}

function countRoute(table, key, route) {
  const votes = table.get(key) ?? new Map();
  votes.set(route, (votes.get(route) ?? 0) + 1);
  table.set(key, votes);
}

function winner(votes) {
  let route = null;
  let most = 0;
  for (const [candidate, count] of votes) {
    if (count > most || (count === most && candidate < route)) {
      route = candidate;
      most = count;
    }
  }
  return route;
}

export function evaluateHoldout(records, { folds = 3, heldOut = 0 } = {}) {
  if (!Number.isSafeInteger(folds) || folds < 2 ||
      !Number.isSafeInteger(heldOut) || heldOut < 0 || heldOut >= folds) {
    throw new RangeError("heldOut must name an existing fold");
  }
  const training = [], testing = [];
  const seen = new Set();
  for (const row of records) {
    if (![row.id, row.firm, row.queue, row.route].every(v => typeof v === "string" && v.length > 0)) {
      throw new TypeError("expected nonempty record fields");
    }
    if (seen.has(row.id)) throw new Error("duplicate record id");
    seen.add(row.id);
    const fold = foldFor(row.firm, folds);
    (fold === heldOut ? testing : training).push(row);
  }

  const firmQueues = new Map();
  const queues = new Map();
  for (const row of training) {
    countRoute(firmQueues, JSON.stringify([row.firm, row.queue]), row.route);
    countRoute(queues, row.queue, row.route);
  }

  const predictions = testing.map(row => {
    const local = firmQueues.get(JSON.stringify([row.firm, row.queue]));
    const shared = queues.get(row.queue);
    const route = winner(local ?? shared ?? []);
    const source = local ? "firm-history" : shared ? "queue-table" : "no-history";
    return { id: row.id, route, source };
  });
  const hits = predictions.filter((p, index) => p.route === testing[index].route).length;
  return { trainIds: training.map(row => row.id), predictions, hits, total: testing.length };
}
