import test from "node:test";
import assert from "node:assert/strict";
import { issueTicket } from "./solution.mjs";

const parcel = { zone: "east", detour: false, oversize: false, closed: null };

test("[INV-1] An exact fit earns a ticket from either tier", () => {
  const before = { east: 7, west: 0 };
  const manifest = { ...parcel, closed: "west" };
  for (const [proposal, tier] of [["east", "fast"], ["west", "planner"]]) {
    const visited = [];
    const ticket = issueTicket(before, manifest, proposal, (queues, _, lane) => {
      visited.push(lane);
      return { ...queues, [lane]: queues[lane] + 2 };
    });
    assert.deepEqual(visited, ["east"], "Only an open lane may reach the scale");
    assert.deepEqual(ticket, { tier, lane: "east", next: { east: 9, west: 0 } });
  }
});

test("[INV-2] A revised load above nine defers the parcel on every route", () => {
  for (const proposal of ["west", "east", null]) {
    const before = { east: 6, west: 0 };
    const weigh = (queues, _, lane) => ({ ...queues, [lane]: queues[lane] + 5 });
    const ticket = issueTicket(before, { ...parcel, closed: "west" }, proposal, weigh);
    assert.deepEqual(ticket, { tier: "deferred", lane: null, next: { east: 6, west: 0 } });
    assert.deepEqual(before, { east: 6, west: 0 });
  }
});

test("[INV-3] Both ticket tiers require the minimum in whole units and preserve the other lane", () => {
  const before = { east: 2, west: 3 };
  const readings = [{ east: 4, west: 2 }, { east: 4.5, west: 3 }, { east: 3, west: 3 }];
  for (const reading of readings) {
    for (const proposal of [null, "east"]) {
      const ticket = issueTicket(before, parcel, proposal, () => reading);
      assert.deepEqual(ticket, { tier: "deferred", lane: null, next: { east: 2, west: 3 } });
    }
  }
});

test("[INV-4] A rejected fast attempt leaves a clean queue for the planner", () => {
  const before = { east: 0, west: 6 };
  const seen = [];
  const weigh = (queues, _, lane) => {
    seen.push({ ...queues });
    queues[lane] += lane === "west" ? 5 : 2;
    return queues;
  };
  assert.deepEqual(issueTicket(before, parcel, "west", weigh),
    { tier: "planner", lane: "east", next: { east: 2, west: 6 } });
  assert.deepEqual(seen, [{ east: 0, west: 6 }, { east: 0, west: 6 }]);
  assert.deepEqual(before, { east: 0, west: 6 });
});

test("[INV-5] A closed lane and a lane with one free unit leave the scale idle", () => {
  const ticket = issueTicket({ east: 8, west: 1 }, { ...parcel, closed: "west" }, "east",
    () => assert.fail("A lane with less than two free units cannot accept any parcel"));
  assert.deepEqual(ticket, { tier: "deferred", lane: null, next: { east: 8, west: 1 } });
});
