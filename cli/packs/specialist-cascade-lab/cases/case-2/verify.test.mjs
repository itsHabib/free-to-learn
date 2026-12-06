import test from "node:test";
import assert from "node:assert/strict";
import { replayShifts } from "./solution.mjs";

const east = { zone: "east" };
const batch = parcels => [{ id: "morning", parcels }];

test("[INV-1] Matching the planner earns fast tickets at the ordinary and detour costs", () => {
  const result = replayShifts(batch([east, { zone: "west" }, east]), x => x.zone);
  assert.deepEqual(result.shifts[0].trace.map(ticket => [ticket.tier, ticket.lane]),
    [["fast", "east"], ["fast", "west"], ["fast", "east"]]);
  assert.deepEqual(result.shifts[0].terminal, { east: 2, west: 0 });
  assert.deepEqual(result.totals, { dispatched: 3, deferred: 0, plannerHandoffs: 0, finishUnits: 6 });
  const redirected = batch([{ zone: "east", detour: true }]);
  for (const [choose, tier] of [[x => x.detour ? "west" : "east", "fast"], [() => null, "planner"]]) {
    const replay = replayShifts(redirected, choose);
    const [ticket] = replay.shifts[0].trace;
    assert.deepEqual([ticket.plannerLane, ticket.lane, ticket.tier], ["west", "west", tier]);
    assert.deepEqual(replay.shifts[0].terminal, { east: 0, west: 2 });
    assert.equal(replay.totals.finishUnits, 2);
  }
});

test("[INV-2] The next parcel sees the previous ticket less one pickup", () => {
  const seen = [];
  const result = replayShifts(batch([east, east, east]), observation => {
    seen.push([observation.east, observation.west]);
    return "west";
  });
  assert.deepEqual(seen, [[0, 0], [0, 3], [0, 6]]);
  const trace = result.shifts[0].trace;
  assert.deepEqual(trace.map(ticket => [ticket.tier, ticket.lane, ticket.next[ticket.lane]]),
    [["fast", "west", 5], ["fast", "west", 8], ["planner", "east", 2]]);
  assert.deepEqual(result.shifts[0].terminal, { east: 2, west: 6 });
});

test("[INV-3] On the same manifest each policy pays for its own queue", () => {
  const manifest = batch([east, east]);
  const ordinary = replayShifts(manifest, () => "east");
  const detour = replayShifts(manifest, () => "west");
  assert.deepEqual([ordinary.totals.finishUnits, detour.totals.finishUnits], [4, 13]);
  assert.deepEqual([ordinary.totals.dispatched, detour.totals.dispatched], [2, 2]);
  assert.deepEqual(manifest, [{ id: "morning", parcels: [{ zone: "east" }, { zone: "east" }] }]);
});

test("[INV-4] Each shift starts empty and keeps its own final ticket", () => {
  const result = replayShifts([
    { id: "one", parcels: [east] },
    { id: "idle", parcels: [] },
    { id: "two", parcels: [east] }
  ], () => "west");
  assert.deepEqual(result.shifts.map(shift => shift.terminal),
    [{ east: 0, west: 5 }, { east: 0, west: 0 }, { east: 0, west: 5 }]);
  assert.deepEqual(result.shifts[2].trace[0].before, { east: 0, west: 0 });
});

test("[INV-5] A held parcel costs one handoff and adds no work", () => {
  const large = { zone: "east", oversize: true, closed: "west" };
  const result = replayShifts(batch([large, large, large, large]), () => null);
  assert.deepEqual(result.shifts[0].trace.map(ticket => ticket.tier),
    ["planner", "planner", "deferred", "planner"]);
  assert.deepEqual(result.shifts[0].trace[2].next, { east: 6, west: 0 });
  assert.deepEqual(result.totals, { dispatched: 3, deferred: 1, plannerHandoffs: 4, finishUnits: 22 });
});
